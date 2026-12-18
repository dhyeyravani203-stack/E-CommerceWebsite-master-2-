const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    size:      { type: String, default: '' },
    name:      { type: String, required: true },
    brand:     { type: String, default: '' },
    price:     { type: Number, required: true },
    preview:   { type: String, default: '' },
    qty:       { type: Number, default: 1, min: 1 }
}, { _id: false });

const cartSchema = new mongoose.Schema({
    user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema]
}, { timestamps: true });

/* Total helper */
cartSchema.virtual('total').get(function () {
    return this.items.reduce((sum, item) => sum + item.price * item.qty, 0);
});

module.exports = mongoose.model('Cart', cartSchema);
