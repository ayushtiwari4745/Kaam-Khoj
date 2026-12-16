const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'change-me';
exports.sign = u => jwt.sign({ id: u.id, role: u.role, name: u.name }, SECRET, { expiresIn: '7d' });
// auth() = koi bhi logged-in user; auth(['employer']) = sirf employer
exports.auth = roles => (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').split(' ')[1], SECRET); }
  catch { return res.status(401).json({ error: 'Please log in first' }); }
  if (roles && !roles.includes(req.user.role)) return res.status(403).json({ error: 'You do not have permission' });
  next();
};
