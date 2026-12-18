const express = require('express');
const User    = require('../models/User');
const Order   = require('../models/Order');
const Cart    = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const { protect, protectWithPassword } = require('../middleware/auth');

const router = express.Router();

/* GET /api/users/profile */
router.get('/profile', protect, (req, res) => {
    res.json({ success: true, user: req.user.toSafeObject() });
});

/* PUT /api/users/profile */
router.put('/profile', protect, async (req, res) => {
    try {
        const { name, mobile, dob, address, avatar } = req.body;
        const u = req.user;

        if (mobile !== undefined && (typeof mobile !== 'string' || (mobile !== '' && !/^\d{10}$/.test(mobile))))
            return res.status(400).json({ success: false, message: 'Mobile number must be exactly 10 digits' });
        if (dob !== undefined && dob !== '') {
            if (typeof dob !== 'string')
                return res.status(400).json({ success: false, message: 'Date of birth must be a valid date and cannot be in the future' });
            const today = new Date();
            const todayString = today.getFullYear() + '-' +
                String(today.getMonth() + 1).padStart(2, '0') + '-' +
                String(today.getDate()).padStart(2, '0');
            const parts = dob.split('-').map(Number);
            const parsedDob = new Date(parts[0], parts[1] - 1, parts[2]);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) ||
                Number.isNaN(parsedDob.getTime()) ||
                parsedDob.getFullYear() !== parts[0] ||
                parsedDob.getMonth() !== parts[1] - 1 ||
                parsedDob.getDate() !== parts[2] ||
                dob > todayString)
                return res.status(400).json({ success: false, message: 'Date of birth must be a valid date and cannot be in the future' });
        }

        if (name    !== undefined) u.name    = name.trim();
        if (mobile  !== undefined) u.mobile  = mobile.trim();
        if (dob     !== undefined) u.dob     = dob;
        if (address !== undefined) u.address = address.trim();
        if (avatar  !== undefined) u.avatar  = String(avatar || '').trim();

        await u.save({ validateBeforeSave: false });
        res.json({ success: true, message: 'Profile updated', user: u.toSafeObject() });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* PUT /api/users/change-password — needs password field loaded */
router.put('/change-password', protectWithPassword, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        if (!currentPassword || !newPassword || !confirmPassword)
            return res.status(400).json({ success: false, message: 'All fields are required' });
        if (newPassword.length < 6)
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        if (newPassword !== confirmPassword)
            return res.status(400).json({ success: false, message: 'New passwords do not match' });
        if (!(await req.user.matchPassword(currentPassword)))
            return res.status(400).json({ success: false, message: 'Current password is incorrect' });

        req.user.password = newPassword;
        await req.user.save();
        res.json({ success: true, message: 'Password changed successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* DELETE /api/users/account */
router.delete('/account', protect, async (req, res) => {
    try {
        await Promise.all([
            Order.deleteMany({ user: req.user._id }),
            Cart.deleteOne({ user: req.user._id }),
            Wishlist.deleteOne({ user: req.user._id })
        ]);
        await User.findByIdAndDelete(req.user._id);
        res.json({ success: true, message: 'Account deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
