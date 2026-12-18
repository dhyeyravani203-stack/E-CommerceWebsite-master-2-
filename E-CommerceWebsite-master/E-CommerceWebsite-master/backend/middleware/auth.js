const jwt  = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

async function authenticate(req, res, next, includePassword) {
    const authorization = req.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token)
        return res.status(401).json({ success: false, message: 'Not authorized, no token' });

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError' || err.name === 'NotBeforeError') {
            return res.status(401).json({ success: false, message: 'Token invalid or expired' });
        }
        console.error('Token verification error:', err);
        return res.status(500).json({ success: false, message: 'Could not verify authentication' });
    }

    if (mongoose.connection.readyState !== 1)
        return res.status(503).json({ success: false, message: 'Database is unavailable. Please try again shortly.' });

    try {
        let query = User.findById(decoded.id);
        if (includePassword) query = query.select('+password');
        const user = await query;
        if (!user)
            return res.status(401).json({ success: false, message: 'User not found' });
        req.user = user;
        return next();
    } catch (err) {
        if (mongoose.connection.readyState !== 1 || err.name === 'MongooseServerSelectionError') {
            return res.status(503).json({ success: false, message: 'Database is unavailable. Please try again shortly.' });
        }
        console.error('Authentication user lookup error:', err);
        return res.status(500).json({ success: false, message: 'Could not verify account' });
    }
}

/* Standard protect — does NOT load password field */
const protect = async (req, res, next) => {
    return authenticate(req, res, next, false);
};

/* protectWithPassword — loads password field (used only for change-password route) */
const protectWithPassword = async (req, res, next) => {
    return authenticate(req, res, next, true);
};

module.exports = { protect, protectWithPassword };
