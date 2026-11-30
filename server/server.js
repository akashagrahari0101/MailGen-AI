
const express = require('express');
const path = require('path');
const cors = require('cors');

// Load ENV from server folder
require('dotenv').config({
    path: path.resolve(__dirname, '.env')
});

// Environment checks
console.log("ENV File Path:", path.resolve(__dirname, '.env'));

console.log("JWT Secret Loaded:",
    Boolean(process.env.JWT_SECRET)
);

console.log("Groq API Key Loaded:",
    Boolean(process.env.GROQ_API_KEY)
);

console.log("Groq API Key Length:",
    process.env.GROQ_API_KEY?.length || 0
);

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS Configuration
app.use(cors({
    origin: 'http://localhost:5173',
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
