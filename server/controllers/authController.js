
require('dotenv').config({
    path: require('path').resolve(__dirname, '../.env')
});

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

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
// GENERATE OTP
// ========================================
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// ========================================
// REGISTER USER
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

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: existingUser.isVerified
                    ? 'User already exists. Please login.'
                    : 'User already registered but not verified. Please use a fresh OTP.'
            });
        }

        const otp = generateOTP();

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            otp,
            otpExpiry: new Date(Date.now() + 10 * 60 * 1000)
        });

        const message = `Hello ${user.name},

Your AI Cold Mail Generator verification OTP is: ${otp}

This OTP is valid for 10 minutes.

Please do not share this OTP with anyone.`;

        try {
            await sendEmail({
                to: user.email,
                subject: 'AI Cold Mail Generator - Email Verification',
                text: message
            });

        } catch (emailError) {
            await User.findByIdAndDelete(user._id);

            console.error('EMAIL ERROR:', emailError.message);

            return res.status(500).json({
                success: false,
                message: 'Unable to send verification email'
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Registration successful. OTP sent to your email.',
            userId: user._id,
            email: user.email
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
// VERIFY OTP
// ========================================
exports.verifyOTP = async (req, res) => {
    try {
        const { userId, otp } = req.body;

        if (!userId || !otp) {
            return res.status(400).json({
                success: false,
                message: 'User ID and OTP are required'
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                success: false,
                message: 'OTP must be 6 digits'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: 'User already verified. Please login.'
            });
        }

        if (!user.otp || !user.otpExpiry) {
            return res.status(400).json({
                success: false,
                message: 'OTP not found. Please register again.'
            });
        }

        if (new Date(user.otpExpiry).getTime() < Date.now()) {
            return res.status(400).json({
                success: false,
                message: 'OTP expired. Please register again.'
            });
        }

        if (user.otp !== String(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid OTP'
            });
        }

        const token = generateToken(user._id);

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Email verified successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('OTP VERIFICATION ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Verification failed',
            error: error.message
        });
    }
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
                message: 'Please verify your email before login'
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
