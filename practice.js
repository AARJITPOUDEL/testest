/* =========================================================
   ISE — 1-minute voice practice (works with a real microphone)
   - Pause check: loudness from the microphone (every browser)
   - Speed check: words of the line / time you spoke (every browser)
   - Words you said: speech-to-text (Chrome and Edge only)
   Nothing is sent to our server. Chrome's speech-to-text uses Google's service.
   ========================================================= */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var ISE = window.ISE || { toast: function () { }, store: { get: function (k, d) { return d; }, set: function () { } } };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var countWords = function (t) { return (String(t).match(/[A-Za-z0-9][A-Za-z0-9,'’]*/g) || []).length; };
  var inList = (window.ISEWords && window.ISEWords.inList) || function () { return true; };

  var PARTS = [
    { n: 1, t0: 0, t1: 12, title: 'Find your calm presence', prompt: 'Take one slow breath. Feel your feet on the floor. Wait two full seconds before you speak.', line: 'I am here. I am calm. I do not need to rush.', pause: 2, enforce: false },
    { n: 2, t0: 12, t1: 22, title: 'Ask the opening question', prompt: 'Imagine meeting a stranger. Smile, take one breath, and ask clearly.', line: 'Hello. Do you speak International Simple English™?', pause: 2, enforce: true },
    { n: 3, t0: 22, t1: 44, title: 'Give the 10-second explanation', prompt: 'Wait two seconds, as if the stranger says, “No, what is that?” Answer in a warm, steady voice.', line: 'It is a simple agreement to use only 1,500 common English words and speak slowly. No big words, and no fast talking. It helps both of us feel safe and understand each other clearly.', pause: 2, enforce: true, speed: true, stranger: 'No, what is that?' },
    { n: 4, t0: 44, t1: 60, title: 'Start the real conversation', prompt: 'Pause for one second so the other person feels welcome to speak.', line: 'Please take your time. Where are you traveling from today?', pause: 1, enforce: false }
  ];
  var WPM_MIN = 90, WPM_MAX = 110, RUNS_TO_UNLOCK = 3, C = 2 * Math.PI * 60;

  /* ---------- microphone: loudness every 30 ms ---------- */
  var Mic = {
    ready: false, floor: -60, db: -100, fns: [],
    start: function () {
      var self = this;
      if (self.ready) return self.ctx.state !== 'running' ? self.ctx.resume() : Promise.resolve();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('nomedia'));
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } }).then(function (stream) {
        self.ctx = new (window.AudioContext || window.webkitAudioContext)();
        var src = self.ctx.createMediaStreamSource(stream);
        self.an = self.ctx.createAnalyser(); self.an.fftSize = 1024; self.buf = new Float32Array(self.an.fftSize);
        src.connect(self.an);
        self.ready = true;
        setInterval(function () { self.tick(); }, 30);
        return (self.ctx.state !== 'running' ? self.ctx.resume() : Promise.resolve()).then(function () { return new Promise(function (r) { setTimeout(r, 700); }); });
      });
    },
    tick: function () {
      this.an.getFloatTimeDomainData(this.buf);
      var s = 0; for (var i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
      var db = 10 * Math.log10(s / this.buf.length + 1e-12); this.db = db;
      if (db < this.floor + 6) this.floor = this.floor * 0.95 + db * 0.05; else this.floor = this.floor * 0.999 + db * 0.001;
      this.floor = Math.max(-85, Math.min(-30, this.floor));
      var t = performance.now(); this.fns.slice().forEach(function (f) { f(db, t); });
    },
    thr: function () { var on = Math.max(this.floor + 13, -55); return { on: on, off: on - 5 }; },
    level: function () { return Math.max(0, Math.min(1, (this.db - this.floor) / 35)); },
    beep: function () {
      try { var c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.01; o.frequency.value = 880; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.2); } catch (e) { }
    }
  };
  function micErr(e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) return 'The microphone is blocked. Click the microphone or lock icon in the address bar, allow it, then press Start again.';
    if (e && e.name === 'NotFoundError') return 'No microphone was found. Connect one and press Start again.';
    if (e && e.message === 'nomedia') return 'This browser cannot use the microphone here. Open the site with a local server (see README) in Chrome, Edge or Firefox.';
    return 'The microphone could not start. Close other apps that use it, then try again.';
  }

  /* ---------- speech to text (Chrome / Edge) ---------- */
  var SRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var canWrite = !!SRec && !navigator.brave;
  function startRec(onText) {
    if (!canWrite) return null;
    var r = new SRec(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
    var h = { text: '', stopped: false };
    r.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; h.text = t.replace(/\s+/g, ' ').trim(); if (onText) onText(h.text); };
    r.onerror = function (e) { h.error = e.error; };
    r.onend = function () { h.stopped = true; if (h.done) h.done(); };
    try { r.start(); } catch (e) { return null; }
    h.stop = function () { return new Promise(function (res) { if (h.stopped) { res(h.text); return; } h.done = function () { res(h.text); }; try { r.stop(); } catch (e) { res(h.text); } setTimeout(function () { res(h.text); }, 1500); }); };
    h.abort = function () { try { r.abort(); } catch (e) { } };
    return h;
  }

  /* ---------- text to speech: "Hear it" and the stranger ---------- */
  function say(text, rate) {
    return new Promise(function (res) {
      if (!('speechSynthesis' in window)) { res(); return; }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace('™', '')); u.lang = 'en-US'; u.rate = rate || 0.85;
      var v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang); });
      var pick = v.filter(function (x) { return /Google US English|Natural|Samantha|Aria|Jenny/i.test(x.name); })[0] || v[0]; if (pick) u.voice = pick;
      var done = false, fin = function () { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, text.split(/\s+/).length * 600 + 2500);
      speechSynthesis.speak(u);
    });
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------- listen for one spoken turn ---------- */
  function listenTurn(opt, ui) {
    return new Promise(function (resolve) {
      var cue = performance.now(); Mic.beep();
      var onset = null, above = 0, cand = 0, last = 0, voiced = 0, done = false, raf = 0, noT, maxT;
      var endSil = opt.endSil || 1300;
      function finish(reason) {
        if (done) return; done = true;
        Mic.fns = Mic.fns.filter(function (f) { return f !== fn; });
        clearTimeout(noT); clearTimeout(maxT); cancelAnimationFrame(raf); ui.manual(null);
        resolve({ cue: cue, onset: onset, end: onset != null ? Math.max(last, onset + 300) : null, reason: reason });
      }
      function fn(db, t) {
        if (done || t < cue + 250) return;
        var th = Mic.thr();
        if (db > th.on) {
          above++; if (above === 1) cand = t - 30;
          if (above >= 3 && onset == null) {
            onset = cand; ui.onset();
            if (opt.enforce && (onset - cue) / 1000 < opt.pause) { finish('early'); return; }
            ui.manual(function () { finish('manual'); });
          }
        } else above = 0;
        if (onset != null && db > th.off) { last = t; voiced += 30; }
        if (onset != null && voiced >= 400 && t - last > endSil) finish('silence');
      }
      Mic.fns.push(fn);
      noT = setTimeout(function () { if (onset == null) finish('none'); }, opt.noSpeech || 12000);
      maxT = setTimeout(function () { finish('max'); }, opt.maxMs || 40000);
      (function paint() { if (done) return; ui.paint((performance.now() - cue) / 1000, onset != null, Mic.level()); raf = requestAnimationFrame(paint); })();
      ui.cancel = function () { finish('cancel'); };
    });
  }
  function ringUI(o) {
    var fg = $(o.fg), txt = $(o.txt), ring = $(o.ring), st = $(o.status), sub = $(o.sub), lvl = $(o.lvl), doneBtn = $(o.done);
    fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C;
    return {
      paint: function (sec, speaking, l) {
        lvl.style.width = (speaking ? l * 100 : l * 35) + '%';
        if (speaking) { fg.style.strokeDashoffset = 0; ring.className = 'ring go'; txt.textContent = 'Speaking'; st.textContent = 'Listening…'; return; }
        var p = Math.min(1, sec / o.pause); fg.style.strokeDashoffset = String(C * (1 - p));
        if (p < 1) { ring.className = 'ring'; txt.textContent = 'Breathe'; st.textContent = 'Breathe and wait'; sub.textContent = 'Stay quiet for ' + o.pause + ' second' + (o.pause > 1 ? 's' : '') + '…'; }
        else { ring.className = 'ring go'; txt.textContent = 'Speak'; st.textContent = 'Speak now'; sub.textContent = 'Speak slowly and clearly.'; }
      },
      onset: function () { sub.textContent = 'When you finish, stop for a moment. We will notice.'; },
      manual: function (f) { doneBtn.hidden = !f; doneBtn.onclick = f; },
      reset: function () { fg.style.strokeDashoffset = String(C); ring.className = 'ring'; txt.textContent = ''; lvl.style.width = '0'; doneBtn.hidden = true; }
    };
  }

  /* ---------- browser note ---------- */
  if (!canWrite) {
    var n = $('#browserNote'); n.hidden = false;
    n.innerHTML = '<b>Good to know:</b> this browser can check your <b>pause</b> and <b>speed</b>, but it cannot write down your words. For the word check, open this page in <b>Chrome</b> or <b>Edge</b>.';
  }

  /* ---------- the run ---------- */
  var run = null, segs = Array.prototype.slice.call(document.querySelectorAll('#tl > div'));
  function drawSegs(k) { segs.forEach(function (d, i) { d.className = i < k ? 'done' : i === k ? 'now' : ''; var ii = d.querySelector('i'); if (ii) ii.style.transform = i < k ? 'scaleX(1)' : 'scaleX(0)'; }); }
  function tickClock() {
    if (!run || run.over) return;
    var s = (performance.now() - run.t0) / 1000; $('#clock').textContent = fmt(s) + ' / 1:00';
    var cur = segs[run.k]; if (cur) { var p = PARTS[run.k], i = cur.querySelector('i'); if (i) i.style.transform = 'scaleX(' + Math.min(1, Math.max(0, (s - p.t0) / (p.t1 - p.t0))) + ')'; }
    run.raf = requestAnimationFrame(tickClock);
  }
  function later(fn, ms) { var id = setTimeout(fn, ms); if (run) run.timers.push(id); }
  function showPart(p) {
    $('#partLbl').textContent = 'Part ' + p.n + ' of 4 · ' + fmt(p.t0) + ' – ' + fmt(p.t1);
    $('#partTitle').textContent = p.title; $('#partPrompt').textContent = p.prompt;
    $('#partLine').innerHTML = esc(p.line).replace('International Simple English™', '<em class="ise">International Simple English</em>');
    $('#speedRow').hidden = !p.speed; $('#stranger').hidden = true; $('#fb').hidden = true;
    $('#fbPrimary').hidden = true; $('#fbSecondary').hidden = true;
    $('#heard').innerHTML = '<span class="muted small">' + (canWrite ? 'What we hear will show here.' : 'This browser does not write down words. We still check your pause and speed.') + '</span>';
  }
  showPart(PARTS[0]);

  $('#hearBtn').addEventListener('click', function () {
    var p = run ? PARTS[run.k] : PARTS[0];
    if (run && run.listening) return;
    var h = say(p.line); if (run) run.hearing = h;
  });

  $('#startBtn').addEventListener('click', function () {
    var b = $('#startBtn'); b.disabled = true; $('#status').textContent = 'Starting the microphone…';
    Mic.start().then(function () {
      b.disabled = false; b.hidden = true; $('#quitBtn').hidden = false;
      run = { k: 0, t0: performance.now(), results: [], over: false, timers: [] };
      tickClock(); doPart();
    }, function (e) { b.disabled = false; $('#status').textContent = 'Microphone problem'; $('#sub').textContent = micErr(e); });
  });
  $('#quitBtn').addEventListener('click', function () { endRun(); resetRunUI(); });
  function resetRunUI() {
    $('#startBtn').hidden = false; $('#quitBtn').hidden = true; $('#fbPrimary').hidden = true; $('#fbSecondary').hidden = true;
    $('#status').textContent = 'Press Start when you are ready'; $('#sub').textContent = 'We will ask to use your microphone. Nothing is sent anywhere.';
    $('#clock').textContent = '0:00 / 1:00'; drawSegs(0); showPart(PARTS[0]);
    var fg = $('#ringFg'); fg.style.strokeDashoffset = C; $('#ringTxt').textContent = 'Ready'; $('#ring').className = 'ring';
  }
  function endRun() {
    if (!run) return; run.over = true; cancelAnimationFrame(run.raf); run.timers.forEach(clearTimeout);
    if (run.ui && run.ui.cancel) run.ui.cancel(); if (run.rec) run.rec.abort(); if ('speechSynthesis' in window) speechSynthesis.cancel();
    run = null;
  }

  function doPart() {
    if (!run || run.over) return;
    var p = PARTS[run.k], r0 = run;
    drawSegs(run.k); showPart(p);
    var ui = ringUI({ fg: '#ringFg', txt: '#ringTxt', ring: '#ring', status: '#status', sub: '#sub', lvl: '#lvl', done: '#doneBtn', pause: p.pause });
    run.ui = ui; ui.reset();
    $('#status').textContent = 'Read the line'; $('#sub').textContent = 'Listening starts with a short beep.';
    run.listening = false; run.hearing = null; $('#hearBtn').disabled = false;
    later(function () {
      if (run !== r0 || r0.over) return;
      var pre = p.stranger ? (function () { $('#stranger').hidden = false; $('#strangerTxt').textContent = p.stranger; return say(p.stranger, 1.0); })() : Promise.resolve();
      pre.then(function () { return run && run.hearing ? run.hearing.then(function () { return new Promise(function (r) { setTimeout(r, 700); }); }) : null; }).then(function () {
        if (run !== r0 || r0.over) return;
        run.listening = true; $('#hearBtn').disabled = true;
        var rec = startRec(function (t) { $('#heard').innerHTML = '<b>We heard:</b>' + esc(t); }); run.rec = rec;
        listenTurn({ pause: p.pause, enforce: p.enforce, endSil: p.speed ? 1700 : 1300, maxMs: (p.t1 - p.t0 + 15) * 1000 }, ui).then(function (r) {
          if (run !== r0 || r0.over) { if (rec) rec.abort(); return; }
          run.listening = false;
          if (r.reason === 'cancel') return;
          if (r.reason === 'early') { if (rec) rec.abort(); return feedback(p, 'bad', 'Take one breath first.', 'You started after ' + ((r.onset - r.cue) / 1000).toFixed(1) + ' seconds. Wait ' + p.pause + ' full seconds after the beep.', { retryAuto: true }); }
          if (r.reason === 'none') { if (rec) rec.abort(); return feedback(p, 'bad', 'We did not hear you.', 'Check your microphone, move a little closer, and speak a little louder.', { retry: true }); }
          (rec ? rec.stop() : Promise.resolve('')).then(function (text) {
            if (run !== r0) return;
            var pauseS = (r.onset - r.cue) / 1000, durS = Math.max(0.5, (r.end - r.onset) / 1000);
            var res = { n: p.n, title: p.title, pause: pauseS, dur: durS, text: text };
            if (text) $('#heard').innerHTML = '<b>We heard:</b>' + esc(text);
            if (p.speed) {
              var wpm = Math.round(countWords(p.line) / (durS / 60)); res.wpm = wpm;
              $('#needle').style.left = Math.max(0, Math.min(97, (wpm - 60) / 120 * 100)) + '%'; $('#wpm').textContent = wpm + ' words per minute';
              if (wpm > WPM_MAX) { res.verdict = 'Too fast'; return feedback(p, 'warn', 'Slow down so your listener feels safe.', 'You spoke at ' + wpm + ' words per minute. Aim for ' + WPM_MIN + ' to ' + WPM_MAX + '.', { retry: true, cont: res }); }
              if (wpm < WPM_MIN) { res.verdict = 'A little slow'; return feedback(p, 'warn', 'Calm and clear.', 'You spoke at ' + wpm + ' words per minute. You can go a little faster: aim for ' + WPM_MIN + ' to ' + WPM_MAX + '.', { retry: true, cont: res }); }
              res.verdict = 'Good speed';
              return feedback(p, 'good', 'Good, steady speed.', wpm + ' words per minute, and you waited ' + pauseS.toFixed(1) + ' seconds before you spoke.', { auto: res });
            }
            if (pauseS < p.pause) { res.verdict = 'Pause a bit longer'; return feedback(p, 'warn', p.n === 4 ? 'Good. Next time, pause for one second first.' : 'Good. Next time, wait two full seconds first.', 'You waited ' + pauseS.toFixed(1) + ' seconds.', { auto: res, ms: 2600 }); }
            res.verdict = 'Calm pause';
            return feedback(p, 'good', p.n === 2 ? 'Clear question. Well done.' : 'Well done.', 'You waited ' + pauseS.toFixed(1) + ' seconds before you spoke.', { auto: res });
          });
        });
      });
    }, p.n === 1 ? 1800 : 1300);
  }

  function feedback(p, kind, title, small, o) {
    var fb = $('#fb'); fb.className = 'fb ' + kind; fb.hidden = false;
    $('#fbTxt').innerHTML = esc(title) + (small ? '<small>' + esc(small) + '</small>' : '');
    $('#status').textContent = kind === 'good' ? 'Done' : o.retryAuto ? 'Wait…' : 'Stopped';
    $('#sub').textContent = o.retryAuto ? 'We will listen again in a moment.' : '';
    $('#ring').className = 'ring' + (kind === 'bad' ? ' bad' : ''); $('#ringTxt').textContent = kind === 'good' ? 'Done' : 'Wait'; $('#lvl').style.width = '0';
    var P = $('#fbPrimary'), S = $('#fbSecondary'); P.hidden = S.hidden = true;
    var retry = function () { P.hidden = S.hidden = true; doPart(); };
    var next = function (res) { P.hidden = S.hidden = true; run.results[run.k] = res; run.k++; if (run.k >= PARTS.length) finishRun(); else doPart(); };
    if (o.retryAuto) { P.hidden = false; P.textContent = 'Try again now'; P.onclick = function () { run.timers.forEach(clearTimeout); retry(); }; later(retry, 2600); return; }
    if (o.auto) { later(function () { next(o.auto); }, o.ms || 1700); return; }
    if (o.retry) { P.hidden = false; P.textContent = 'Try Part ' + p.n + ' again'; P.onclick = retry; }
    if (o.cont) { S.hidden = false; S.textContent = 'Continue'; S.onclick = function () { next(o.cont); }; }
  }

  function finishRun() {
    var total = Math.round((performance.now() - run.t0) / 1000), results = run.results.slice();
    endRun(); drawSegs(PARTS.length);
    var n = ISE.store.get('runs', 0) + 1; ISE.store.set('runs', n);
    ISE.store.set('practice.last', { at: new Date().toISOString(), total: total, parts: results.map(function (r) { return { n: r.n, title: r.title, pause: r.pause, wpm: r.wpm || null, verdict: r.verdict }; }) });
    $('#sumTime').textContent = 'Time: ' + fmt(total) + '. ' + (total <= 66 ? 'About one minute. Well paced.' : 'A little over one minute. That is fine while you learn the steps.');
    $('#sumRows').innerHTML = results.map(function (r) {
      var good = /Good|Calm/.test(r.verdict);
      return '<tr><td><b>Part ' + r.n + '</b> · ' + esc(r.title) + '</td><td>' + r.pause.toFixed(1) + ' s</td><td>' + (r.wpm ? r.wpm + ' wpm' : '–') + '</td><td><span class="chip ' + (good ? 'ok' : 'warn') + '">' + esc(r.verdict) + '</span></td></tr>';
    }).join('');
    var open = n >= RUNS_TO_UNLOCK;
    $('#runsTxt').textContent = open ? 'You finished ' + n + ' times. Free practice is open.' : 'You finished ' + n + ' of ' + RUNS_TO_UNLOCK + ' times. Free practice opens after ' + RUNS_TO_UNLOCK + '.';
    $('#freeBtn').textContent = open ? 'Free practice' : 'Free practice (locked)';
    $('#runCard').hidden = true; $('#doneCard').hidden = false; resetRunUI();
    $('#doneCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#againBtn').addEventListener('click', function () { $('#doneCard').hidden = true; $('#runCard').hidden = false; $('#startBtn').click(); });

  /* ---------- free practice: your own words ---------- */
  var free = null;
  if (/[?&]unlock=1/.test(location.search)) ISE.store.set('runs', Math.max(RUNS_TO_UNLOCK, ISE.store.get('runs', 0)));
  $('#freeBtn').addEventListener('click', function () {
    if (ISE.store.get('runs', 0) < RUNS_TO_UNLOCK) { ISE.toast('Finish the practice ' + RUNS_TO_UNLOCK + ' times to open free practice.'); return; }
    $('#doneCard').hidden = true; $('#runCard').hidden = true; $('#freeCard').hidden = false; $('#fResult').hidden = true; $('#fTyped').hidden = true;
  });
  $('#freeBack').addEventListener('click', function () {
    if (free && free.ui && free.ui.cancel) free.ui.cancel(); if (free && free.rec) free.rec.abort(); free = null;
    $('#freeCard').hidden = true; $('#runCard').hidden = false;
  });
  $('#fStart').addEventListener('click', function () {
    Mic.start().then(function () {
      $('#fStart').hidden = true; $('#fResult').hidden = true; $('#fTyped').hidden = true;
      var ui = ringUI({ fg: '#fRingFg', txt: '#fRingTxt', ring: '#fRing', status: '#fStatus', sub: '#fSub', lvl: '#fLvl', done: '#fDone', pause: 2 }); ui.reset();
      var rec = startRec(function (t) { $('#fSub').textContent = '“' + t + '”'; });
      free = { ui: ui, rec: rec };
      listenTurn({ pause: 2, enforce: true, endSil: 2000, maxMs: 60000, noSpeech: 15000 }, ui).then(function (r) {
        if (!free || r.reason === 'cancel') return;
        $('#fStart').hidden = false; $('#fStart').lastChild.textContent = 'Start again';
        if (r.reason === 'early') { if (rec) rec.abort(); $('#fStatus').textContent = 'Take one breath first.'; $('#fSub').textContent = 'Wait two full seconds after the beep.'; return; }
        if (r.reason === 'none') { if (rec) rec.abort(); $('#fStatus').textContent = 'We did not hear you.'; $('#fSub').textContent = 'Check your microphone and try again.'; return; }
        (rec ? rec.stop() : Promise.resolve('')).then(function (text) {
          var durS = Math.max(1, (r.end - r.onset) / 1000), pauseS = (r.onset - r.cue) / 1000;
          $('#fStatus').textContent = 'Done'; $('#fSub').textContent = '';
          if (!text) { $('#fTyped').hidden = false; $('#fTypedGo').onclick = function () { var t = $('#fTypedIn').value.trim(); if (t) showFree(t, durS, pauseS, true); }; return; }
          showFree(text, durS, pauseS, false);
        });
      });
    }, function (e) { $('#fStatus').textContent = 'Microphone problem'; $('#fSub').textContent = micErr(e); });
  });
  function showFree(text, durS, pauseS, typed) {
    $('#fTyped').hidden = true;
    var toks = text.split(/(\s+)/), total = 0, outside = [];
    var html = toks.map(function (t) {
      if (!t.trim()) return t;
      var clean = t.replace(/^[^A-Za-z0-9'’]+|[^A-Za-z0-9'’]+$/g, ''); if (!clean) return esc(t); total++;
      if (inList(clean)) return esc(t); outside.push(clean.toLowerCase()); return '<span class="out" title="Not in the 1,500-word list">' + esc(t) + '</span>';
    }).join('');
    var wpm = Math.round(total / (durS / 60)), uniq = outside.filter(function (w, i) { return outside.indexOf(w) === i; });
    var fb = $('#fFb');
    if (!uniq.length) { fb.className = 'fb good'; $('#fFbTxt').innerHTML = 'Every word is inside the 1,500-word list.<small>' + total + ' words. ' + (!typed && wpm > WPM_MAX ? 'Now slow down a little so your listener feels safe.' : 'Clear and simple.') + '</small>'; }
    else { fb.className = 'fb warn'; $('#fFbTxt').innerHTML = uniq.length + ' word' + (uniq.length > 1 ? 's are' : ' is') + ' outside the 1,500-word list.<small>Try a simpler word for: ' + uniq.map(esc).join(', ') + '.</small>'; }
    $('#fStats').innerHTML = [
      [pauseS.toFixed(1) + ' s', pauseS >= 2 ? 'Pause before speaking' : 'Pause (wait 2 s)'],
      [typed ? '–' : String(wpm), typed ? 'Speed (typed text)' : (wpm > WPM_MAX ? 'Words per minute: slow down' : wpm < WPM_MIN ? 'Words per minute: a little slow' : 'Words per minute: good')],
      [(total - outside.length) + ' / ' + total, 'Words inside the list']
    ].map(function (s) { return '<div class="card stat"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join('');
    $('#fWords').innerHTML = html; $('#fResult').hidden = false;
  }
})();
