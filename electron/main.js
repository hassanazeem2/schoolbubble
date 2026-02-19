const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow  = null;
let utsaWindow  = null;
let uhWindow    = null;
let d2lWindow   = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600,
    titleBarStyle: 'hiddenInset', backgroundColor: '#08080f',
    webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload.js') },
    show: false,
  });
  if (isDev) mainWindow.loadURL('http://localhost:3000');
  else mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
  mainWindow.once('ready-to-show', () => { mainWindow.show(); mainWindow.focus(); });
}

// ── Generic Canvas login window factory ───────────────────────────────────────
function openCanvasLoginWindow({ partition, url, title, loginEvent, closedEvent, onClose }) {
  const sess = session.fromPartition(partition);
  const win = new BrowserWindow({
    width: 1100, height: 780, title, backgroundColor: '#ffffff',
    webPreferences: { nodeIntegration: false, contextIsolation: false, session: sess },
  });
  win.loadURL(url);

  const checkLoggedIn = (navUrl) => {
    // Logged in = on the canvas domain but not on a /login path
    const domain = new URL(url).hostname;
    try {
      const u = new URL(navUrl);
      if (u.hostname === domain && !u.pathname.startsWith('/login'))
        mainWindow.webContents.send(loginEvent);
    } catch (_) {}
  };

  win.webContents.on('did-navigate',    (_, u) => checkLoggedIn(u));
  win.webContents.on('did-finish-load', ()    => checkLoggedIn(win.webContents.getURL()));
  win.on('closed', () => {
    onClose();
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(closedEvent);
  });
  return win;
}

function openUTSALogin() {
  if (utsaWindow && !utsaWindow.isDestroyed()) { utsaWindow.focus(); return; }
  utsaWindow = openCanvasLoginWindow({
    partition:  'persist:utsa-canvas',
    url:        'https://utsa.instructure.com/login/saml',
    title:      'Sign in to UTSA Canvas',
    loginEvent: 'utsa-login-detected',
    closedEvent:'utsa-window-closed',
    onClose:    () => { utsaWindow = null; },
  });
}

function openUHLogin() {
  if (uhWindow && !uhWindow.isDestroyed()) { uhWindow.focus(); return; }
  uhWindow = openCanvasLoginWindow({
    partition:  'persist:uh-canvas',
    url:        'https://uh.instructure.com/login/saml',
    title:      'Sign in to UH Canvas',
    loginEvent: 'uh-login-detected',
    closedEvent:'uh-window-closed',
    onClose:    () => { uhWindow = null; },
  });
}

