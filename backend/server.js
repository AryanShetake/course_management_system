require('dotenv').config();

const app = require('./app');
const { getPool, closePool } = require('./config/db');

const PORT = parseInt(process.env.PORT || '4444', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';
const REQUIRED_ENV_VARS = ['JWT_SECRET', 'DB_USER', 'DB_NAME'];

function validateEnv() {
    const missing = REQUIRED_ENV_VARS.filter(
        (key) => !process.env[key] || !process.env[key].trim()
    );
    if (missing.length > 0) {
        throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
    }
}

async function startServer() {
    try {
        validateEnv();
        await getPool();

        const server = app.listen(PORT, () => {
            console.log(`Server running in ${NODE_ENV} mode on http://localhost:${PORT}`);
        });

        let shuttingDown = false;
        const shutdown = async (signal) => {
            if (shuttingDown) return;
            shuttingDown = true;
            console.log(`${signal} received. Shutting down gracefully...`);

            server.close(async () => {
                try {
                    await closePool();
                    console.log('Database pool closed');
                    process.exit(0);
                } catch (err) {
                    console.error('Error closing database pool:', err.message);
                    process.exit(1);
                }
            });
        };

        process.on('SIGINT', () => shutdown('SIGINT'));
        process.on('SIGTERM', () => shutdown('SIGTERM'));
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();
