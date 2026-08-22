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
        const [rows] = await pool.query(
            'SELECT id, meal_type, food_items, calories, log_date FROM meal_plans WHERE user_id = ? AND log_date = ? ORDER BY id ASC',
            [userId, today]
        );
        res.json({ success: true, meals: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const today = getTodayStr();
        const { mealType = 'Meal', foodItems, calories = 0 } = req.body;

        if (!foodItems) {
            return res.status(400).json({ success: false, error: 'Food items are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO meal_plans (user_id, meal_type, food_items, calories, log_date) VALUES (?, ?, ?, ?, ?)',
            [userId, mealType, foodItems, parseInt(calories), today]
        );

        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
