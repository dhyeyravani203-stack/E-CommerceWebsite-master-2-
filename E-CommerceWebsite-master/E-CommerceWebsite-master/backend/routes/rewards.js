const express = require('express');
const Order   = require('../models/Order');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

const REDEMPTION_OPTIONS = new Set([100, 250, 500, 1000]);

function rewardsResponse(user) {
    return {
        total: user.rewardsPoints,
        history: user.rewardsHistory.map(entry => ({
            pts: entry.pts,
            reason: entry.reason,
            date: new Date(entry.createdAt).toLocaleDateString('en-IN')
        }))
    };
}

async function refreshRewards(userId) {
    await User.updateOne(
        { _id: userId, rewardsWelcomeBonusGranted: { $ne: true } },
        {
            $set: { rewardsWelcomeBonusGranted: true },
            $inc: { rewardsPoints: 100 },
            $push: {
                rewardsHistory: {
                    pts: 100,
                    reason: 'Welcome Bonus',
                    createdAt: new Date()
                }
            }
        }
    );

    const deliveredOrders = await Order.find({
        user: userId,
        status: 'Delivered'
    }).select('_id orderId total createdAt');

    for (const order of deliveredOrders) {
        const orderKey = String(order._id);
        const earned = Math.floor(order.total / 100) * 10;
        const update = {
            $addToSet: { rewardsProcessedOrderIds: orderKey }
        };

        if (earned > 0) {
            update.$inc = { rewardsPoints: earned };
            update.$push = {
                rewardsHistory: {
                    pts: earned,
                    reason: 'Order #' + (order.orderId || orderKey),
                    orderId: orderKey,
                    createdAt: order.createdAt || new Date()
                }
            };
        }

        await User.updateOne(
            { _id: userId, rewardsProcessedOrderIds: { $ne: orderKey } },
            update
        );
    }

    return User.findById(userId).select('rewardsPoints rewardsHistory');
}

router.get('/', async (req, res) => {
    try {
        const user = await refreshRewards(req.user._id);
        res.json({ success: true, ...rewardsResponse(user) });
    } catch (err) {
        console.error('Load rewards error:', err);
        res.status(500).json({ success: false, message: 'Could not load rewards' });
    }
});

router.post('/redeem', async (req, res) => {
    const points = Number(req.body.points);
    if (!Number.isInteger(points) || !REDEMPTION_OPTIONS.has(points)) {
        return res.status(400).json({ success: false, message: 'Choose a valid reward option' });
    }

    return res.status(409).json({
        success: false,
        message: 'Reward redemption is not available because discounts are not applied at checkout. Your points have not been deducted.'
    });
});

module.exports = router;
