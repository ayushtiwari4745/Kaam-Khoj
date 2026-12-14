// Usage: node reset-admin.js [email] [password]
// Admin account banata hai ya uska password reset karta hai. Baaki data safe rehta hai.
const bcrypt = require('bcryptjs');
const db = require('./db');
const email = (process.argv[2] || 'admin@jobportal.local').toLowerCase();
const password = process.argv[3] || 'admin123';
const hash = bcrypt.hashSync(password, 10);
const u = db.prepare('SELECT id FROM users WHERE email=?').get(email);
if (u) db.prepare("UPDATE users SET password=?, role='admin', banned=0 WHERE id=?").run(hash, u.id);
else db.prepare("INSERT INTO users(name,email,password,role) VALUES('Admin',?,?,'admin')").run(email, hash);
console.log(`Done. Login karein -> Email: ${email}  Password: ${password}`);
