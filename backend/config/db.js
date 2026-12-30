const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    database: process.env.DB_NAME || 'sunbeam_cms',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    waitForConnections: true,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10) || 10,
    connectTimeout: 10000,
    queueLimit: 0,
    dateStrings: true,
    allowPublicKeyRetrieval: true
};

let pool;

async function getPool() {
    if (!pool) {
        const newPool = mysql.createPool(dbConfig);
        let connection;
        try {
            connection = await newPool.getConnection();
            pool = newPool;
            console.log('Database connected successfully');
        } catch (error) {
            await newPool.end().catch(() => { });
            console.error('Database connection failed:', error.message);
            throw error;
        } finally {
            if (connection) {
                connection.release();
            }
        }
    }
    return pool;
}

async function closePool() {
    if (pool) {
        await pool.end();
        pool = null;
    }
}

async function withTransaction(callback) {
    const activePool = await getPool();
    const connection = await activePool.getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = {
    getPool,
    closePool,
    withTransaction,
    query: (...args) => getPool().then(p => p.query(...args)),
    execute: (...args) => getPool().then(p => p.execute(...args))
};
