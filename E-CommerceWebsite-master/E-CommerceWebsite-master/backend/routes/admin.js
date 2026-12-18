const express  = require('express');
const User     = require('../models/User');
const Order    = require('../models/Order');
const Cart     = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

const router = express.Router();

function adminAuth(req, res, next) {
    const key = req.headers['x-admin-key'];
    if (!process.env.ADMIN_SECRET || !key || key !== process.env.ADMIN_SECRET)
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    next();
}
router.use(adminAuth);

/* ── GET /api/admin/stats ── */
router.get('/stats', async (req, res) => {
    try {
        const totalUsers  = await User.countDocuments();
        const totalOrders = await Order.countDocuments();

        const revenueAgg = await Order.aggregate([
            { $match: { status: { $ne: 'Cancelled' } } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const totalRevenue = revenueAgg[0]?.total || 0;

        const activeCartsCount = await Cart.countDocuments({ 'items.0': { $exists: true } });

        const statusAgg = await Order.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        const statusCounts = { Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
        statusAgg.forEach(r => { statusCounts[r._id] = r.count; });

        res.json({
            success: true,
            stats: { totalUsers, totalOrders, totalRevenue, activeCartsCount, statusCounts }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── GET /api/admin/users ── */
router.get('/users', async (req, res) => {
    try {
        const page   = parseInt(req.query.page)  || 1;
        const limit  = parseInt(req.query.limit) || 20;
        const search = req.query.search || '';

        const query = search
            ? { $or: [
                { name:  { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
              ] }
            : {};

        const [users, total] = await Promise.all([
            User.find(query)
                .select('-password -resetOtp -resetOtpExpiry')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            User.countDocuments(query)
        ]);

        /* Attach per-user order stats */
        const enriched = await Promise.all(users.map(async u => {
            const agg = await Order.aggregate([
                { $match: { user: u._id } },
                { $group: { _id: null, count: { $sum: 1 }, spent: { $sum: '$total' } } }
            ]);
            return {
                ...u.toObject(),
                id:         u._id,
                orderCount: agg[0]?.count || 0,
                totalSpent: agg[0]?.spent || 0
            };
        }));

        res.json({ success: true, users: enriched, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── GET /api/admin/users/:id ── */
router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password -resetOtp -resetOtpExpiry');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const [orders, cart, wishlist] = await Promise.all([
            Order.find({ user: user._id }).sort({ createdAt: -1 }),
            Cart.findOne({ user: user._id }),
            Wishlist.findOne({ user: user._id })
        ]);

        res.json({
            success:  true,
            user:     { ...user.toObject(), id: user._id },
            orders,
            cart:     cart?.items     || [],
            wishlist: wishlist?.items || []
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── DELETE /api/admin/users/:id ── */
router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        await Promise.all([
            Order.deleteMany({ user: user._id }),
            Cart.deleteOne({ user: user._id }),
            Wishlist.deleteOne({ user: user._id })
        ]);
        await user.deleteOne();
        res.json({ success: true, message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── GET /api/admin/orders ── */
router.get('/orders', async (req, res) => {
    try {
        const page   = parseInt(req.query.page)  || 1;
        const limit  = parseInt(req.query.limit) || 20;
        const status = req.query.status || '';

        const query = status ? { status } : {};

        const [orders, total] = await Promise.all([
            Order.find(query)
                 .populate('user', 'name email mobile')
                 .sort({ createdAt: -1 })
                 .skip((page - 1) * limit)
                 .limit(limit),
            Order.countDocuments(query)
        ]);

        res.json({ success: true, orders, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* ── PUT /api/admin/orders/:id/status ── */
router.put('/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const valid = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
        if (!valid.includes(status))
            return res.status(400).json({ success: false, message: 'Invalid status' });

        await Order.findByIdAndUpdate(req.params.id, { status });
        res.json({ success: true, message: 'Status updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
