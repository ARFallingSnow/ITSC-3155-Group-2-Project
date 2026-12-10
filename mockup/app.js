// Internship app — clickable prototype (vanilla JS, no build step)

const JOBS = [
  { id: 'os', company: 'Orbit Systems', initials: 'OS', tint: '#E9DFFF', title: 'Software Engineering Intern', location: 'Charlotte, NC', locationType: 'On-site', industry: 'Software', skills: ['Java', 'CSS', 'Docker'], term: 'Summer 2027',
    summary: 'Build thoughtful tools used by thousands of small businesses, alongside a close-knit platform team.',
    desc: 'Join the Orbit Systems engineering team to build practical software for small businesses. You will work with experienced engineers, contribute to production features, and learn through regular code reviews.' },
  { id: 'nh', company: 'Northstar Health', initials: 'NH', tint: '#D6F3E9', title: 'Data Analytics Intern', location: 'Remote', locationType: 'Remote', industry: 'Healthcare', skills: ['Python', 'SQL'], term: 'Fall 2026',
    summary: 'Turn complex care data into clear insights that help clinical teams make better decisions.',
    desc: 'Help Northstar Health analyze scheduling and care data. You will build useful reports with Python and SQL and collaborate with teams improving patient experiences.' },
  { id: 'cc', company: 'Canopy Creative', initials: 'CC', tint: '#FFE7D5', title: 'Product Design Intern', location: 'Atlanta, GA', locationType: 'Hybrid', industry: 'Design', skills: ['Figma', 'Prototyping', 'CSS'], term: 'Spring 2027',
    summary: 'Shape digital products from early research through high-fidelity, accessible interfaces.',
    desc: 'Work with product designers to explore user needs, prototype ideas, and polish accessible interfaces for a growing portfolio of digital products.' },
  { id: 'bl', company: 'Brightline Labs', initials: 'BL', tint: '#DCEBFF', title: 'Frontend Developer Intern', location: 'Raleigh, NC', locationType: 'On-site', industry: 'Software', skills: ['JavaScript', 'CSS', 'Accessibility'], term: 'Summer 2027',
    summary: 'Create fast, inclusive web experiences for a growing portfolio of education products.',
    desc: 'Build responsive interfaces for education products alongside designers and engineers. You will contribute accessible UI components and learn how a modern web team ships.' },
  { id: 'gm', company: 'Great Match Inc.', initials: 'GM', tint: '#D6F2E2', title: 'Junior Backend Intern', location: 'Remote', locationType: 'Remote', industry: 'Software', skills: ['Java', 'CSS', 'Docker'], term: 'Summer 2027',
    summary: 'Help build and ship internal services alongside the platform team.',
    desc: 'Work with the platform team on internal services: writing Java endpoints, polishing admin screens with CSS, and packaging services with Docker for deployment. You will have a mentor and weekly code reviews for the full term.' },
];

const AVAILABLE_HARD_SKILLS = [...new Set(JOBS.flatMap((job) => job.skills))].sort((a, b) => a.localeCompare(b));
const OFFER_TEMPLATES = {
  softwareEngineering: {
    title: 'Software Engineering Intern',
    location: 'Charlotte, NC',
    locationType: 'Hybrid',
    employmentType: 'Internship',
    compensation: '$22/hour',
    description: 'Join our engineering team to build practical software features and learn through regular code reviews.',
    responsibilities: 'Build and test product features, collaborate with engineers, and contribute to code reviews.',
    requirements: 'Currently pursuing a degree in computer science or a related field.',
    skills: ['Java', 'JavaScript', 'CSS', 'Docker']
  },
  dataAnalytics: {
    title: 'Data Analytics Intern',
    location: 'Remote',
    locationType: 'Remote',
    employmentType: 'Internship',
    compensation: '',
    description: 'Turn company data into clear insights that help teams make informed decisions.',
    responsibilities: 'Analyze datasets, prepare reports, and share findings with project stakeholders.',
    requirements: 'Comfort working with data and communicating analytical findings.',
    skills: ['Python', 'SQL']
  },
  productDesign: {
    title: 'Product Design Intern',
    location: 'Atlanta, GA',
    locationType: 'Hybrid',
    employmentType: 'Internship',
    compensation: '',
    description: 'Help shape accessible digital products from early research through polished interfaces.',
    responsibilities: 'Explore user needs, create prototypes, and collaborate with product and engineering teams.',
    requirements: 'A portfolio or examples of interface design and prototyping work.',
    skills: ['Figma', 'Prototyping', 'CSS']
  }
};

const BASE_EVENTS = {
  23: [{ t: 'Interview — Great Match Inc.', time: '10:00 AM' }],
  27: [{ t: 'Skills course check-in', time: '4:00 PM' }],
  30: [{ t: 'Application deadline — Brightline Labs', time: '11:59 PM' }]
};
const TODAY = 20;          // October 20, 2026
const FIRST_WEEKDAY = 4;   // Oct 1, 2026 is a Thursday (Sun = 0)
const DAYS_IN_MONTH = 31;

// ---------- data-access / persistence adapter ----------
// Currently persists to browser localStorage; swap load()/save() to fetch() once backend ORM endpoints are pushed.
const HardSkillsRepository = {
  STORAGE_KEY: 'pathway_student_hard_skills_v1',
  DEFAULT_SKILLS: ['Java', 'CSS'],

  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return [...this.DEFAULT_SKILLS];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...this.DEFAULT_SKILLS];
    } catch (err) {
      console.error('Failed to load hard skills:', err);
      return [...this.DEFAULT_SKILLS];
    }
  },

  save(skills) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(skills));
      return { ok: true };
    } catch (err) {
      console.error('Failed to save hard skills:', err);
      return { ok: false, error: 'Unable to save skills locally. Storage may be disabled or full.' };
    }
  }
};

const state = {
  screen: 'home',
  activeProfile: null,
  darkMode: false,
  hard: HardSkillsRepository.load(),
  soft: ['Team player', 'Rapid development'],
  query: '', location: 'Any', industry: 'Any',
  jobId: 'gm', course: 'Docker',
  modal: false, skillError: '', filtersOpen: false, toast: '', day: 23, applied: [],
  jobOffers: [], createOfferOpen: false, companyNotifications: [], messages: [], messageTarget: '',
  courseFrom: 'offer', notifSeen: false,
  notes: ['Career fair sign-ups close Friday.', 'Remind students to update their profiles before applying.']
};

// ---------- helpers ----------
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (skill) => state.hard.includes(skill);
const allJobs = () => JOBS.concat(state.jobOffers);
const matchText = (j) => j.skills.length
  ? `${j.skills.filter(has).length} of ${j.skills.length} listed hard skills match`
  : 'No specific skills listed';
const currentJob = () => allJobs().find((j) => j.id === state.jobId) || JOBS[0];

function eventsOn(d) {
  const list = (BASE_EVENTS[d] || []).slice();
  if (d === 28) state.applied.forEach((id) => {
    const j = allJobs().find((x) => x.id === id);
    if (!j) return;
    list.push({ t: `Follow up — ${j.company}`, time: '9:00 AM' });
  });
  return list;
}