function openD2LLogin() {
  if (d2lWindow && !d2lWindow.isDestroyed()) { d2lWindow.focus(); return; }
  const sess = session.fromPartition('persist:lonestar-d2l');
  d2lWindow = new BrowserWindow({
    width: 1100, height: 780, title: 'Sign in to Lone Star D2L',
    backgroundColor: '#ffffff',
    webPreferences: { nodeIntegration: false, contextIsolation: false, session: sess },
  });
  d2lWindow.loadURL('https://d2l.lonestar.edu/d2l/login');
  d2lWindow.webContents.on('did-navigate', (_, url) => {
    if (url.includes('d2l.lonestar.edu') && !url.includes('/login') && !url.includes('/d2l/auth'))
      mainWindow.webContents.send('d2l-login-detected');
  });
  d2lWindow.webContents.on('did-finish-load', () => {
    const url = d2lWindow.webContents.getURL();
    if (url.includes('d2l.lonestar.edu') && !url.includes('/login') && !url.includes('/d2l/auth'))
      mainWindow.webContents.send('d2l-login-detected');
  });
  d2lWindow.on('closed', () => {
    d2lWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('d2l-window-closed');
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED CANVAS SCRAPER  (works for any Canvas instance)
// ═══════════════════════════════════════════════════════════════════════════════
async function scrapeCanvasInstance({ partition, baseUrl, platform, schoolName, win, progressPlatform }) {
  const sess = session.fromPartition(partition);
  const domain = new URL(baseUrl).hostname;
  const cookies = await sess.cookies.get({ domain });
  const ch = cookies.map(c => `${c.name}=${c.value}`).join('; ');
  if (!ch) throw new Error(`No session found for ${schoolName}. Please log in first.`);

  progress(`Getting your ${schoolName} profile...`, 8, progressPlatform);
  let user = { name: `${schoolName} Student`, email: '', avatar_url: '' };
  try {
    const u = await apiGet(ch, baseUrl, '/users/self?include[]=email');
    user = { name: u.name || user.name, email: u.email || u.login_id || '', avatar_url: u.avatar_url || '' };
  } catch (_) {}

  progress('Loading courses and grades...', 18, progressPlatform);
  const coursesRaw = await apiGet(ch, baseUrl,
    '/courses?enrollment_state=active&include[]=term&include[]=teachers&include[]=total_scores&per_page=50'
  );
  const studentCourses = (Array.isArray(coursesRaw) ? coursesRaw : []).filter(c =>
    c.enrollments?.some(e => e.type === 'student') && c.name && !c.name.toLowerCase().includes('sandbox')
  );
  if (!studentCourses.length) throw new Error(`No active courses found on ${schoolName} Canvas.`);

  progress('Verifying grades...', 28, progressPlatform);
  const gradeMap = {};
  try {
    const enrollments = await apiGet(ch, baseUrl,
      '/users/self/enrollments?type[]=StudentEnrollment&state[]=active&per_page=100'
    );
    if (Array.isArray(enrollments)) {
      enrollments.forEach(e => {
        if (e.course_id && e.grades)
          gradeMap[e.course_id] = { score: e.grades.current_score, letter: e.grades.current_grade };
      });
    }
  } catch (_) {}

  const COLORS = [
    { color: '#8b5cf6', lightColor: 'rgba(139,92,246,0.12)' },
    { color: '#ec4899', lightColor: 'rgba(236,72,153,0.12)' },
    { color: '#10b981', lightColor: 'rgba(16,185,129,0.12)' },
    { color: '#f59e0b', lightColor: 'rgba(245,158,11,0.12)' },
    { color: '#06b6d4', lightColor: 'rgba(6,182,212,0.12)'  },
    { color: '#f97316', lightColor: 'rgba(249,115,22,0.12)' },
    { color: '#6366f1', lightColor: 'rgba(99,102,241,0.12)' },
    { color: '#14b8a6', lightColor: 'rgba(20,184,166,0.12)' },
    { color: '#a855f7', lightColor: 'rgba(168,85,247,0.12)' },
    { color: '#0ea5e9', lightColor: 'rgba(14,165,233,0.12)' },
  ];

  const classes = [];
  for (let i = 0; i < studentCourses.length; i++) {
    const course = studentCourses[i];
    const pct = 32 + Math.round(((i + 1) / studentCourses.length) * 58);
    progress(`Syncing ${course.course_code || course.name.slice(0, 24)}...`, pct, progressPlatform);

    const palette = COLORS[i % COLORS.length];
    const teacher = course.teachers?.[0]?.display_name ?? 'Instructor';
    const term    = course.term?.name ?? 'Current Term';

    // ── Grade (3-source fallback) ──
    let gradeScore = 0, gradeLetter = 'N/A';
    if (gradeMap[course.id]?.score != null) {
      gradeScore  = gradeMap[course.id].score;
      gradeLetter = gradeMap[course.id].letter || scoreToLetter(gradeScore);
    } else {
      const ce = course.enrollments?.find(e => e.type === 'student');
      if (ce?.computed_current_score != null) {
        gradeScore  = ce.computed_current_score;
        gradeLetter = ce.computed_current_grade || scoreToLetter(gradeScore);
      } else {
        try {
          const perCourse = await apiGet(ch, baseUrl, `/courses/${course.id}/enrollments?user_id=self&per_page=5`);
          const mine = Array.isArray(perCourse) ? perCourse.find(e => e.type === 'StudentEnrollment') : null;
          if (mine?.grades?.current_score != null) {
            gradeScore  = mine.grades.current_score;
            gradeLetter = mine.grades.current_grade || scoreToLetter(gradeScore);
          }
        } catch (_) {}
      }
    }

    // ── Assignments ──
    let assignments = [];
    try {
      assignments = await apiGet(ch, baseUrl,
        `/courses/${course.id}/assignments?include[]=submission&order_by=due_at&per_page=50`
      );
    } catch (_) {}

    // ── Announcements ──
    let announcements = [];
    try {
      const anns = await apiGet(ch, baseUrl,
        `/courses/${course.id}/discussion_topics?only_announcements=true&per_page=5`
      );
      if (Array.isArray(anns)) {
        announcements = anns.slice(0, 3).map(a => ({
          id: String(a.id), title: a.title,
          body: a.message ? a.message.replace(/<[^>]+>/g, '').slice(0, 200) : '',
          postedAt: a.posted_at || a.created_at,
          author: a.user_name || 'Instructor',
        }));
      }
    } catch (_) {}

    classes.push({
      id: `${platform}-${course.id}`, canvasId: course.id,
      name: course.name,
      shortName: course.course_code || course.name.split(' ').slice(0, 3).join(' '),
      courseCode: course.course_code, teacher,
      room: 'Canvas', period: term, schedule: term, term,
      emoji: guessEmoji(course.name),
      color: palette.color, lightColor: palette.lightColor,
      shadowColor: `${palette.color}40`,
      grade: gradeScore, letterGrade: gradeLetter,
      credits: 3, tasks: buildTasks(assignments), announcements,
      platform,
    });
  }

  // Close the login window
  if (win && !win.isDestroyed()) win.close();

  progress('Done! 🎉', 99, progressPlatform);
  await sleep(300);

  const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return {
    user: {
      name: user.name, email: user.email, school: schoolName, grade: 'Student',
      avatarInitials: initials, gpa: 0, platform,
      year: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      avatarUrl: user.avatar_url,
    },
    classes,
  };
}

// ── UTSA scraper ──────────────────────────────────────────────────────────────
async function scrapeUTSA() {
  try {
    const result = await scrapeCanvasInstance({
      partition:        'persist:utsa-canvas',
      baseUrl:          'https://utsa.instructure.com',
      platform:         'utsa',
      schoolName:       'UTSA',
      win:              utsaWindow,
      progressPlatform: 'utsa',
    });
    mainWindow.webContents.send('canvas-data-ready', result);
  } catch (err) {
    mainWindow.webContents.send('canvas-scrape-error', { message: err.message });
  }
}

// ── UH scraper ────────────────────────────────────────────────────────────────
async function scrapeUH() {
  try {
    const result = await scrapeCanvasInstance({
      partition:        'persist:uh-canvas',
      baseUrl:          'https://uh.instructure.com',
      platform:         'uh',
      schoolName:       'UH',
      win:              uhWindow,
      progressPlatform: 'uh',
    });
    mainWindow.webContents.send('canvas-data-ready', result);
  } catch (err) {
    mainWindow.webContents.send('canvas-scrape-error', { message: err.message });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// LONE STAR D2L SCRAPER
// ═══════════════════════════════════════════════════════════════════════════════
async function scrapeD2L() {
  try {
    progress('Connecting to D2L...', 8, 'd2l');
    if (!d2lWindow || d2lWindow.isDestroyed()) throw new Error('D2L window was closed.');

    progress('Loading your courses...', 20, 'd2l');
    const coursesData = await scrapeD2LCourses(d2lWindow);
    if (!coursesData.length) throw new Error('No courses found. Make sure you are logged into Lone Star D2L.');

    const COLORS = [
      { color: '#06b6d4', lightColor: 'rgba(6,182,212,0.12)'  },
      { color: '#8b5cf6', lightColor: 'rgba(139,92,246,0.12)' },
      { color: '#10b981', lightColor: 'rgba(16,185,129,0.12)' },
      { color: '#f59e0b', lightColor: 'rgba(245,158,11,0.12)' },
      { color: '#ec4899', lightColor: 'rgba(236,72,153,0.12)' },
      { color: '#f97316', lightColor: 'rgba(249,115,22,0.12)' },
    ];

    const classes = [];
    for (let i = 0; i < coursesData.length; i++) {
      const course = coursesData[i];
      const pct = 25 + Math.round(((i + 1) / coursesData.length) * 65);
      progress(`Syncing ${course.name.slice(0, 24)}...`, pct, 'd2l');
      const palette = COLORS[i % COLORS.length];

      let tasks = [], gradeScore = 0, gradeLetter = 'N/A';
      try {
        const gradeData = await scrapeD2LGrades(d2lWindow, course.id);
        gradeScore  = gradeData.score;
        gradeLetter = gradeData.letter || scoreToLetter(gradeScore);
        tasks       = gradeData.tasks;
      } catch (e) { console.warn('[D2L] Grades failed for', course.name, e.message); }

      classes.push({
        id: `d2l-${course.id}`,
        name: course.name, shortName: course.code || course.name.split(' ').slice(0, 3).join(' '),
        courseCode: course.code, teacher: course.teacher || 'Instructor',
        room: 'D2L', period: 'Spring 2026', schedule: 'Spring 2026', term: 'Spring 2026',
        emoji: guessEmoji(course.name),
        color: palette.color, lightColor: palette.lightColor, shadowColor: `${palette.color}40`,
        grade: gradeScore, letterGrade: gradeLetter,
        credits: 3, tasks, announcements: [], platform: 'lonestar',
      });
    }

    progress('Done! 🎉', 99, 'd2l');
    await sleep(300);

    let userName = 'Lone Star Student';
    try {
      const nameJson = await d2lWindow.webContents.executeJavaScript(`
        JSON.stringify({name: (document.querySelector('.d2l-navigation-s-header-main-desktop .d2l-typography-label-text, .user-name') || {textContent: ''}).textContent.trim()})
      `);
      const n = JSON.parse(nameJson);
      if (n.name) userName = n.name;
    } catch (_) {}

    const initials = userName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    mainWindow.webContents.send('canvas-data-ready', {
      user: {
        name: userName, email: '', school: 'Lone Star College', grade: 'Student',
        avatarInitials: initials, gpa: 0, platform: 'lonestar',
        year: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      },
      classes,
    });
    if (d2lWindow && !d2lWindow.isDestroyed()) d2lWindow.close();
  } catch (err) {
    mainWindow.webContents.send('canvas-scrape-error', { message: err.message });
  }
}

async function scrapeD2LCourses(win) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Course load timed out')), 20000);
    win.webContents.once('did-finish-load', async () => {
      clearTimeout(timeout);
      await sleep(2000);
      try {
        const raw = await win.webContents.executeJavaScript(`
          (function() {
            var courses = [];
            var cards = document.querySelectorAll('.d2l-my-courses-content .d2l-card, d2l-card, .course-card');
            cards.forEach(function(c) {
              var link = c.querySelector('a[href*="/d2l/home/"]') || c.querySelector('a');
              var name = c.querySelector('.d2l-card-link-label, .course-title, h3');
              if (!link || !name) return;
              var href = link.getAttribute('href') || '';
              var idMatch = href.match(/\\/d2l\\/home\\/(\\d+)/);
              if (!idMatch) return;
              courses.push({ id: idMatch[1], name: name.textContent.trim(), code: '', teacher: '' });
            });
            if (!courses.length) {
              document.querySelectorAll('a[href*="/d2l/home/"]').forEach(function(a) {
                var m = a.href.match(/\\/d2l\\/home\\/(\\d+)/);
                if (!m || courses.find(c => c.id === m[1])) return;
                var txt = a.textContent.trim();
                if (txt.length > 3) courses.push({ id: m[1], name: txt, code: '', teacher: '' });
              });
            }
            return JSON.stringify(courses.slice(0, 10));
          })()
        `);
        resolve(JSON.parse(raw));
      } catch (e) { reject(e); }
    });
    win.loadURL('https://d2l.lonestar.edu/d2l/home');
  });
}

async function scrapeD2LGrades(win, courseId) {
  const gradesUrl = `https://d2l.lonestar.edu/d2l/lms/grades/my_grades/main.d2l?ou=${courseId}`;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Grades timed out')), 18000);
    win.webContents.once('did-finish-load', async () => {
      clearTimeout(timeout);
      await sleep(1800);
      try {
        const raw = await win.webContents.executeJavaScript(`
          (function() {
            var result = { score: null, letter: null, tasks: [] };
            var finalEl = document.querySelector('.d2l-grades-final-grade .d2l-grades-result-heading, .dco-final-grade, .ds-final-points-numerator');
            if (finalEl) { var m = finalEl.textContent.match(/([\\d.]+)%?/); if (m) result.score = parseFloat(m[1]); }
            var rows = document.querySelectorAll('tr.d2l-grades-grade, .d2l-grades-row');
            rows.forEach(function(row) {
              var nameEl = row.querySelector('.d2l-grades-grade-name, .d2l-link, a');
              var name = nameEl ? nameEl.textContent.trim() : '';
              if (!name || name.length < 2) return;
              var scoreEl = row.querySelector('.d2l-grades-result, .d2l-grades-grade-result, .d2l-grades-result-heading');
              var scoreText = scoreEl ? scoreEl.textContent.trim() : '';
              var scoreParts = scoreText.match(/([\\d.]+)\\s*\\/\\s*([\\d.]+)/);
              var dueEl = row.querySelector('.d2l-grades-grade-due-date, .due-date');
              result.tasks.push({
                name: name,
                pointsEarned: scoreParts ? parseFloat(scoreParts[1]) : null,
                pointsPossible: scoreParts ? parseFloat(scoreParts[2]) : null,
                dueDate: dueEl ? dueEl.textContent.trim() : 'No due date',
                status: scoreParts ? 'completed' : 'pending'
              });
            });
            return JSON.stringify(result);
          })()
        `);
        const data = JSON.parse(raw);
        const tasks = data.tasks.slice(0, 30).map((t, i) => ({
          id: `d2l-task-${courseId}-${i}`,
          name: t.name, type: 'assignment',
          status: t.status, dueDate: t.dueDate,
          points: t.pointsPossible || undefined,
          pointsEarned: t.pointsEarned || undefined,
        }));
        resolve({ score: data.score || 0, letter: data.letter, tasks });
      } catch (e) { reject(e); }
    });
    win.loadURL(gradesUrl);
  });
}

