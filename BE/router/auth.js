const express = require('express');
const router = express.Router()
const argon2 = require('argon2');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const verifyToken = require('../middleware/auth');

// @route GET api/auth
// @desc Check if user is logged in
// @access Private
router.get('/', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) return res.status(400).json({ success: false, message: 'User not found' });
        res.json({ success: true, user });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Generate OTP function
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// @route Post api/auth/register
// @desc Register user
// @access Public
router.post('/register',async(req,res) => {
    const {username, password, email} = req.body
    // Simple validation
    if(!username || !password || !email){
        return res.status(400).json({success: false, message: 'Missing username, password and/or email'})
    }

    try {
        // Check for existing user 
        const user = await User.findOne({username})
        if(user) 
            return res.status(400).json({success: false, message: 'Username already taken'})
        
        const userEmail = await User.findOne({email})
        if(userEmail)
            return res.status(400).json({success: false, message: 'Email already registered'})

        // All good
        const hashedPassword = await argon2.hash(password)
        const otp = generateOTP();
        const otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes

        const newUser = new User({
            username, 
            password: hashedPassword, 
            email,
            otp,
            otpExpires
        })
        await newUser.save()

        // Send OTP via email
        try {
            await sendEmail({
                email: newUser.email,
                subject: 'Your OTP Code',
                message: `Your OTP code is ${otp}. It expires in 5 minutes.`
            });
        } catch (emailError) {
            console.log(emailError);
            // Consider deleting the user if email fails, or just let them retry
             return res.status(500).json({success: false, message: 'User created but failed to send OTP'})
        }

        res.json({success:true , message: 'User created successfully. OTP sent to email.', email: newUser.email})
    }
    catch (error) {
        console.log(error)
        res.status(500).json({success: false,message: 'Internal server error'})
    }
})

// @route Post api/auth/login
// @desc Login user
// @access Public
router.post('/login', async (req,res) => {
    const {username,password} = req.body
    // Simple validation
      if(!username || !password) {
        return res.status(400).json({success: false, message: 'Missing username and/or password'})
    }
    try {
        // Check for existing user
        const user = await User.findOne({username})
        if(!user)
            return res.status(400).json({success: false, message: 'Incorrect username or password'})
        
        // Username found
        const passwordValid = await argon2.verify(user.password,password)
        if(!passwordValid)
            return res.status(400).json({success: false, message: 'Incorrect username or password'})
        
        // Generate and send OTP
        const otp = generateOTP();
        user.otp = otp;
        user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes
        await user.save();

        try {
            await sendEmail({
                email: user.email,
                subject: 'Your Login OTP Code',
                message: `Your OTP code is ${otp}. It expires in 5 minutes.`
            });
        } catch (emailError) {
            console.log(emailError);
            return res.status(500).json({success: false, message: 'Failed to send OTP'})
        }

        res.json({success:true , message: 'OTP sent to email. Please verify.', email: user.email})

    } catch(error) {
        console.log(error)
        res.status(500).json({success: false,message: 'Internal server error'})
    }
})

// @route Post api/auth/verify-otp
// @desc Verify OTP and return token
// @access Public
router.post('/verify-otp', async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ success: false, message: 'Missing email or OTP' });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }

        if (user.otp !== otp || user.otpExpires < Date.now()) {
            return res.status(400).json({ success: false, message: 'Mã OTP không hợp lệ hoặc đã hết hạn' });
        }

        // OTP valid
        user.otp = undefined;
        user.otpExpires = undefined;
        user.isVerified = true;
        await user.save();

        // Return token
        const accessToken = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET);
        res.json({ success: true, message: 'OTP verified successfully', accessToken });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;

// @route Post api/auth/resend-otp
// @desc Resend OTP
// @access Public
router.post('/resend-otp', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: 'Missing email' });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }

        const otp = generateOTP();
        user.otp = otp;
        user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes
        await user.save();

        try {
            await sendEmail({
                email: user.email,
                subject: 'Resend OTP Code',
                message: `Your new OTP code is ${otp}. It expires in 5 minutes.`
            });
        } catch (emailError) {
            console.log(emailError);
            return res.status(500).json({ success: false, message: 'Failed to send OTP' });
        }

        res.json({ success: true, message: 'OTP resent successfully' });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// @route Post api/auth/forgot-password
// @desc Request password reset
// @access Public
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: 'Missing email' });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }

        const otp = generateOTP();
        user.otp = otp;
        user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes
        await user.save();

        try {
            await sendEmail({
                email: user.email,
                subject: 'Password Reset OTP',
                message: `Your OTP code for password reset is ${otp}. It expires in 5 minutes.`
            });
        } catch (emailError) {
            console.log(emailError);
            return res.status(500).json({ success: false, message: 'Failed to send OTP' });
        }

        res.json({ success: true, message: 'OTP sent to email for password reset' });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// @route Post api/auth/reset-password
// @desc Reset password using OTP
// @access Public
router.post('/reset-password', async (req, res) => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.status(400).json({ success: false, message: 'Missing email, OTP, or new password' });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }

        if (user.otp !== otp || user.otpExpires < Date.now()) {
            return res.status(400).json({ success: false, message: 'Mã OTP không hợp lệ hoặc đã hết hạn' });
        }

        // OTP valid, reset password
        const hashedPassword = await argon2.hash(newPassword);
        user.password = hashedPassword;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        res.json({ success: true, message: 'Password reset successfully. You can now login.' });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;