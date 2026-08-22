const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const [rows] = await pool.query(
            'SELECT id, time_str AS time, task_description AS task, is_completed AS completed FROM routine_tasks WHERE user_id = ? ORDER BY id ASC',
            [userId]
        );
        res.json({ success: true, tasks: rows });
    } catch (err) {
        console.error('Get Routine Error:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch routine tasks' });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { action = 'add', time, task } = req.body;

        if (action === 'acceptDefault') {
            await pool.query('DELETE FROM routine_tasks WHERE user_id = ?', [userId]);

            const defaultTasks = [
                ["07:00", "Wake up and freshen up"],
                ["07:30", "Healthy breakfast"],
                ["08:00", "Outdoor play or morning exercise"],
                ["12:00", "Nutritious lunch"],
                ["13:00", "Quiet time or reading"],
                ["14:00", "Creative or productive activities"],
                ["17:30", "Dinner preparation"],
                ["18:30", "Family time or games"],
                ["20:00", "Bedtime story or relaxation"],
                ["20:30", "Sleep"]
            ];

            for (const item of defaultTasks) {
                await pool.query(
                    'INSERT INTO routine_tasks (user_id, time_str, task_description) VALUES (?, ?, ?)',
                    [userId, item[0], item[1]]
                );
            }
            return res.json({ success: true, message: 'Default routine loaded' });
        }

        if (action === 'reset') {
            await pool.query('DELETE FROM routine_tasks WHERE user_id = ?', [userId]);
            return res.json({ success: true, message: 'Routine cleared' });
        }

        if (!time || !task || !task.trim()) {
            return res.status(400).json({ success: false, error: 'Time and task description are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO routine_tasks (user_id, time_str, task_description) VALUES (?, ?, ?)',
            [userId, time, task.trim()]
        );

        res.json({ success: true, taskId: result.insertId });
    } catch (err) {
        console.error('Post Routine Error:', err);
        res.status(500).json({ success: false, error: 'Failed to add task' });
    }
});

// Toggle Task Completion
router.put('/toggle', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id, completed } = req.body;

        if (!id) return res.status(400).json({ success: false, error: 'Task ID required' });

        await pool.query(
            'UPDATE routine_tasks SET is_completed = ? WHERE id = ? AND user_id = ?',
            [completed ? 1 : 0, id, userId]
        );

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Failed to toggle task' });
    }
});

// Delete Task
router.delete('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { id } = req.body;

        if (!id) return res.status(400).json({ success: false, error: 'Invalid task ID' });

        await pool.query('DELETE FROM routine_tasks WHERE id = ? AND user_id = ?', [id, userId]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Failed to delete task' });
    }
});

module.exports = router;
