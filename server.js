const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { initDatabase } = require('./config/db');

// Route Imports
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const dashboardRoutes = require('./routes/dashboard');
const waterRoutes = require('./routes/water');
const sleepRoutes = require('./routes/sleep');
const routineRoutes = require('./routes/routine');
const emergencyRoutes = require('./routes/emergency');
const mealRoutes = require('./routes/meal');
const stressRoutes = require('./routes/stress');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Headers (Helmet)
app.use(helmet({
    contentSecurityPolicy: false, // Enable inline styles/scripts for custom HTML templates
    crossOriginEmbedderPolicy: false
}));

// Rate Limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 Minutes
    max: 20, // 20 Requests per IP
    message: { success: false, error: 'Too many authentication attempts. Please try again in 15 minutes.' }
});

const generalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    message: { success: false, error: 'Rate limit exceeded. Please slow down.' }
});

// Middleware
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express Session Configuration
app.use(session({
    name: 'purepath_sid',
    secret: process.env.SESSION_SECRET || 'pure_path_secure_session_secret_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 Hours
    }
}));

// Apply Rate Limiters
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/', generalApiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/water', waterRoutes);
app.use('/api/sleep', sleepRoutes);
app.use('/api/routine', routineRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/meal', mealRoutes);
app.use('/api/stress', stressRoutes);
app.use('/api/ai', aiRoutes);

// Serve Static Frontend Assets
app.use(express.static(__dirname));
app.use('/pages', express.static(path.join(__dirname, 'pages')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Direct HTML Route Navigation
app.get('/dashboard', (req, res) => {
    if (!req.session.userId) return res.redirect('/login.html');
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// Global 404 Handler for APIs
app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, error: 'API endpoint not found' });
});

// Initialize MySQL Database & Start Server
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`\n==================================================`);
        console.log(`🚀 Pure Path Full-Stack Server running at: http://localhost:${PORT}`);
        console.log(`💾 Connected directly to MySQL Database`);
        console.log(`🛡️  Security Headers & Rate Limiting Enabled`);
        console.log(`==================================================\n`);
    });
}).catch(err => {
    console.error('Failed to start server:', err);
});
