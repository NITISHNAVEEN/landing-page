const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// ─── EMAIL 1: Welcome on signup ──────────────────────────────────────────────
async function sendWelcomeEmail(user) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Welcome to Shungite India</title>
  <style>
    body { margin:0; padding:0; background:#0a0a0a; font-family:'Georgia',serif; }
    .wrap { max-width:600px; margin:0 auto; background:#111; }
    .hero { background:linear-gradient(135deg,#1a1a1a 0%,#0d0d0d 100%); padding:48px 40px; text-align:center; border-bottom:1px solid #c9a227; }
    .logo { font-size:28px; font-weight:700; letter-spacing:4px; color:#c9a227; text-transform:uppercase; }
    .tagline { color:#888; font-size:13px; letter-spacing:3px; margin-top:8px; text-transform:uppercase; }
    .body { padding:40px; }
    h1 { color:#e8d5a3; font-size:26px; margin:0 0 16px; line-height:1.3; }
    p { color:#aaa; font-size:15px; line-height:1.8; margin:0 0 20px; }
    .highlight { color:#c9a227; }
    .product-grid { display:table; width:100%; border-collapse:separate; border-spacing:12px; margin:24px 0; }
    .product-item { display:table-cell; background:#1a1a1a; border:1px solid #2a2a2a; border-radius:8px; padding:16px; text-align:center; width:33%; }
    .product-name { color:#e8d5a3; font-size:13px; margin:8px 0 4px; }
    .product-price { color:#c9a227; font-size:12px; }
    .cta-btn { display:block; background:linear-gradient(135deg,#c9a227,#a07d1a); color:#0a0a0a !important; text-decoration:none; text-align:center; padding:16px 32px; border-radius:4px; font-weight:700; font-size:15px; letter-spacing:2px; text-transform:uppercase; margin:32px 0; }
    .footer { background:#0d0d0d; padding:24px 40px; text-align:center; border-top:1px solid #222; }
    .footer p { color:#555; font-size:12px; line-height:1.6; margin:0; }
    .social { margin:16px 0; }
    .divider { border:none; border-top:1px solid #222; margin:24px 0; }
  </style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <div class="logo">☰ Shungite India</div>
    <div class="tagline">Ancient Stone · Modern Wellness</div>
  </div>
  <div class="body">
    <h1>Namaste, <span class="highlight">${user.name}</span> 🙏</h1>
    <p>Welcome to <strong style="color:#e8d5a3">Shungite India</strong> — your trusted source for authentic, certified <strong class="highlight">Type-I Elite Shungite</strong> straight from Karelia, Russia.</p>
    <p>You've joined a community that values ancient wisdom and natural wellness. Shungite has been revered for centuries for its extraordinary properties — and now it's yours to explore.</p>
    <hr class="divider">
    <p style="color:#e8d5a3; font-size:16px; font-weight:bold;">Why our shungite is different:</p>
    <p>✅ <strong style="color:#c9a227">98.3% carbon purity</strong> — verified by Karelian Scientific Center, Russian Academy of Sciences<br>
    ✅ Certified by PromTechStandard (Russia) — valid until July 2028<br>
    ✅ Each piece sourced from the village of Shunga, Republic of Karelia<br>
    ✅ Rudra-Shila Raksha Mala with genuine shungite beads — spiritually aligned</p>
    <hr class="divider">
    <p>Our full product catalogue — including spiritual items, pyramids, water purifiers, and more — will be sent to you shortly. In the meantime, explore our collection.</p>
    <a href="${process.env.FRONTEND_URL || 'https://yourdomain.com'}" class="cta-btn">Explore Our Collection →</a>
    <p style="font-size:13px; color:#666;">Have questions? Simply reply to this email or reach us anytime. We respond within 24 hours.</p>
  </div>
  <div class="footer">
    <p>© ${new Date().getFullYear()} Shungite India. All rights reserved.<br>
    You're receiving this because you signed up at shungiteindia.com<br>
    <a href="${process.env.FRONTEND_URL || 'https://yourdomain.com'}#unsubscribe" style="color:#c9a227;">Unsubscribe</a></p>
  </div>
</div>
</body>
</html>`;

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: user.email,
    subject: `Welcome to Shungite India, ${user.name} 🪨`,
    html
  });
}

// ─── EMAIL 2: Catalogue after 2 min on page ──────────────────────────────────
async function sendCatalogueEmail(user) {
  const products = [
    { name: 'Kali Yuga Lingam', price: '₹3,499', desc: 'Carved black shungite on brass yoni base with Tripundra marking. Sacred & powerful.' },
    { name: 'Kavach Shield — OM', price: '₹1,499', desc: 'Polished shungite disc with gold-inlaid Om symbol. Perfect for meditation altar.' },
    { name: 'Rudra-Shila Raksha Mala', price: '₹1499', desc: 'Shungite beads with genuine Rudraksha seed. Energetic protection for daily wear.' },
    { name: 'Vastu Dosh Pyramid', price: '₹2,199', desc: 'Polished pyramid on copper base. EMF protection & energy harmonization.' },
    { name: 'Amrit Jal Shuddhi Set', price: '₹1,999', desc: 'Raw Elite shungite chips for water purification. 200g starter kit.' },
    { name: 'Om Disc (Large)', price: '₹1,499', desc: 'Larger 8cm Om disc — ideal for home shrine or desk centrepiece.' },
  ];

  const productRows = products.map(p => `
    <tr>
      <td style="padding:16px; border-bottom:1px solid #1e1e1e; vertical-align:top;">
        <strong style="color:#e8d5a3; font-size:15px;">${p.name}</strong><br>
        <span style="color:#888; font-size:13px; line-height:1.6;">${p.desc}</span>
      </td>
      <td style="padding:16px; border-bottom:1px solid #1e1e1e; vertical-align:middle; text-align:right; white-space:nowrap;">
        <span style="color:#c9a227; font-size:18px; font-weight:700;">${p.price}</span>
      </td>
    </tr>`).join('');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body { margin:0; padding:0; background:#0a0a0a; font-family:'Georgia',serif; }
    .wrap { max-width:620px; margin:0 auto; background:#111; }
    .hero { background:linear-gradient(135deg,#1c1400 0%,#0d0d0d 60%,#1a1a1a 100%); padding:48px 40px; text-align:center; border-bottom:2px solid #c9a227; }
    .logo { font-size:24px; font-weight:700; letter-spacing:4px; color:#c9a227; text-transform:uppercase; }
    .hero h1 { color:#e8d5a3; font-size:30px; margin:20px 0 8px; line-height:1.2; }
    .hero p { color:#888; font-size:14px; letter-spacing:1px; }
    .body { padding:36px 40px; }
    p { color:#aaa; font-size:15px; line-height:1.8; }
    table { width:100%; border-collapse:collapse; background:#0d0d0d; border-radius:8px; overflow:hidden; }
    .section-title { color:#c9a227; font-size:11px; letter-spacing:3px; text-transform:uppercase; margin:28px 0 12px; }
    .cta-btn { display:block; background:linear-gradient(135deg,#c9a227,#a07d1a); color:#0a0a0a !important; text-decoration:none; text-align:center; padding:18px 32px; border-radius:4px; font-weight:700; font-size:15px; letter-spacing:2px; text-transform:uppercase; margin:32px 0 16px; }
    .badge { display:inline-block; background:#1a1a1a; border:1px solid #c9a227; color:#c9a227; font-size:11px; padding:4px 12px; border-radius:20px; margin:4px; letter-spacing:1px; }
    .footer { background:#0d0d0d; padding:24px 40px; text-align:center; border-top:1px solid #222; }
    .footer p { color:#555; font-size:12px; line-height:1.6; margin:0; }
  </style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <div class="logo">☰ Shungite India</div>
    <h1>Your Exclusive Catalogue</h1>
    <p>Certified Elite Shungite — 98.3% Carbon Purity</p>
  </div>
  <div class="body">
    <p>Dear <strong style="color:#e8d5a3">${user.name}</strong>,</p>
    <p>Thank you for spending time exploring our collection. As promised, here is our complete product catalogue with current pricing. All items are made from <strong style="color:#c9a227">authentic Type-I Elite Shungite</strong> from Karelia, Russia — the only grade with 98%+ carbon content.</p>
    <div style="text-align:center; margin:20px 0;">
      <span class="badge">🪨 98.3% Carbon</span>
      <span class="badge">✅ Russian Certified</span>
      <span class="badge">🚚 Pan-India Shipping</span>
      <span class="badge">💯 Authentic</span>
    </div>
    <div class="section-title">Complete Product Catalogue · 2025–26</div>
    <table>
      <thead>
        <tr style="background:#1a1a1a;">
          <th style="padding:14px 16px; text-align:left; color:#c9a227; font-size:12px; letter-spacing:2px; text-transform:uppercase;">Product</th>
          <th style="padding:14px 16px; text-align:right; color:#c9a227; font-size:12px; letter-spacing:2px; text-transform:uppercase;">Price</th>
        </tr>
      </thead>
      <tbody>${productRows}</tbody>
    </table>
    <p style="font-size:13px; color:#666; margin-top:12px;">* Prices include GST. Shipping ₹80 for orders below ₹1,500; FREE above ₹1,500.</p>
    <p>To enquire about any product, bulk orders, or custom requirements — simply <strong style="color:#e8d5a3">reply to this email</strong> with the product name and quantity. We'll get back to you within 24 hours with availability and delivery timeline.</p>
    <a href="${process.env.FRONTEND_URL || 'https://yourdomain.com'}#enquiry" class="cta-btn">Request a Quote or Enquiry →</a>
    <p style="font-size:13px; color:#666; text-align:center;">Authenticity certificates available on request for all products.</p>
  </div>
  <div class="footer">
    <p>© ${new Date().getFullYear()} Shungite India · Patna, Bihar<br>
    <a href="${process.env.FRONTEND_URL || 'https://yourdomain.com'}#unsubscribe" style="color:#c9a227;">Unsubscribe</a></p>
  </div>
</div>
</body>
</html>`;

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: user.email,
    subject: process.env.CATALOGUE_MAIL_SUBJECT || 'Your Exclusive Shungite Catalogue 🪨',
    html
  });
}

// ─── EMAIL 3: Exit/logout CTA ─────────────────────────────────────────────────
async function sendExitEmail(user) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body { margin:0; padding:0; background:#0a0a0a; font-family:'Georgia',serif; }
    .wrap { max-width:600px; margin:0 auto; background:#111; }
    .hero { background:linear-gradient(160deg,#0d0d0d,#1a1200); padding:48px 40px; text-align:center; border-bottom:2px solid #c9a227; }
    .logo { font-size:24px; font-weight:700; letter-spacing:4px; color:#c9a227; text-transform:uppercase; }
    .hero h1 { color:#e8d5a3; font-size:28px; margin:20px 0 8px; }
    .body { padding:40px; }
    p { color:#aaa; font-size:15px; line-height:1.8; }
    .quote { border-left:3px solid #c9a227; padding:16px 24px; margin:24px 0; background:#0d0d0d; border-radius:0 8px 8px 0; }
    .quote p { color:#e8d5a3; font-style:italic; font-size:16px; margin:0; }
    .quote cite { color:#666; font-size:12px; margin-top:8px; display:block; }
    .cta-primary { display:block; background:linear-gradient(135deg,#c9a227,#a07d1a); color:#0a0a0a !important; text-decoration:none; text-align:center; padding:18px 32px; border-radius:4px; font-weight:700; font-size:15px; letter-spacing:2px; text-transform:uppercase; margin:24px 0 12px; }
    .cta-secondary { display:block; background:transparent; border:1px solid #c9a227; color:#c9a227 !important; text-decoration:none; text-align:center; padding:14px 32px; border-radius:4px; font-size:14px; letter-spacing:1px; text-transform:uppercase; margin-bottom:24px; }
    .reasons { background:#0d0d0d; border-radius:8px; padding:24px; margin:24px 0; }
    .reason { color:#aaa; font-size:14px; padding:8px 0; border-bottom:1px solid #1a1a1a; }
    .reason:last-child { border:none; }
    .footer { background:#0d0d0d; padding:24px 40px; text-align:center; border-top:1px solid #222; }
    .footer p { color:#555; font-size:12px; line-height:1.6; margin:0; }
  </style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <div class="logo">☰ Shungite India</div>
    <h1>Before You Go, ${user.name}…</h1>
  </div>
  <div class="body">
    <p>We noticed you've left our store. We hope you found what you were looking for — and if not, we'd love the chance to help.</p>
    <div class="quote">
      <p>"Shungite is not just a stone — it is a bridge between the ancient Earth and the modern soul."</p>
      <cite>— Traditional Karelian saying</cite>
    </div>
    <p>Many of our customers come to us with specific needs — whether it's <strong style="color:#e8d5a3">EMF protection</strong>, a <strong style="color:#e8d5a3">sacred addition to their puja space</strong>, <strong style="color:#e8d5a3">shungite water</strong>, or simply a beautiful gift. We'd love to understand yours.</p>
    <div class="reasons">
      <div class="reason">🤔 <strong style="color:#e8d5a3">Not sure which product is right?</strong> — Just ask us. We'll guide you personally.</div>
      <div class="reason">💰 <strong style="color:#e8d5a3">Looking for bulk / wholesale pricing?</strong> — We have special rates for orders of 5+.</div>
      <div class="reason">🎁 <strong style="color:#e8d5a3">Buying as a gift?</strong> — We do gift packaging and custom messages.</div>
      <div class="reason">❓ <strong style="color:#e8d5a3">Want authenticity proof?</strong> — Our QCA + XRF certificates are available for every product.</div>
    </div>
    <p>Simply <strong style="color:#c9a227">reply to this email</strong> with your query, or use one of the options below:</p>
    <a href="mailto:${process.env.SMTP_USER}?subject=Enquiry from ${encodeURIComponent(user.name)}" class="cta-primary">📧 Send Us Your Enquiry</a>
    <a href="${process.env.FRONTEND_URL || 'https://yourdomain.com'}" class="cta-secondary">↩ Return to Our Store</a>
    <p style="font-size:13px; color:#555; text-align:center;">We're a small team based in India — every response is personal, not automated. We'll get back to you within 24 hours.</p>
  </div>
  <div class="footer">
    <p>© ${new Date().getFullYear()} Shungite India<br>
    <a href="${process.env.FRONTEND_URL || 'https://yourdomain.com'}#unsubscribe" style="color:#c9a227;">Unsubscribe</a></p>
  </div>
</div>
</body>
</html>`;

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: user.email,
    subject: process.env.ENQUIRY_MAIL_SUBJECT || `${user.name}, we'd love to help — Shungite India`,
    html
  });
}

module.exports = { sendWelcomeEmail, sendCatalogueEmail, sendExitEmail };
