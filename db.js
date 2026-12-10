const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const db = new Database(process.env.DB_FILE || 'jobs.db');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN('seeker','employer','admin')),
  company TEXT, skills TEXT, location TEXT, banned INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS jobs(
  id INTEGER PRIMARY KEY, employer_id INTEGER NOT NULL, title TEXT NOT NULL, company TEXT NOT NULL,
  location TEXT, type TEXT DEFAULT 'full-time', remote INTEGER DEFAULT 0,
  salary_min INTEGER, salary_max INTEGER, experience TEXT, industry TEXT, description TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending | active | paused | closed | removed
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS applications(
  id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL, seeker_id INTEGER NOT NULL,
  resume TEXT, cover_letter TEXT, status TEXT DEFAULT 'submitted', note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, UNIQUE(job_id, seeker_id));
CREATE TABLE IF NOT EXISTS saved(user_id INTEGER, job_id INTEGER, PRIMARY KEY(user_id, job_id));
CREATE TABLE IF NOT EXISTS reports(
  id INTEGER PRIMARY KEY, job_id INTEGER, user_id INTEGER, reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
`);
const adminEmail = process.env.ADMIN_EMAIL || 'admin@jobportal.local';
if (!db.prepare('SELECT 1 FROM users WHERE email=?').get(adminEmail)) {
  db.prepare("INSERT INTO users(name,email,password,role) VALUES('Admin',?,?,'admin')")
    .run(adminEmail, bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10));
}
module.exports = db;
