const router = require('express').Router();
const db = require('../db');
const { auth } = require('../middleware/auth');

// Search + filters (sirf approved/active jobs)
router.get('/', (req, res) => {
  const { q, location, type, remote, salary_min, experience, industry } = req.query;
  const w = ["status='active'"], p = [];
  if (q) { w.push('(title LIKE ? OR description LIKE ? OR company LIKE ?)'); p.push(...Array(3).fill(`%${q}%`)); }
  if (location) { w.push('location LIKE ?'); p.push(`%${location}%`); }
  if (type) { w.push('type=?'); p.push(type); }
  if (remote === '1') w.push('remote=1');
  if (salary_min) { w.push('salary_max>=?'); p.push(+salary_min); }
  if (experience) { w.push('experience=?'); p.push(experience); }
  if (industry) { w.push('industry LIKE ?'); p.push(`%${industry}%`); }
  res.json(db.prepare(`SELECT * FROM jobs WHERE ${w.join(' AND ')} ORDER BY created_at DESC LIMIT 100`).all(...p));
});

router.get('/mine', auth(['employer']), (req, res) =>
  res.json(db.prepare(`SELECT j.*, (SELECT COUNT(*) FROM applications a WHERE a.job_id=j.id) applicants
    FROM jobs j WHERE employer_id=? ORDER BY created_at DESC`).all(req.user.id)));

router.get('/saved', auth(['seeker']), (req, res) =>
  res.json(db.prepare("SELECT j.* FROM jobs j JOIN saved s ON s.job_id=j.id WHERE s.user_id=? AND j.status='active'").all(req.user.id)));

router.get('/:id', (req, res) => {
  const j = db.prepare("SELECT * FROM jobs WHERE id=? AND status IN('active','paused')").get(req.params.id);
  j ? res.json(j) : res.status(404).json({ error: 'Job not found' });
});

router.post('/', auth(['employer']), (req, res) => {
  const b = req.body;
  if (!b.title || !b.description) return res.status(400).json({ error: 'Title and description are required' });
  const co = db.prepare('SELECT company FROM users WHERE id=?').get(req.user.id).company;
  const r = db.prepare(`INSERT INTO jobs(employer_id,title,company,location,type,remote,salary_min,salary_max,experience,industry,description)
    VALUES(?,?,?,?,?,?,?,?,?,?,?)`).run(req.user.id, b.title, co, b.location, b.type || 'full-time', b.remote ? 1 : 0,
    b.salary_min || null, b.salary_max || null, b.experience, b.industry, b.description);
  res.json({ id: r.lastInsertRowid, message: 'Job submitted. It will go live after admin approval' });
});

// Employer: pause / resume / close (apni hi job)
router.patch('/:id/status', auth(['employer']), (req, res) => {
  const map = { pause: 'paused', resume: 'active', close: 'closed' };
  const st = map[req.body.action];
  if (!st) return res.status(400).json({ error: 'Invalid action' });
  const r = db.prepare("UPDATE jobs SET status=? WHERE id=? AND employer_id=? AND status IN('active','paused')").run(st, req.params.id, req.user.id);
  r.changes ? res.json({ ok: true }) : res.status(400).json({ error: 'Could not update' });
});

router.post('/:id/save', auth(['seeker']), (req, res) => {
  const d = db.prepare('DELETE FROM saved WHERE user_id=? AND job_id=?').run(req.user.id, req.params.id);
  if (!d.changes) db.prepare('INSERT INTO saved VALUES(?,?)').run(req.user.id, req.params.id);
  res.json({ saved: !d.changes });
});

router.post('/:id/report', auth(), (req, res) => {
  db.prepare('INSERT INTO reports(job_id,user_id,reason) VALUES(?,?,?)').run(req.params.id, req.user.id, req.body.reason || 'Suspicious');
  res.json({ message: 'Report received. Thank you' });
});

module.exports = router;
