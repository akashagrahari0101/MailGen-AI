
const express = require('express');
const path = require('path');
const cors = require('cors');

// Load ENV from server folder
require('dotenv').config({
    path: path.resolve(__dirname, '.env')
});

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS Configuration
app.use(cors({
    origin: [
        'http://localhost:5173',
        process.env.CLIENT_URL
    ].filter(Boolean),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route debugging
console.log('Auth Routes:', typeof authRoutes);
console.log('AI Routes:', typeof aiRoutes);

// Database connection
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

// Default route
app.get('/', (req, res) => {
    res.send('AI Cold Mail Generator Backend is running!');
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
