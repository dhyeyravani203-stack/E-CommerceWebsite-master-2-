const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    name:      { type: String, required: true },
    brand:     { type: String, default: '' },
    price:     { type: Number, required: true },
    preview:   { type: String, default: '' }
}, { _id: false });

const wishlistSchema = new mongoose.Schema({
    user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [wishlistItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
