const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const authRoutes = require('./routes/auth.routes');
const featuresRoutes = require('./routes/features.routes');
const focusRoutes = require('./routes/focus.routes');
const tasksRoutes = require('./routes/tasks.routes');
const habitsRoutes = require('./routes/habits.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const distractionRoutes = require('./routes/distraction.routes');
const gamificationRoutes = require('./routes/gamification.routes');
const profileRoutes = require('./routes/profile.routes');
const { errorHandler } = require('./middleware/error.middleware');
const { connectDB } = require('./config/db');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
// make sure JSON parser is enabled before routes
app.use(express.json());

connectDB();


app.use('/api/auth', authRoutes);
app.use('/api/features', featuresRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/habits', habitsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/distractions', distractionRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/profile', profileRoutes);

app.get('/', (req, res) => res.json({ ok: true, message: 'FocusFlick API' }));

app.use(errorHandler);

module.exports = app;