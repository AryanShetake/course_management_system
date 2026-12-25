const mysql = require('mysql2/promise');
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    database: process.env.DB_NAME || 'course_system',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT || '3306'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

let pool;

async function getPool() {
    if (!pool) {
        pool = mysql.createPool(dbConfig);
        try {
            await pool.getConnection();
            console.log('✓ Database connected successfully');
        } catch (error) {
            console.error('✗ Database connection failed:', error.message);
            throw error;
        }
    }
    return pool;
}

module.exports = {
    getPool,
    query: (...args) => getPool().then(p => p.query(...args))
};
