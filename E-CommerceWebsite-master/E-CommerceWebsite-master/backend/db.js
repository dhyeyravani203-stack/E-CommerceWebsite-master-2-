const mongoose = require('mongoose');

const RETRY_DELAY_MS = 5000;
let retryTimer = null;
let connecting = false;

const connectDB = async () => {
    if (connecting || mongoose.connection.readyState === 1) return;

    connecting = true;
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            maxPoolSize: 5
        });
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    } catch (err) {
        console.error('❌ MongoDB connection error:', err.message);
        console.warn(`⚠️ Retrying MongoDB connection in ${RETRY_DELAY_MS / 1000} seconds.`);
        if (!retryTimer) {
            retryTimer = setTimeout(() => {
                retryTimer = null;
                connectDB();
            }, RETRY_DELAY_MS);
            if (typeof retryTimer.unref === 'function') retryTimer.unref();
        }
    } finally {
        connecting = false;
    }
};

module.exports = connectDB;
