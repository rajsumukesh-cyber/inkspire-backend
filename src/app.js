const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// --- 1. GLOBAL MIDDLEWARE ---
// Enable CORS for all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Simple concise request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    }
  });
  next();
});

// --- 2. API STATUS & HEALTH CHECK ---
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'InkSpire Blog REST API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Documentation / Index
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to InkSpire REST API Server',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        profile: 'GET /api/auth/me',
        demoUsers: 'GET /api/auth/demo-users'
      },
      posts: {
        list: 'GET /api/posts',
        detail: 'GET /api/posts/:id',
        create: 'POST /api/posts (Protected)',
        update: 'PUT /api/posts/:id (Protected)',
        delete: 'DELETE /api/posts/:id (Protected)',
        like: 'POST /api/posts/:id/like',
        comment: 'POST /api/posts/:id/comments'
      },
      dashboard: {
        metrics: 'GET /api/dashboard/metrics (Protected)'
      },
      health: 'GET /api/health'
    }
  });
});

// --- 3. MOUNT API ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/dashboard', dashboardRoutes);

// --- 4. STATIC FRONTEND SERVING (OPTIONAL DUAL-HOSTING) ---
const frontendDir = path.resolve(__dirname, '../../frontend application');
if (fs.existsSync(frontendDir)) {
  app.use(express.static(frontendDir));
}

// --- 5. ERROR HANDLING MIDDLEWARE ---
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
