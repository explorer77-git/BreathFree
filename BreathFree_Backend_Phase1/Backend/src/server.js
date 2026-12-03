
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const { connectDB } = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const assessmentRoutes = require('./routes/assessment.routes');
const sensorRoutes = require('./routes/sensor.routes');

const app = express();
const port = Number(process.env.PORT || 5000);

// Security middleware
app.disable('x-powered-by');
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// Authentication rate limiting
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'breathfree-backend',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assessments', assessmentRoutes);

// ESP32 / MAX30102 sensor route
app.use('/api/sensors', sensorRoutes);

// 404 handler — keep this AFTER all API routes
app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found.',
  });
});

// Central error handler
app.use((err, req, res, next) => {
  if (err && err.name === 'ZodError') {
    return res.status(400).json({
      message: 'Validation failed.',
      errors: err.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      })),
    });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({
      message: 'A record with the same unique value already exists.',
    });
  }

  console.error(err);

  return res.status(500).json({
    message: 'Internal server error.',
  });
});

// Start server
async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  await connectDB();

  app.listen(port, () => {
    console.log(
      `BreathFree backend running on http://localhost:${port}`
    );
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Server startup failed:', err.message);
    process.exit(1);
  });
}

module.exports = app;
