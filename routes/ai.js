const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

function generateResponse(msg) {
    const lower = msg.toLowerCase();
    if (lower.includes('water') || lower.includes('hydrat')) {
        return "For optimal health, aim to drink 8-10 glasses (64-80 oz / 2000-2500 ml) of water daily. Increase intake during exercise or hot weather.";
    }
    if (lower.includes('exercise') || lower.includes('workout') || lower.includes('fitness')) {
        return "Start with 150 minutes of moderate exercise weekly. Begin with 10-15 minute walks, gradually increasing duration and strength training 2x/week.";
    }
    if (lower.includes('sleep') || lower.includes('rest') || lower.includes('tired')) {
        return "Aim for 7-9 hours of quality sleep nightly. Maintain consistent bedtime routines, avoid screens 1 hour before bed, and keep your room cool.";
    }
    if (lower.includes('stress') || lower.includes('anxiety') || lower.includes('relax')) {
        return "Try 4-7-8 deep breathing exercises, regular physical activity, and mindfulness meditation. Contact our Emergency SOS tab anytime for instant guided exercises.";
    }
    if (lower.includes('food') || lower.includes('eat') || lower.includes('nutrition') || lower.includes('diet')) {
        return "Focus on whole foods: fresh fruits, vegetables, lean proteins, and fiber-rich grains. Limit processed foods and added sugars.";
    }
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        return "Hello! I'm your Pure Path AI Health Assistant. How can I help you with your health and wellness goals today?";
    }
    return "Thank you for asking! Maintaining a balanced diet, staying hydrated, getting 7-9 hours of rest, and tracking your daily routine are key steps on your Pure Path journey. Is there a specific area you'd like to focus on?";
}

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const [rows] = await pool.query(
            'SELECT id, sender, message, created_at FROM ai_chat_history WHERE user_id = ? ORDER BY id ASC LIMIT 50',
            [userId]
        );
        res.json({ success: true, history: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ success: false, error: 'Message required' });
        }

        // Save User Message
        await pool.query(
            'INSERT INTO ai_chat_history (user_id, sender, message) VALUES (?, "user", ?)',
            [userId, message.trim()]
        );

        // Generate & Save AI Message
        const reply = generateResponse(message.trim());
        await pool.query(
            'INSERT INTO ai_chat_history (user_id, sender, message) VALUES (?, "ai", ?)',
            [userId, reply]
        );

        res.json({ success: true, userMessage: message, aiResponse: reply });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
