const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { sign, auth } = require('../middleware/auth');

router.post('/register', (req, res) => {
  const { name, email, password, role, company, skills, location } = req.body;
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email and a password of 6+ characters are required' });
  if (!['seeker', 'employer'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  if (role === 'employer' && !company) return res.status(400).json({ error: 'Company name is required' });
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email.toLowerCase())) return res.status(400).json({ error: 'This email is already registered' });
  const r = db.prepare('INSERT INTO users(name,email,password,role,company,skills,location) VALUES(?,?,?,?,?,?,?)')
    .run(name, email.toLowerCase(), bcrypt.hashSync(password, 10), role, company || null, skills || null, location || null);
  const u = { id: r.lastInsertRowid, name, role };
  res.json({ token: sign(u), user: u });
});

router.post('/login', (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE email=?').get((req.body.email || '').toLowerCase());
  if (!u || !bcrypt.compareSync(req.body.password || '', u.password)) return res.status(401).json({ error: 'Incorrect email or password' });
  if (u.banned) return res.status(403).json({ error: 'This account has been blocked' });
  if (req.body.role && u.role !== req.body.role) return res.status(403).json({ error:
    u.role === 'employer' ? 'This is a recruiter account. Please use Recruiter login.' :
    u.role === 'seeker' ? 'This is an applicant account. Please use Applicant login.' : 'Please use the correct login.' });
  res.json({ token: sign(u), user: { id: u.id, name: u.name, role: u.role } });
});

router.get('/me', auth(), (req, res) =>
  res.json(db.prepare('SELECT id,name,email,role,company,skills,location FROM users WHERE id=?').get(req.user.id)));

module.exports = router;
