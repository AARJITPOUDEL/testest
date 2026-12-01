/* ISE feedback */
(function () {
  'use strict';
  var SEND_TO = ''; // email for "Send by email"

  var KEY = 'ise.review.notes', NAME = 'ise.review.name', SEEN = 'ise.review.seen';
  var page = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) { } }
  function getName() { try { return localStorage.getItem(NAME) || ''; } catch (e) { return ''; } }
  function setName(v) { try { localStorage.setItem(NAME, v); } catch (e) { } }
  var notes = load(), on = false, hoverEl = null, pinsT = 0;
  function enc(list) {
    var j = JSON.stringify(list.map(function (n) { return { id: n.id, page: n.page, path: n.path, quote: n.quote, text: n.text, name: n.name, at: n.at }; }));
    return btoa(unescape(encodeURIComponent(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(c) { c = c.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'); while (c.length % 4) c += '='; return JSON.parse(decodeURIComponent(escape(atob(c)))); }
  function siteBase() { return location.origin + location.pathname.replace(/[^/]*$/, ''); }
  function merge(list) {
    var added = 0;
    (list || []).forEach(function (n) {
      if (!n || !n.id || !n.page || !n.text) return;
      if (notes.some(function (x) { return x.id === n.id; })) return;
      notes.push({ id: String(n.id), page: String(n.page), path: String(n.path || ''), quote: String(n.quote || ''), text: String(n.text), name: String(n.name || 'Reviewer'), at: n.at || new Date().toISOString(), received: true });
      added++;
    });
    save(); return added;
  }
  function importText(t) {
    var m = String(t).match(/ise-notes=([A-Za-z0-9_\-]+)/) || String(t).match(/ISE-NOTES-DATA:\s*([A-Za-z0-9_\-\s]+)/);
    if (!m) return -1;
    try { var n = merge(dec(m[1])); count(); drawPins(); return n; } catch (e) { return -1; }
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var isUI = function (el) { return !!(el && el.closest && el.closest('.rv-ui')); };

  // styles
  var css = document.createElement('style');
  css.textContent = [
    '.rv-ui{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:14px;line-height:1.45;color:#14213D;box-sizing:border-box}',
    '.rv-ui *{box-sizing:border-box;font-family:inherit}',
    '.rv-fab{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:12px 18px;background:#F5A623;color:#14213D;font-weight:800;cursor:pointer;box-shadow:0 12px 30px -10px rgba(14,28,69,.6)}',
    '.rv-fab b{background:#1E3A8A;color:#fff;border-radius:999px;padding:1px 8px;font-size:12px}',
    '.rv-fab.on{background:#1E3A8A;color:#fff}.rv-fab.on b{background:#F5A623;color:#14213D}',
    '.rv-tip{position:fixed;left:16px;bottom:72px;z-index:2147483000;max-width:290px;background:#1E3A8A;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 20px 40px -16px rgba(14,28,69,.7)}',
    '.rv-tip p{margin:0 0 10px}.rv-tip button{border:0;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer;background:#F5A623;color:#14213D;margin-right:6px}.rv-tip .x{background:rgba(255,255,255,.15);color:#fff}',
    '.rv-panel{position:fixed;left:16px;bottom:72px;z-index:2147483000;width:min(360px,calc(100vw - 32px));max-height:min(72vh,620px);display:flex;flex-direction:column;background:#fff;border-radius:18px;box-shadow:0 30px 60px -20px rgba(14,28,69,.55),0 0 0 1px #DCE3F1;overflow:hidden}',
    '.rv-head{background:#1E3A8A;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}.rv-head b{font-size:15px}.rv-head button{border:0;background:none;color:#fff;font-size:18px;cursor:pointer}',
    '.rv-body{padding:14px 16px;overflow:auto;display:flex;flex-direction:column;gap:10px}',
    '.rv-body label{font-size:12px;font-weight:700;color:#4E5B74}',
    '.rv-in{width:100%;border:2px solid #DCE3F1;border-radius:10px;padding:9px 11px;font-size:14px;color:#14213D;background:#fff}.rv-in:focus{outline:none;border-color:#1E3A8A}',
    '.rv-btn{border:0;border-radius:10px;padding:10px 12px;font-weight:700;cursor:pointer;background:#1E3A8A;color:#fff;font-size:13px}.rv-btn.gold{background:#F5A623;color:#14213D}.rv-btn.ghost{background:#EAF0FB;color:#1E3A8A}.rv-btn.red{background:#FBE8E6;color:#B3261E}',
    '.rv-row{display:flex;gap:8px;flex-wrap:wrap}',
    '.rv-hint{background:#FFF3DC;border-radius:10px;padding:9px 11px;font-size:13px}',
    '.rv-list{display:flex;flex-direction:column;gap:8px}',
    '.rv-note{border:1px solid #DCE3F1;border-radius:12px;padding:10px 12px;background:#F5F8FE}.rv-note q{display:block;font-size:12px;color:#4E5B74;font-style:italic;margin-bottom:4px}.rv-note p{margin:0;white-space:pre-wrap}.rv-note small{display:flex;justify-content:space-between;gap:8px;margin-top:6px;color:#6F7E9E;font-size:11px}.rv-note small button{border:0;background:none;color:#B3261E;cursor:pointer;font-size:11px;padding:0}.rv-note.flash{outline:3px solid #F5A623}',
    '.rv-n{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#F5A623;color:#14213D;font-weight:800;font-size:11px;margin-right:6px}',
    'body.rv-on, body.rv-on *{cursor:crosshair !important}body.rv-on .rv-ui, body.rv-on .rv-ui *{cursor:auto !important}',
    '.rv-hl{outline:3px dashed #F5A623 !important;outline-offset:2px !important}',
    '.rv-pin{position:fixed;z-index:2147482999;width:26px;height:26px;border-radius:13px 13px 13px 3px;background:#F5A623;color:#14213D;border:2px solid #fff;font-weight:800;font-size:12px;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 14px -4px rgba(0,0,0,.45)}',
    '.rv-pop{position:fixed;z-index:2147483001;width:min(340px,calc(100vw - 24px));background:#fff;border-radius:16px;padding:14px;box-shadow:0 30px 60px -20px rgba(14,28,69,.6),0 0 0 1px #DCE3F1;display:flex;flex-direction:column;gap:8px}',
    '.rv-pop q{font-size:12px;color:#4E5B74;font-style:italic;max-height:60px;overflow:auto}',
    '.rv-pop textarea{min-height:90px;resize:vertical}',
    '.rv-selbtn{position:fixed;z-index:2147483001;border:0;border-radius:999px;padding:8px 12px;background:#1E3A8A;color:#fff;font-weight:700;cursor:pointer;box-shadow:0 8px 20px -8px rgba(0,0,0,.5)}',
    '.rv-note.done{opacity:.55}.rv-note.done p{text-decoration:line-through}',
    '.rv-pin.done{background:#B7C3DC}',
    '.rv-all summary{cursor:pointer;margin:4px 0}.rv-pg{border-top:1px solid #DCE3F1;padding:8px 0;display:flex;flex-direction:column;gap:6px}',
    '.rv-mini{font-size:13px}.rv-mini.done{opacity:.5;text-decoration:line-through}',
    '.rv-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483002;background:#1E3A8A;color:#fff;border-bottom:3px solid #F5A623;padding:10px 16px;border-radius:12px;font-weight:600}'
  ].join('\n');
  document.head.appendChild(css);

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function toast(t) { Array.prototype.forEach.call(document.querySelectorAll('.rv-toast'), function (o) { o.remove(); }); var x = el('<div class="rv-ui rv-toast" role="status"></div>'); x.textContent = t; document.body.appendChild(x); setTimeout(function () { x.remove(); }, 2600); }

  // where a note belongs
  function target(e) {
    if (!e || e.nodeType !== 1) e = e && e.parentElement;
    var s = e && e.closest && e.closest('svg'); if (s) return s;
    while (e && /^(SPAN|EM|B|STRONG|I|U|SMALL|SUP|MARK)$/.test(e.tagName) && e.parentElement && e.parentElement !== document.body) e = e.parentElement;
    return e;
  }
  function pathOf(e) {
    var parts = [];
    while (e && e.nodeType === 1 && e !== document.body && e !== document.documentElement) {
      if (e.id && !/^rv-/.test(e.id)) { parts.unshift('#' + (window.CSS && CSS.escape ? CSS.escape(e.id) : e.id)); return parts.join(' > '); }
      var i = 1, s = e; while ((s = s.previousElementSibling)) if (s.tagName === e.tagName) i++;
      parts.unshift(e.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
      e = e.parentElement;
    }
    return 'body > ' + parts.join(' > ');
  }
  function find(path) { try { return document.querySelector(path); } catch (e) { return null; } }
  function quoteOf(e) {
    if (!e) return '';
    if (e.tagName === 'IMG') return '(picture) ' + (e.alt || '');
    if (e.tagName && e.tagName.toLowerCase() === 'svg') return '(drawing) ' + (e.getAttribute('aria-label') || '');
    var t = (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim();
    return t ? (t.length > 140 ? t.slice(0, 140) + '…' : t) : '(' + e.tagName.toLowerCase() + ')';
  }

  // the button and the panel
  var fab = el('<button class="rv-ui rv-fab" type="button" aria-expanded="false"><span>💬 Feedback</span> <b id="rv-count">0</b></button>');
  document.body.appendChild(fab);
  var panel = null, pop = null, selBtn = null;
  function count() { fab.querySelector('b').textContent = String(notes.length); }
  count();

  fab.addEventListener('click', function () { if (panel) closePanel(); else openPanel(); });
  function closePanel() { if (panel) { panel.remove(); panel = null; fab.setAttribute('aria-expanded', 'false'); } }
  function openPanel(flashId) {
    closePanel(); hideTip();
    var here = notes.filter(function (n) { return n.page === page; });
    var other = notes.length - here.length;
    panel = el('<section class="rv-ui rv-panel" role="dialog" aria-label="Feedback"></section>');
    panel.innerHTML =
      '<div class="rv-head"><b>Feedback for ISE</b><button type="button" aria-label="Close">✕</button></div>' +
      '<div class="rv-body">' +
        '<label for="rv-name">Your name</label><input class="rv-in" id="rv-name" placeholder="For example: Mo" value="' + esc(getName()) + '">' +
        '<button class="rv-btn gold" id="rv-toggle" type="button">' + (on ? '■ Stop commenting' : '✎ Start commenting') + '</button>' +
        '<div class="rv-hint">' + (on ? 'Click anything on the page or select some text.' : 'Press <b>Start commenting</b> and click anything on the page.') + '</div>' +
        '<button class="rv-btn ghost" id="rv-import" type="button">📥 Add feedback I received</button>' +
        '<b>This page (' + here.length + ')</b>' +
        '<div class="rv-list">' + (here.length ? here.map(function (n) { return noteHTML(n, notes.indexOf(n) + 1); }).join('') : '<span style="color:#6F7E9E">No notes on this page yet.</span>') + '</div>' +
        (other ? '<details class="rv-all"><summary><b>All pages (' + notes.length + ')</b></summary>' + allPagesHTML() + '</details>' : '') +
        '<b>Options</b>' +
        '<div class="rv-row"><button class="rv-btn" id="rv-mail" type="button">✉ Send by email</button><button class="rv-btn ghost" id="rv-copy" type="button">Copy all</button><button class="rv-btn ghost" id="rv-dl" type="button">Download</button></div>' +
        (notes.length ? '<button class="rv-btn red" id="rv-clear" type="button">Delete all my notes</button>' : '') +
      '</div>';
    document.body.appendChild(panel); fab.setAttribute('aria-expanded', 'true');
    panel.querySelector('.rv-head button').onclick = closePanel;
    panel.querySelector('#rv-name').oninput = function (e) { setName(e.target.value.trim()); };
    panel.querySelector('#rv-toggle').onclick = function () { setMode(!on); if (on) { closePanel(); toast('Click anything on the page.'); } else openPanel(); };
    panel.querySelector('#rv-mail').onclick = sendMail;
    panel.querySelector('#rv-copy').onclick = function () { copy(report() + '\nOpen these notes on the website:\n' + shareLink() + '\n'); };
    panel.querySelector('#rv-dl').onclick = download;
    var c = panel.querySelector('#rv-clear'); if (c) c.onclick = function () { if (confirm('Delete all your notes on all pages?')) { notes = []; save(); count(); drawPins(); openPanel(); } };
    Array.prototype.forEach.call(panel.querySelectorAll('[data-del]'), function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del'); notes = notes.filter(function (n) { return n.id !== id; }); save(); count(); drawPins(); openPanel(); };
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-go]'), function (b) {
      b.onclick = function () { var n = notes.filter(function (x) { return x.id === b.getAttribute('data-go'); })[0]; var t = n && find(n.path); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(t); } };
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-done]'), function (b) {
      b.onclick = function () { var n = notes.filter(function (x) { return x.id === b.getAttribute('data-done'); })[0]; if (n) { n.done = !n.done; save(); drawPins(); openPanel(n.id); } };
    });
    panel.querySelector('#rv-import').onclick = openImport;
    if (flashId) { var f = panel.querySelector('[data-id="' + flashId + '"]'); if (f) { f.classList.add('flash'); f.scrollIntoView({ block: 'nearest' }); } }
  }
  function noteHTML(n, i) {
    return '<div class="rv-note' + (n.done ? ' done' : '') + '" data-id="' + n.id + '"><q>' + esc(n.quote) + '</q><p><span class="rv-n">' + i + '</span>' + esc(n.text) + '</p>' +
      '<small><span>' + esc(n.name || 'Reviewer') + ' · ' + new Date(n.at).toLocaleDateString() + '</span><span><button type="button" data-go="' + n.id + '" style="color:#1E3A8A">Show</button> · <button type="button" data-done="' + n.id + '" style="color:#1E3A8A">' + (n.done ? 'Undo' : '✓ Done') + '</button> · <button type="button" data-del="' + n.id + '">Delete</button></span></small></div>';
  }
  function allPagesHTML() {
    var pages = []; notes.forEach(function (n) { if (pages.indexOf(n.page) < 0) pages.push(n.page); });
    return pages.map(function (pg) {
      var list = notes.filter(function (n) { return n.page === pg; }), open = list.filter(function (n) { return !n.done; }).length;
      return '<div class="rv-pg"><div class="rv-row" style="justify-content:space-between;align-items:center"><b>' + esc(pg) + '</b><span style="color:#4E5B74;font-size:12px">' + open + ' open · ' + (list.length - open) + ' done</span>' +
        (pg === page ? '' : '<a class="rv-btn ghost" style="text-decoration:none;padding:6px 10px" href="' + esc(pg) + '#rv-open=' + list[0].id + '">Open page</a>') + '</div>' +
        list.map(function (n) { return '<div class="rv-mini' + (n.done ? ' done' : '') + '"><span class="rv-n">' + (notes.indexOf(n) + 1) + '</span>' + esc(n.text) + '</div>'; }).join('') + '</div>';
    }).join('');
  }

  // feedback you received
  function openImport() {
    closePanel();
    var box = el('<div class="rv-ui rv-pop" role="dialog" aria-label="Add feedback" style="left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,calc(100vw - 24px))"></div>');
    box.innerHTML = '<b>Add feedback you received</b>' +
      '<span style="font-size:13px;color:#4E5B74">Paste the email or choose the file.</span>' +
      '<textarea class="rv-in" placeholder="Paste the email text here…" style="min-height:130px"></textarea>' +
      '<label class="rv-btn ghost" style="text-align:center">📄 Choose a downloaded file<input type="file" accept=".txt,text/plain" hidden></label>' +
      '<div class="rv-row" style="justify-content:flex-end"><button class="rv-btn ghost" type="button" data-x>Cancel</button><button class="rv-btn gold" type="button" data-s>Add notes</button></div>';
    document.body.appendChild(box);
    var ta = box.querySelector('textarea'); ta.focus();
    var close = function () { box.remove(); };
    var add = function (t) {
      var n = importText(t);
      if (n < 0) { toast('No ISE notes found. Paste the whole email, with the link.'); return; }
      close(); toast(n ? n + ' note' + (n > 1 ? 's' : '') + ' added. Look for the pins.' : 'These notes were already added.'); openPanel();
    };
    box.querySelector('[data-x]').onclick = close;
    box.querySelector('[data-s]').onclick = function () { add(ta.value); };
    box.querySelector('input[type=file]').onchange = function (e) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { add(String(r.result)); }; r.readAsText(f); };
  }
  function flash(t) { t.classList.add('rv-hl'); setTimeout(function () { t.classList.remove('rv-hl'); }, 1600); }

  // commenting mode
  function setMode(v) {
    on = v; document.body.classList.toggle('rv-on', on); fab.classList.toggle('on', on);
    fab.querySelector('span').textContent = on ? '✎ Commenting' : '💬 Feedback';
    if (!on && hoverEl) { hoverEl.classList.remove('rv-hl'); hoverEl = null; }
    if (!on) hideSel();
  }
  document.addEventListener('mouseover', function (e) {
    if (!on || pop || isUI(e.target)) return;
    var t = target(e.target); if (t === hoverEl) return;
    if (hoverEl) hoverEl.classList.remove('rv-hl');
    hoverEl = t; if (t && t !== document.body) t.classList.add('rv-hl');
  }, true);
  document.addEventListener('click', function (e) {
    if (!on || isUI(e.target)) return;
    var sel = window.getSelection && String(window.getSelection()).trim();
    e.preventDefault(); e.stopPropagation();
    if (sel) return;
    var t = target(e.target); if (!t || t === document.body) return;
    askNote(t, quoteOf(t), e.clientX, e.clientY);
  }, true);
  ['submit', 'mousedown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (on && !isUI(e.target) && ev === 'submit') { e.preventDefault(); e.stopPropagation(); } }, true);
  });
  document.addEventListener('mouseup', function (e) {
    if (!on || isUI(e.target)) return;
    setTimeout(function () {
      var s = window.getSelection(), txt = s && String(s).trim();
      if (!txt || !s.rangeCount) { hideSel(); return; }
      var r = s.getRangeAt(0).getBoundingClientRect(), host = target(s.anchorNode);
      hideSel();
      selBtn = el('<button class="rv-ui rv-selbtn" type="button">💬 Comment on this</button>');
      selBtn.style.left = Math.max(8, Math.min(window.innerWidth - 190, r.left)) + 'px';
      selBtn.style.top = Math.max(8, r.top - 44) + 'px';
      selBtn.onmousedown = function (ev) { ev.preventDefault(); };
      selBtn.onclick = function (ev) { ev.stopPropagation(); hideSel(); askNote(host, txt.length > 300 ? txt.slice(0, 300) + '…' : txt, r.left, r.bottom); };
      document.body.appendChild(selBtn);
    }, 10);
  }, true);
  function hideSel() { if (selBtn) { selBtn.remove(); selBtn = null; } }

  function askNote(t, quote, x, y) {
    if (pop) pop.remove();
    if (hoverEl) hoverEl.classList.remove('rv-hl');
    t.classList.add('rv-hl');
    pop = el('<div class="rv-ui rv-pop" role="dialog" aria-label="Write a note"></div>');
    pop.innerHTML = '<b>Your note</b><q></q><textarea class="rv-in" placeholder="Write your comment here…"></textarea>' +
      '<div class="rv-row" style="justify-content:flex-end"><button class="rv-btn ghost" type="button" data-x>Cancel</button><button class="rv-btn gold" type="button" data-s>Save note</button></div>';
    pop.querySelector('q').textContent = quote;
    document.body.appendChild(pop);
    var w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, x - 20)) + 'px';
    pop.style.top = Math.max(12, Math.min(window.innerHeight - h - 12, y + 12)) + 'px';
    var ta = pop.querySelector('textarea'); ta.focus();
    function close() { t.classList.remove('rv-hl'); if (pop) pop.remove(); pop = null; }
    pop.querySelector('[data-x]').onclick = close;
    pop.querySelector('[data-s]').onclick = function () {
      var v = ta.value.trim(); if (!v) { ta.focus(); return; }
      var n = { id: 'n' + Date.now().toString(36), page: page, path: pathOf(t), quote: quote, text: v, name: getName(), at: new Date().toISOString() };
      notes.push(n); save(); count(); close(); drawPins(); toast('Note saved.');
      if (panel) openPanel(n.id);
    };
    ta.onkeydown = function (e) { if (e.key === 'Escape') close(); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) pop.querySelector('[data-s]').click(); };
  }

  // numbered pins on the page
  function drawPins() {
    Array.prototype.forEach.call(document.querySelectorAll('.rv-pin'), function (p) { p.remove(); });
    notes.forEach(function (n, i) {
      if (n.page !== page) return;
      var t = find(n.path); if (!t) return;
      var r = t.getBoundingClientRect(); if (!r.width && !r.height) return;
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = el('<button class="rv-ui rv-pin' + (n.done ? ' done' : '') + '" type="button" title="Note ' + (i + 1) + ': ' + esc(n.text.slice(0, 80)) + '">' + (i + 1) + '</button>');
      p.style.left = Math.max(4, Math.min(window.innerWidth - 30, r.right - 14)) + 'px';
      p.style.top = Math.max(4, r.top - 12) + 'px';
      p.onclick = function (e) { e.stopPropagation(); openPanel(n.id); flash(t); };
      document.body.appendChild(p);
    });
  }
  function schedulePins() { cancelAnimationFrame(pinsT); pinsT = requestAnimationFrame(drawPins); }
  window.addEventListener('scroll', schedulePins, { passive: true, capture: true });
  window.addEventListener('resize', schedulePins);
  setTimeout(drawPins, 800); setInterval(drawPins, 2500);

  // sending the notes
  function report() {
    var by = {}; notes.forEach(function (n, i) { (by[n.page] = by[n.page] || []).push([i + 1, n]); });
    var out = 'ISE website feedback' + (getName() ? ' from ' + getName() : '') + '\n' + location.origin + location.pathname.replace(/[^/]*$/, '') + '\n' + new Date().toLocaleString() + '\n';
    Object.keys(by).forEach(function (pg) {
      out += '\n=== Page: ' + pg + ' ===\n';
      by[pg].forEach(function (x) { out += '\n' + x[0] + '. On: "' + x[1].quote + '"\n   Comment: ' + x[1].text + '\n'; });
    });
    return notes.length ? out : 'No notes yet.';
  }
  function shareLink() { return siteBase() + 'index.html#ise-notes=' + enc(notes); }
  function copy(t) {
    var done = function () { toast('Notes copied.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.className = 'rv-ui'; a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Could not copy. Use Download instead.'); } a.remove(); }
  }
  function download() {
    var b = new Blob([report() + '\nOpen these notes on the website:\n' + shareLink() + '\n\nISE-NOTES-DATA: ' + enc(notes) + '\n'], { type: 'text/plain' }), a = document.createElement('a');
    a.className = 'rv-ui';
    a.href = URL.createObjectURL(b); a.download = 'ISE-feedback' + (getName() ? '-' + getName().replace(/\W+/g, '-') : '') + '.txt';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function sendMail() {
    if (!notes.length) { toast('Write a note first.'); return; }
    var body = report() + '\nOpen these notes on the website:\n' + shareLink() + '\n';
    if (body.length > 1800) { copy(body); toast('The notes are long, so they were copied. Paste them into your email.'); body = '(Please paste the copied notes here.)'; }
    location.href = 'mailto:' + encodeURIComponent(SEND_TO) + '?subject=' + encodeURIComponent('ISE website feedback' + (getName() ? ' from ' + getName() : '')) + '&body=' + encodeURIComponent(body);
  }

  // first visit
  var tip = null;
  function hideTip() { if (tip) { tip.remove(); tip = null; } try { localStorage.setItem(SEEN, '1'); } catch (e) { } }
  var seen = false; try { seen = !!localStorage.getItem(SEEN); } catch (e) { }
  if (!seen) {
    tip = el('<div class="rv-ui rv-tip" role="note"><p><b>Leave feedback</b><br>Click anything on the page to write a note.</p><button type="button" data-o>Start</button><button type="button" class="x" data-x>Later</button></div>');
    document.body.appendChild(tip);
    tip.querySelector('[data-o]').onclick = function () { hideTip(); setMode(true); toast('Click anything on the page.'); };
    tip.querySelector('[data-x]').onclick = hideTip;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop) { setMode(false); closePanel(); } });
  (function fromLink() {
    var h = location.hash, m;
    if ((m = h.match(/ise-notes=([A-Za-z0-9_\-]+)/))) {
      var n = -1; try { n = merge(dec(m[1])); } catch (e) { }
      history.replaceState(null, '', location.pathname + location.search);
      count(); setTimeout(drawPins, 900); hideTip();
      toast(n > 0 ? n + ' note' + (n > 1 ? 's' : '') + ' added from the link. Look for the pins.' : n === 0 ? 'These notes were already added.' : 'This link has no notes.');
      setTimeout(function () { openPanel(); }, 400);
    } else if ((m = h.match(/rv-open=([\w]+)/))) {
      history.replaceState(null, '', location.pathname + location.search);
      setTimeout(function () {
        var note = notes.filter(function (x) { return x.id === m[1]; })[0], t = note && find(note.path);
        if (t) { t.scrollIntoView({ block: 'center' }); flash(t); }
        openPanel(m[1]);
      }, 900);
    }
  })();
})();
