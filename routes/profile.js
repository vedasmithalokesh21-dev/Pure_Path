const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

// Get User Profile
router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const [users] = await pool.query(
            `SELECT u.id, u.firstName, u.lastName, u.email, u.created_at, 
                    p.phone, p.bio, p.gender, p.date_of_birth
             FROM users u 
             LEFT JOIN user_profiles p ON u.id = p.user_id 
             WHERE u.id = ?`,
            [userId]
        );

        if (users.length === 0) return res.status(404).json({ success: false, error: 'User not found' });
        res.json({ success: true, profile: users[0] });
    } catch (err) {
        console.error('Get Profile Error:', err);
        res.status(500).json({ success: false, error: 'Failed to retrieve user profile' });
    }
});

// Update Profile Info
router.put('/', [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Valid email required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: errors.array()[0].msg });
    }

    try {
        const userId = req.session.userId;
        const { firstName, lastName, email, phone = null, bio = null, gender = null, dateOfBirth = null } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        // Check email uniqueness if changed
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [normalizedEmail, userId]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, error: 'Email is already used by another account' });
        }

        await pool.query(
            'UPDATE users SET firstName = ?, lastName = ?, email = ? WHERE id = ?',
            [firstName.trim(), lastName.trim(), normalizedEmail, userId]
        );

        await pool.query(
            `INSERT INTO user_profiles (user_id, phone, bio, gender, date_of_birth) 
             VALUES (?, ?, ?, ?, ?) 
             ON DUPLICATE KEY UPDATE phone = ?, bio = ?, gender = ?, date_of_birth = ?`,
            [userId, phone, bio, gender, dateOfBirth, phone, bio, gender, dateOfBirth]
        );

        req.session.email = normalizedEmail;

        res.json({ success: true, message: 'Profile updated successfully' });
    } catch (err) {
        console.error('Update Profile Error:', err);
        res.status(500).json({ success: false, error: 'Failed to update profile' });
    }
});

// Update Password
router.put('/password', [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long'),
    body('confirmNewPassword').custom((value, { req }) => {
        if (value !== req.body.newPassword) {
            throw new Error('New passwords do not match');
        }
        return true;
    })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: errors.array()[0].msg });
    }

    try {
        const userId = req.session.userId;
        const { currentPassword, newPassword } = req.body;

        const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return res.status(404).json({ success: false, error: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) {
            return res.status(400).json({ success: false, error: 'Current password is incorrect' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 12);
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, userId]);

        res.json({ success: true, message: 'Password changed successfully' });
    } catch (err) {
        console.error('Change Password Error:', err);
        res.status(500).json({ success: false, error: 'Failed to change password' });
    }
});

module.exports = router;
