const express  = require('express');
const Wishlist  = require('../models/Wishlist');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

async function getOrCreateWishlist(userId) {
    let wl = await Wishlist.findOne({ user: userId });
    if (!wl) wl = await Wishlist.create({ user: userId, items: [] });
    return wl;
}

/* GET /api/wishlist */
router.get('/', async (req, res) => {
    try {
        const wl = await getOrCreateWishlist(req.user._id);
        res.json({ success: true, items: wl.items });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* POST /api/wishlist */
router.post('/', async (req, res) => {
    try {
        const { productId, name, brand, price, preview } = req.body;
        if (!productId || !name || !price)
            return res.status(400).json({ success: false, message: 'productId, name and price required' });

        const wl       = await getOrCreateWishlist(req.user._id);
        const existing = wl.items.find(i => i.productId === String(productId));
        if (existing)
            return res.json({ success: true, message: 'Already in wishlist', items: wl.items });

        wl.items.push({
            productId: String(productId),
            name,
            brand:   brand   || '',
            price:   Number(price),
            preview: preview || ''
        });
        await wl.save();
        res.json({ success: true, message: 'Added to wishlist', items: wl.items });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* DELETE /api/wishlist/:productId */
router.delete('/:productId', async (req, res) => {
    try {
        const wl = await getOrCreateWishlist(req.user._id);
        wl.items = wl.items.filter(i => i.productId !== req.params.productId);
        await wl.save();
        res.json({ success: true, message: 'Removed', items: wl.items });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* DELETE /api/wishlist */
router.delete('/', async (req, res) => {
    try {
        const wl = await getOrCreateWishlist(req.user._id);
        wl.items = [];
        await wl.save();
        res.json({ success: true, message: 'Wishlist cleared', items: [] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
