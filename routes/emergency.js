const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const [rows] = await pool.query(
            'SELECT id, contact_name AS name, phone_number AS phone, relationship AS relation FROM emergency_contacts WHERE user_id = ? ORDER BY id DESC',
            [userId]
        );
        res.json({ success: true, contacts: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { action = 'add', name, phone, relation = 'Family', contactsNotified = 0 } = req.body;

        if (action === 'triggerSOS') {
            await pool.query(
                'INSERT INTO emergency_logs (user_id, contacts_notified) VALUES (?, ?)',
                [userId, contactsNotified]
            );
            return res.json({ success: true, message: 'Emergency alert logged' });
        }

        if (!name || !phone) {
            return res.status(400).json({ success: false, error: 'Name and phone required' });
        }

        const [result] = await pool.query(
            'INSERT INTO emergency_contacts (user_id, contact_name, phone_number, relationship) VALUES (?, ?, ?, ?)',
            [userId, name, phone, relation]
        );

        res.json({
            success: true,
            contact: { id: result.insertId, name, phone, relation }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.delete('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.body;

        if (!id) return res.status(400).json({ success: false, error: 'Invalid contact ID' });

        await pool.query('DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?', [id, userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
