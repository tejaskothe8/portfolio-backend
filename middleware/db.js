


// =============================================
//   Simple JSON file-based data store
//   No database setup needed!
// =============================================
const fs   = require('fs');
const path = require('path');
 
const DB_FILE = path.join(__dirname, '..', 'data', 'messages.json');
 
// Ensure data directory and file exist
function ensureDB() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir))  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
}
 
// Read all messages
function readMessages() {
  ensureDB();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return [];
  }
}
 
// Write messages array
function writeMessages(messages) {
  ensureDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(messages, null, 2));
}
 
// Save a new message
function saveMessage(msg) {
  const messages = readMessages();
  messages.unshift(msg); // newest first
  writeMessages(messages);
  return msg;
}
 
// Get stats
function getStats() {
  const messages = readMessages();
  const total    = messages.length;
  const unread   = messages.filter(m => !m.read).length;
  const today    = new Date().toDateString();
  const todayCount = messages.filter(m => new Date(m.createdAt).toDateString() === today).length;
  return { total, unread, todayCount };
}
 
// Mark message as read
function markRead(id) {
  const messages = readMessages();
  const idx = messages.findIndex(m => m.id === id);
  if (idx === -1) return null;
  messages[idx].read = true;
  writeMessages(messages);
  return messages[idx];
}
 
// Delete message
function deleteMessage(id) {
  const messages = readMessages();
  const filtered = messages.filter(m => m.id !== id);
  if (filtered.length === messages.length) return false;
  writeMessages(filtered);
  return true;
}
 
module.exports = { readMessages, saveMessage, getStats, markRead, deleteMessage };