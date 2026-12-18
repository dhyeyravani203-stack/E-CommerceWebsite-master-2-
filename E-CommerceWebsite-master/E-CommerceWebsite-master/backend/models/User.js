const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const rewardHistorySchema = new mongoose.Schema({
    pts:       { type: Number, required: true },
    reason:    { type: String, required: true },
    orderId:   { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile:   { type: String, default: '' },
    password: { type: String, required: true, minlength: 6 },
    dob:      { type: String, default: '' },
    address:  { type: String, default: '' },
    avatar:   { type: String, default: '' },
    rewardsPoints: { type: Number, default: 0 },
    rewardsWelcomeBonusGranted: { type: Boolean, default: false },
    rewardsProcessedOrderIds: { type: [String], default: [] },
    rewardsHistory: { type: [rewardHistorySchema], default: [] },
    resetOtp:        { type: String, default: null },
    resetOtpExpiry:  { type: Date,   default: null }
}, { timestamps: true });

/* Hash password before save */
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

/* Compare password */
userSchema.methods.matchPassword = async function (entered) {
    return bcrypt.compare(entered, this.password);
};

/* Return safe user object (no password) */
userSchema.methods.toSafeObject = function () {
    return {
        id:            this._id,
        name:          this.name,
        email:         this.email,
        mobile:        this.mobile,
        dob:           this.dob,
        address:       this.address,
        avatar:        this.avatar,
        rewardsPoints: this.rewardsPoints || 0,
        createdAt:     this.createdAt
    };
};

module.exports = mongoose.model('User', userSchema);
