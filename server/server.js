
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

// Allowed frontend origins
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://mail-gen-ai-black.vercel.app',
    'https://mail-gen-ai-git-main-akashagrahari0101.vercel.app'
];

// CORS Configuration
app.use(cors({
    origin: function (origin, callback) {

        // Allow requests without origin (Postman/server-to-server)
        if (!origin) {
            return callback(null, true);
        }

        // Check allowed frontend domains
        if (
            allowedOrigins.includes(origin) ||
            origin === process.env.CLIENT_URL
        ) {
            return callback(null, true);
        }

        console.log('Blocked by CORS:', origin);
        return callback(new Error('Not allowed by CORS'));
    },

    credentials: true,
    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS'
    ],
    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ]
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
