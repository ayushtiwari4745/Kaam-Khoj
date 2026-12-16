const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { auth } = require('../middleware/auth');

const upload = multer({
  dest: 'uploads/', limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, f, cb) => /\.(pdf|doc|docx)$/i.test(f.originalname) ? cb(null, true) : cb(new Error('Only PDF, DOC or DOCX files are allowed')),
});

router.post('/job/:jobId', auth(['seeker']), upload.single('resume'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please upload a résumé' });
  if (!db.prepare("SELECT 1 FROM jobs WHERE id=? AND status='active'").get(req.params.jobId)) return res.status(404).json({ error: 'Job is not available' });
  try {
    db.prepare('INSERT INTO applications(job_id,seeker_id,resume,cover_letter) VALUES(?,?,?,?)')
      .run(req.params.jobId, req.user.id, req.file.filename + path.extname(req.file.originalname), req.body.cover_letter || '');
    require('fs').renameSync(req.file.path, req.file.path + path.extname(req.file.originalname));
    res.json({ message: 'Application submitted!' });
  } catch { res.status(400).json({ error: 'You have already applied' }); }
});

// Seeker tracker
router.get('/mine', auth(['seeker']), (req, res) =>
  res.json(db.prepare(`SELECT a.id,a.status,a.created_at,j.title,j.company,j.id job_id FROM applications a
    JOIN jobs j ON j.id=a.job_id WHERE a.seeker_id=? ORDER BY a.created_at DESC`).all(req.user.id)));

// Employer: kisi job ke applicants
router.get('/job/:jobId', auth(['employer']), (req, res) => {
  if (!db.prepare('SELECT 1 FROM jobs WHERE id=? AND employer_id=?').get(req.params.jobId, req.user.id)) return res.status(403).json({ error: 'This is not your job' });
  res.json(db.prepare(`SELECT a.id,a.status,a.note,a.cover_letter,a.created_at,u.name,u.email,u.skills,u.location
    FROM applications a JOIN users u ON u.id=a.seeker_id WHERE a.job_id=? ORDER BY a.created_at DESC`).all(req.params.jobId));
});

router.patch('/:id', auth(['employer']), (req, res) => {
  const ok = ['submitted', 'viewed', 'interview', 'offered', 'rejected'];
  if (req.body.status && !ok.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' });
  const r = db.prepare(`UPDATE applications SET status=COALESCE(?,status), note=COALESCE(?,note)
    WHERE id=? AND job_id IN(SELECT id FROM jobs WHERE employer_id=?)`).run(req.body.status || null, req.body.note ?? null, req.params.id, req.user.id);
  r.changes ? res.json({ ok: true }) : res.status(403).json({ error: 'Not allowed' });
});

// Resume download: sirf applicant, job ka employer ya admin
router.get('/:id/resume', auth(), (req, res) => {
  const a = db.prepare('SELECT a.*, j.employer_id FROM applications a JOIN jobs j ON j.id=a.job_id WHERE a.id=?').get(req.params.id);
  if (!a || ![a.seeker_id, a.employer_id].includes(req.user.id) && req.user.role !== 'admin') return res.status(403).json({ error: 'Not allowed' });
  res.sendFile(path.resolve('uploads', a.resume));
});

module.exports = router;
