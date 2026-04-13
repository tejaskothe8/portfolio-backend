🚀 Tejas Kothe — Portfolio Backend
Full Node.js/Express backend for the portfolio website.

📁 Folder Structure
portfolio-backend/
├── server.js                    ← Main server entry point
├── package.json
├── .env.example                 ← Copy to .env and fill values
├── contact-form-integration.js  ← Add this code to your portfolio.js
├── routes/
│   ├── contact.js               ← POST /api/contact
│   └── admin.js                 ← GET/PATCH/DELETE /api/admin/*
├── middleware/
│   ├── db.js                    ← JSON file-based message storage
│   └── mailer.js                ← Nodemailer (Gmail) email service
├── data/
│   └── messages.json            ← Auto-created, stores all messages
└── public/
    └── index.html               ← Admin panel UI

⚡ Setup — Step by Step
1. Install dependencies
bashcd portfolio-backend
npm install
2. Setup environment variables
bashcp .env.example .env
Open .env and fill in:
EMAIL_USER=tejaskothe8@gmail.com
EMAIL_PASS=your_gmail_app_password   ← See below
EMAIL_TO=tejaskothe8@gmail.com
ADMIN_PASSWORD=your_strong_password
PORT=5000
3. Get Gmail App Password

Go to myaccount.google.com
Security → Enable 2-Step Verification
Search "App Passwords" → Create one for "Mail"
Copy the 16-character password → paste in EMAIL_PASS

4. Start the server
bash# Development (auto-restart on changes)
npm run dev

# Production
npm start

🌐 API Endpoints
MethodEndpointDescriptionPOST/api/contactSubmit contact formGET/api/healthServer health checkGET/api/admin/statsMessage stats (auth required)GET/api/admin/messagesAll messages (auth required)GET/api/admin/messages?unread=trueUnread onlyGET/api/admin/messages?search=querySearch messagesPATCH/api/admin/messages/:id/readMark as readDELETE/api/admin/messages/:idDelete message
Auth Header for Admin routes:
x-admin-password: your_admin_password

🔗 Integrate Contact Form in Portfolio

Add a <form id="contact-form"> to your contact section (see comments in contact-form-integration.js)
Copy the code from contact-form-integration.js into your portfolio.js
Change BACKEND_URL to your server URL

Add these CSS styles to your portfolio.css:
css.form-group { margin-bottom: 1rem; }
.form-group input,
.form-group textarea {
  width: 100%;
  background: var(--card-bg);
  border: 1px solid var(--border);
  color: var(--text);
  padding: .85rem 1rem;
  border-radius: 10px;
  font-size: .95rem;
  outline: none;
  transition: border-color .2s;
  font-family: inherit;
  resize: vertical;
}
.form-group input:focus,
.form-group textarea:focus { border-color: var(--cyan); }
.form-err { display: block; color: #ff4d6d; font-size: .78rem; margin-top: .3rem; }
.form-success { color: #00e096; font-size: .9rem; margin-top: .8rem; }
.form-error   { color: #ff4d6d; font-size: .9rem; margin-top: .8rem; }

🛡️ Admin Panel
Visit: http://localhost:5000/admin
Features:

🔐 Password-protected login
📊 Stats (total, unread, today)
📋 View all messages
🔍 Search & filter
✅ Mark as read
🗑️ Delete messages
↩️ Quick reply via email client


🌍 Deploy to Production
Option A: Railway (Free & Easy)

Push your code to GitHub
Go to railway.app → New Project → Deploy from GitHub
Add environment variables in Railway dashboard
Done! Railway gives you a public URL.

Option B: Render (Free)

Push to GitHub
render.com → New Web Service
Build command: npm install
Start command: npm start
Add env variables → Deploy

Option C: VPS (DigitalOcean/AWS)
bashnpm install pm2 -g
pm2 start server.js --name portfolio-api
pm2 save
pm2 startup

📝 Notes

Messages are stored in data/messages.json — no database needed!
Rate limiting: max 5 contact form submissions per IP per 15 minutes
Auto-reply email sent to sender after successful submission
Notification email sent to you (Tejas) for every new message