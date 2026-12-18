const express   = require('express');
const cors      = require('cors');
const dotenv    = require('dotenv');
const path      = require('path');
const mongoose  = require('mongoose');
const connectDB = require('./db');

dotenv.config({ path: path.resolve(__dirname, '.env') });

/* ── Connect to MongoDB ── */
connectDB();

const app = express();

/* ── Middleware ── */
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (e.g. mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        const allowed = [
            'http://localhost:5500',
            'http://127.0.0.1:5500',
            'http://localhost:8000',
            'http://127.0.0.1:8000',
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'http://localhost:5000',
            'http://127.0.0.1:5000'
        ];
        if (allowed.includes(origin)) return callback(null, true);
        // Allow any localhost port for development convenience
        if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return callback(null, true);
        callback(new Error('CORS policy: origin not allowed — ' + origin));
    },
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ── Routes ── */
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/cart',     require('./routes/cart'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/rewards',  require('./routes/rewards'));
app.use('/api/products', require('./routes/products'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/chatbot',  require('./routes/chatbot'));

/* ── Health check ── */
app.get('/api/health', (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;
    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? 'OK' : 'DEGRADED',
        database: databaseConnected ? 'connected' : 'disconnected',
        message: databaseConnected ? 'SHOPLANE API and database are running' : 'SHOPLANE API is running but MongoDB is unavailable'
    });
});

/* ── 404 ── */
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

/* ── Global error handler ── */
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is not configured. Account authentication will not work.');
}
if (!process.env.ADMIN_SECRET) {
    console.error('❌ ADMIN_SECRET is not configured. Admin API access is disabled.');
}
if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_gmail@gmail.com') {
    console.warn('⚠️  EMAIL_USER is not configured. OTP emails will only appear in server logs (dev mode).');
}
if (!process.env.GROQ_API_KEY) {
    console.warn('⚠️  GROQ_API_KEY is not configured. The chatbot feature will be unavailable.');
}
app.listen(PORT, () => {
    console.log(`✅ SHOPLANE API running on http://localhost:${PORT}`);
});
