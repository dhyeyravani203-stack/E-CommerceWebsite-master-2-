/* ── Safe nodemailer wrapper ──────────────────────────────────────────────
   Works whether or not nodemailer is installed.
   If not installed, OTPs are printed to the server console (dev mode).
   To enable real emails:
     1. Run: npm install   (nodemailer is in package.json)
     2. Set EMAIL_USER and EMAIL_PASS in backend/.env
        EMAIL_USER=your_gmail@gmail.com
        EMAIL_PASS=your_16_char_app_password   (from Google App Passwords)
   ─────────────────────────────────────────────────────────────────────── */

let nodemailer;
try {
    nodemailer = require('nodemailer');
} catch (e) {
    nodemailer = null;
}

async function sendOtpEmail(toEmail, otp, userName) {
    const emailConfigured =
        nodemailer &&
        process.env.EMAIL_USER &&
        process.env.EMAIL_USER !== 'your_gmail@gmail.com';

    if (!emailConfigured) {
        console.log(`\n📧 [DEV] OTP for ${toEmail} → ${otp}  (email not configured)\n`);
        return { sent: false, reason: 'Email not configured' };
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: `"ShopLane" <${process.env.EMAIL_USER}>`,
        to:   toEmail,
        subject: 'Your ShopLane Password Reset OTP',
        html: `
        <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:auto;background:#f9f9f9;border-radius:12px;overflow:hidden;border:1px solid #eee;">
            <div style="background:#037a7a;padding:28px 32px;">
                <h1 style="color:#fff;margin:0;font-size:24px;letter-spacing:1px;">SHOPLANE</h1>
            </div>
            <div style="padding:32px;">
                <h2 style="margin:0 0 8px;color:#1d1d1d;">Password Reset OTP</h2>
                <p style="color:#555;margin:0 0 24px;">Hi ${userName || 'there'},<br>
                Use the code below to reset your password. It expires in <strong>10 minutes</strong>.</p>
                <div style="background:#fff;border:2px dashed #037a7a;border-radius:10px;padding:20px;text-align:center;margin-bottom:24px;">
                    <span style="font-size:36px;font-weight:800;letter-spacing:10px;color:#037a7a;">${otp}</span>
                </div>
                <p style="color:#888;font-size:13px;">If you didn't request this, you can safely ignore this email.</p>
            </div>
            <div style="background:#f0f0f0;padding:16px 32px;text-align:center;">
                <p style="color:#aaa;font-size:12px;margin:0;">© 2026 ShopLane. All rights reserved.</p>
            </div>
        </div>`
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP email sent to ${toEmail}`);
        return { sent: true };
    } catch (err) {
        console.error('❌ Email send error:', err.message);
        return { sent: false, reason: err.message };
    }
}

module.exports = { sendOtpEmail };
