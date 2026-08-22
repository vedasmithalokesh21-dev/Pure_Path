const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

// Register User
router.post('/register', [
    body('fName').trim().notEmpty().withMessage('First name is required'),
    body('lName').trim().notEmpty().withMessage('Last name is required'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid email address'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('confirmPassword').custom((value, { req }) => {
        if (req.body.confirmPassword !== undefined && value !== req.body.password) {
            throw new Error('Passwords do not match');
        }
        return true;
    })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: errors.array()[0].msg });
    }

    try {
        const { fName, lName, email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, error: 'Email is already registered. Please sign in.' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const [result] = await pool.query(
            'INSERT INTO users (firstName, lastName, email, password) VALUES (?, ?, ?, ?)',
            [fName.trim(), lName.trim(), normalizedEmail, hashedPassword]
        );

        // Initialize user profile
        await pool.query('INSERT INTO user_profiles (user_id) VALUES (?) ON DUPLICATE KEY UPDATE user_id = user_id', [result.insertId]);

        // Regenerate session to prevent session fixation
        req.session.regenerate((err) => {
            if (err) return res.status(500).json({ success: false, error: 'Session creation failed' });
            req.session.userId = result.insertId;
            req.session.email = normalizedEmail;
            res.json({
                success: true,
                message: 'Registration successful',
                user: { id: result.insertId, firstName: fName.trim(), lastName: lName.trim(), email: normalizedEmail }
            });
        });
    } catch (err) {
        console.error('Registration Error:', err);
        res.status(500).json({ success: false, error: 'Registration failed due to a server error' });
    }
});

// Login User
router.post('/login', [
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: 'Invalid email or password format' });
    }

    try {
        const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
        if (users.length === 0) {
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }

        req.session.regenerate((err) => {
            if (err) return res.status(500).json({ success: false, error: 'Session creation failed' });
            req.session.userId = user.id;
            req.session.email = user.email;

            res.json({
                success: true,
                message: 'Login successful',
                user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email }
            });
        });
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ success: false, error: 'Login failed due to a server error' });
    }
});

// Get Current Logged In User
router.get('/me', requireAuth, async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, firstName, lastName, email, created_at FROM users WHERE id = ?', [req.session.userId]);
        if (users.length === 0) return res.status(404).json({ success: false, error: 'User profile not found' });
        res.json({ success: true, user: users[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Failed to fetch user' });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ success: false, error: 'Could not log out' });
        res.clearCookie('connect.sid');
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Forgot Password - Generate Reset Token
router.post('/forgot-password', [
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email address required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: 'Valid email required' });
    }

    try {
        const { email } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const [users] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
        
        // Generic response to prevent account enumeration
        if (users.length === 0) {
            return res.json({ success: true, message: 'If that email exists, a password reset link has been created.' });
        }

        const userId = users[0].id;
        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 Hour

        await pool.query('DELETE FROM password_reset_tokens WHERE user_id = ?', [userId]);
        await pool.query(
            'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
            [userId, tokenHash, expiresAt]
        );

        // Development response returning reset token
        res.json({
            success: true,
            message: 'Password reset link generated.',
            resetToken: resetToken,
            devResetUrl: `/reset-password.html?token=${resetToken}`
        });
    } catch (err) {
        console.error('Forgot Password Error:', err);
        res.status(500).json({ success: false, error: 'Server error processing password reset request' });
    }
});

// Reset Password using Token
router.post('/reset-password', [
    body('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: errors.array()[0].msg });
    }

    try {
        const { token, password } = req.body;
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

        const [tokens] = await pool.query(
            'SELECT user_id FROM password_reset_tokens WHERE token_hash = ? AND expires_at > NOW()',
            [tokenHash]
        );

        if (tokens.length === 0) {
            return res.status(400).json({ success: false, error: 'Invalid or expired password reset token' });
        }

        const userId = tokens[0].user_id;
        const hashedPassword = await bcrypt.hash(password, 12);

        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);
        await pool.query('DELETE FROM password_reset_tokens WHERE user_id = ?', [userId]);

        res.json({ success: true, message: 'Password has been reset successfully. Please log in with your new password.' });
    } catch (err) {
        console.error('Reset Password Error:', err);
        res.status(500).json({ success: false, error: 'Server error resetting password' });
    }
});

module.exports = router;