function filteredJobs() {
  const q = state.query.trim().toLowerCase();
  return allJobs().filter((j) =>
    (!q || `${j.title} ${j.company} ${j.industry} ${j.skills.join(' ')}`.toLowerCase().includes(q)) &&
    (state.location === 'Any' || (j.locationType || j.location) === state.location) &&
    (state.industry === 'Any' || j.industry === state.industry));
}

function matchPercent(job) {
  return job.skills.length ? Math.round(job.skills.filter(has).length / job.skills.length * 100) : 0;
}
const bestMatch = () => Math.max(...allJobs().map(matchPercent));
const byMatch = (list) => list.slice().sort((a, b) => matchPercent(b) - matchPercent(a));

function internshipCard(job) {
  return `
    <button class="internship-card" data-open="${esc(job.id)}" type="button" aria-label="View ${esc(job.title)} at ${esc(job.company)}">
      <span class="internship-card__top">
        <span class="company-mark" style="--company-tint:${job.tint}">${job.initials}</span>
        <span class="match-badge">${I.search}${matchPercent(job)}% match</span>
      </span>
      <span class="company-name">${esc(job.company)}</span>
      <strong class="internship-title">${esc(job.title)}</strong>
      <span class="internship-summary">${esc(job.summary)}</span>
      <span class="internship-meta">${I.pin}${esc(job.location)}${job.employmentType ? ` · ${esc(job.locationType)}` : ''}</span>
      ${job.employmentType ? `<span class="internship-meta">${esc(job.employmentType)}</span>` : ''}
      <span class="internship-meta">${I.cal}${esc(job.term || 'Fall 2026')}</span>
    </button>`;
}

function set(patch) {
  const activeProfile = Object.prototype.hasOwnProperty.call(patch, 'activeProfile')
    ? patch.activeProfile
    : state.activeProfile;
  const safePatch = !activeProfile && patch.screen && patch.screen !== 'login'
    ? { ...patch, screen: 'login' }
    : patch.screen === 'applicant' && activeProfile !== 'company'
      ? { ...patch, screen: activeProfile ? 'profile' : 'login' }
      : patch;
  Object.assign(state, safePatch);
  if (location.hash.slice(1) !== state.screen) history.replaceState(null, '', '#' + state.screen);
  render();
}

// Open a screen directly from the URL, e.g. index.html#applications or index.html#cal
function screenFromHash() {
  const h = location.hash.slice(1);
  return Object.prototype.hasOwnProperty.call(screens, h) ? h : null;
}
window.addEventListener('hashchange', () => {
  const h = screenFromHash();
  if (h && h !== state.screen) set({ screen: h, modal: false, toast: '' });
});

