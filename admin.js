const router = require('express').Router();
const db = require('../db');
const { auth } = require('../middleware/auth');
router.use(auth(['admin']));

router.get('/stats', (req, res) => res.json({
  users: db.prepare('SELECT COUNT(*) c FROM users').get().c,
  jobs: db.prepare('SELECT COUNT(*) c FROM jobs').get().c,
  pending: db.prepare("SELECT COUNT(*) c FROM jobs WHERE status='pending'").get().c,
  applications: db.prepare('SELECT COUNT(*) c FROM applications').get().c,
}));

router.get('/jobs', (req, res) =>
  res.json(db.prepare('SELECT * FROM jobs WHERE status=? ORDER BY created_at DESC').all(req.query.status || 'pending')));

router.patch('/jobs/:id', (req, res) => {
  if (!['active', 'removed', 'pending'].includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' });
  db.prepare('UPDATE jobs SET status=? WHERE id=?').run(req.body.status, req.params.id);
  res.json({ ok: true });
});

router.get('/reports', (req, res) =>
  res.json(db.prepare(`SELECT r.*, j.title, j.company FROM reports r JOIN jobs j ON j.id=r.job_id ORDER BY r.created_at DESC`).all()));

router.get('/users', (req, res) =>
  res.json(db.prepare('SELECT id,name,email,role,company,banned FROM users ORDER BY created_at DESC').all()));

router.patch('/users/:id', (req, res) => {
  db.prepare("UPDATE users SET banned=? WHERE id=? AND role!='admin'").run(req.body.banned ? 1 : 0, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
