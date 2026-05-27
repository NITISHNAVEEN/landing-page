require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const path = require('path');

const User = require('./models/User');
const { sendWelcomeEmail, sendCatalogueEmail, sendExitEmail } = require('./emailService');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
// Serve Vercel Speed Insights module
app.use('/_vercel/speed-insights', express.static(path.join(__dirname, '../node_modules/@vercel/speed-insights/dist')));

// Simple rate limiter without external package
const rateLimitMap = new Map();
function rateLimit(maxReq, windowMs) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const record = rateLimitMap.get(ip) || { count: 0, start: now };
    if (now - record.start > windowMs) {
      record.count = 1; record.start = now;
    } else {
      record.count++;
    }
    rateLimitMap.set(ip, record);
    if (record.count > maxReq) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    next();
  };
}

// ── DB Connection ─────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

// ── Auth Middleware ───────────────────────────────────────────────────────────
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// ── Routes ────────────────────────────────────────────────────────────────────

// SIGNUP
app.post('/api/signup', rateLimit(5, 15 * 60 * 1000), async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });

    const existing = await User.findOne({ email: email.toLowerCase(), isDeleted: false });
    if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

    const user = new User({ name, email, password, phone });
    await user.save();

    const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user).then(() => {
      user.welcomeSent = true;
      user.save();
    }).catch(err => console.error('Welcome email error:', err.message));

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email already registered.' });
    console.error(err);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// LOGIN
app.post('/api/login', rateLimit(10, 15 * 60 * 1000), async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

    const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, catalogueSent: user.catalogueSent } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// LOGOUT (trigger exit email)
app.post('/api/logout', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.isDeleted) return res.status(404).json({ error: 'User not found.' });

    // Send exit/enquiry email (non-blocking)
    sendExitEmail(user).catch(err => console.error('Exit email error:', err.message));

    res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// SEND CATALOGUE (triggered after 2 min on page)
app.post('/api/send-catalogue', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.isDeleted) return res.status(404).json({ error: 'User not found.' });
    if (user.catalogueSent) return res.json({ message: 'Catalogue already sent.' });

    await sendCatalogueEmail(user);
    user.catalogueSent = true;
    await user.save();

    res.json({ message: 'Catalogue sent to your email!' });
  } catch (err) {
    console.error('Catalogue email error:', err.message);
    res.status(500).json({ error: 'Failed to send catalogue. Please try again.' });
  }
});

// GET PROFILE
app.get('/api/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user || user.isDeleted) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch {
    res.status(500).json({ error: 'Server error.' });
  }
});

// DELETE ACCOUNT (permanent)
app.delete('/api/account', auth, async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Password required to delete account.' });

    const user = await User.findById(req.user.id);
    if (!user || user.isDeleted) return res.status(404).json({ error: 'User not found.' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Incorrect password.' });

    await user.softDelete();
    res.json({ message: 'Your account has been permanently deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// ── Serve frontend for all other routes ───────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Shungite India server running on port ${PORT}`);
});
