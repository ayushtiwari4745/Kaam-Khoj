# Kaam Khoj – Job Portal (MVP)

Stack: Node.js + Express + SQLite + vanilla HTML/CSS/JS

## Chalane ka tareeka
1. Node.js 18+ install karein
2. `npm install`
3. (Optional) `.env.example` ke variables apne environment mein set karein, khaaskar `JWT_SECRET`
4. `npm start` -> http://localhost:3000

Default admin: `admin@jobportal.local` / `admin123` (pehle login ke baad badal dein / env se set karein)

## Flow
- Employer register -> job post -> admin approve -> job live
- Seeker register -> search/filter -> resume ke saath apply -> dashboard mein status track
- Employer applicants dekhe, status + internal note update kare
- Admin: jobs approve/remove, reports dekhe, users block kare

## Folder structure
server.js, db.js, middleware/auth.js, routes/{auth,jobs,applications,admin}.js, public/{index.html,style.css,app.js}

## Baad mein add karein
Google/LinkedIn login, email verification + password reset, job alerts, recommendations,
messaging, company reviews, paid listings, rate limiting (express-rate-limit), HTTPS.
