// =============================================
//   Email Service using Nodemailer + Gmail
// =============================================
const nodemailer = require('nodemailer');
 
// Create transporter
function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}
 
// ── Send notification email to Tejas ─────────
async function sendNotificationEmail(message) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️  Email credentials not set. Skipping email send.');
    return false;
  }
 
  const transporter = createTransporter();
 
  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: 'Segoe UI', sans-serif; background: #f4f7fb; margin: 0; padding: 20px; }
      .card { max-width: 580px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
      .header { background: linear-gradient(135deg, #050a12, #0f1a2e); padding: 28px 32px; }
      .header h1 { color: #00f5ff; font-size: 1.4rem; margin: 0; }
      .header p { color: #7a9bb5; font-size: 0.85rem; margin: 4px 0 0; }
      .body { padding: 28px 32px; }
      .field { margin-bottom: 20px; }
      .field-label { font-size: 0.72rem; font-weight: 600; color: #7a9bb5; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 6px; }
      .field-value { font-size: 1rem; color: #1a2a3a; line-height: 1.6; }
      .message-box { background: #f8fafc; border-left: 3px solid #00f5ff; border-radius: 0 8px 8px 0; padding: 16px; margin-top: 6px; }
      .footer { padding: 16px 32px; background: #f8fafc; border-top: 1px solid #eef2f7; font-size: 0.78rem; color: #aab8c8; }
      .badge { display: inline-block; background: #e8fffe; color: #00a8b5; font-size: 0.72rem; padding: 3px 10px; border-radius: 20px; font-weight: 600; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="header">
        <h1>📨 New Portfolio Message</h1>
        <p>${new Date(message.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
      </div>
      <div class="body">
        <div class="field">
          <div class="field-label">From</div>
          <div class="field-value"><strong>${message.name}</strong> <span class="badge">New</span></div>
        </div>
        <div class="field">
          <div class="field-label">Email</div>
          <div class="field-value"><a href="mailto:${message.email}" style="color:#00a8b5;">${message.email}</a></div>
        </div>
        <div class="field">
          <div class="field-label">Subject</div>
          <div class="field-value">${message.subject}</div>
        </div>
        <div class="field">
          <div class="field-label">Message</div>
          <div class="message-box">${message.message.replace(/\n/g, '<br>')}</div>
        </div>
      </div>
      <div class="footer">
        Sent via Tejas Kothe's Portfolio Contact Form · Message ID: ${message.id}
      </div>
    </div>
  </body>
  </html>`;
 
  await transporter.sendMail({
    from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO || process.env.EMAIL_USER,
    subject: `📩 New Message from ${message.name}: ${message.subject}`,
    html,
    replyTo: message.email,
  });
 
  return true;
}
 
// ── Send auto-reply to sender ─────────────────
async function sendAutoReply(message) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return false;
 
  const transporter = createTransporter();
 
  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: 'Segoe UI', sans-serif; background: #f4f7fb; margin: 0; padding: 20px; }
      .card { max-width: 560px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
      .header { background: linear-gradient(135deg, #050a12, #0f1a2e); padding: 28px 32px; text-align: center; }
      .logo { font-size: 2rem; font-weight: 800; color: #00f5ff; letter-spacing: -1px; }
      .header p { color: #7a9bb5; font-size: 0.85rem; margin: 6px 0 0; }
      .body { padding: 32px; text-align: center; }
      .body h2 { color: #1a2a3a; font-size: 1.3rem; margin-bottom: 12px; }
      .body p { color: #5a7a95; font-size: 0.95rem; line-height: 1.8; margin-bottom: 16px; }
      .highlight { color: #00a8b5; font-weight: 600; }
      .divider { height: 1px; background: #eef2f7; margin: 24px 0; }
      .links { display: flex; justify-content: center; gap: 16px; }
      .link-btn { display: inline-block; padding: 8px 20px; border: 1px solid #00f5ff; color: #00a8b5; border-radius: 50px; font-size: 0.82rem; text-decoration: none; }
      .footer { padding: 16px 32px; background: #f8fafc; border-top: 1px solid #eef2f7; font-size: 0.75rem; color: #aab8c8; text-align: center; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="header">
        <div class="logo">TK.</div>
        <p>Tejas Kothe — Frontend Developer & AIML Engineer</p>
      </div>
      <div class="body">
        <h2>Hey ${message.name}! 👋</h2>
        <p>Thanks for reaching out. I've received your message and will get back to you as soon as possible — usually within <span class="highlight">24–48 hours</span>.</p>
        <p>In the meantime, feel free to check out my work or connect with me below.</p>
        <div class="divider"></div>
        <div class="links">
          <a href="https://github.com/tejaskothe8" class="link-btn">GitHub</a>
          <a href="https://linkedin.com" class="link-btn">LinkedIn</a>
        </div>
      </div>
      <div class="footer">
        You're receiving this because you submitted the contact form at tejaskothe.dev
      </div>
    </div>
  </body>
  </html>`;
 
  await transporter.sendMail({
    from: `"Tejas Kothe" <${process.env.EMAIL_USER}>`,
    to: message.email,
    subject: `Got your message, ${message.name}! ✅`,
    html,
  });
 
  return true;
}
 
module.exports = { sendNotificationEmail, sendAutoReply };