// ── Shared helpers ────────────────────────────────────────────────────────────
function buildTasks(apiAssignments) {
  if (!Array.isArray(apiAssignments)) return [];
  return apiAssignments
    .filter(a => a.name && (a.points_possible > 0 || a.submission_types?.length > 0))
    .slice(0, 40)
    .map(a => {
      const sub   = a.submission;
      const dueAt = a.due_at ? new Date(a.due_at) : null;
      const now   = new Date();
      let status = 'pending';
      if (sub?.workflow_state === 'graded' || sub?.submitted_at) status = 'completed';
      else if (sub?.missing || (dueAt && dueAt < now && !sub?.submitted_at)) status = 'overdue';
      return {
        id: String(a.id), name: a.name,
        type: guessTaskType(a.submission_types), status,
        dueDate:    dueAt ? dueAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No due date',
        dueDateRaw: a.due_at || null,
        points:     a.points_possible || undefined,
        pointsEarned: sub?.score != null ? sub.score : undefined,
        htmlUrl:    a.html_url,
        category:   a.assignment_group?.name,
      };
    });
}

function apiGet(cookieHeader, baseUrl, endpoint) {
  const { net } = require('electron');
  const sep = endpoint.includes('?') ? '&' : '?';
  const url = `${baseUrl}/api/v1${endpoint}${sep}per_page=100`;
  return new Promise((resolve, reject) => {
    const req = net.request({ method: 'GET', url });
    req.setHeader('Cookie', cookieHeader);
    req.setHeader('Accept', 'application/json');
    req.setHeader('X-Requested-With', 'XMLHttpRequest');
    req.setHeader('Referer', baseUrl + '/');
    let body = '';
    req.on('response', res => {
      if (res.statusCode === 401) { reject(new Error('Not authenticated — please log in again')); return; }
      res.on('data', c => { body += c.toString(); });
      res.on('end', () => {
        try {
          const p = JSON.parse(body);
          if (p.errors) { reject(new Error(p.errors[0]?.message || 'Canvas API error')); return; }
          resolve(p);
        } catch (e) { reject(new Error('Failed to parse Canvas response')); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

function progress(msg, pct, platform = 'utsa') {
  if (mainWindow && !mainWindow.isDestroyed())
    mainWindow.webContents.send('canvas-scrape-progress', { msg, pct, platform });
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function scoreToLetter(s) {
  if (!s || s <= 0) return 'N/A';
  if (s >= 97) return 'A+'; if (s >= 93) return 'A';  if (s >= 90) return 'A-';
  if (s >= 87) return 'B+'; if (s >= 83) return 'B';  if (s >= 80) return 'B-';
  if (s >= 77) return 'C+'; if (s >= 73) return 'C';  if (s >= 70) return 'C-';
  if (s >= 67) return 'D+'; if (s >= 63) return 'D';  if (s >= 60) return 'D-';
  return 'F';
}
function guessEmoji(n) {
  n = (n || '').toLowerCase();
  if (n.match(/cyber|security|hack/))        return '🔐';
  if (n.match(/network|telecom/))            return '📡';
  if (n.match(/math|calc|stat/))             return '📐';
  if (n.match(/cs|computer|program|software/)) return '💻';
  if (n.match(/english|writing|rhetoric|comp/)) return '✍️';
  if (n.match(/chem/))                       return '⚗️';
  if (n.match(/bio/))                        return '🧬';
  if (n.match(/physics/))                    return '⚡';
  if (n.match(/hist/))                       return '🏛️';
  if (n.match(/business|manage|market/))     return '💼';
  if (n.match(/info.*sys|principles.*info/)) return '🖥️';
  if (n.match(/psych/))                      return '🧠';
  if (n.match(/art|design/))                 return '🎨';
  if (n.match(/music/))                      return '🎵';
  if (n.match(/spanish|french|german|lang/)) return '🌎';
  if (n.match(/econ|financ/))                return '📊';
  if (n.match(/nurs|health|med/))            return '🏥';
  if (n.match(/law|legal/))                  return '⚖️';
  if (n.match(/arch/))                       return '🏗️';
  return '📚';
}
function guessTaskType(types) {
  if (!types?.length) return 'reading';
  if (types.includes('online_quiz'))      return 'quiz';
  if (types.includes('discussion_topic')) return 'discussion';
  if (types.includes('none'))             return 'reading';
  return 'assignment';
}

// ── IPC handlers ──────────────────────────────────────────────────────────────
ipcMain.on('open-utsa-login',  () => openUTSALogin());
ipcMain.on('open-uh-login',    () => openUHLogin());
ipcMain.on('open-d2l-login',   () => openD2LLogin());
ipcMain.on('utsa-start-scrape',() => scrapeUTSA());
ipcMain.on('uh-start-scrape',  () => scrapeUH());
ipcMain.on('d2l-start-scrape', () => scrapeD2L());
ipcMain.on('cancel-all-logins',() => {
  [utsaWindow, uhWindow, d2lWindow].forEach(w => { if (w && !w.isDestroyed()) w.close(); });
});

app.whenReady().then(createMainWindow);
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createMainWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
