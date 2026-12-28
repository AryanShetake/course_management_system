const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const logRoutes = require('./routes/logRoutes');
//const { auth } = require('./middlewares/authMiddleware'); 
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

app.get('/api/health', (req, res) => {
    res.status(200).json(success({ message: 'Sunbeam CMS API is running' }));
});

app.get('/test', (req, res) => res.json(success('Server started successfully')));

app.use('/auth', authRoutes);
app.use('/course', (req, res, next) => { req.user = { role: 'ADMIN' }; next(); }, courseRoutes);
app.use('/api/logs', logRoutes);

app.use((req, res) => {
    res.status(404).json(error(`Route not found: ${req.method} ${req.originalUrl}`));
});

app.use((err, req, res, next) => {
    console.error(err);
    const statusCode = err.statusCode || err.status || 500;
    const response = error(statusCode === 500 ? 'Something went wrong' : err.message);

    if (process.env.NODE_ENV !== 'production') {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
});

module.exports = app;