<div align="center">

# Kaam Khoj

**A job portal that connects job seekers with employers.**

Search jobs, apply online, track applications, post openings, and moderate listings, all in one lightweight app.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

</div>

---

## Features

**For job seekers**
- Register and log in securely (JWT authentication) with separate Applicant and Recruiter login tabs
- Switch the whole site between English and Hindi
- Search jobs and filter by title, location, job type, experience, minimum salary, and remote work
- Apply with a résumé (PDF/DOC/DOCX, up to 5 MB) and an optional cover letter
- Save jobs and report suspicious listings
- Track application status: submitted, viewed, interview, offered, rejected

**For employers**
- Create an employer account with a company name
- Post jobs, then pause, resume, or close them
- View applicants per job and open their résumés
- Update application status and add internal notes

**For admins**
- Approve or remove job listings before they go live
- Review user-submitted reports
- Block or unblock users
- View site stats (users, jobs, pending jobs, applications)

## Tech stack

| Layer     | Technology                                   |
|-----------|----------------------------------------------|
| Backend   | Node.js, Express                             |
| Database  | SQLite (`better-sqlite3`)                    |
| Auth      | JSON Web Tokens, `bcryptjs`                  |
| Uploads   | `multer`                                     |
| Frontend  | Vanilla HTML, CSS, and JavaScript (no build) |

## Project structure

```
jobportal/
├── server.js              # Express app entry point
├── db.js                  # SQLite schema and admin seeding
├── middleware/
│   └── auth.js            # JWT signing and role-based access
├── routes/
│   ├── auth.js            # Register, login, current user
│   ├── jobs.js            # Search, post, save, report, status
│   ├── applications.js    # Apply, tracker, applicants, résumé download
│   └── admin.js           # Moderation, reports, users, stats
└── public/
    ├── index.html
    ├── style.css
    ├── i18n.js            # Hindi translations (English is the default)
    └── app.js             # Single-page frontend (hash routing)
```

## Getting started

### Prerequisites
- [Node.js](https://nodejs.org/) 18 or newer

### Installation

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
npm install
npm start
```

Open **http://localhost:3000** in your browser.

### Environment variables

The app reads these from the environment. Set them in your shell or hosting dashboard before starting.

| Variable         | Default                   | Description                         |
|------------------|---------------------------|-------------------------------------|
| `PORT`           | `3000`                    | Port the server listens on          |
| `JWT_SECRET`     | `change-me`               | Secret for signing tokens. **Change this in production** |
| `ADMIN_EMAIL`    | `admin@jobportal.local`   | Email of the seeded admin account   |
| `ADMIN_PASSWORD` | `admin123`                | Password of the seeded admin account |
| `DB_FILE`        | `jobs.db`                 | SQLite database file path           |

Example:

```bash
JWT_SECRET="a-long-random-string" ADMIN_PASSWORD="a-strong-password" npm start
```

> The admin account is created on first run. Change the default credentials before deploying.

## How it works

1. An employer registers and posts a job. The job starts as `pending`.
2. An admin approves it from the dashboard, and it goes live.
3. A job seeker searches, applies with a résumé, and follows the status in their dashboard.
4. The employer reviews applicants, updates statuses, and leaves notes.

## API overview

All endpoints are prefixed with `/api`. Protected routes need an `Authorization: Bearer <token>` header.

**Auth**
| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| POST   | `/auth/register`  | Create an account  |
| POST   | `/auth/login`     | Log in             |
| GET    | `/auth/me`        | Current user       |

**Jobs**
| Method | Endpoint             | Access   | Description                          |
|--------|----------------------|----------|--------------------------------------|
| GET    | `/jobs`              | Public   | Search and filter active jobs        |
| GET    | `/jobs/:id`          | Public   | Job details                          |
| POST   | `/jobs`              | Employer | Create a job (starts as pending)     |
| GET    | `/jobs/mine`         | Employer | List own jobs with applicant counts  |
| PATCH  | `/jobs/:id/status`   | Employer | Pause, resume, or close a job        |
| GET    | `/jobs/saved`        | Seeker   | List saved jobs                      |
| POST   | `/jobs/:id/save`     | Seeker   | Save or unsave a job                 |
| POST   | `/jobs/:id/report`   | User     | Report a listing                     |

**Applications**
| Method | Endpoint                    | Access   | Description                   |
|--------|-----------------------------|----------|-------------------------------|
| POST   | `/applications/job/:jobId`  | Seeker   | Apply (multipart with résumé) |
| GET    | `/applications/mine`        | Seeker   | Application tracker           |
| GET    | `/applications/job/:jobId`  | Employer | Applicants for a job          |
| PATCH  | `/applications/:id`         | Employer | Update status or note         |
| GET    | `/applications/:id/resume`  | Owner    | Download a résumé             |

**Admin**
| Method | Endpoint            | Description                      |
|--------|---------------------|----------------------------------|
| GET    | `/admin/stats`      | Site totals                      |
| GET    | `/admin/jobs`       | Jobs by status (`?status=`)      |
| PATCH  | `/admin/jobs/:id`   | Approve or remove a job          |
| GET    | `/admin/reports`    | Reported listings                |
| GET    | `/admin/users`      | All users                        |
| PATCH  | `/admin/users/:id`  | Block or unblock a user          |

## Roadmap

- [ ] Google and LinkedIn sign-in
- [ ] Email verification and password reset
- [ ] Job alerts by email
- [ ] Personalized recommendations
- [ ] In-app messaging between employers and candidates
- [ ] Company profiles and reviews
- [ ] Featured listings and paid plans
- [ ] Rate limiting and HTTPS hardening

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a pull request

## License

Released under the [MIT License](LICENSE).
