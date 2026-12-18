const express = require('express');
const jwt     = require('jsonwebtoken');
const mongoose = require('mongoose');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendOtpEmail } = require('../utils/mailer');

const router = express.Router();

function generateToken(id) {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES || '7d'
    });
}

/* ── POST /api/auth/register ── */
router.post('/register', async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1)
            return res.status(503).json({ success: false, message: 'Database is unavailable. Please try again shortly.' });

        const { name, email, mobile, password, confirmPassword } = req.body;
        if (!name || !email || !mobile || !password || !confirmPassword)
            return res.status(400).json({ success: false, message: 'All fields are required' });
        if (password.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        if (password !== confirmPassword)
            return res.status(400).json({ success: false, message: 'Passwords do not match' });

        const exists = await User.findOne({ email: email.toLowerCase() });
        if (exists)
            return res.status(400).json({ success: false, message: 'Email already registered' });

        const user  = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), mobile: mobile.trim(), password });
        const token = generateToken(user._id);
        res.status(201).json({ success: true, message: 'Account created', token, user: user.toSafeObject() });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── POST /api/auth/login ── */
router.post('/login', async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1)
            return res.status(503).json({ success: false, message: 'Database is unavailable. Please try again shortly.' });

        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ success: false, message: 'Email and password are required' });

        const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
        if (!user || !(await user.matchPassword(password)))
            return res.status(401).json({ success: false, message: 'Invalid email or password' });

        const token = generateToken(user._id);
        res.json({ success: true, message: 'Login successful', token, user: user.toSafeObject() });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── GET /api/auth/me ── */
router.get('/me', protect, (req, res) => {
    res.json({ success: true, user: req.user.toSafeObject() });
});

/* ── POST /api/auth/forgot-password ── */
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ success: false, message: 'No account with this email' });

        const otp    = String(Math.floor(100000 + Math.random() * 900000));
        const expiry = new Date(Date.now() + 10 * 60 * 1000);

        user.resetOtp       = otp;
        user.resetOtpExpiry = expiry;
        await user.save({ validateBeforeSave: false });

        /* Send OTP via email */
        const emailResult = await sendOtpEmail(user.email, otp, user.name);

        const maskedEmail = user.email.replace(/(.{2})(.*)(@.*)/, function(_, a, b, c) {
            return a + b.replace(/./g, '*') + c;
        });
        const maskedMobile = user.mobile
            ? user.mobile.slice(-4).padStart(user.mobile.length, '*')
            : null;

        res.json({
            success: true,
            message: emailResult.sent
                ? `OTP sent to your email (${maskedEmail})`
                : 'OTP generated (email not configured — check server logs)',
            mobile:  maskedMobile,
            // Only expose OTP in dev when email is not configured
            ...(process.env.NODE_ENV === 'development' && !emailResult.sent ? { otp } : {})
        });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── POST /api/auth/verify-otp ── */
router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and OTP required' });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        if (!user.resetOtp || user.resetOtp !== otp)
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        if (user.resetOtpExpiry < new Date())
            return res.status(400).json({ success: false, message: 'OTP has expired' });

        const resetToken = jwt.sign(
            { id: user._id, purpose: 'reset' },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );
        res.json({ success: true, message: 'OTP verified', resetToken });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── POST /api/auth/reset-password ── */
router.post('/reset-password', async (req, res) => {
    try {
        const { resetToken, newPassword, confirmPassword } = req.body;
        if (!resetToken || !newPassword || !confirmPassword)
            return res.status(400).json({ success: false, message: 'All fields required' });
        if (newPassword !== confirmPassword)
            return res.status(400).json({ success: false, message: 'Passwords do not match' });
        if (newPassword.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

        const decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
        if (decoded.purpose !== 'reset') throw new Error('Invalid token');

        const user = await User.findById(decoded.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        user.password       = newPassword;
        user.resetOtp       = null;
        user.resetOtpExpiry = null;
        await user.save();

        res.json({ success: true, message: 'Password reset successfully' });
    } catch (err) {
        if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')
            return res.status(400).json({ success: false, message: 'Reset token invalid or expired' });
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