// ---------- icons ----------
const icon = (paths, size = 20, stroke = 'currentColor', w = 2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const I = {
  logo: '<span class="brand-mark" aria-hidden="true">P</span>',
  search: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  filter: icon('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  cal: icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  user: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  applications: icon('<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 11h18M10 11v2h4v-2"/>'),
  book: icon('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/>'),
  bell: icon('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>'),
  sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'),
  moon: icon('<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z"/>'),
  pin: icon('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>'),
  arrow: icon('<path d="M5 12h14m-6-6 6 6-6 6"/>', 16),
  company: icon('<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>'),
  school: icon('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'),
  person: (s) => icon('<circle cx="12" cy="9" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>', s, '#1E5A84', 1.8),
  course: icon('<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v6c3 2 9 2 12 0V9"/>', 48, '#8A3A08', 1.8)
};

// ---------- screens ----------
const CRUMBS = {
  home: 'Discover', adv: 'Advanced search', results: 'Search results',
  offer: 'Student · Job offer', course: 'Student · Skill course', profile: 'Student · My profile',
  applicant: 'Company · Applicant', cal: 'Calendar', company: 'Company · Profile', school: 'School · Home',
  applications: 'Applications', skills: 'Skill builder'
};

const jobLogo = (j, w, h, fs = 16) =>
  `<span class="logo" style="width:${w}px;height:${h}px;background:${j.tint};font-size:${fs}px">${j.initials}</span>`;

const screens = {
  login() {
    return `
    <main class="login-screen">
      <section class="login-card card">
        <div class="login-brand">${I.logo}<span>Pathway</span></div>
        <p class="section-eyebrow">Presentation demo</p>
        <h1>Welcome to Pathway</h1>
        <p class="login-intro">Choose a profile to explore the student or company experience.</p>
        <form class="login-form" data-submit="login">
          <fieldset class="login-profiles">
            <legend class="label">Continue as</legend>
            <label class="login-profile-option">
              <input type="radio" name="profile" value="student" checked required>
              <span class="login-profile-copy"><strong>Student</strong><span>James Parsons · View profile, skills, and applications</span></span>
            </label>
            <label class="login-profile-option">
              <input type="radio" name="profile" value="company" required>
              <span class="login-profile-copy"><strong>Company manager</strong><span>Great Match Inc. · Manage job offers, applicants, and messages</span></span>
            </label>
          </fieldset>
          <label class="stack-sm" for="login-email"><span class="label">Email</span>
            <input class="field" id="login-email" name="email" type="email" autocomplete="username" placeholder="name@example.com">
          </label>
          <label class="stack-sm" for="login-password"><span class="label">Password</span>
            <input class="field" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Leave blank for demo access">
          </label>
          <p class="login-demo-note">Demo access is open: no password is checked or stored.</p>
          <button class="btn btn-primary login-submit" type="submit">Continue to profile ${I.arrow}</button>
        </form>
      </section>
    </main>`;
  },

  home() {
    const jobs = byMatch(filteredJobs());
    const rolesToShow = state.query.trim() || state.location !== 'Any' || state.industry !== 'Any' ? jobs : jobs.slice(0, 4);
    return `
    <section class="discover-page">
      <div class="discover-hero">
        <div class="discover-hero__copy">
          <p class="hero-eyebrow"><span aria-hidden="true">✦</span> Personalized for your skills</p>
          <h1>Find work that moves<br>you <span>forward.</span></h1>
          <p class="hero-description">Explore internships matched to your strengths, goals, and next big step.</p>
        </div>
        <div class="match-art" aria-label="${bestMatch()} percent best match">
          <span class="match-art__orbit match-art__orbit--one"></span>
          <span class="match-art__orbit match-art__orbit--two"></span>
          <span class="match-art__star">✦</span>
          <span class="match-art__score"><strong>${bestMatch()}%</strong><small>best match</small></span>
          <span class="match-art__briefcase">${I.applications}</span>
        </div>
        <form class="discover-search" data-submit="search">
          <label class="sr-only" for="q">Role, company or skill</label>
          <span class="discover-search__keyword">${I.search}<input id="q" type="search" data-bind="query" value="${esc(state.query)}" placeholder="Role, company or skill"></span>
          <label class="sr-only" for="home-location">Job location</label>
          <span class="discover-search__location">${I.pin}<select id="home-location" data-bind="location">
            <option value="Any"${state.location === 'Any' ? ' selected' : ''}>Any location</option>
            ${['Remote', 'Hybrid', 'On-site'].map((location) => `<option value="${location}"${state.location === location ? ' selected' : ''}>${location}</option>`).join('')}
          </select></span>
          <button class="search-submit" type="submit">Search roles ${I.arrow}</button>
        </form>
      </div>
      <div class="discover-body">
        <div class="section-heading">
          <div><p class="section-eyebrow">Curated for James</p><h2>Your strongest matches</h2></div>
          <button class="text-action" data-go="results">View all roles ${I.arrow}</button>
        </div>
        <div class="discovery-controls">
          <div class="role-filters" aria-label="Filter by work location">
            ${[['Any', 'All roles'], ['Remote', 'Remote'], ['Hybrid', 'Hybrid'], ['On-site', 'On-site']].map(([value, label]) => `
              <button class="role-filter${state.location === value ? ' is-active' : ''}" type="button" data-location="${value}" aria-pressed="${state.location === value}">${label}</button>`).join('')}
          </div>
          <button class="more-filters" type="button" data-action="toggleFilters" aria-expanded="${state.filtersOpen}">${I.filter} More filters</button>
        </div>
        ${state.filtersOpen ? `
          <div class="extra-filters">
            <label for="home-industry">Industry</label>
            <select id="home-industry" data-bind="industry">
              ${['Any', 'Software', 'Design', 'Healthcare'].map((industry) => `<option value="${industry}"${state.industry === industry ? ' selected' : ''}>${industry === 'Any' ? 'All industries' : industry}</option>`).join('')}
            </select>
            <button class="text-action" type="button" data-go="adv">Advanced search ${I.arrow}</button>
            <button class="text-action" type="button" data-action="resetFilters">Clear filters</button>
          </div>` : ''}
        <div class="internship-grid">
            ${rolesToShow.map(internshipCard).join('')}
            ${rolesToShow.length ? '' : '<div class="empty-state"><strong>No roles match those filters.</strong><span>Try a different keyword or clear your filters.</span><button class="btn" data-action="resetFilters">Clear filters</button></div>'}
        </div>
      </div>
    </section>`;
  },

  applications() {
    const applied = allJobs().filter((job) => state.applied.includes(job.id));
    return `
    <section class="stack">
      <div class="page-intro"><div><p class="section-eyebrow">Your job search</p><h1>Applications</h1><p class="muted">Keep track of the roles you’ve applied to.</p></div></div>
      ${applied.length
        ? `<div class="internship-grid">${applied.map((job) => `
          <article class="application-card">
            <div class="application-card__heading">${jobLogo(job, 48, 48)}<span><strong>${esc(job.title)}</strong><span>${esc(job.company)}</span></span></div>
            <span class="application-status"><span></span> Application submitted</span>
            <button class="text-action" data-open="${job.id}">View role ${I.arrow}</button>
          </article>`).join('')}</div>`
        : `<div class="empty-state"><strong>No applications yet</strong><span>Explore jobs that match your goals and save your first application here.</span><button class="btn btn-primary" data-go="home">Discover roles</button></div>`}
    </section>`;
  },

  skills() {
    const missing = [...new Set(allJobs().flatMap((job) => job.skills))].filter((skill) => !has(skill));
    return `
    <section class="stack">
      <div class="page-intro"><div><p class="section-eyebrow">Learn and grow</p><h1>Skill builder</h1><p class="muted">Build skills that open doors to your strongest-match roles.</p></div></div>
      <div class="card skill-builder-card">
        <div><p class="section-eyebrow">Your profile</p><h2>${state.hard.length} hard skills added</h2><p class="muted">Complete a course to add a new skill to your profile.</p></div>
        <button class="btn" data-go="profile">Manage skills</button>
      </div>
      <div class="stack-sm"><h2 class="subheading">Recommended courses</h2>
        <div class="course-list">${missing.length
          ? missing.map((skill) => `<article class="course-card"><span class="course-card__icon">${I.book}</span><span class="course-card__copy"><strong>${esc(skill)} fundamentals</strong><span>Build practical ${esc(skill)} skills with a guided course.</span></span><button class="btn" data-course="${esc(skill)}">Explore course</button></article>`).join('')
          : '<div class="empty-state"><strong>You’re all caught up!</strong><span>All recommended skills are already in your profile.</span></div>'}
        </div>
      </div>
    </section>`;
  },

  adv() {
    const opt = (vals, cur) => vals.map((v) => `<option value="${v}"${v === cur ? ' selected' : ''}>${v}</option>`).join('');
    return `
    <section class="card lg stack" style="max-width:720px">
      <h1 style="font-size:28px">Advanced search</h1>
      <form class="stack" data-submit="search">
        <div class="stack-sm" style="gap:6px">
          <label for="kw" class="label">Keywords</label>
          <input id="kw" class="field" type="text" data-bind="query" value="${esc(state.query)}" placeholder="Role, company or skill">
        </div>
        <div class="grid" style="gap:16px">
          <div class="stack-sm" style="gap:6px">
            <label for="loc" class="label">Location</label>
            <select id="loc" class="field" data-bind="location">${opt(['Any', 'Remote', 'Hybrid', 'On-site'], state.location)}</select>
          </div>
          <div class="stack-sm" style="gap:6px">
            <label for="ind" class="label">Industry</label>
            <select id="ind" class="field" data-bind="industry">${opt(['Any', 'Software', 'Design', 'Healthcare'], state.industry)}</select>
          </div>
        </div>
        <div class="row">
          <button class="btn btn-primary" type="submit">Show results</button>
          <button class="btn" type="button" data-action="resetFilters">Reset filters</button>
        </div>
      </form>
    </section>`;
  },

  results() {
    const list = byMatch(filteredJobs());
    const bits = [];
    if (state.query.trim()) bits.push(`“${esc(state.query.trim())}”`);
    if (state.location !== 'Any') bits.push(state.location);
    if (state.industry !== 'Any') bits.push(state.industry);
    const summary = `${list.length} job opening${list.length === 1 ? '' : 's'}${bits.length ? ' for ' + bits.join(' · ') : ''}`;
    return `
    <section class="stack-sm" style="gap:16px">
      <div class="row between" style="align-items:flex-end">
        <div><h1 style="font-size:28px">Search results</h1><p class="muted" style="margin-top:4px">${summary}</p></div>
        <button class="btn" data-go="adv">Refine search</button>
      </div>
      ${list.map((j) => `
        <button class="row-btn" data-open="${j.id}">
          ${jobLogo(j, 56, 56)}
          <span class="stack-sm" style="gap:6px;min-width:0">
            <span class="eyebrow">Job offer</span>
            <strong style="font-size:18px">${esc(j.title)} — ${esc(j.company)}</strong>
            <span class="muted">${esc(j.location)} · ${esc(j.industry)}${j.employmentType ? ` · ${esc(j.locationType)}` : ''}</span>
            <span>${esc(j.summary)}</span>
            <span class="match">${matchText(j)}</span>
          </span>
        </button>`).join('')}
      ${list.length ? '' : `
        <div class="card lg stack-sm" style="align-items:flex-start">
          <strong style="font-size:18px">No job offers match that search.</strong>
          <button class="btn" data-action="resetFilters">Clear search and filters</button>
        </div>`}
    </section>`;
  },

  offer() {
    const j = currentJob();
    const applied = state.applied.includes(j.id);
    const companyUser = state.activeProfile === 'company';
    return `
    <section class="stack">
      <div><button class="link" data-go="${companyUser ? 'company' : 'results'}">← Back to ${companyUser ? 'company profile' : 'results'}</button></div>
      <div class="card lg row" style="gap:24px">
        ${jobLogo(j, 120, 80, 24)}
        <div class="stack-sm" style="flex:1 1 260px;gap:4px">
          <button class="link tight" data-go="company" style="align-self:flex-start;font-size:17px">${esc(j.company)}</button>
          <h1 style="font-size:28px">${esc(j.title)}</h1>
          <span class="muted">${esc(j.location)} · ${esc(j.industry)}${j.employmentType ? ` · ${esc(j.locationType)}` : ''}</span>
        </div>
        ${companyUser ? '<span class="chip">Company listing preview</span>' : applied ? '<span class="chip ok big">Application sent</span>' : '<button class="btn btn-primary" data-action="apply">Apply</button>'}
      </div>
      <div class="grid-wide">
        <div class="card stack-sm">
          <h2 style="font-size:20px">Job description</h2>
          <p class="body">${esc(j.desc)}</p>
          ${j.responsibilities ? `<div><h3 class="label">Responsibilities</h3><p class="body">${esc(j.responsibilities)}</p></div>` : ''}
          ${j.requirements ? `<div><h3 class="label">Requirements</h3><p class="body">${esc(j.requirements)}</p></div>` : ''}
          ${j.compensation || j.deadline || j.employmentType ? `
            <div class="job-offer-details">
              ${j.employmentType ? `<p><strong>Employment type</strong><span>${esc(j.employmentType)}</span></p>` : ''}
              ${j.compensation ? `<p><strong>Compensation</strong><span>${esc(j.compensation)}</span></p>` : ''}
              ${j.deadline ? `<p><strong>Application deadline</strong><span>${esc(j.deadline)}</span></p>` : ''}
            </div>` : ''}
        </div>
        <div class="card stack-sm">
          <h2 style="font-size:20px">${j.skillsLabel || (j.skills.length ? 'Skills required' : 'Offer information')}</h2>
          <p class="muted">${matchText(j)}</p>
          ${j.skills.map((k) => `
            <div class="skill-row">
              <span class="label">${k}</span>
              ${has(k)
                ? '<span class="chip ok">✓ You have this</span>'
                : `<span class="row" style="gap:12px"><span class="chip warn">Missing</span><button class="link tight" data-course="${k}">Take course</button></span>`}
            </div>`).join('')}
        </div>
      </div>
    </section>`;
  },

  course() {
    const c = esc(state.course);
    const done = has(state.course);
    return `
    <section class="stack" style="max-width:860px">
      <div><button class="link" data-go="${state.courseFrom}">← Back to ${state.courseFrom === 'skills' ? 'Skill builder' : 'internship'}</button></div>
      <div class="card lg row" style="gap:28px">
        <div class="logo" style="width:200px;height:120px;background:#FCE3C4">${I.course}</div>
        <div class="stack-sm" style="flex:1 1 280px;gap:10px">
          <h1 style="font-size:30px">${c} Skills Course</h1>
          <p class="body">Complete this course to become certified in ${c}, and add it to your skills page.</p>
          <div>${done
            ? '<span class="chip ok big">✓ Certified — added to your profile</span>'
            : '<button class="btn btn-primary" data-action="takeCourse">Take course</button>'}</div>
        </div>
      </div>
      <div class="card">
        <h2 style="font-size:20px;margin-bottom:8px">What's in the course</h2>
        <ol style="margin:0;padding-left:20px;line-height:2">
          <li>${c} fundamentals</li><li>Hands-on project</li><li>Final assessment and certificate</li>
        </ol>
      </div>
      ${done ? `<div class="row">
        <button class="btn btn-primary" data-go="${state.courseFrom}">${state.courseFrom === 'skills' ? 'Back to Skill builder' : 'Back to the internship'}</button>
        <button class="btn" data-go="profile">View my profile</button></div>` : ''}
    </section>`;
  },

  profile() {
    const applied = allJobs().filter((j) => state.applied.includes(j.id));
    const receivedMessages = state.messages.filter((message) => message.applicantId === 'james-parsons');
    return `
    <section class="stack">
      <div class="card lg row" style="gap:24px">
        <span class="avatar" style="width:96px;height:96px">${I.person(56)}</span>
        <div style="flex:1 1 240px"><h1 style="font-size:30px">James Parsons</h1><p class="muted" style="margin-top:4px">Student · UNC Charlotte · B.S. Computer Science, Class of 2028</p></div>
        <button class="btn" data-action="openModal">Edit hard skills</button>
      </div>
      <div class="grid">
        <div class="card stack-sm"><h2 style="font-size:18px">Hard skills</h2>
          <div class="chips">${state.hard.map((h) => `<span class="chip">${esc(h)}</span>`).join('') || '<span class="muted">None yet</span>'}</div></div>
        <div class="card stack-sm"><h2 style="font-size:18px">Soft skills</h2>
          <div class="chips">${state.soft.map((h) => `<span class="chip">${esc(h)}</span>`).join('')}</div></div>
      </div>
      <div class="card"><h2 style="font-size:18px;margin-bottom:8px">Biography</h2>
        <p class="body">Junior computer science student at UNC Charlotte focused on backend development. Built a course-scheduling web app in Java for a team project and maintains the CSS for the campus coding club’s site. Looking for a summer 2027 internship to get hands-on experience shipping production services.</p></div>
      <div class="card stack-sm" style="gap:8px"><h2 style="font-size:18px">Applications</h2>
        ${applied.length
          ? applied.map((j) => `<button class="link" data-open="${esc(j.id)}" style="align-self:flex-start">${esc(j.title)} — ${esc(j.company)}</button>`).join('')
          : '<p class="muted">No applications yet. <button class="link" data-go="home" style="min-height:0">Find an internship</button></p>'}
      </div>
      ${receivedMessages.length ? `
        <div class="card stack-sm">
          <h2 style="font-size:18px">Messages from employers</h2>
          <div class="message-history">
            ${receivedMessages.map((message) => `
              <article class="message-item">
                <div class="message-item-heading"><strong>Great Match Inc. · ${esc(message.jobTitle)}</strong><span>${esc(new Date(message.sentAt).toLocaleString())}</span></div>
                <p>${esc(message.body)}</p>
              </article>`).join('')}
          </div>
        </div>` : ''}
    </section>`;
  },

  applicant() {
    const applications = state.companyNotifications.filter((notification) => notification.applicantId === 'james-parsons');
    return `
    <section class="stack">
      <div><button class="link" data-go="company">← Back to company profile</button></div>
      <div class="card lg row" style="gap:24px">
        <span class="avatar" style="width:96px;height:96px">${I.person(56)}</span>
        <div><p class="section-eyebrow">Applicant profile</p><h1 style="font-size:30px;margin-top:5px">James Parsons</h1><p class="muted" style="margin-top:4px">UNC Charlotte · B.S. Computer Science, Class of 2028</p></div>
      </div>
      <div class="grid">
        <div class="card stack-sm"><h2 style="font-size:18px">Hard skills</h2><div class="chips">${state.hard.map((skill) => `<span class="chip">${esc(skill)}</span>`).join('') || '<span class="muted">None yet</span>'}</div></div>
        <div class="card stack-sm"><h2 style="font-size:18px">Soft skills</h2><div class="chips">${state.soft.map((skill) => `<span class="chip">${esc(skill)}</span>`).join('')}</div></div>
      </div>
      <div class="card"><h2 style="font-size:18px;margin-bottom:8px">Biography</h2>
        <p class="body">Junior computer science student at UNC Charlotte focused on backend development. Built a course-scheduling web app in Java for a team project and maintains the CSS for the campus coding club’s site. Looking for a summer 2027 internship to get hands-on experience shipping production services.</p>
      </div>
      <div class="card stack-sm">
        <h2 style="font-size:18px">Applications to Great Match Inc.</h2>
        ${applications.length
          ? applications.map((application) => `<button class="link" data-open="${esc(application.jobId)}" style="align-self:flex-start">${esc(application.jobTitle)}</button>`).join('')
          : '<p class="muted">No applications to this company yet.</p>'}
      </div>
    </section>`;
  },

  cal() {
    const cells = [];
    for (let i = 0; i < FIRST_WEEKDAY; i++) cells.push('<span></span>');
    for (let d = 1; d <= DAYS_IN_MONTH; d++) {
      const ev = eventsOn(d).length > 0;
      const cls = ['day', d === state.day && 'selected', d === TODAY && 'today'].filter(Boolean).join(' ');
      cells.push(`<button class="${cls}" data-day="${d}" aria-label="October ${d}${ev ? ', has events' : ''}"><span>${d}</span>${ev ? '<span class="dot"></span>' : ''}</button>`);
    }
    const events = eventsOn(state.day);
    return `
    <section class="row" style="gap:20px;align-items:flex-start">
      <div class="card stack-sm" style="flex:3 1 460px;gap:16px">
        <h1 style="font-size:26px">October 2026</h1>
        <div class="cal-head"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
        <div class="cal-grid">${cells.join('')}</div>
      </div>
      <div class="card stack-sm" style="flex:1 1 260px">
        <h2 style="font-size:20px">October ${state.day}</h2>
        ${events.length
          ? events.map((e) => `<div class="event"><div class="label">${e.t}</div><div style="font-size:14px;color:var(--ink-2)">${e.time}</div></div>`).join('')
          : '<p class="muted">Nothing scheduled.</p>'}
      </div>
    </section>`;
  },

  company() {
    const companyJobs = allJobs().filter((job) => job.company === 'Great Match Inc.');
    const selectedMessageTarget = state.companyNotifications.some((application) => application.applicationId === state.messageTarget)
      ? state.messageTarget
      : state.companyNotifications[0]?.applicationId;
    return `
    <section class="stack">
      ${state.activeProfile === 'company' ? `
        <section class="manager-notifications" aria-labelledby="manager-notifications-title" aria-live="polite">
          <div class="manager-notifications-header">
            <div>
              <p class="section-eyebrow">Notifications</p>
              <h2 id="manager-notifications-title">Job applications</h2>
              <p class="muted">${state.companyNotifications.length
                ? `${state.companyNotifications.length} applicant${state.companyNotifications.length === 1 ? '' : 's'} to review`
                : 'New applications will appear here.'}</p>
            </div>
            <span class="chip">${state.companyNotifications.length} ${state.notifSeen ? 'total' : 'new'}</span>
          </div>
          ${state.companyNotifications.length
            ? `<div class="manager-notification-list">
              ${state.companyNotifications.map((notification) => `
                <article class="manager-notification">
                  <div class="manager-notification-copy">
                    <strong>${esc(notification.applicantName)} applied for ${esc(notification.jobTitle)}</strong>
                    <span>New applicant · ${esc(notification.jobTitle)}</span>
                  </div>
                  <div class="row manager-notification-actions">
                    <button class="btn btn-primary" type="button" data-open="${esc(notification.jobId)}">View job</button>
                    <button class="btn" type="button" data-applicant="${esc(notification.applicantId)}">View applicant</button>
                    <button class="btn" type="button" data-message-target-app="${esc(notification.applicationId)}">Message applicant</button>
                  </div>
                </article>`).join('')}
            </div>`
            : '<p class="manager-notifications-empty">You’re all caught up. There are no new applications.</p>'}
        </section>` : ''}
      ${state.activeProfile === 'company' ? `
        <section id="message-manager" class="message-manager" aria-labelledby="message-manager-title">
          <div class="manager-notifications-header">
            <div>
              <p class="section-eyebrow">Company workspace</p>
              <h2 id="message-manager-title">Message manager</h2>
              <p class="muted">Contact applicants directly about the jobs they applied for.</p>
            </div>
            <span class="chip">${state.companyNotifications.length} application${state.companyNotifications.length === 1 ? '' : 's'}</span>
          </div>
          ${state.companyNotifications.length ? `
            <form class="message-compose" data-submit="sendMessage">
              <label class="stack-sm" for="message-recipient">
                <span class="label">Applicant and job</span>
                <select class="field" id="message-recipient" name="application" required>
                  ${state.companyNotifications.map((application) => `
                    <option value="${esc(application.applicationId)}"${application.applicationId === selectedMessageTarget ? ' selected' : ''}>
                      ${esc(application.applicantName)} · ${esc(application.jobTitle)}
                    </option>`).join('')}
                </select>
              </label>
              <label class="stack-sm" for="message-body">
                <span class="label">Message</span>
                <textarea class="field multiline" id="message-body" name="message" maxlength="1000" required placeholder="Write a message to this applicant…"></textarea>
              </label>
              <div class="row"><button class="btn btn-primary" type="submit">Send message</button></div>
            </form>` : '<p class="manager-notifications-empty">Applicants will appear here after they apply to one of your jobs.</p>'}
          <div class="stack-sm">
            <h3 class="label">Sent messages</h3>
            ${state.messages.length
              ? `<div class="message-history">
                ${state.messages.map((message) => `
                  <article class="message-item">
                    <div class="message-item-heading"><strong>To ${esc(message.applicantName)} · ${esc(message.jobTitle)}</strong><span>${esc(new Date(message.sentAt).toLocaleString())}</span></div>
                    <p>${esc(message.body)}</p>
                  </article>`).join('')}
              </div>`
              : '<p class="manager-notifications-empty">Messages you send will appear here.</p>'}
          </div>
        </section>` : ''}
      <div class="card lg row" style="gap:24px">
        <span class="avatar" style="width:96px;height:96px;background:#D6F2E2;color:#173F35;font-size:28px">GM</span>
        <div style="flex:1 1 240px"><h1 style="font-size:30px">Great Match Inc.</h1><p class="muted" style="margin-top:4px">Company profile · Software</p></div>
        ${state.activeProfile === 'company' ? `<button class="btn btn-primary" type="button" data-action="toggleOfferForm" aria-expanded="${state.createOfferOpen}"${state.createOfferOpen ? ' aria-controls="create-job-offer-form"' : ''}>${state.createOfferOpen ? 'Close form' : 'Create job offer'}</button>` : ''}
      </div>
      ${state.activeProfile === 'company' && state.createOfferOpen ? `
        <form id="create-job-offer-form" class="card lg stack" data-submit="createOffer">
          <div><p class="section-eyebrow">Company workspace</p><h2 style="font-size:22px;margin-top:5px">Create a job offer</h2></div>
          <label class="stack-sm" for="offer-template">
            <span class="label">Start from a template</span>
            <select class="field" id="offer-template" data-offer-template>
              <option value="">Blank job offer</option>
              <option value="softwareEngineering">Software engineering internship</option>
              <option value="dataAnalytics">Data analytics internship</option>
              <option value="productDesign">Product design internship</option>
            </select>
            <span class="muted">Templates prefill editable fields and suggested hard skills.</span>
          </label>
          <div class="grid">
            <label class="stack-sm" for="offer-title"><span class="label">Job title</span><input class="field" id="offer-title" name="title" maxlength="100" required></label>
            <label class="stack-sm" for="offer-location"><span class="label">Location</span><input class="field" id="offer-location" name="location" placeholder="City, state, or region" required></label>
            <label class="stack-sm" for="offer-arrangement"><span class="label">Work arrangement</span>
              <select class="field" id="offer-arrangement" name="locationType" required>
                <option value="On-site">On-site</option><option value="Hybrid">Hybrid</option><option value="Remote">Remote</option>
              </select>
            </label>
            <label class="stack-sm" for="offer-type"><span class="label">Employment type</span>
              <select class="field" id="offer-type" name="employmentType" required>
                <option value="Internship">Internship</option><option value="Full-time">Full-time</option><option value="Part-time">Part-time</option><option value="Contract">Contract</option>
              </select>
            </label>
            <label class="stack-sm" for="offer-compensation"><span class="label">Compensation</span><input class="field" id="offer-compensation" name="compensation" placeholder="e.g. $22/hour or $65,000/year"></label>
            <label class="stack-sm" for="offer-deadline"><span class="label">Application deadline</span><input class="field" id="offer-deadline" name="deadline" type="date"></label>
          </div>
          <label class="stack-sm" for="offer-description"><span class="label">Job description</span><textarea class="field multiline" id="offer-description" name="description" required></textarea></label>
          <label class="stack-sm" for="offer-responsibilities"><span class="label">Responsibilities</span><textarea class="field multiline" id="offer-responsibilities" name="responsibilities"></textarea></label>
          <label class="stack-sm" for="offer-requirements"><span class="label">Requirements</span><textarea class="field multiline" id="offer-requirements" name="requirements"></textarea></label>
          <fieldset class="offer-skill-fieldset">
            <legend class="label">Preferred hard skills</legend>
            <p class="muted">Select skills students should have. These are used to calculate each student’s match.</p>
            <div class="offer-skill-list">
              ${AVAILABLE_HARD_SKILLS.map((skill) => `
                <label class="offer-skill">
                  <input type="checkbox" name="skills" value="${esc(skill)}" data-hard-skill>
                  <span>${esc(skill)}</span>
                </label>`).join('')}
            </div>
          </fieldset>
          <p class="muted">Published offers will appear in Discover and on this company profile.</p>
          <div class="row">
            <button class="btn" type="button" data-action="toggleOfferForm">Cancel</button>
            <button class="btn btn-primary" type="submit">Publish job offer</button>
          </div>
        </form>` : ''}
      <div class="grid">
        <div class="card stack-sm"><h2 style="font-size:18px">Hard skills we look for</h2>
          <div class="chips"><span class="chip">Java</span><span class="chip">CSS</span><span class="chip">Docker</span></div></div>
        <div class="card stack-sm"><h2 style="font-size:18px">Soft skills we look for</h2>
          <div class="chips"><span class="chip">Team player</span><span class="chip">Clear communication</span></div></div>
      </div>
      <div class="card"><h2 style="font-size:18px;margin-bottom:8px">Biography</h2>
        <p class="body">Great Match Inc. builds internal tools and services that help mid-sized companies manage hiring and onboarding. The platform team hires interns every summer to work on real Java services, with a dedicated mentor and weekly code reviews.</p></div>
      <div class="card stack-sm" style="gap:8px"><h2 style="font-size:18px">Open job offers</h2>
        ${companyJobs.map((job) => `<button class="link" data-open="${esc(job.id)}" style="align-self:flex-start">${esc(job.title)}</button>`).join('')}</div>
    </section>`;
  },

  school() {
    const mini = [];
    for (let i = 0; i < FIRST_WEEKDAY; i++) mini.push('<span></span>');
    for (let d = 1; d <= DAYS_IN_MONTH; d++) {
      const cls = [eventsOn(d).length && 'has', d === TODAY && 'today'].filter(Boolean).join(' ');
      mini.push(`<span class="${cls}">${d}</span>`);
    }
    return `
    <section class="stack">
      <h1 style="font-size:30px">UNC Charlotte — school home</h1>
      <div class="row" style="gap:20px;align-items:flex-start">
        <div class="card stack-sm" style="flex:2 1 380px;gap:8px">
          <h2 style="font-size:20px;margin-bottom:4px">Students</h2>
          <button class="row-btn" data-go="profile" style="padding:14px;align-items:center">
            <span class="avatar" style="width:40px;height:40px">JP</span>
            <span class="stack-sm" style="gap:0"><strong>James Parsons</strong><span class="muted" style="font-size:14px">${esc(state.hard.join(', ') || 'No hard skills yet')}</span></span>
          </button>
          <p class="muted" style="margin-top:8px;font-size:14px">More students appear here as they join Pathway.</p>
        </div>
        <div class="stack" style="flex:1 1 280px">
          <div class="card stack-sm" style="gap:10px">
            <h2 style="font-size:20px">Notes</h2>
            ${state.notes.map((n) => `<div class="note">${esc(n)}</div>`).join('')}
            <form class="row" data-submit="addNote" style="gap:8px;flex-wrap:nowrap">
              <label for="note" class="sr-only">New note</label>
              <input id="note" name="note" class="field" type="text" placeholder="Add a note">
              <button class="btn" type="submit">Add</button>
            </form>
          </div>
          <div class="card stack-sm" style="gap:10px">
            <div class="row between"><h2 style="font-size:20px">October</h2><button class="link tight" data-go="cal">Open calendar</button></div>
            <div class="mini">${mini.join('')}</div>
          </div>
        </div>
      </div>
    </section>`;
  }
};

function modal() {
  if (!state.modal) return '';
  return `
  <div class="overlay" data-action="closeModal">
    <div class="card modal stack-sm" role="dialog" aria-modal="true" aria-labelledby="mt" style="gap:16px">
      <h2 id="mt" style="font-size:22px">Update hard skills</h2>
      <div class="chips">
        ${state.hard.map((h) => `<span class="chip" style="background:#FCE3C4;padding-right:4px">${esc(h)}<button class="chip-x" data-remove="${esc(h)}" aria-label="Remove ${esc(h)}">×</button></span>`).join('') || '<span class="muted">No hard skills yet</span>'}
      </div>
      <form class="row" data-submit="addSkill" style="gap:8px;flex-wrap:nowrap">
        <label for="ns" class="sr-only">New hard skill</label>
        <input id="ns" name="skill" class="field" type="text" maxlength="40" placeholder="Add a skill, e.g. SQL" autofocus>
        <button class="btn" type="submit">Add</button>
      </form>
      ${state.skillError ? `<p role="alert" style="color:#B42318;font-size:14px;margin:0">${esc(state.skillError)}</p>` : ''}
      <div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-action="closeModal">Done</button></div>
    </div>
  </div>`;
}

// ---------- render ----------
function render() {
  const s = state.screen;
  document.documentElement.dataset.theme = state.darkMode ? 'dark' : 'light';
  if (s === 'login') {
    document.getElementById('app').innerHTML = screens.login();
    return;
  }

  const companyUser = state.activeProfile === 'company';
  const studentFlow = ['home', 'results', 'offer', 'course'].includes(s);
  const navBtn = (go, label, ic, active) =>
    `<button class="nav${active ? ' active' : ''}" data-go="${go}"${active ? ' aria-current="page"' : ''}>${ic}<span>${label}</span></button>`;
  const profileStrength = Math.min(100, 38 + state.hard.length * 20);

  document.getElementById('app').innerHTML = `
  <div class="shell">
    <nav class="sidebar" aria-label="Main">
      <button class="brand" data-go="${companyUser ? 'company' : 'home'}" aria-label="Pathway home">${I.logo}<span>Pathway</span></button>
      ${companyUser ? `
        <div class="nav-label">Company workspace</div>
        ${navBtn('company', 'Company profile', I.company, s === 'company')}
      ` : `
        <div class="nav-label">Workspace</div>
        ${navBtn('home', 'Discover', I.search, studentFlow)}
        ${navBtn('applications', 'Applications', I.applications, s === 'applications')}
        ${navBtn('skills', 'Skill builder', I.book, s === 'skills' || s === 'course')}
        ${navBtn('cal', 'Calendar', I.cal, s === 'cal')}
        <div class="nav-label spaced">Other views</div>
        ${navBtn('school', 'School home', I.school, s === 'school')}
        <a class="nav" href="profile-mockup.html">${I.user}<span>Full profile page</span></a>
        <a class="nav" href="profile-skill-mockup.html">${I.book}<span>Profile skill picker</span></a>
        <a class="nav" href="pathway_school_administration_dashboard.html">${I.school}<span>School admin dashboard</span></a>
      `}
      <div class="sidebar-spacer"></div>
      ${companyUser ? '' : `<button class="profile-strength" data-go="profile">
        <span class="profile-strength__heading"><span>Profile strength</span><strong>${profileStrength}%</strong></span>
        <span class="profile-strength__track"><span style="width:${profileStrength}%"></span></span>
        <span class="profile-strength__hint">${state.hard.length < 4 ? `Add ${4 - state.hard.length} more skill${4 - state.hard.length === 1 ? '' : 's'} to stand out.` : 'Your profile is looking great.'}</span>
        <span class="profile-strength__link">Improve profile ${I.arrow}</span>
      </button>`}
      <button class="sidebar-user" data-go="${companyUser ? 'company' : 'profile'}">
        <span class="user-initials">${companyUser ? 'GM' : 'JP'}</span><span class="sidebar-user__copy"><strong>${companyUser ? 'Great Match Inc.' : 'James Parsons'}</strong><small>${companyUser ? 'Company profile' : 'UNC Charlotte'}</small></span>${I.arrow}
      </button>
      <button class="reset-demo" type="button" data-action="logout">Switch demo profile</button>
      <button class="reset-demo" type="button" data-action="resetDemo">Reset demo data</button>
    </nav>
    <div class="content">
      <header class="topbar">
        <div class="topbar-title"><span>${companyUser ? 'Company portal' : 'Student portal'}</span><strong class="crumb">${s === 'offer' && companyUser ? 'Company · Job offer' : CRUMBS[s]}</strong></div>
        <div class="row topbar-actions">
          <button class="icon-button" type="button" data-action="toggleTheme" aria-pressed="${state.darkMode}" aria-label="Switch to ${state.darkMode ? 'light' : 'dark'} mode">
            ${state.darkMode ? I.sun : I.moon}
          </button>
          <button class="icon-button notification-button" type="button" data-action="notifications" aria-label="Notifications">
            ${I.bell}${state.notifSeen ? '' : '<span class="notification-dot"></span>'}
          </button>
          <button class="topbar-avatar" data-go="${companyUser ? 'company' : 'profile'}" aria-label="Open ${companyUser ? 'Great Match Inc.' : 'James Parsons'} profile">
            <span>${companyUser ? 'GM' : 'JP'}</span>
          </button>
        </div>
      </header>
      ${state.toast ? `<div class="toast" role="status"><span>${esc(state.toast)}</span><button class="link" data-action="dismissToast">Dismiss</button></div>` : ''}
      <main class="${s === 'home' ? 'discover-main' : 'app-main'}">${screens[s]()}</main>
    </div>
    ${modal()}
  </div>`;

  if (state.modal) document.getElementById('ns')?.focus();
}

// ---------- confetti ----------
// launchConfetti comes from confetti.js (loaded in index.html before app.js).
function celebrate() {
  if (typeof window.launchConfetti === 'function') window.launchConfetti();
}

// ---------- actions ----------
const actions = {
  toggleTheme: () => set({ darkMode: !state.darkMode }),
  resetFilters: () => set({ query: '', location: 'Any', industry: 'Any', filtersOpen: false }),
  toggleFilters: () => set({ filtersOpen: !state.filtersOpen }),
  notifications: () => {
    if (state.activeProfile === 'company') {
      set({ screen: 'company', notifSeen: true, toast: '' });
      window.scrollTo(0, 0);
      return;
    }
    set({ notifSeen: true, toast: state.notifSeen
      ? 'You’re all caught up on notifications.'
      : 'Reminder: Interview with Great Match Inc. on Oct 23 at 10:00 AM.' });
  },
  resetDemo: () => {
    try { localStorage.removeItem(HardSkillsRepository.STORAGE_KEY); } catch (err) { /* storage unavailable */ }
    Object.assign(state, {
      screen: state.activeProfile === 'company' ? 'company' : 'home',
      hard: [...HardSkillsRepository.DEFAULT_SKILLS], query: '', location: 'Any', industry: 'Any',
      jobId: 'gm', course: 'Docker', modal: false, skillError: '', filtersOpen: false, day: 23, applied: [],
      jobOffers: [], createOfferOpen: false, companyNotifications: [], messages: [], messageTarget: '',
      courseFrom: 'offer', notifSeen: false,
      notes: ['Career fair sign-ups close Friday.', 'Remind students to update their profiles before applying.']
    });
    set({ toast: 'Demo data reset.' });
    window.scrollTo(0, 0);
  },
  logout: () => set({ screen: 'login', activeProfile: null, createOfferOpen: false, modal: false, toast: '' }),
  toggleOfferForm: () => {
    if (state.activeProfile === 'company') set({ createOfferOpen: !state.createOfferOpen, toast: '' });
  },
  apply: () => {
    const j = currentJob();
    if (!state.applied.includes(j.id)) {
      const companyNotification = j.company === 'Great Match Inc.'
        ? [{
            applicationId: `james-parsons:${j.id}`,
            applicantId: 'james-parsons',
            applicantName: 'James Parsons',
            jobId: j.id,
            jobTitle: j.title
          }]
        : [];
      set({
        applied: state.applied.concat(j.id),
        companyNotifications: companyNotification.concat(state.companyNotifications),
        notifSeen: companyNotification.length ? false : state.notifSeen,
        toast: `Application sent to ${j.company.replace(/\.$/, '')}. A follow-up was added to your calendar on Oct 28.`
      });
      celebrate();
    }
  },
  takeCourse: () => {
    if (!has(state.course)) {
      const updated = state.hard.concat(state.course);
      const res = HardSkillsRepository.save(updated);
      if (res.ok) {
        set({ hard: updated, toast: `${state.course} added to your hard skills.` });
        celebrate();
      } else {
        set({ toast: res.error });
      }
    }
  },
  openModal: () => set({ modal: true, skillError: '' }),
  closeModal: () => set({ modal: false, skillError: '' }),
  dismissToast: () => set({ toast: '' })
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-go],[data-open],[data-applicant],[data-message-target-app],[data-course],[data-day],[data-remove],[data-action],[data-location]');
  if (!el) return;
  // clicking inside the modal card shouldn't close it via the overlay
  if (el.classList.contains('overlay') && e.target !== el) return;
  const d = el.dataset;
  if (d.go) { set({ screen: d.go, modal: false, toast: '' }); window.scrollTo(0, 0); }
  else if (d.open) {
    set({ screen: 'offer', jobId: d.open, notifSeen: state.activeProfile === 'company' ? true : state.notifSeen, toast: '' });
    window.scrollTo(0, 0);
  }
  else if (d.applicant) { set({ screen: 'applicant', notifSeen: true, toast: '' }); window.scrollTo(0, 0); }
  else if (d.messageTargetApp) {
    set({ messageTarget: d.messageTargetApp, toast: '' });
    document.getElementById('message-manager')?.scrollIntoView({ behavior: 'smooth' });
  }
  else if (d.course) { set({ screen: 'course', course: d.course, courseFrom: state.screen === 'skills' ? 'skills' : 'offer', toast: '' }); window.scrollTo(0, 0); }
  else if (d.day) set({ day: Number(d.day) });
  else if (d.location) set({ location: d.location });
  else if (d.remove) {
    const updated = state.hard.filter((h) => h !== d.remove);
    const res = HardSkillsRepository.save(updated);
    if (res.ok) {
      set({ hard: updated, skillError: '' });
    } else {
      set({ skillError: res.error });
    }
  }
  else if (d.action) actions[d.action]();
});

