
require('dotenv').config({
    path: require('path').resolve(__dirname, '../.env')
});

const User = require('../models/User');
const jwt = require('jsonwebtoken');

// ========================================
// GENERATE JWT TOKEN
// ========================================
const generateToken = (id) => {
    const secret = process.env.JWT_SECRET;

    if (typeof jwt.sign !== 'function') {
        throw new Error('JWT sign function is unavailable');
    }

    if (typeof secret !== 'string' || !secret.trim()) {
        throw new Error('JWT_SECRET is missing or empty');
    }

    return jwt.sign(
        { id: String(id) },
        secret,
        { expiresIn: '30d' }
    );
};

// ========================================
// REGISTER USER (WITHOUT OTP)
// ========================================
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            });
        }

        if (typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 6 characters'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        let user = await User.findOne({
            email: normalizedEmail
        });

        if (user && user.isVerified) {
            return res.status(400).json({
                success: false,
                message: 'User already exists. Please login.'
            });
        }

        if (user) {
            // Activate existing pending account
            user.name = name.trim();
            user.password = password;
            user.isVerified = true;
            user.otp = undefined;
            user.otpExpiry = undefined;

            await user.save();
        } else {
            user = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password,
                isVerified: true
            });
        }

        const token = generateToken(user._id);

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('REGISTER ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

// ========================================
// VERIFY OTP (NOT REQUIRED ANYMORE)
// ========================================
exports.verifyOTP = async (req, res) => {
    return res.status(400).json({
        success: false,
        message: 'OTP verification is disabled'
    });
};

// ========================================
// LOGIN USER
// ========================================
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: 'Please register again'
            });
        }

        const isPasswordCorrect = await user.comparePassword(password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('LOGIN ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

// ========================================
// GET USER PROFILE
// ========================================
exports.getUserProfile = async (req, res) => {
    try {
        const user = req.user;

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });

    } catch (error) {
        console.error('GET PROFILE ERROR:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch profile'
        });
    }
};

// ========================================
// UPDATE USER PROFILE
// ========================================
exports.updateUserProfile = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Valid name is required'
            });
        }

        const user = req.user;

        user.name = name.trim();

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });

    } catch (error) {
        console.error('UPDATE PROFILE ERROR:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update profile'
        });
    }
};
