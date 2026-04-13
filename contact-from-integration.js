// =============================================
//   CONTACT FORM — Frontend Integration
//   Add this to your portfolio.js
//   Replace YOUR_BACKEND_URL with your server URL
// =============================================
 
const BACKEND_URL = 'http://localhost:5000'; // Change in production
 
// ── Find or create the contact form in HTML ──
// Make sure your contact section has this form:
/*
<form id="contact-form" novalidate>
  <div class="form-group">
    <input type="text" id="cf-name" name="name" placeholder="Your Name *" required>
    <span class="form-err" id="err-name"></span>
  </div>
  <div class="form-group">
    <input type="email" id="cf-email" name="email" placeholder="Your Email *" required>
    <span class="form-err" id="err-email"></span>
  </div>
  <div class="form-group">
    <input type="text" id="cf-subject" name="subject" placeholder="Subject *" required>
    <span class="form-err" id="err-subject"></span>
  </div>
  <div class="form-group">
    <textarea id="cf-message" name="message" placeholder="Your Message *" rows="5" required></textarea>
    <span class="form-err" id="err-message"></span>
  </div>
  <button type="submit" class="btn-primary" id="cf-submit">Send Message</button>
  <div id="cf-status"></div>
</form>
*/
 
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;
 
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
 
    const btn    = document.getElementById('cf-submit');
    const status = document.getElementById('cf-status');
 
    // Clear previous errors
    ['name','email','subject','message'].forEach(f => {
      const errEl = document.getElementById('err-' + f);
      if (errEl) errEl.textContent = '';
    });
    status.textContent = '';
    status.className   = '';
 
    // Collect data
    const payload = {
      name:    document.getElementById('cf-name').value.trim(),
      email:   document.getElementById('cf-email').value.trim(),
      subject: document.getElementById('cf-subject').value.trim(),
      message: document.getElementById('cf-message').value.trim(),
    };
 
    // Loading state
    btn.disabled     = true;
    btn.textContent  = 'Sending...';
 
    try {
      const res  = await fetch(`${BACKEND_URL}/api/contact`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
 
      if (res.ok && data.success) {
        // Success
        status.textContent = data.message;
        status.className   = 'form-success';
        form.reset();
        btn.textContent = '✓ Sent!';
        setTimeout(() => {
          btn.textContent = 'Send Message';
          btn.disabled    = false;
          status.textContent = '';
        }, 4000);
 
      } else if (res.status === 422 && data.errors) {
        // Validation errors from server
        data.errors.forEach(({ field, msg }) => {
          const errEl = document.getElementById('err-' + field);
          if (errEl) errEl.textContent = msg;
        });
        btn.disabled    = false;
        btn.textContent = 'Send Message';
 
      } else {
        // Other error
        status.textContent = data.message || 'Something went wrong. Please try again.';
        status.className   = 'form-error';
        btn.disabled    = false;
        btn.textContent = 'Send Message';
      }
 
    } catch (err) {
      status.textContent = 'Network error. Is the server running?';
      status.className   = 'form-error';
      btn.disabled    = false;
      btn.textContent = 'Send Message';
    }
  });
});