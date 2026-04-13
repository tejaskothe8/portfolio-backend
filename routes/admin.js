// =============================================
//   /api/admin  — Password-protected Admin API
// =============================================
const express = require('express');
const { readMessages, getStats, markRead, deleteMessage } = require('../middleware/db');
 
const router = express.Router();
 
// ── Simple password middleware ────────────────
function adminAuth(req, res, next) {
  const password = req.headers['x-admin-password'] || req.query.password;
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Wrong admin password.' });
  }
  next();
}
 
// ── GET /api/admin/stats ──────────────────────
router.get('/stats', adminAuth, (_req, res) => {
  res.json({ success: true, data: getStats() });
});
 
// ── GET /api/admin/messages ───────────────────
router.get('/messages', adminAuth, (req, res) => {
  let messages = readMessages();
 
  // Filter: unread only
  if (req.query.unread === 'true') {
    messages = messages.filter(m => !m.read);
  }
 
  // Search
  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    messages = messages.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  }
 
  res.json({ success: true, count: messages.length, data: messages });
});
 
// ── PATCH /api/admin/messages/:id/read ────────
router.patch('/messages/:id/read', adminAuth, (req, res) => {
  const updated = markRead(req.params.id);
  if (!updated) return res.status(404).json({ success: false, message: 'Message not found.' });
  res.json({ success: true, message: 'Marked as read.', data: updated });
});
 
// ── DELETE /api/admin/messages/:id ───────────
router.delete('/messages/:id', adminAuth, (req, res) => {
  const deleted = deleteMessage(req.params.id);
  if (!deleted) return res.status(404).json({ success: false, message: 'Message not found.' });
  res.json({ success: true, message: 'Message deleted.' });
});
 
module.exports = router;