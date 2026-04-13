// =============================================
//   POST /api/contact  — Contact Form Handler
// =============================================
const express   = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
 
const { saveMessage }          = require('../middleware/db');
const { sendNotificationEmail, sendAutoReply } = require('../middleware/mailer');
 
const router = express.Router();
 
// Strict rate limit for contact form (5 per 15 min per IP)
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: 'Too many messages sent. Please wait 15 minutes before trying again.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
 
// Input validation rules
const validateContact = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters.'),
 
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
 
  body('subject')
    .trim()
    .notEmpty().withMessage('Subject is required.')
    .isLength({ min: 3, max: 120 }).withMessage('Subject must be 3–120 characters.'),
 
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required.')
    .isLength({ min: 10, max: 2000 }).withMessage('Message must be 10–2000 characters.'),
];
 
// ── POST /api/contact ─────────────────────────
router.post('/', contactLimiter, validateContact, async (req, res) => {
  // Validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map(e => ({ field: e.path, msg: e.msg })),
    });
  }
 
  const { name, email, subject, message } = req.body;
 
  // Build message object
  const newMessage = {
    id:        uuidv4(),
    name:      name.trim(),
    email:     email.trim().toLowerCase(),
    subject:   subject.trim(),
    message:   message.trim(),
    ip:        req.ip,
    read:      false,
    createdAt: new Date().toISOString(),
  };
 
  try {
    // Save to local JSON store
    saveMessage(newMessage);
    console.log(`✉️  New message from ${name} <${email}>`);
 
    // Send emails (non-blocking — don't fail if email fails)
    Promise.allSettled([
      sendNotificationEmail(newMessage),
      sendAutoReply(newMessage),
    ]).then(results => {
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          console.warn(`⚠️  Email ${i === 0 ? 'notification' : 'auto-reply'} failed:`, r.reason?.message);
        }
      });
    });
 
    return res.status(201).json({
      success: true,
      message: `Thanks ${name}! Your message has been received. I'll reply within 24–48 hours.`,
      id: newMessage.id,
    });
 
  } catch (err) {
    console.error('❌ Contact handler error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.',
    });
  }
});
 
// ── GET /api/contact/health ───────────────────
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Contact route is live ✅' });
});
 
module.exports = router;