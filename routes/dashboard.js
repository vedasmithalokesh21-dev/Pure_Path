const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

const getTodayStr = () => new Date().toISOString().split('T')[0];

router.get('/stats', async (req, res) => {
    try {
        const userId = req.session.userId;
        const today = getTodayStr();

        // 1. User Info
        const [users] = await pool.query('SELECT firstName, lastName, email FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return res.status(404).json({ success: false, error: 'User not found' });

        // 2. Water Stats
        const [waterRows] = await pool.query('SELECT amount_ml, goal_ml FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, today]);
        const water = waterRows.length > 0 ? waterRows[0] : { amount_ml: 0, goal_ml: 2000 };

        // 3. Sleep Stats
        const [sleepRows] = await pool.query(
            'SELECT duration_minutes, quality_score, bedtime, wake_time FROM sleep_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
            [userId]
        );
        const latestSleep = sleepRows.length > 0 ? sleepRows[0] : null;

        // 4. Routine Stats
        const [routineRows] = await pool.query(
            'SELECT COUNT(*) AS total, SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) AS completed FROM routine_tasks WHERE user_id = ?',
            [userId]
        );
        const routineStats = {
            total: routineRows[0].total || 0,
            completed: routineRows[0].completed || 0,
            percentage: routineRows[0].total > 0 ? Math.round((routineRows[0].completed / routineRows[0].total) * 100) : 0
        };

        // 5. Meal Stats
        const [mealRows] = await pool.query(
            'SELECT SUM(calories) AS total_calories, COUNT(*) as meal_count FROM meal_plans WHERE user_id = ? AND log_date = ?',
            [userId, today]
        );
        const mealStats = {
            totalCalories: mealRows[0].total_calories || 0,
            mealCount: mealRows[0].meal_count || 0
        };

        // 6. Stress Stats
        const [stressRows] = await pool.query(
            'SELECT stress_level, mood FROM stress_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
            [userId]
        );
        const latestStress = stressRows.length > 0 ? stressRows[0] : { stress_level: 5, mood: 'Neutral' };

        // 7. Emergency Contacts Count
        const [emergencyRows] = await pool.query('SELECT COUNT(*) AS contact_count FROM emergency_contacts WHERE user_id = ?', [userId]);

        // 8. AI Messages Count
        const [aiRows] = await pool.query('SELECT COUNT(*) AS chat_count FROM ai_chat_history WHERE user_id = ?', [userId]);

        res.json({
            success: true,
            user: users[0],
            stats: {
                water,
                latestSleep,
                routine: routineStats,
                meals: mealStats,
                stress: latestStress,
                emergencyContactsCount: emergencyRows[0].contact_count || 0,
                aiChatCount: aiRows[0].chat_count || 0
            }
        });
    } catch (err) {
        console.error('Dashboard Stats Error:', err);
        res.status(500).json({ success: false, error: 'Failed to compute dashboard statistics' });
    }
});

module.exports = router;
