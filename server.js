


// =============================================
//   TEJAS KOTHE — PORTFOLIO BACKEND SERVER
// =============================================
require('dotenv').config();
 
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const path       = require('path');
const rateLimit  = require('express-rate-limit');
 
const contactRoutes = require('./routes/contact');
const adminRoutes   = require('./routes/admin');
 
const app  = express();
const PORT = process.env.PORT || 5000;
 
// ── Security headers ──────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // allow admin panel inline styles
}));
 
// ── CORS ──────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://127.0.0.1:5500',   // Live Server (VS Code)
  'http://localhost:5500',
  'http://127.0.0.1:3000',
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('CORS: Origin not allowed'));
  },
  methods: ['GET', 'POST'],
  credentials: true,
}));
 
// ── Body parsers ──────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
 
// ── Global rate limiter ───────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});
app.use(globalLimiter);
 
// ── Request logger (dev) ──────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
  });
}
 
// ── Static admin panel ────────────────────────
app.use('/admin', express.static(path.join(__dirname, 'public')));
 
// ── API Routes ────────────────────────────────
app.use('/api/contact', contactRoutes);
app.use('/api/admin',   adminRoutes);
 
// ── Health check ──────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: '✅ Tejas Portfolio API is running',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});
 
// ── 404 handler ───────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});
 
// ── Global error handler ──────────────────────
app.use((err, _req, res, _next) => {
  console.error('❌ Server Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Something went wrong on the server.'
      : err.message,
  });
});
 
// ── Start ─────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log(`║  🚀 Portfolio Backend Running           ║`);
  console.log(`║  http://localhost:${PORT}                  ║`);
  console.log(`║  Admin Panel: http://localhost:${PORT}/admin ║`);
  console.log('╚════════════════════════════════════════╝\n');
});