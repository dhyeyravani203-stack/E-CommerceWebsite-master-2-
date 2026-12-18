const express = require('express');
const Order   = require('../models/Order');
const Cart    = require('../models/Cart');
const { protect } = require('../middleware/auth');
const { getProducts, getCatalogPrice } = require('../utils/productCatalog');

const router = express.Router();
router.use(protect);

/* GET /api/orders */
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* GET /api/orders/:id */
router.get('/:id', async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.json({ success: true, order });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* POST /api/orders */
router.post('/', async (req, res) => {
    try {
        const { address, paymentMethod } = req.body;
        if (typeof address !== 'string' || address.trim().length < 10)
            return res.status(400).json({ success: false, message: 'A complete shipping address is required' });
        if (paymentMethod && paymentMethod !== 'COD')
            return res.status(400).json({ success: false, message: 'Only cash on delivery is currently available' });

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart || !cart.items.length)
            return res.status(400).json({ success: false, message: 'Cart is empty' });

        let products;
        try {
            products = await getProducts();
        } catch (err) {
            console.error('Order catalog lookup error:', err);
            return res.status(503).json({ success: false, message: 'Product prices are temporarily unavailable. Please try again.' });
        }

        let cartChanged = false;
        for (const item of cart.items) {
            const product = products.find(entry => String(entry.id) === item.productId);
            if (!product)
                return res.status(409).json({ success: false, message: 'A product in your cart is no longer available. Please update your cart.' });

            let price;
            try {
                price = getCatalogPrice(product);
            } catch (err) {
                console.error('Invalid catalog price during order:', err);
                return res.status(503).json({ success: false, message: 'Product prices are temporarily unavailable. Please try again.' });
            }

            if (item.price !== price || item.name !== product.name ||
                item.brand !== (product.brand || '') || item.preview !== (product.preview || '')) {
                item.price = price;
                item.name = product.name;
                item.brand = product.brand || '';
                item.preview = product.preview || '';
                cartChanged = true;
            }
        }

        if (cartChanged) {
            await cart.save();
            return res.status(409).json({
                success: false,
                message: 'Catalog details or prices changed. Your cart has been updated; please review it before placing the order.'
            });
        }

        const total = cart.items.reduce((s, i) => s + i.price * i.qty, 0);

        const order = await Order.create({
            user:          req.user._id,
            items:         cart.items.map(i => ({
                productId: i.productId,
                size:      i.size,
                name:      i.name,
                brand:     i.brand,
                price:     i.price,
                preview:   i.preview,
                qty:       i.qty,
                status:    'Active'
            })),
            total,
            address:       address.trim(),
            paymentMethod: paymentMethod || 'COD'
        });

        /* Clear cart */
        cart.items = [];
        await cart.save();

        res.status(201).json({ success: true, message: 'Order placed successfully', order });
    } catch (err) {
        console.error('Place order error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* PUT /api/orders/:id/cancel */
router.put('/:id/cancel', async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        if (order.status !== 'Processing')
            return res.status(400).json({ success: false, message: 'Only processing orders can be cancelled' });

        order.status = 'Cancelled';
        order.items.forEach(item => { item.status = 'Cancelled'; });
        order.total = 0;
        await order.save();
        res.json({ success: true, message: 'Order cancelled', order });
    } catch (err) {
        console.error('Cancel order error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* PUT /api/orders/:id/items/:itemIndex/cancel */
router.put('/:id/items/:itemIndex/cancel', async (req, res) => {
    try {
        const itemIndex = Number(req.params.itemIndex);
        if (!Number.isInteger(itemIndex) || itemIndex < 0)
            return res.status(400).json({ success: false, message: 'Invalid order item' });

        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        if (order.status !== 'Processing')
            return res.status(400).json({ success: false, message: 'Items can only be cancelled while the order is processing' });
        if (itemIndex >= order.items.length)
            return res.status(404).json({ success: false, message: 'Order item not found' });

        const item = order.items[itemIndex];
        if (item.status === 'Cancelled')
            return res.status(400).json({ success: false, message: 'This item is already cancelled' });

        item.status = 'Cancelled';
        const activeItems = order.items.filter(entry => entry.status !== 'Cancelled');
        order.total = activeItems.reduce((sum, entry) => sum + entry.price * entry.qty, 0);
        if (!activeItems.length) order.status = 'Cancelled';

        await order.save();
        res.json({
            success: true,
            message: activeItems.length ? 'Item cancelled' : 'All items cancelled; order cancelled',
            order
        });
    } catch (err) {
        console.error('Cancel order item error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
