const $ = s => document.querySelector(s), app = $('#app');
let token = localStorage.token, user = JSON.parse(localStorage.user || 'null'), lang = localStorage.lang || 'en', prefill = {}, lastPage;
document.documentElement.lang = lang;

const t = s => (lang === 'hi' && HI[s]) || s;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => { const e = $('#toast'); e.textContent = t(m); e.className = 'show'; setTimeout(() => e.className = '', 2600); };
const fd = f => Object.fromEntries(new FormData(f));
const money = j => j.salary_min ? `₹${(+j.salary_min).toLocaleString('en-IN')} – ₹${(+j.salary_max || +j.salary_min).toLocaleString('en-IN')}${t('/month')}` : t('Salary not mentioned');
const opts = (list, sel) => list.map(v => `<option value="${v}" ${v === sel ? 'selected' : ''}>${t(v)}</option>`).join('');
const TYPES = ['full-time', 'part-time', 'contract', 'internship'], EXP = ['fresher', '1-3 years', '3-5 years', '5+ years'];
const CATS = ['Technology', 'Marketing', 'Sales', 'Design', 'Finance', 'Healthcare', 'Education', 'Customer Support'];
const LOGO = `<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#1a6b50"/><rect x="7" y="12" width="14" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="M11 12v-2a2 2 0 012-2h2a2 2 0 012 2v2" fill="none" stroke="#fff" stroke-width="2"/><circle cx="21" cy="21" r="4" fill="#1a6b50" stroke="#fff" stroke-width="2"/><path d="M24 24l3 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;

async function api(path, { json, body, method } = {}) {
  const headers = token ? { Authorization: 'Bearer ' + token } : {};
  if (json) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  const r = await fetch('/api' + path, { method: method || (body ? 'POST' : 'GET'), headers, body });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Something went wrong');
  return d;
}
const act = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message); } };

function nav() {
  const l = (h, x) => `<a href="#/${h}">${t(x)}</a>`;
  $('#nav').innerHTML = `<a class="logo" href="#/">${LOGO}<span>${t('Kaam Khoj')}</span></a><div class="links">` + l('jobs', 'Find jobs') +
    (user ? (user.role === 'employer' ? l('post', 'Post a job') : '') + l('dash', 'Dashboard') + `<a href="#" onclick="logout();return false">${t('Logout')}</a>`
      : l('login', 'Login') + `<a class="btn sm" href="#/register">${t('Sign up')}</a>`) +
    `<button class="lang" onclick="setLang()" aria-label="Change language">${lang === 'hi' ? 'English' : 'हिन्दी'}</button></div>`;
}
function foot() {
  $('#foot').innerHTML = `<div class="foot-in"><div><div class="logo">${LOGO}<span>${t('Kaam Khoj')}</span></div><p>${t('Connecting great people with great employers.')}</p></div>
    <div class="fl"><a href="#/jobs">${t('Find jobs')}</a><a href="#/register/employer">${t('For employers')}</a><a href="#/login/admin">${t('Admin')}</a></div></div>
    <p class="copy">© ${new Date().getFullYear()} ${t('Kaam Khoj')}. ${t('All rights reserved.')}</p>`;
}
const jobCard = j => `<a class="joblink" href="#/job/${j.id}"><article class="card"><h3>${esc(j.title)}</h3>
  <span class="tag"><b>${esc(j.company)}</b></span><span class="tag">${esc(j.location || '')}${j.remote ? ' · ' + t('Remote') : ''}</span>
  <span class="tag">${t(j.type)}</span><span class="tag">${money(j)}</span></article></a>`;

const views = {
  async home() {
    app.innerHTML = `<section class="hero"><div class="hero-in"><span class="pill">${t('Free for job seekers')}</span>
      <h1>${t('Find work you can be proud of')}</h1><p>${t('Search openings from verified employers, apply in minutes and track every application in one place.')}</p>
      <form id="hs" class="herosearch"><input name="q" placeholder="${t('Job title or skill')}" aria-label="${t('Job title or skill')}"><input name="location" placeholder="${t('City')}" aria-label="${t('City')}"><button>${t('Search jobs')}</button></form>
      <div class="chips">${CATS.map(c => `<button type="button" class="chip" data-q="${c}">${t(c)}</button>`).join('')}</div></div></section>
      <section class="trust">${[['✓', 'Every job is reviewed', 'Our team checks each listing before it goes live.'], ['🔒', 'Your résumé stays private', 'Only the employer you apply to can view it.'],
        ['₹', 'Free to apply', 'No fees for job seekers.'], ['⚑', 'Report suspicious jobs', 'Spot something odd? Report it in one click.']]
        .map(([i, h, p]) => `<div class="card"><div class="ic">${i}</div><h3>${t(h)}</h3><p>${t(p)}</p></div>`).join('')}</section>
      <h2>${t('How it works')}</h2><div class="steps">${[['Create your account', 'Sign up as an applicant or a recruiter in under a minute.'], ['Search or post', 'Applicants filter jobs by city, salary and experience. Recruiters publish openings.'],
        ['Apply and track', 'Upload your résumé, apply and follow your status. Recruiters manage every applicant.']].map(([h, p], i) => `<div class="card"><div class="n">${i + 1}</div><h3>${t(h)}</h3><p class="mute">${t(p)}</p></div>`).join('')}</div>
      <div class="row"><h2>${t('Latest jobs')}</h2><a href="#/jobs">${t('View all jobs')} →</a></div><div id="list">${t('Loading…')}</div>
      <section class="cta"><div><h2>${t('Hiring? Post your first job')}</h2><p>${t('Reach candidates and manage applicants from one dashboard.')}</p></div><a class="btn" href="#/register/employer">${t('Recruiter sign up')}</a></section>`;
    $('#hs').onsubmit = e => { e.preventDefault(); prefill = fd(e.target); location.hash = '#/jobs'; };
    document.querySelectorAll('.chip').forEach(b => b.onclick = () => { prefill = { q: b.dataset.q }; location.hash = '#/jobs'; });
    const jobs = await api('/jobs');
    $('#list').innerHTML = jobs.slice(0, 6).map(jobCard).join('') || `<p class="mute">${t('No jobs posted yet. Check back soon.')}</p>`;
  },

  async jobs() {
    const p = prefill; prefill = {};
    app.innerHTML = `<h1>${t('Browse jobs')}</h1><form id="f" class="filters">
      <input name="q" value="${esc(p.q || '')}" placeholder="${t('Job title or skill')}"><input name="location" value="${esc(p.location || '')}" placeholder="${t('City')}">
      <select name="type"><option value="">${t('Job type')}</option>${opts(TYPES)}</select>
      <select name="experience"><option value="">${t('Experience')}</option>${opts(EXP)}</select>
      <input name="salary_min" type="number" placeholder="${t('Min salary')}">
      <select name="remote"><option value="">${t('On-site / Remote')}</option><option value="1">${t('Remote only')}</option></select>
      <button>${t('Search')}</button></form><div id="list">${t('Loading…')}</div>`;
    const load = act(async () => {
      const q = new URLSearchParams(Object.entries(fd($('#f'))).filter(([, v]) => v));
      $('#list').innerHTML = (await api('/jobs?' + q)).map(jobCard).join('') || `<p class="mute">${t('No jobs found. Try fewer filters.')}</p>`;
    });
    $('#f').onsubmit = e => { e.preventDefault(); load(); };
    load();
  },

  async job(id) {
    const j = await api('/jobs/' + id), seeker = user?.role === 'seeker';
    app.innerHTML = `<div class="card"><h1>${esc(j.title)}</h1>
      <p><b>${esc(j.company)}</b> · ${esc(j.location || '')}${j.remote ? ' · ' + t('Remote') : ''} · ${t(j.type)} · ${money(j)}</p>
      <p class="mute">${t('Experience')}: ${j.experience ? t(j.experience) : t('Any')} · ${t('Industry')}: ${esc(j.industry || '-')}</p>
      <p style="white-space:pre-wrap">${esc(j.description)}</p><div class="row" style="justify-content:flex-start">
      ${seeker ? `<button class="ghost" onclick="saveJob(${j.id})">${t('Save job')}</button>` : ''}${user ? `<button class="ghost" onclick="reportJob(${j.id})">${t('Report')}</button>` : ''}</div></div>
      ${j.status !== 'active' ? `<p class="err">${t('This job is not accepting applications right now.')}</p>` : seeker ? `<div class="card"><h2>${t('Apply now')}</h2><form id="ap" class="stack">
        <label>${t('Résumé (PDF/DOC, max 5 MB)')}<input type="file" name="resume" accept=".pdf,.doc,.docx" required></label>
        <textarea name="cover_letter" placeholder="${t('Cover letter (optional)')}"></textarea><button>${t('Submit application')}</button></form></div>`
      : !user ? `<p><a href="#/login/seeker">${t('Log in as an applicant to apply for this job.')}</a></p>` : ''}`;
    if ($('#ap')) $('#ap').onsubmit = act(async e => { e.preventDefault(); toast((await api('/applications/job/' + j.id, { body: new FormData(e.target) })).message); location.hash = '#/dash'; });
  },

  login(kind) {
    kind = ['employer', 'admin'].includes(kind) ? kind : 'seeker';
    const C = { seeker: ['Applicant login', 'Sign in to apply for jobs and track your applications.'], employer: ['Recruiter login', 'Sign in to post jobs and manage applicants.'], admin: ['Admin login', 'Restricted area for site administrators.'] }[kind];
    app.innerHTML = `<div class="authbox"><div class="card">${kind === 'admin' ? '' : `<div class="tabs"><a class="${kind === 'seeker' ? 'on' : ''}" href="#/login/seeker">${t('Applicant')}</a><a class="${kind === 'employer' ? 'on' : ''}" href="#/login/employer">${t('Recruiter')}</a></div>`}
      <h1>${t(C[0])}</h1><p class="mute">${t(C[1])}</p><form id="f" class="stack"><input name="email" type="email" placeholder="${t('Email')}" required>
      <input name="password" type="password" placeholder="${t('Password')}" required><button>${t('Login')}</button></form>
      ${kind === 'admin' ? '' : `<p>${t("Don't have an account?")} <a href="#/register/${kind}">${t(kind === 'employer' ? 'Register as a recruiter' : 'Register as an applicant')}</a></p>`}</div></div>`;
    $('#f').onsubmit = act(async e => { e.preventDefault(); signIn(await api('/auth/login', { json: { ...fd(e.target), role: kind } })); });
  },

  register(kind) {
    const emp = kind === 'employer';
    app.innerHTML = `<div class="authbox"><div class="card"><h1>${t('Create your account')}</h1><form id="f" class="stack">
      <select name="role" id="role"><option value="seeker">${t('I am looking for a job')}</option><option value="employer" ${emp ? 'selected' : ''}>${t('I am hiring')}</option></select>
      <input name="name" placeholder="${t('Full name')}" required><input name="email" type="email" placeholder="${t('Email')}" required>
      <input name="password" type="password" placeholder="${t('Password (6+ characters)')}" minlength="6" required><input name="location" placeholder="${t('City')}">
      <input name="skills" id="skills" placeholder="${t('Skills (comma separated)')}"><input name="company" id="company" placeholder="${t('Company name')}">
      <button>${t('Create account')}</button></form><p>${t('Already have an account?')} <a href="#/login/${emp ? 'employer' : 'seeker'}">${t('Login')}</a></p></div></div>`;
    const sync = () => { const e = $('#role').value === 'employer'; $('#company').hidden = !e; $('#company').required = e; $('#skills').hidden = e; };
    $('#role').onchange = sync; sync();
    $('#f').onsubmit = act(async e => { e.preventDefault(); signIn(await api('/auth/register', { json: fd(e.target) })); });
  },

  post() {
    if (user?.role !== 'employer') return (location.hash = '#/login/employer');
    app.innerHTML = `<h1>${t('Post a new job')}</h1><form id="f" class="stack"><input name="title" placeholder="${t('Job title')}" required><input name="location" placeholder="${t('City')}">
      <select name="type">${opts(TYPES)}</select><select name="experience">${opts(EXP)}</select><input name="industry" placeholder="${t('Industry')}">
      <input name="salary_min" type="number" placeholder="${t('Min salary (₹/month)')}"><input name="salary_max" type="number" placeholder="${t('Max salary (₹/month)')}">
      <label><input type="checkbox" name="remote" style="width:auto"> ${t('Remote allowed')}</label>
      <textarea name="description" placeholder="${t('Job description, requirements and benefits')}" required></textarea><button>${t('Submit for approval')}</button></form>`;
    $('#f').onsubmit = act(async e => { e.preventDefault(); toast((await api('/jobs', { json: fd(e.target) })).message); location.hash = '#/dash'; });
  },

  async applicants(jobId) {
    const list = await api('/applications/job/' + jobId), st = ['submitted', 'viewed', 'interview', 'offered', 'rejected'];
    app.innerHTML = `<h1>${t('Applicants')} (${list.length})</h1>` + (list.map(a => `<div class="card"><b>${esc(a.name)}</b> · ${esc(a.email)} · ${esc(a.location || '')}
      <br><span class="tag">${t('Skills')}: ${esc(a.skills || '-')}</span><p style="white-space:pre-wrap">${esc(a.cover_letter)}</p><div class="row" style="justify-content:flex-start">
      <button class="ghost" onclick="openResume(${a.id})">${t('View résumé')}</button>
      <select style="width:auto" onchange="setApp(${a.id},{status:this.value})">${opts(st, a.status)}</select>
      <input style="flex:1;min-width:160px" placeholder="${t('Internal note')}" value="${esc(a.note || '')}" onchange="setApp(${a.id},{note:this.value})"></div></div>`).join('') || `<p class="mute">${t('No applicants yet.')}</p>`);
  },

  async dash() {
    if (!user) return (location.hash = '#/login');
    if (user.role === 'seeker') {
      const [apps, saved] = await Promise.all([api('/applications/mine'), api('/jobs/saved')]);
      app.innerHTML = `<h1>${t('My applications')}</h1>` + (apps.map(a => `<div class="card row"><span><a href="#/job/${a.job_id}">${esc(a.title)}</a> · ${esc(a.company)}</span><span class="badge">${t(a.status)}</span></div>`).join('') || `<p class="mute">${t('No applications yet.')} <a href="#/jobs">${t('Browse jobs')}</a></p>`) +
        `<h2>${t('Saved jobs')}</h2>` + (saved.map(jobCard).join('') || `<p class="mute">${t('No saved jobs.')}</p>`);
    } else if (user.role === 'employer') {
      const jobs = await api('/jobs/mine');
      app.innerHTML = `<h1>${t('My jobs')}</h1>` + (jobs.map(j => `<div class="card row"><span><b>${esc(j.title)}</b> <span class="badge">${t(j.status)}</span> · ${j.applicants} ${t('applicants')}</span><span class="row">
        <a class="btn ghost sm" href="#/applicants/${j.id}">${t('Applicants')}</a>
        ${j.status === 'active' ? `<button class="ghost" onclick="jobAct(${j.id},'pause')">${t('Pause')}</button>` : ''}${j.status === 'paused' ? `<button class="ghost" onclick="jobAct(${j.id},'resume')">${t('Resume')}</button>` : ''}
        ${['active', 'paused'].includes(j.status) ? `<button class="danger" onclick="jobAct(${j.id},'close')">${t('Close')}</button>` : ''}</span></div>`).join('') || `<p class="mute">${t('No jobs yet.')} <a href="#/post">${t('Post your first job')}</a></p>`);
    } else {
      const [s, pend, reps, users] = await Promise.all([api('/admin/stats'), api('/admin/jobs?status=pending'), api('/admin/reports'), api('/admin/users')]);
      const L = { users: 'Users', jobs: 'Jobs', pending: 'Pending', applications: 'Applications' };
      app.innerHTML = `<h1>${t('Admin panel')}</h1><div class="stats">${Object.entries(s).map(([k, v]) => `<div class="card"><b>${v}</b>${t(L[k])}</div>`).join('')}</div>
        <h2>${t('Jobs awaiting approval')}</h2>` + (pend.map(j => `<div class="card row"><span><b>${esc(j.title)}</b> · ${esc(j.company)}</span><span class="row"><button onclick="adminJob(${j.id},'active')">${t('Approve')}</button>
        <button class="danger" onclick="adminJob(${j.id},'removed')">${t('Remove')}</button></span></div>`).join('') || `<p class="mute">${t('Nothing pending.')}</p>`) +
        `<h2>${t('Reports')}</h2>` + (reps.map(r => `<div class="card row"><span>${esc(r.title)} (${esc(r.company)}): ${esc(r.reason)}</span><button class="danger" onclick="adminJob(${r.job_id},'removed')">${t('Remove job')}</button></div>`).join('') || `<p class="mute">${t('No reports.')}</p>`) +
        `<h2>${t('Users')}</h2>` + users.map(u => `<div class="card row"><span>${esc(u.name)} · ${esc(u.email)} · ${u.role}</span>${u.role !== 'admin' ? `<button class="${u.banned ? 'ghost' : 'danger'}" onclick="banUser(${u.id},${!u.banned})">${t(u.banned ? 'Unblock' : 'Block')}</button>` : ''}</div>`).join('');
    }
  },
};

function signIn(d) { token = d.token; user = d.user; localStorage.token = token; localStorage.user = JSON.stringify(user); location.hash = '#/dash'; }
Object.assign(window, {
  setLang() { lang = lang === 'hi' ? 'en' : 'hi'; localStorage.lang = lang; document.documentElement.lang = lang; route(); },
  logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); token = user = null; location.hash = '#/'; route(); },
  saveJob: act(async id => toast((await api(`/jobs/${id}/save`, { method: 'POST' })).saved ? 'Saved' : 'Removed from saved')),
  reportJob: act(async id => { const reason = prompt(t('What is wrong with this job?')); if (reason) toast((await api(`/jobs/${id}/report`, { json: { reason } })).message); }),
  setApp: act(async (id, d) => { await api('/applications/' + id, { method: 'PATCH', json: d }); toast('Updated'); }),
  jobAct: act(async (id, action) => { await api(`/jobs/${id}/status`, { method: 'PATCH', json: { action } }); route(); }),
  adminJob: act(async (id, status) => { await api('/admin/jobs/' + id, { method: 'PATCH', json: { status } }); route(); }),
  banUser: act(async (id, banned) => { await api('/admin/users/' + id, { method: 'PATCH', json: { banned } }); route(); }),
  openResume: act(async id => {
    const r = await fetch(`/api/applications/${id}/resume`, { headers: { Authorization: 'Bearer ' + token } });
    if (!r.ok) throw new Error('Could not open résumé');
    window.open(URL.createObjectURL(await r.blob()), '_blank');
  }),
});

async function route() {
  nav();
  const [, page, id] = location.hash.split('/');
  if (page !== lastPage) { window.scrollTo(0, 0); lastPage = page; }
  try { await (views[page || 'home'] || views.home)(id); } catch (e) { app.innerHTML = `<p class="err">${esc(t(e.message))}</p>`; }
  foot();
}
addEventListener('hashchange', route);
route();
