const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const [rows] = await pool.query(
            `SELECT id, bedtime, wake_time, duration_minutes, quality_score, notes, log_date, created_at 
             FROM sleep_logs 
             WHERE user_id = ? 
             ORDER BY created_at DESC LIMIT 30`,
            [userId]
        );
        res.json({ success: true, sleepLogs: rows });
    } catch (err) {
        console.error('Get Sleep Logs Error:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch sleep records' });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { bedtime, wakeTime, qualityScore = 5, notes = '' } = req.body;

        if (!bedtime || !wakeTime) {
            return res.status(400).json({ success: false, error: 'Bedtime and Wake time are required.' });
        }

        const bedDate = new Date(bedtime);
        let wakeDate = new Date(wakeTime);

        if (isNaN(bedDate.getTime()) || isNaN(wakeDate.getTime())) {
            return res.status(400).json({ success: false, error: 'Invalid date format' });
        }

        if (wakeDate <= bedDate) {
            wakeDate.setDate(wakeDate.getDate() + 1);
        }

        const durationMinutes = Math.round((wakeDate - bedDate) / (1000 * 60));
        const logDate = wakeDate.toISOString().split('T')[0];

        const [result] = await pool.query(
            `INSERT INTO sleep_logs (user_id, bedtime, wake_time, duration_minutes, quality_score, notes, log_date) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, bedtime, wakeTime, durationMinutes, Math.min(10, Math.max(1, parseInt(qualityScore) || 5)), notes.trim(), logDate]
        );

        res.json({
            success: true,
            message: 'Sleep log saved successfully',
            log: {
                id: result.insertId,
                durationMinutes,
                logDate
            }
        });
    } catch (err) {
        console.error('Post Sleep Log Error:', err);
        res.status(500).json({ success: false, error: 'Failed to save sleep log' });
    }
});

module.exports = router;
