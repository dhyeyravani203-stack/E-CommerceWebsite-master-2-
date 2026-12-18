const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    size:      { type: String, default: '' },
    name:      { type: String, required: true },
    brand:     { type: String, default: '' },
    price:     { type: Number, required: true },
    preview:   { type: String, default: '' },
    qty:       { type: Number, default: 1 },
    status:    { type: String, enum: ['Active', 'Cancelled'], default: 'Active' }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderId:    { type: String, unique: true },
    items:      [orderItemSchema],
    total:      { type: Number, required: true },
    address:    { type: String, default: '' },
    status:     {
        type: String,
        enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Processing'
    },
    paymentMethod: { type: String, default: 'COD' }
}, { timestamps: true });

/* Auto-generate orderId before save */
orderSchema.pre('save', function (next) {
    if (!this.orderId) {
        this.orderId = 'SL' + Date.now();
    }
    next();
});

module.exports = mongoose.model('Order', orderSchema);