// Keep typed values in state without re-rendering (so inputs keep focus)
document.addEventListener('input', (e) => {
  const key = e.target.dataset.bind;
  if (key) state[key] = e.target.value;
});

document.addEventListener('change', (e) => {
  const messageRecipient = e.target.closest('[name="application"]');
  if (messageRecipient) state.messageTarget = messageRecipient.value;

  const selector = e.target.closest('[data-offer-template]');
  if (!selector) return;

  const template = OFFER_TEMPLATES[selector.value];
  const values = template || {
    title: '',
    location: '',
    locationType: 'On-site',
    employmentType: 'Internship',
    compensation: '',
    deadline: '',
    description: '',
    responsibilities: '',
    requirements: '',
    skills: []
  };
  Object.entries(values).forEach(([name, value]) => {
    if (name === 'skills') return;
    selector.form.elements.namedItem(name).value = value;
  });
  selector.form.querySelectorAll('[data-hard-skill]').forEach((input) => {
    input.checked = (template?.skills || []).includes(input.value);
  });
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-submit]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.submit;
  if (kind === 'login') {
    const profile = new FormData(form).get('profile');
    if (profile !== 'student' && profile !== 'company') return;
    set({
      activeProfile: profile,
      screen: profile === 'company' ? 'company' : 'profile',
      createOfferOpen: false,
      toast: ''
    });
    return;
  }
  if (kind === 'search') set({ screen: 'results', toast: '' });
  if (kind === 'createOffer') {
    if (state.activeProfile !== 'company') {
      set({ createOfferOpen: false, toast: 'Only company managers can publish job offers.' });
      return;
    }
    const formData = new FormData(form);
    const values = Object.fromEntries(formData.entries());
    const title = String(values.title || '').trim();
    const description = String(values.description || '').trim();
    const location = String(values.location || '').trim();
    if (!title || !description || !location) {
      set({ toast: 'Please complete the job title, description, and location.' });
      return;
    }

    const deadline = String(values.deadline || '').trim();
    const offer = {
      id: `gm-${Date.now()}`,
      company: 'Great Match Inc.',
      initials: 'GM',
      tint: '#D6F2E2',
      title,
      location,
      locationType: String(values.locationType),
      industry: 'Software',
      skills: formData.getAll('skills').map(String),
      skillsLabel: 'Preferred hard skills',
      term: deadline ? `Apply by ${deadline}` : 'Open until filled',
      summary: description.slice(0, 160),
      desc: description,
      responsibilities: String(values.responsibilities || '').trim(),
      requirements: String(values.requirements || '').trim(),
      employmentType: String(values.employmentType),
      compensation: String(values.compensation || '').trim(),
      deadline
    };
    set({
      jobOffers: state.jobOffers.concat(offer),
      createOfferOpen: false,
      toast: `${title} has been published.`
    });
  }
  if (kind === 'sendMessage') {
    if (state.activeProfile !== 'company') {
      set({ toast: 'Only company managers can message applicants.' });
      return;
    }
    const formData = new FormData(form);
    const applicationId = String(formData.get('application') || '');
    const application = state.companyNotifications.find((item) => item.applicationId === applicationId);
    const body = String(formData.get('message') || '').trim();
    if (!application) {
      set({ toast: 'Select an applicant who has applied to one of your jobs.' });
      return;
    }
    if (!body) {
      set({ toast: 'Please write a message before sending.' });
      return;
    }
    set({
      messages: [{
        applicantId: application.applicantId,
        applicantName: application.applicantName,
        jobId: application.jobId,
        jobTitle: application.jobTitle,
        body,
        sentAt: new Date().toISOString()
      }, ...state.messages],
      messageTarget: applicationId,
      toast: `Message sent to ${application.applicantName}.`
    });
  }
  if (kind === 'addSkill') {
    const v = form.skill.value.trim();
    if (!v) {
      set({ skillError: 'Please enter a skill name before adding.' });
      return;
    }
    if (v.length > 40) {
      set({ skillError: 'Skill name must be 40 characters or fewer.' });
      return;
    }
    const isDuplicate = state.hard.some((s) => s.toLowerCase() === v.toLowerCase());
    if (isDuplicate) {
      set({ skillError: `"${v}" is already in your hard skills.` });
      return;
    }
    const updated = state.hard.concat(v);
    const res = HardSkillsRepository.save(updated);
    if (res.ok) {
      set({ hard: updated, skillError: '' });
      celebrate();
    } else {
      set({ skillError: res.error });
    }
  }
  if (kind === 'addNote') {
    const v = form.note.value.trim();
    if (v) set({ notes: state.notes.concat(v) });
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.modal) set({ modal: false });
});

state.screen = state.activeProfile ? screenFromHash() || 'home' : 'login';
if (location.hash.slice(1) !== state.screen) history.replaceState(null, '', '#' + state.screen);
render();
