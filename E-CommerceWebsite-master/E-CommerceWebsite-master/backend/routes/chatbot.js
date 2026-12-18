const express  = require('express');
const fetch    = require('node-fetch');
const path     = require('path');
const fs       = require('fs');
const jwt      = require('jsonwebtoken');

const Cart     = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order    = require('../models/Order');
const User     = require('../models/User');

const router   = express.Router();
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'qwen/qwen3.8-27b';

/* ── Rate limiting ──────────────────────────── */
const requestCounts = new Map();

/* ── Load product catalog once from local JSON ── */
let catalogCache = null;
function getCatalog() {
    if (catalogCache) return catalogCache;
    try {
        const filePath = path.join(__dirname, '../../data/products.json');
        const raw = fs.readFileSync(filePath, 'utf8');
        catalogCache = JSON.parse(raw);
    } catch (e) {
        catalogCache = [];
    }
    return catalogCache;
}

/* ── Try to resolve the calling user from Authorization header (optional) ── */
async function tryGetUser(req) {
    try {
        const auth = req.headers.authorization || '';
        const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
        if (!token) return null;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).lean();
        return user || null;
    } catch (e) {
        return null;
    }
}

/* ── Build context string for logged-in user ── */
async function buildUserContext(userId) {
    const lines = [];
    try {
        const [cart, wishlist, orders] = await Promise.all([
            Cart.findOne({ user: userId }).lean(),
            Wishlist.findOne({ user: userId }).lean(),
            Order.find({ user: userId }).sort({ createdAt: -1 }).limit(10).lean()
        ]);

        /* Cart */
        const cartItems = (cart && cart.items) ? cart.items.filter(i => i.qty > 0) : [];
        if (cartItems.length === 0) {
            lines.push('CART: empty');
        } else {
            const cartTotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
            lines.push('CART (' + cartItems.length + ' item' + (cartItems.length > 1 ? 's' : '') + ', total ₹' + cartTotal + '):');
            cartItems.forEach(i => {
                lines.push('  - ' + i.name + (i.size ? ' (size: ' + i.size + ')' : '') +
                    ' x' + i.qty + ' @ ₹' + i.price + ' each');
            });
        }

        /* Wishlist */
        const wlItems = (wishlist && wishlist.items) ? wishlist.items : [];
        if (wlItems.length === 0) {
            lines.push('WISHLIST: empty');
        } else {
            lines.push('WISHLIST (' + wlItems.length + ' item' + (wlItems.length > 1 ? 's' : '') + '):');
            wlItems.forEach(i => lines.push('  - ' + i.name + ' ₹' + i.price));
        }

        /* Orders */
        if (!orders || orders.length === 0) {
            lines.push('ORDERS: none placed yet');
        } else {
            lines.push('RECENT ORDERS (latest ' + orders.length + '):');
            orders.forEach(o => {
                const itemNames = o.items.map(i => i.name + ' x' + i.qty).join(', ');
                lines.push('  - #' + o.orderId + ' | ' + o.status + ' | ₹' + o.total +
                    ' | ' + new Date(o.createdAt).toLocaleDateString('en-IN') +
                    ' | Items: ' + itemNames);
            });
        }
    } catch (e) {
        lines.push('(Could not load account data)');
    }
    return lines.join('\n');
}

/* ── Build the full system prompt ── */
async function buildSystemPrompt(user) {
    const catalog = getCatalog();

    /* Compact product list: id | name | brand | ₹price | type */
    const productLines = catalog.map(p =>
        'ID:' + p.id + ' | ' + p.name + ' | ' + (p.brand || 'Unknown') +
        ' | ₹' + p.price + ' | ' + (p.isAccessory ? 'Accessory' : 'Clothing')
    );

    const catalogSection =
        'SHOPLANE PRODUCT CATALOG (' + catalog.length + ' products):\n' +
        productLines.join('\n');

    let userSection = '';
    if (user) {
        const userData = await buildUserContext(user._id);
        userSection =
            '\nLOGGED-IN USER: ' + user.name + ' (member since ' +
            new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) + ')' +
            '\n' + userData;
    } else {
        userSection = '\nUSER: not logged in (guest)';
    }

    return [
        'You are ShopBot, the AI shopping assistant for SHOPLANE — an online fashion store.',
        'You have real-time access to the complete product catalog and, when the user is logged in, their cart, wishlist, and order history.',
        'Use this data to give specific, accurate answers.',
        '',
        'RULES:',
        '- Answer product availability questions using the catalog below. If a product exists in the catalog it IS available for purchase.',
        '- When asked about cart, wishlist, or orders, refer to the user data section below.',
        '- For navigation questions, tell them the exact page to go to (e.g. "Go to cart.html", "Visit orders.html").',
        '- Keep responses concise and under 150 words.',
        '- Never make up products that are not in the catalog.',
        '- Payment is Cash on Delivery only. No UPI/card payments yet.',
        '- Delivery charges and coverage are not configured in this demo.',
        '',
        catalogSection,
        userSection
    ].join('\n');
}

/* ── POST /api/chatbot ── */
router.post('/', async (req, res) => {
    /* Rate limit */
    const now = Date.now();
    const clientKey = req.ip;
    const recentRequests = (requestCounts.get(clientKey) || []).filter(t => now - t < 60 * 1000);
    if (recentRequests.length >= 20) {
        return res.status(429).json({ success: false, message: 'Chat limit reached. Please try again in a minute.' });
    }
    recentRequests.push(now);
    requestCounts.set(clientKey, recentRequests);

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        return res.status(503).json({ success: false, message: 'Chat is not configured. Set GROQ_API_KEY in backend/.env.' });
    }

    /* Validate messages */
    const messages = req.body && req.body.messages;
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 40) {
        return res.status(400).json({ success: false, message: 'Invalid chat history.' });
    }
    const safeMessages = [];
    for (const message of messages) {
        if (!message || !['user', 'assistant'].includes(message.role) ||
            typeof message.content !== 'string' || !message.content.trim() ||
            message.content.length > 2000) {
            return res.status(400).json({ success: false, message: 'Invalid chat message.' });
        }
        safeMessages.push({ role: message.role, content: message.content.trim() });
    }

    /* Build context-aware system prompt */
    const user = await tryGetUser(req);
    const systemPrompt = await buildSystemPrompt(user);

    try {
        const response = await fetch(GROQ_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + apiKey
            },
            body: JSON.stringify({
                model: GROQ_MODEL,
                messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
                temperature: 0.5,
                max_tokens: 512
            })
        });

        const data = await response.json();
        if (!response.ok) {
            const groqError = data.error?.message || JSON.stringify(data) || 'Unknown error';
            console.error('Groq error (HTTP ' + response.status + '):', groqError);
            return res.status(502).json({ success: false, message: 'Chat provider could not complete the request.' });
        }

        const reply = data.choices?.[0]?.message?.content;
        if (!reply) {
            return res.status(502).json({ success: false, message: 'Chat provider returned an empty response.' });
        }
        res.json({ success: true, reply });
    } catch (err) {
        console.error('Chat request error:', err.message);
        res.status(502).json({ success: false, message: 'Could not reach the chat provider.' });
    }
});

module.exports = router;
