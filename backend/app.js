const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const logRoutes = require('./routes/logRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const userRoutes = require('./routes/userRoutes');
const moduleRoutes = require("./routes/moduleRoutes")

const db = require('./config/db');
const { success, error } = require('./utils/apiResponse');

const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true
    })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.status(200).json(
            success({ message: 'api running ok`', database: 'connected' })
        );
    } catch (err) {
        console.error('Health check DB error:', err.message);
        res.status(503).json(error('Database is unreachable'));
    }
});

app.get('/test', (req, res) => res.json(success('Server started successfully')));

app.use('/auth', authRoutes);
app.use('/course', courseRoutes);
app.use('/module', moduleRoutes);
app.use('/logs', logRoutes);
app.use('/schedule', scheduleRoutes);
app.use('/staff', userRoutes);
app.use((req, res) => {
    res.status(404).json(error(`Route not found: ${req.method} ${req.originalUrl}`));
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    const statusCode = err.status || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Something went wrong!'
    });
});
module.exports = app;