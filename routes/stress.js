const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

const getTodayStr = () => new Date().toISOString().split('T')[0];

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const [rows] = await pool.query(
            'SELECT id, stress_level, mood, triggers, notes, log_date, created_at FROM stress_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
            [userId]
        );
        res.json({ success: true, stressLogs: rows });
    } catch (err) {
        console.error('Get Stress Logs Error:', err);
        res.status(500).json({ success: false, error: 'Failed to retrieve stress logs' });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const today = getTodayStr();
        const { stressLevel = 5, mood = 'Neutral', triggers = '', notes = '' } = req.body;

        const level = Math.min(10, Math.max(1, parseInt(stressLevel) || 5));

        const [result] = await pool.query(
            'INSERT INTO stress_logs (user_id, stress_level, mood, triggers, notes, log_date) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, level, mood.trim(), triggers.trim(), notes.trim(), today]
        );

        res.json({ success: true, message: 'Stress log recorded successfully', id: result.insertId });
    } catch (err) {
        console.error('Post Stress Log Error:', err);
        res.status(500).json({ success: false, error: 'Failed to record stress log' });
    }
});

module.exports = router;
