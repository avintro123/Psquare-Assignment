const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Brevo = require('@getbrevo/brevo');
const User = require('../models/User');
const Otp = require('../models/Otp');

// 1. Send OTP
router.post('/send-otp', async (req, res) => {
    const { email, name } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        // Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save to DB
        await Otp.create({ email, otp });

        // Email Configuration (Brevo)
        const apiInstance = new Brevo.TransactionalEmailsApi();
        apiInstance.setApiKey(Brevo.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY);
        const sendSmtpEmail = new Brevo.SendSmtpEmail();

        sendSmtpEmail.subject = 'Your Verification Code';
        sendSmtpEmail.htmlContent = `<html><body><h3>Hi ${name},</h3><p>Your OTP is <strong>${otp}</strong>.</p><p>It expires in 2 minutes.</p></body></html>`;
        sendSmtpEmail.sender = { "name": "Job Bank Support", "email": process.env.SENDER_EMAIL };
        sendSmtpEmail.to = [{ "email": email, "name": name }];

        try {
            await apiInstance.sendTransacEmail(sendSmtpEmail);
            res.json({ msg: 'OTP sent to email' });
        } catch (emailErr) {
            console.error('Brevo Email send failed:', emailErr);

            console.log(`[DEV MODE] OTP for ${email}: ${otp}`);
            res.json({ msg: 'OTP generated (Simulated for Dev - Email Failed)', devOtp: otp });
        }

    } catch (err) {
        console.error("Detailed Error:", err);
        res.status(500).json({ msg: 'Server Error', error: err.message, stack: err.stack });
    }
});

// 2. Verify OTP (Optional check step)
router.post('/verify-otp', async (req, res) => {
    const { email, otp } = req.body;
    try {
        const validOtp = await Otp.findOne({ email, otp });
        if (!validOtp) {
            return res.status(400).json({ msg: 'Invalid or Expired OTP' });
        }
        res.json({ msg: 'OTP Verified' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// 3. Register (Finalize)
router.post('/register', async (req, res) => {
    const { email, name, password, otp } = req.body;
    try {

        const validOtp = await Otp.findOne({ email, otp });
        if (!validOtp) {
            return res.status(400).json({ msg: 'Invalid or Expired OTP' });
        }

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        user = new User({ name, email, password });

        // Hash Password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        // Remove OTP after use
        await Otp.deleteOne({ _id: validOtp._id });

        res.json({ msg: 'User registered successfully. Please Login.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// 4. Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Return JWT
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: 36000 }, // 10 hours
            (err, token) => {
                if (err) throw err;
                res.json({ token, role: user.role });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
