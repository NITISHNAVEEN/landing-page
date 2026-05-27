# Shungite India — Landing Page & Backend

A complete product landing page with user authentication, MongoDB database, and 3-trigger SMTP email automation.

---

## Project Structure

```
shungite-store/
├── public/
│   └── index.html          ← The full landing page (HTML/CSS/JS)
├── server/
│   ├── index.js            ← Express server (all API routes)
│   ├── emailService.js     ← 3 email templates + Nodemailer
│   └── models/
│       └── User.js         ← Mongoose user model
├── package.json
├── .env.example            ← Copy this to .env and fill in
└── README.md
```

---

## Email Triggers

| # | Trigger | Email Sent |
|---|---------|------------|
| 1 | User signs up | Welcome email immediately |
| 2 | User stays on page 2+ minutes (while logged in) | Full product catalogue with pricing |
| 3 | User exits/hides the page or logs out | Call-to-action enquiry email |

---

## Setup Instructions

### 1. Install Node.js
Download from https://nodejs.org (v18+ recommended)

### 2. Clone / Copy the project
```bash
cd shungite-store
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` with your actual values:

```env
# MongoDB Atlas URI (free tier at https://cloud.mongodb.com)
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/shungite

# JWT secret (any long random string)
JWT_SECRET=some_very_long_random_string_here_at_least_32_chars

# SMTP settings (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=youremail@gmail.com
SMTP_PASS=your_gmail_app_password   # Get from Google Account → Security → App Passwords
SMTP_FROM="Shungite India" <youremail@gmail.com>

# Your website URL
FRONTEND_URL=https://yourdomain.com
PORT=3000
```

### 4. Run locally
```bash
npm start
# → Open http://localhost:3000
```

---

## MongoDB Atlas Setup (Free)

1. Go to https://cloud.mongodb.com → Create free account
2. Create a new cluster (free M0 tier)
3. Create a database user (username + password)
4. Whitelist your IP (or 0.0.0.0/0 for all IPs)
5. Click "Connect" → "Drivers" → copy the URI
6. Replace `<username>`, `<password>` in the URI and paste into `.env`

---

## Gmail SMTP Setup

1. Enable 2-Factor Authentication on your Google account
2. Go to Google Account → Security → App Passwords
3. Create an App Password for "Mail" on "Other device"
4. Use that 16-character password as `SMTP_PASS`

---

## Deployment Options

### Option A: Railway (Easiest, free tier)
1. Push code to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Set environment variables in Railway dashboard
4. Railway auto-detects Node.js and starts `npm start`

### Option B: Render (Free tier, 750 hrs/month)
1. Push to GitHub
2. https://render.com → New Web Service → Connect repo
3. Build command: `npm install`
4. Start command: `node server/index.js`
5. Add environment variables

### Option C: VPS (DigitalOcean / AWS EC2)
```bash
# On your server
git clone your-repo
cd shungite-store
npm install
cp .env.example .env && nano .env   # fill in values

# Install PM2 for process management
npm install -g pm2
pm2 start server/index.js --name shungite
pm2 save && pm2 startup

# Nginx reverse proxy (recommended)
# Point yourdomain.com → localhost:3000
```

### Option D: Vercel (Frontend only)
For a static version without the backend, deploy just `public/index.html` to Vercel.
The enquiry form will use mailto: as fallback.

---

## API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/signup | Register new user | No |
| POST | /api/login | Login | No |
| POST | /api/logout | Logout + trigger exit email | Yes |
| POST | /api/send-catalogue | Trigger catalogue email | Yes |
| GET | /api/me | Get current user | Yes |
| DELETE | /api/account | Permanently delete account | Yes |

---

## Customization

### Change your email address for enquiries
In `public/index.html`, search for `info@shungiteindia.com` and replace with your email.

### Change your email copy
Edit `server/emailService.js` — each email is a self-contained HTML template.

### Add more products to the catalogue email
In `emailService.js` → `sendCatalogueEmail()` → edit the `products` array.

### Change the catalogue timer (currently 2 min)
In `public/index.html` → search for `2 * 60 * 1000` → change to your desired milliseconds.

---

## Security Notes

- Passwords are hashed with bcryptjs (12 rounds)
- JWTs expire after 7 days
- Rate limiting: 5 signups / 10 logins per 15 minutes per IP
- Account deletion is a soft-delete (email is anonymized, data retained for 30 days then can be purged)
- Always use HTTPS in production (Railway/Render provide this automatically)

---

## License
All rights reserved. © 2025 Shungite India.
