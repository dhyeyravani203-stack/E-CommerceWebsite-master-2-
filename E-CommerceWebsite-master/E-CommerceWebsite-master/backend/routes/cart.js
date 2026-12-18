const express = require('express');
const Cart    = require('../models/Cart');
const { protect } = require('../middleware/auth');
const { getProductById, getCatalogPrice } = require('../utils/productCatalog');

const router = express.Router();
router.use(protect);

function cartResponse(cart) {
    const total = cart.items.reduce((s, i) => s + i.price * i.qty, 0);
    return { items: cart.items, total };
}

async function getOrCreateCart(userId) {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) cart = await Cart.create({ user: userId, items: [] });
    return cart;
}

/* GET /api/cart */
router.get('/', async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user._id);
        res.json({ success: true, ...cartResponse(cart) });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* POST /api/cart */
router.post('/', async (req, res) => {
    const productId = String(req.body.productId || '').trim();
    const quantity = Number(req.body.quantity === undefined ? 1 : req.body.quantity);
    const size = req.body.size === undefined ? '' : req.body.size;

    if (!productId)
        return res.status(400).json({ success: false, message: 'A product ID is required' });
    if (typeof size !== 'string')
        return res.status(400).json({ success: false, message: 'Invalid product size' });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99)
        return res.status(400).json({ success: false, message: 'Quantity must be between 1 and 99' });

    let product;
    try {
        product = await getProductById(productId);
        if (!product)
            return res.status(404).json({ success: false, message: 'Product is no longer available' });
        product.price = getCatalogPrice(product);
    } catch (err) {
        console.error('Cart catalog lookup error:', err);
        return res.status(503).json({ success: false, message: 'Product prices are temporarily unavailable. Please try again.' });
    }

    try {
        const cart     = await getOrCreateCart(req.user._id);
        const existing = cart.items.find(i => i.productId === productId && i.size === size);

        if (existing) {
            existing.qty += quantity;
            existing.name = product.name;
            existing.brand = product.brand || '';
            existing.price = product.price;
            existing.preview = product.preview || '';
        } else {
            cart.items.push({
                productId,
                size,
                name: product.name,
                brand: product.brand || '',
                price: product.price,
                preview: product.preview || '',
                qty: quantity
            });
        }
        await cart.save();
        res.json({ success: true, message: 'Added to cart', ...cartResponse(cart) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* PUT /api/cart/:productId */
router.put('/:productId', async (req, res) => {
    try {
        const { qty } = req.body;
        if (!Number.isInteger(Number(qty)) || Number(qty) < 1 || Number(qty) > 99)
            return res.status(400).json({ success: false, message: 'Quantity must be between 1 and 99' });

        const cart = await getOrCreateCart(req.user._id);
        const item = cart.items.find(i => i.productId === req.params.productId && i.size === String(req.query.size || ''));
        if (item) item.qty = Number(qty);
        await cart.save();
        res.json({ success: true, ...cartResponse(cart) });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* DELETE /api/cart/:productId */
router.delete('/:productId', async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user._id);
        cart.items = cart.items.filter(i => i.productId !== req.params.productId || i.size !== String(req.query.size || ''));
        await cart.save();
        res.json({ success: true, message: 'Item removed', ...cartResponse(cart) });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/* DELETE /api/cart */
router.delete('/', async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user._id);
        cart.items = [];
        await cart.save();
        res.json({ success: true, message: 'Cart cleared', items: [], total: 0 });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
