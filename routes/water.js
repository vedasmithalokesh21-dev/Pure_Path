const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

const getTodayStr = () => new Date().toISOString().split('T')[0];

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const today = getTodayStr();
        const [rows] = await pool.query('SELECT amount_ml, goal_ml FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, today]);
        
        if (rows.length > 0) {
            res.json({ success: true, totalWater: rows[0].amount_ml, goal: rows[0].goal_ml });
        } else {
            await pool.query('INSERT INTO water_logs (user_id, amount_ml, goal_ml, log_date) VALUES (?, 0, 2000, ?)', [userId, today]);
            res.json({ success: true, totalWater: 0, goal: 2000 });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const today = getTodayStr();
        const { action, amount = 250, goal = 2000 } = req.body;

        const [rows] = await pool.query('SELECT amount_ml, goal_ml FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, today]);
        const currentAmount = rows.length > 0 ? rows[0].amount_ml : 0;
        const currentGoal = rows.length > 0 ? rows[0].goal_ml : 2000;

        let newAmount = currentAmount;
        let newGoal = currentGoal;

        if (action === 'add') {
            newAmount += parseInt(amount);
        } else if (action === 'remove') {
            newAmount = Math.max(0, newAmount - parseInt(amount));
        } else if (action === 'reset') {
            newAmount = 0;
        } else if (action === 'setGoal') {
            newGoal = parseInt(goal);
        }

        await pool.query(
            `INSERT INTO water_logs (user_id, amount_ml, goal_ml, log_date) 
             VALUES (?, ?, ?, ?) 
             ON DUPLICATE KEY UPDATE amount_ml = ?, goal_ml = ?`,
            [userId, newAmount, newGoal, today, newAmount, newGoal]
        );

        res.json({ success: true, totalWater: newAmount, goal: newGoal });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
