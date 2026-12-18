const express = require('express');
const { getProducts, getProductById } = require('../utils/productCatalog');

const router = express.Router();

/* ── GET /api/products ──────────────────────────────── */
router.get('/', async (req, res) => {
    try {
        const products = await getProducts();
        let result = [...products];

        /* Filter by category */
        if (req.query.category === 'clothing') {
            result = result.filter(p => !p.isAccessory);
        } else if (req.query.category === 'accessories') {
            result = result.filter(p => p.isAccessory);
        }

        /* Search */
        if (req.query.search) {
            const q = req.query.search.toLowerCase();
            result = result.filter(p =>
                (p.name  || '').toLowerCase().includes(q) ||
                (p.brand || '').toLowerCase().includes(q)
            );
        }

        /* Sort */
        if (req.query.sort === 'price-asc')  result.sort((a, b) => a.price - b.price);
        if (req.query.sort === 'price-desc') result.sort((a, b) => b.price - a.price);
        if (req.query.sort === 'name-asc')   result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

        res.json({ success: true, count: result.length, products: result });
    } catch (err) {
        console.error('Get products error:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch products' });
    }
});

/* ── GET /api/products/:id ──────────────────────────── */
router.get('/:id', async (req, res) => {
    try {
        const product = await getProductById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
        res.json({ success: true, product });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch product' });
    }
});

module.exports = router;
