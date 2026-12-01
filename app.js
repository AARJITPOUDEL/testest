/* =========================================================
   ISE — wireframe site script (demo only, nothing is saved
   to a server). One file for every page.
   ========================================================= */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var BRAND = '<span class="brand"><em>International Simple English</em>™</span>';
  var DESC = 'This is the description of this title.';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var page = document.body.getAttribute('data-page') || '';
  var layout = document.body.getAttribute('data-layout') || 'site';

  /* ---------- tiny storage helpers (demo only) ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('ise.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('ise.' + k, JSON.stringify(v)); } catch (e) { } }
  };
  var user = store.get('user', null);

  /* ---------- icons ---------- */
  function ic(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    home: ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>'),
    meet: ic('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>'),
    mic: ic('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/>'),
    chart: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    book: ic('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/>'),
    user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    flag: ic('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    heart: ic('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>'),
    shield: ic('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>'),
    globe: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    star: ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    users: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>'),
    out: ic('<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>'),
    menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    x: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
    camera: ic('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>'),
    hand: ic('<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0"/>'),
    cc: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 10a2 2 0 1 0 0 4M17 10a2 2 0 1 0 0 4"/>'),
    next: ic('<path d="M5 5l9 7-9 7z"/><path d="M19 5v14"/>'),
    end: ic('<path d="M3 15c5-5 13-5 18 0l-2.5 2.5-3-2v-3a12 12 0 0 0-7 0v3l-3 2z"/>'),
    play: ic('<path d="M7 5v14l11-7z"/>'),
    lock: ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>')
  };

  /* ---------- nav model: one place for every page link ---------- */
  var APP_NAV = [
    { group: 'Learn', items: [
      ['dashboard', 'dashboard.html', 'Home', 'home'],
      ['meet', 'meet.html', 'Live stranger meet', 'ise'],
      ['practice', 'practice.html', '1-minute practice', 'mic'],
      ['feedback', 'feedback.html', 'Speaking feedback', 'chart'],
      ['library', 'library.html', '1,500-word library', 'book']] },
    { group: 'You', items: [
      ['profile', 'profile.html', 'My profile', 'user'],
      ['settings', 'settings.html', 'Settings', 'gear']] },
    { group: 'Help', items: [
      ['report', 'report.html', 'Report & safety', 'flag']] }
  ];
  var SITE_NAV = [
    ['index', 'index.html#features', 'Features'],
    ['mission', 'mission.html', 'Mission'],
    ['stories', 'stories.html', 'Stories'],
    ['team', 'team.html', 'Team'],
    ['donate', 'donate.html', 'Support us']
  ];
  function sideLink(p) { return '<a class="side-link" href="' + p[1] + '"' + (p[0] === page ? ' aria-current="page"' : '') + '>' + I[p[3]] + '<span>' + p[2] + '</span></a>'; }
  /* ---------- brand mark: "two people, one heart" ---------- */
  var MARK_PATHS = function (a, b, sw) {
    return '<circle cx="58" cy="24" r="16" style="fill:' + a + '"/><circle cx="142" cy="24" r="16" style="fill:' + b + '"/>' +
      '<path d="M100 84 C 90 64, 74 56, 58 56 C 34 56, 18 76, 18 102 C 18 136, 52 160, 100 190" style="fill:none;stroke:' + a + ';stroke-width:' + sw + ';stroke-linecap:round"/>' +
      '<path d="M100 84 C 110 64, 126 56, 142 56 C 166 56, 182 76, 182 102 C 182 136, 148 160, 100 190" style="fill:none;stroke:' + b + ';stroke-width:' + sw + ';stroke-linecap:round"/>';
  };
  var APP_ICON = '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="46" fill="#1E3A8A"/><g transform="translate(38 35) scale(.62)">' + MARK_PATHS('#FFF7EA', '#F5A623', 20) + '</g></svg>';
  var MK = '<svg class="mk" viewBox="0 0 200 200" aria-hidden="true">' + MARK_PATHS('var(--mk-a)', 'var(--mk-b)', 22) + '</svg>';
  I.ise = '<svg viewBox="0 0 200 200" aria-hidden="true">' + MARK_PATHS('currentColor', 'currentColor', 20) + '</svg>';
  var SOCIAL = {
    youtube: 'https://www.youtube.com/',   // TODO: put your YouTube channel link here
    linkedin: 'https://www.linkedin.com/'  // TODO: put your LinkedIn page link here
  };
  I.youtube = ic('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>');
  I.linkedin = ic('<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M7.5 10.5v6M7.5 7.5v.01M11.5 16.5v-6M11.5 13a2.5 2.5 0 0 1 5 0v3.5"/>');
  I.clock = ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
  var SOCIAL_HTML = '<div class="social"><a href="' + SOCIAL.youtube + '" target="_blank" rel="noopener" aria-label="ISE on YouTube">' + I.youtube + '</a><a href="' + SOCIAL.linkedin + '" target="_blank" rel="noopener" aria-label="ISE on LinkedIn">' + I.linkedin + '</a></div>';
  var LOGO = '<a class="logo" href="index.html"><span class="mark">' + APP_ICON + '</span><span>' + BRAND + '</span></a>';

  /* ---------- build the frame of the page ---------- */
  if (layout === 'site') {
    var header = document.createElement('div');
    header.innerHTML =
      '<div class="progress-line" id="progress"></div>' +
      '<header class="topbar" id="topbar"><div class="wrap">' +
        '<button class="burger" id="burger" aria-label="Open menu">' + I.menu + '</button>' + LOGO +
        '<nav class="topnav" aria-label="Main">' + SITE_NAV.map(function (n) { return '<a href="' + n[1] + '"' + (n[0] === page && n[0] !== 'index' ? ' aria-current="page"' : '') + '>' + n[2] + '</a>'; }).join('') + '</nav>' +
        '<div class="top-actions">' + (user ? '<a class="btn sm" href="dashboard.html">Open app</a>' : '<a class="btn ghost sm" href="signup.html#signin">Sign in</a><a class="btn sm" href="signup.html">Start speaking</a>') + '</div>' +
      '</div></header>' +
      '<div class="drawer-bg" id="drawerBg"></div>' +
      '<aside class="drawer" aria-label="Menu">' +
        '<div class="row" style="justify-content:space-between">' + LOGO + '<button class="burger" id="drawerClose" aria-label="Close menu">' + I.x + '</button></div>' +
        '<div class="group"><div class="eyebrow" style="padding:0 12px 6px">Website</div>' +
          sideLink(['index', 'index.html', 'Home', 'home']) + sideLink(['mission', 'mission.html', 'Mission', 'globe']) + sideLink(['stories', 'stories.html', 'Stories & impact', 'star']) + sideLink(['team', 'team.html', 'Team', 'users']) + sideLink(['donate', 'donate.html', 'Support us', 'heart']) + '</div>' +
        '<div class="group"><div class="eyebrow" style="padding:0 12px 6px">App</div>' +
          sideLink(['signup', 'signup.html', 'Sign up / Sign in', 'user']) + sideLink(['onboarding', 'onboarding.html', 'Choose your level', 'star']) +
          APP_NAV.map(function (g) { return g.items.map(sideLink).join(''); }).join('') + sideLink(['mobile', 'mobile.html', 'Mobile app (preview)', 'ise']) + sideLink(['admin', 'admin.html', 'Admin (demo)', 'shield']) + '</div>' +
        '<div class="group drawer-social">' + SOCIAL_HTML + '</div>' +
      '</aside>';
    while (header.firstChild) document.body.insertBefore(header.firstChild, document.body.firstChild);

    var footer = document.createElement('footer');
    footer.className = 'footer';
    footer.innerHTML = '<div class="wrap stack" style="gap:32px"><div class="cols">' +
      '<div class="stack" style="gap:14px">' + LOGO + '<p class="muted small">Speak simply. Be understood anywhere. <span class="globes" role="img" aria-label="Two globes and a heart">🌏💞🌍</span></p>' + SOCIAL_HTML + '</div>' +
      '<div><b>Product</b><a href="meet.html">Live stranger meet</a><a href="practice.html">1-minute practice</a><a href="library.html">1,500-word library</a><a href="profile.html">My profile</a></div>' +
      '<div><b>About</b><a href="mission.html">Mission</a><a href="index.html#podcast">Podcast</a><a href="stories.html">Stories & impact</a><a href="team.html">Team</a><a href="donate.html">Support us</a></div>' +
      '<div><b>Help</b><a href="report.html">Report & safety</a><a href="settings.html">Privacy settings</a><a href="mobile.html">Mobile app (preview)</a><a href="admin.html">Admin (demo)</a></div>' +
      '<form class="stack" style="gap:8px" id="newsForm"><label class="label" for="newsEmail">Get updates</label><div class="row" style="flex-wrap:nowrap"><input class="input" id="newsEmail" type="email" placeholder="you@example.com" required><button class="btn sm">Join</button></div></form>' +
      '</div><div class="foot-bottom"><p class="muted small">© 2026 ' + BRAND + ' · Communication Self-power®</p><p class="muted small">Follow us: <a href="' + SOCIAL.youtube + '" target="_blank" rel="noopener" style="display:inline">YouTube</a> · <a href="' + SOCIAL.linkedin + '" target="_blank" rel="noopener" style="display:inline">LinkedIn</a></p></div></div>';
    document.body.appendChild(footer);
  }

  if (layout === 'app') {
    var main = document.createElement('div');
    main.className = 'app';
    var title = document.body.getAttribute('data-title') || '';
    var initials = user && user.name ? user.name.split(' ').map(function (s) { return s[0]; }).join('').slice(0, 2).toUpperCase() : 'DL';
    var level = store.get('level', 'B1');
    main.innerHTML =
      '<div class="drawer-bg" id="drawerBg"></div>' +
      '<aside class="sidebar" aria-label="App menu">' + LOGO +
        APP_NAV.map(function (g) { return '<div class="group-label">' + g.group + '</div>' + g.items.map(sideLink).join(''); }).join('') +
        '<div class="grow"></div>' +
        sideLink(['donate', 'donate.html', 'Support ISE', 'heart']) + sideLink(['admin', 'admin.html', 'Admin (demo)', 'shield']) + sideLink(['index', 'index.html', 'Back to website', 'globe']) +
        '<a class="side-link" href="index.html" id="signOut">' + I.out + '<span>Sign out</span></a>' +
      '</aside>' +
      '<div class="app-main"><header class="appbar"><button class="burger" id="burger" aria-label="Open menu">' + I.menu + '</button><h1>' + title + '</h1>' +
        '<div class="right"><span class="chip">Level ' + level + '</span><a class="avatar" href="profile.html" aria-label="My profile">' + initials + '</a></div></header>' +
        '<main class="app-body" id="appBody"></main></div>';
    var body = $('#appBody', main);
    var content = $('#content');
    if (content) { while (content.firstChild) body.appendChild(content.firstChild); content.remove(); }
    document.body.appendChild(main);
    var so = $('#signOut'); if (so) so.addEventListener('click', function () { store.set('user', null); });
  }

  /* ---------- brand text everywhere ---------- */
  $$('[data-brand]').forEach(function (el) { el.innerHTML = BRAND; });

  /* ---------- brand rules (ISE branding sheet) ----------
     International Simple English: always italic, bold, the trademark sign once per page.
     Communication Self-power: always italic, not bold.                                   */
  function brandify(root) {
    root = root || document.body;
    var skip = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1 };
    var NAMES = /(International Simple English|Communication Self-power)/;
    var nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (t) {
      var p = t.parentNode;
      if (!p || skip[p.nodeName] || (p.closest && p.closest('svg')) || !NAMES.test(t.nodeValue)) return;
      var em = p.closest('em, i');
      if (em) { em.classList.add(/International/.test(em.textContent) ? 'ise' : 'csp-mark'); return; }
      var frag = document.createDocumentFragment();
      t.nodeValue.split(NAMES).forEach(function (s) {
        if (!s) return;
        if (NAMES.test(s) && s.length < 30) { var e = document.createElement('em'); e.className = s.charAt(0) === 'I' ? 'ise' : 'csp-mark'; e.textContent = s; frag.appendChild(e); }
        else frag.appendChild(document.createTextNode(s));
      });
      p.replaceChild(frag, t);
    });
    // the trademark sign only once per page: on the first one (the logo)
    $$('em.ise', root).forEach(function (e) {
      var n = e.nextSibling;
      if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^(™|\(TM\))/, '');
    });
    var first = $('.topbar .logo em.ise') || $('.sidebar .logo em.ise') || $('em.ise');
    if (first && !(first.nextSibling && first.nextSibling.nodeType === 3 && first.nextSibling.nodeValue.charAt(0) === '™')) first.insertAdjacentText('afterend', '™');
  }
  brandify();
  // our "two people, one heart" mark on the main buttons
  $$('[data-mark], .btn.lg:not(.ghost):not(.quiet):not(.light):not([data-nomark])').forEach(function (el) { if (!el.querySelector('.mk')) el.insertAdjacentHTML('afterbegin', MK); });
  $$('[data-appicon]').forEach(function (el) { el.innerHTML = APP_ICON; });
  $$('[data-icon]').forEach(function (el) { var k = el.getAttribute('data-icon'); if (I[k]) el.innerHTML = I[k]; });
  $$('[data-desc]').forEach(function (el) { if (!el.textContent.trim()) el.textContent = DESC; });

  /* ---------- drawer / sidebar on small screens ---------- */
  function openDrawer(o) { document.body.classList.toggle('drawer-open', o); }
  var bg = $('#burger'); if (bg) bg.addEventListener('click', function () { openDrawer(true); });
  var dc = $('#drawerClose'); if (dc) dc.addEventListener('click', function () { openDrawer(false); });
  var dbg = $('#drawerBg'); if (dbg) dbg.addEventListener('click', function () { openDrawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { openDrawer(false); closeModals(); } });

  /* ---------- toast + modal helpers ---------- */
  var toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  function toast(t) { toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('show'); }, 2600); }
  function openModal(id) { var m = $('#' + id); if (m) { m.hidden = false; var f = $('button, input, a', m); if (f) f.focus(); } }
  function closeModals() { $$('.modal').forEach(function (m) { m.hidden = true; }); }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openModal(o.getAttribute('data-open')); }
    var c = e.target.closest('[data-close]'); if (c) { e.preventDefault(); closeModals(); }
    if (e.target.classList && e.target.classList.contains('modal')) closeModals();
    var t = e.target.closest('[data-toast]'); if (t) toast(t.getAttribute('data-toast'));
  });
  window.ISE = { toast: toast, openModal: openModal, closeModals: closeModals, store: store, brandify: brandify };

  /* ---------- tabs (generic) ---------- */
  $$('[data-tabs]').forEach(function (tabs) {
    var btns = $$('button', tabs);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); var p = $('#' + x.getAttribute('data-tab')); if (p) p.hidden = x !== b; });
        var p = $('#' + b.getAttribute('data-tab')); if (p) reveal(p);
      });
    });
  });

  var nf = $('#newsForm'); if (nf) nf.addEventListener('submit', function (e) { e.preventDefault(); nf.reset(); toast('Thanks! You are on the list (demo).'); });

  /* =========================================================
     SCROLL ANIMATIONS
     ========================================================= */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // staggered groups: each child rises a little after the one before
  $$('[data-stagger]').forEach(function (g) {
    Array.prototype.slice.call(g.children).forEach(function (c, i) { if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', ''); c.style.setProperty('--d', (i * 0.12) + 's'); });
  });
  // headings that rise word by word
  $$('[data-rise]').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(function (w, i) { return '<span class="rise"><span style="transition-delay:' + (i * 0.08) + 's">' + w + '</span></span>'; }).join(' ');
  });
  function reveal(root) {
    root = root || document;
    if (root.hasAttribute && root.hasAttribute('data-reveal')) root.classList.add('in');
    $$('[data-reveal], .rise', root).forEach(function (el) { el.classList.add('in'); });
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-rise')) $$('.rise', el).forEach(function (r) { r.classList.add('in'); });
        else el.classList.add('in');
        if (el.hasAttribute('data-count')) countUp(el);
        if (el.hasAttribute('data-fill')) $('i', el).style.width = el.getAttribute('data-fill') + '%';
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal], [data-rise], [data-count], [data-fill]').forEach(function (el) { io.observe(el); });
  } else {
    reveal(document);
    $$('[data-count]').forEach(function (el) { el.textContent = Number(el.getAttribute('data-count')).toLocaleString('en-US') + (el.getAttribute('data-suffix') || ''); });
    $$('[data-fill]').forEach(function (el) { $('i', el).style.width = el.getAttribute('data-fill') + '%'; });
  }
  function countUp(el) {
    var to = Number(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '', t0 = null, dur = 1800;
    function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur); var e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e).toLocaleString('en-US') + suf; if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  // scroll progress, hiding top bar, parallax
  var lastY = 0, bar = $('#progress'), top = $('#topbar'), para = $$('[data-parallax]');
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (top) top.classList.toggle('hide', y > lastY && y > 300 && !document.body.classList.contains('drawer-open'));
    lastY = y;
    if (!reduce) para.forEach(function (el) { var r = el.getBoundingClientRect(); var f = Number(el.getAttribute('data-parallax')) || 0.1; el.style.transform = 'translateY(' + ((r.top + r.height / 2 - window.innerHeight / 2) * -f) + 'px)'; });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // feature scroll story (landing page)
  var steps = $$('[data-step]');
  if (steps.length && 'IntersectionObserver' in window) {
    var label = $('#storyLabel'), num = $('#storyNum'), dots = $$('#storyDots i');
    var so2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = Number(en.target.getAttribute('data-step'));
        steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
        if (label) label.textContent = en.target.getAttribute('data-title');
        if (num) num.textContent = 'SCREEN ' + (i + 1) + ' OF ' + steps.length;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so2.observe(s); });
    steps[0].classList.add('on');
  } else steps.forEach(function (s) { s.classList.add('on'); });

  // hero words rise once the page loads
  window.addEventListener('load', function () { $$('.hero .rise').forEach(function (r) { r.classList.add('in'); }); });
  setTimeout(function () { $$('.hero .rise').forEach(function (r) { r.classList.add('in'); }); }, 300);

  /* =========================================================
     PAGE DEMOS
     ========================================================= */
  var P = {};

  /* ---------- sign up / sign in ---------- */
  P.signup = function () {
    if (location.hash === '#signin') { var b = $('[data-tab="signinPanel"]'); if (b) b.click(); }
    $('#signupForm').addEventListener('submit', function (e) {
      e.preventDefault(); var n = $('#suName').value.trim() || 'Demo learner';
      store.set('user', { name: n, email: $('#suEmail').value }); location.href = 'onboarding.html';
    });
    $('#signinForm').addEventListener('submit', function (e) {
      e.preventDefault(); store.set('user', { name: 'Demo learner', email: $('#siEmail').value }); location.href = 'dashboard.html';
    });
    $('#guest').addEventListener('click', function () { store.set('user', { name: 'Guest' }); });
  };

  /* ---------- onboarding: level, goals, consent ---------- */
  P.onboarding = function () {
    var step = 0, steps2 = $$('.ob-step'), dots2 = $$('#obDots i'), level = null;
    function show() {
      steps2.forEach(function (s, i) { s.hidden = i !== step; if (i === step) reveal(s); });
      dots2.forEach(function (d, i) { d.classList.toggle('on', i <= step); });
      $('#obBack').disabled = step === 0; $('#obNext').textContent = step === steps2.length - 1 ? 'Finish' : 'Next';
    }
    $$('#levels .opt').forEach(function (b) { b.addEventListener('click', function () { level = b.getAttribute('data-level'); $$('#levels .opt').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }); });
    $$('#goals .opt').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
    $('#obBack').addEventListener('click', function () { if (step > 0) { step--; show(); } });
    $('#obNext').addEventListener('click', function () {
      if (step === 0 && !level) { toast('Please choose your level.'); return; }
      if (step === steps2.length - 1) {
        if (!$('#c18').checked || !$('#cRec').checked) { toast('Please tick both boxes to continue.'); return; }
        store.set('level', level); if (!store.get('user', null)) store.set('user', { name: 'Demo learner' }); location.href = 'dashboard.html'; return;
      }
      step++; show();
    });
    show();
  };

  /* ---------- app home ---------- */
  P.dashboard = function () {
    var u = store.get('user', null); $('#hello').textContent = 'Hello, ' + (u && u.name ? u.name : 'Demo learner');
    var left = 2 * 3600 + 14 * 60 + 59;
    setInterval(function () { left = Math.max(0, left - 1); var h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60), s = left % 60; $('#countdown').textContent = h + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s).padStart(2, '0') + 's'; }, 1000);
  };

  /* ---------- live stranger meet ---------- */
  P.meet = function () {
    var state = 'lobby', timer = null, secs = 0, capT = null, ci = 0;
    var CAPS = [
      ['Stranger', 'I work at a <button class="hard" data-word="pharmacy">pharmacy</button> near the station.'],
      ['You', 'That sounds nice. Do you like your job?'],
      ['Stranger', 'Yes. The weather here is very <button class="hard" data-word="humid">humid</button> today.'],
      ['You', 'I want to <button class="hard" data-word="improve">improve</button> my speaking.']
    ];
    var TOPICS = ['Describe your favorite meal without naming it.', 'What is one rule every country should have?', 'Tell me about your town.', 'What did you do last weekend?', 'What job would you like to try for one week?'];
    var ti = 0;
    function setState(s) {
      state = s;
      $('#lobby').hidden = s !== 'lobby'; $('#searching').hidden = s !== 'searching'; $('#incall').hidden = s !== 'call';
      if (s === 'call') { reveal($('#incall')); secs = 0; clearInterval(timer); timer = setInterval(tick, 1000); tick(); nextCap(); addMsg('sys', 'You are in a call. Their level: B2. Say hello.'); }
      else { clearInterval(timer); clearTimeout(capT); }
    }
    function tick() { secs++; $('#recTime').textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0'); }
    function nextCap() { var c = CAPS[ci % CAPS.length]; ci++; var el = $('#caption'); el.style.animation = 'none'; el.offsetHeight; el.style.animation = ''; el.innerHTML = '<small>' + c[0] + '</small>' + c[1]; capT = setTimeout(nextCap, 4200); }
    function addMsg(who, t) { var d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = t; $('#msgs').appendChild(d); $('#msgs').scrollTop = 1e6; }
    $('#startBtn').addEventListener('click', function () {
      if (!$('#mc18').checked || !$('#mcRec').checked) { toast('Please tick both boxes first.'); return; }
      setState('searching'); setTimeout(function () { if (state === 'searching') setState('call'); }, 2600);
    });
    $('#cancelSearch').addEventListener('click', function () { setState('lobby'); });
    $('#topicNext').addEventListener('click', function () { ti = (ti + 1) % TOPICS.length; var p = $('#topicText'); p.style.opacity = 0; setTimeout(function () { p.textContent = TOPICS[ti]; p.style.opacity = 1; }, 250); });
    $$('.ctl[data-toggle]').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
    $('#handBtn').addEventListener('click', function () { var on = $('#handBtn').getAttribute('aria-pressed') === 'true'; $('#handBadge').hidden = !on; if (on) addMsg('sys', 'You raised your hand.'); });
    $('#ccBtn').addEventListener('click', function () { $('#caption').hidden = $('#ccBtn').getAttribute('aria-pressed') !== 'true'; });
    $('#chatForm').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#chatIn').value.trim(); if (!v) return; addMsg('me', v); $('#chatIn').value = ''; setTimeout(function () { addMsg('', 'Nice! (demo reply)'); }, 900); });
    document.addEventListener('click', function (e) { var h = e.target.closest('.hard'); if (h) { $('#wordTitle').textContent = h.getAttribute('data-word'); openModal('wordModal'); } });
    function endCall() { setState('lobby'); stars = 0; paintStars(); openModal('rateModal'); }
    $('#nextBtn').addEventListener('click', function () { endCall(); });
    $('#endBtn').addEventListener('click', function () { endCall(); });
    var stars = 0;
    function paintStars() { $$('#stars button').forEach(function (b, i) { b.classList.toggle('on', i < stars); }); }
    $$('#stars button').forEach(function (b, i) { b.addEventListener('click', function () { stars = i + 1; paintStars(); }); });
    $$('#rateLevels .opt').forEach(function (b) { b.addEventListener('click', function () { $$('#rateLevels .opt').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }); });
    $('#rateSend').addEventListener('click', function () { if (!stars) { toast('Please choose 1 to 5 stars.'); return; } closeModals(); toast('Thank you for your feedback (demo).'); });
    $('#reportForm').addEventListener('submit', function (e) { e.preventDefault(); if (!$('input[name=reason]:checked', e.target)) { toast('Please choose a reason.'); return; } closeModals(); setState('lobby'); e.target.reset(); toast('Report sent. You will not meet this person again (demo).'); });
  };

  /* 1-minute practice: see practice.js (it uses the real microphone) */

  /* ---------- feedback ---------- */
  P.feedback = function () {
    var last = store.get('practice.last', null), box = $('#lastRun');
    if (last && box) {
      box.hidden = false;
      $('#lastWhen').textContent = new Date(last.at).toLocaleString();
      $('#lastRows').innerHTML = last.parts.map(function (r) {
        return '<tr><td><b>Part ' + r.n + '</b> · ' + r.title + '</td><td>' + r.pause.toFixed(1) + ' s</td><td>' + (r.wpm ? r.wpm + ' wpm' : '–') + '</td><td>' + r.verdict + '</td></tr>';
      }).join('');
      $('#lastTotal').textContent = last.total + ' seconds in total';
    }
    var w = $('#wave'); var html = '';
    for (var i = 0; i < 80; i++) { var h = 15 + Math.abs(Math.sin(i * 0.55) * 70) + (i % 7) * 2; html += '<i style="height:' + Math.min(100, h) + '%"' + (i > 38 && i < 48 ? ' class="hit"' : '') + '></i>'; }
    w.innerHTML = html;
    $('#replay').addEventListener('click', function () { w.classList.add('playing'); toast('Playing the 3 seconds where it went wrong (demo).'); setTimeout(function () { w.classList.remove('playing'); }, 3000); });
  };

  /* ---------- 1,500-word library ---------- */
  P.library = function () {
    var WORDS = [['agree', 'Everyday'], ['answer', 'Everyday'], ['ask', 'Everyday'], ['begin', 'Everyday'], ['believe', 'Feelings'], ['borrow', 'Money'], ['careful', 'Feelings'], ['choose', 'Everyday'], ['clear', 'Work'], ['decide', 'Work'], ['describe', 'Work'], ['easy', 'Everyday'], ['enough', 'Everyday'], ['explain', 'Work'], ['family', 'People'], ['follow', 'Everyday'], ['healthy', 'Health'], ['important', 'Work'], ['invite', 'People'], ['kind', 'Feelings'], ['listen', 'Everyday'], ['meet', 'People'], ['money', 'Money'], ['need', 'Everyday'], ['simple', 'Everyday'], ['travel', 'Travel'], ['ticket', 'Travel'], ['understand', 'Everyday'], ['wait', 'Everyday'], ['weather', 'Travel'], ['worry', 'Feelings'], ['hotel', 'Travel']];
    var saved = store.get('saved', ['simple', 'travel']), letter = '', cat = 'All', q = '', signed = !!store.get('user', null);
    $('#lockBanner').hidden = signed;
    function render() {
      var list = WORDS.filter(function (w) { return (!letter || w[0][0].toUpperCase() === letter) && (cat === 'All' || w[1] === cat) && (!q || w[0].indexOf(q) > -1); });
      $('#wordCount').textContent = list.length + ' of 1,500 words shown (demo list)';
      $('#words').innerHTML = list.length ? list.map(function (w, i) {
        var lock = !signed && i > 7;
        return '<article class="card word' + (lock ? ' locked' : '') + '" data-reveal style="--d:' + (i % 8) * 0.06 + 's"><button class="save" data-save="' + w[0] + '" aria-pressed="' + (saved.indexOf(w[0]) > -1) + '" aria-label="Save ' + w[0] + '">★</button>' +
          '<span class="chip">' + w[1] + '</span><h3>' + w[0] + '</h3><p class="muted">This is the simple meaning of this word.</p><p class="small">“This is an example sentence.”</p>' +
          '<div class="row"><button class="btn ghost sm" data-word="' + w[0] + '">Open</button><button class="btn quiet sm" data-toast="Plays the word out loud (demo).">' + I.play + ' Hear it</button></div></article>';
      }).join('') : '<p class="muted">No words found. Try another letter or search.</p>';
      requestAnimationFrame(function () { reveal($('#words')); });
    }
    $('#letters').innerHTML = '<button aria-pressed="true" data-l="">All</button>' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (l) { return '<button data-l="' + l + '" aria-pressed="false">' + l + '</button>'; }).join('');
    $('#letters').style.cssText = '';
    $('#letters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; letter = b.getAttribute('data-l'); $$('#letters button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); render(); });
    $('#cats').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; cat = b.textContent; $$('#cats button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); render(); });
    $('#search').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); render(); });
    $('#words').addEventListener('click', function (e) {
      var s = e.target.closest('[data-save]'); if (s) { var w = s.getAttribute('data-save'), i = saved.indexOf(w); if (i > -1) saved.splice(i, 1); else saved.push(w); store.set('saved', saved); s.setAttribute('aria-pressed', String(i < 0)); toast(i < 0 ? 'Saved to your profile.' : 'Removed from saved words.'); return; }
      var o = e.target.closest('[data-word]'); if (o) { $('#wmTitle').textContent = o.getAttribute('data-word'); openModal('wordModal'); }
    });
    render();
  };

  /* ---------- profile ---------- */
  P.profile = function () {
    var u = store.get('user', null); $('#pName').textContent = u && u.name ? u.name : 'Demo learner'; $('#pLevel').textContent = 'Level ' + store.get('level', 'B1');
    $('#savedWords').innerHTML = store.get('saved', ['simple', 'travel']).map(function (w) { return '<span class="chip">' + w + '</span>'; }).join('') || '<span class="muted">No saved words yet.</span>';
    $$('[data-play]').forEach(function (b) { b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') === 'true'; $$('[data-play]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.textContent = 'Play'; }); if (!on) { b.setAttribute('aria-pressed', 'true'); b.textContent = 'Pause'; toast('Playing your recording (demo).'); } }); });
  };

  /* ---------- report & safety ---------- */
  P.report = function () {
    $('#repForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!$('input[name=rtype]:checked')) { toast('Please choose what you are reporting.'); return; }
      var ref = 'ISE-R-' + Math.floor(1000 + Math.random() * 9000), type = $('input[name=rtype]:checked').value;
      $('#repRef').textContent = ref; $('#repForm').hidden = true; $('#repDone').hidden = false; reveal($('#repDone'));
      var tr = document.createElement('tr'); tr.innerHTML = '<td>' + ref + '</td><td>' + type + '</td><td>Today</td><td><span class="chip warn">In review</span></td>'; $('#myReports').insertBefore(tr, $('#myReports').firstChild);
    });
    $('#repAgain').addEventListener('click', function () { $('#repForm').reset(); $('#repForm').hidden = false; $('#repDone').hidden = true; });
    $$('[data-unblock]').forEach(function (b) { b.addEventListener('click', function () { b.closest('tr').remove(); toast('Unblocked (demo).'); }); });
  };

  /* ---------- donate ---------- */
  P.donate = function () {
    $$('#tiers .opt').forEach(function (b) { b.addEventListener('click', function () { $$('#tiers .opt').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('#amount').value = b.getAttribute('data-amount'); }); });
    $('#giveForm').addEventListener('submit', function (e) { e.preventDefault(); $('#giveForm').hidden = true; $('#thanks').hidden = false; reveal($('#thanks')); window.scrollTo({ top: $('#thanks').getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' }); });
  };

  /* ---------- settings ---------- */
  P.settings = function () {
    $('#saveSettings').addEventListener('click', function () { toast('Settings saved (demo).'); });
    $('#delAsk').addEventListener('click', function () { $('#delConfirm').hidden = false; $('#delAsk').hidden = true; });
    $('#delNo').addEventListener('click', function () { $('#delConfirm').hidden = true; $('#delAsk').hidden = false; });
    $('#delYes').addEventListener('click', function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('ise.') === 0) localStorage.removeItem(k); }); } catch (e) { } toast('Your demo data was deleted.'); setTimeout(function () { location.href = 'index.html'; }, 1200); });
  };

  /* ---------- admin (demo) ---------- */
  P.admin = function () {
    $$('[data-resolve]').forEach(function (b) { b.addEventListener('click', function () { var c = b.closest('tr').querySelector('.chip'); var open = c.textContent === 'Open'; c.textContent = open ? 'Resolved' : 'Open'; c.className = 'chip ' + (open ? 'ok' : 'bad'); b.textContent = open ? 'Reopen' : 'Resolve'; }); });
    $('#admSearch').addEventListener('input', function (e) { var q = e.target.value.toLowerCase(); $$('#repTable tbody tr').forEach(function (r) { r.hidden = q && r.textContent.toLowerCase().indexOf(q) < 0; }); });
  };

  /* ---------- home page: Communication Self-power + podcast ---------- */
  P.index = function () {
    var csp = $('#csp');
    if (csp) {
      var pin = $('.csp-pin', csp), stepsC = $$('.csp-step', csp), auto = false;
      var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
      var paint = function (p) {
        csp.style.setProperty('--lid', clamp(p / 0.28).toFixed(3));
        csp.style.setProperty('--glow', clamp((p - 0.12) / 0.25).toFixed(3));
        var lastOn = -1;
        stepsC.forEach(function (st, i) { var on = p > 0.3 + i * 0.2; st.classList.toggle('on', on); if (on) lastOn = i; });
        stepsC.forEach(function (st, i) { st.classList.toggle('now', i === lastOn); });
      };
      var pinned = function () { return getComputedStyle(pin).position === 'sticky'; };
      var onS = function () {
        if (!pinned()) return;
        var r = csp.getBoundingClientRect();
        paint(clamp(-r.top / Math.max(1, r.height - window.innerHeight)));
      };
      if (reduce) paint(1);
      else {
        window.addEventListener('scroll', onS, { passive: true });
        window.addEventListener('resize', onS);
        onS();
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (en) {
            if (!en[0].isIntersecting || pinned() || auto) return;
            var t0 = performance.now(); auto = true;
            (function go() { var p = clamp((performance.now() - t0) / 3200); paint(p); if (p < 1) requestAnimationFrame(go); })();
          }, { threshold: 0.25 }).observe(csp);
        } else paint(1);
      }
    }
    // podcast: 8:00 PM India time = 14:30 UTC, live for about one hour
    var lt = $('#podLocal');
    if (lt) {
      var upd = function () {
        var now = new Date(), start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 14, 30));
        if (now - start > 3600e3) start = new Date(start.getTime() + 864e5);
        var local = start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        var zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' '); } catch (e) { }
        var diff = start - now;
        if (diff <= 0) $('#podCount').textContent = 'We are live now!';
        else { var h = Math.floor(diff / 3600e3), m = Math.floor(diff % 3600e3 / 60e3); $('#podCount').textContent = 'Next show in ' + (h ? h + ' h ' : '') + m + ' min'; }
        lt.textContent = 'That is ' + local + ' your time' + (zone ? ' (' + zone + ')' : '') + '.';
      };
      upd(); setInterval(upd, 30000);
    }
    $$('[data-podyt]').forEach(function (l) { l.href = SOCIAL.youtube; });
    var gf = $('#guestForm');
    if (gf) gf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!$('#gAgree').checked) { toast('Please tick the box to agree.'); return; }
      var list = store.get('guests', []);
      list.push({ name: $('#gName').value, email: $('#gEmail').value, country: $('#gCountry').value, at: new Date().toISOString() });
      store.set('guests', list);
      gf.reset(); closeModals(); toast('Thank you! We will email you about your show (demo).');
    });
  };

  if (P[page]) P[page]();
})();
