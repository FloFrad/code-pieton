/* Mon Permis Piéton — moteur du jeu */
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var STORE_KEY = 'codePieton.v1';
  var EXAM_SIZE = 20, EXAM_PASS = 16, EXAM_TIME = 30, CHRONO_TIME = 60;

  /* ================= Sauvegarde ================= */
  function defaults() {
    return {
      name: '', points: 0, stars: {}, lessonsDone: {}, badges: [],
      best: { chrono: 0, traverse: 0, memo: 0 },
      exam: { passed: false, best: null, last: null, date: null },
      settings: { voice: true, sound: true, timer: true },
      welcomed: false
    };
  }
  function load() {
    var d = defaults();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        Object.keys(d).forEach(function (k) {
          if (s[k] === undefined) return;
          if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) d[k] = Object.assign(d[k], s[k]);
          else d[k] = s[k];
        });
      }
    } catch (e) { /* stockage indisponible : on garde les valeurs par défaut */ }
    return d;
  }
  var P = load();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch (e) { } }

  /* ================= Outils ================= */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function catById(id) { for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i]; return null; }
  function questionsOf(cat) { return QUESTIONS.filter(function (q) { return q.cat === cat; }); }
  function level(points) { var l = LEVELS[0]; LEVELS.forEach(function (x) { if (points >= x.min) l = x; }); return l; }
  function nextLevel(points) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].min > points) return LEVELS[i]; return null; }
  var LETTERS = ['A', 'B', 'C', 'D'];

  /* Prépare une question : mélange les réponses (sauf oui/non). */
  function prepare(q) {
    var c = q.c || 0;
    var answers = q.a.map(function (t, i) { return { text: t, ok: i === c }; });
    if (!q.keep) answers = shuffle(answers);
    return { src: q, answers: answers };
  }
  function correctIndex(pq) { for (var i = 0; i < pq.answers.length; i++) if (pq.answers[i].ok) return i; return 0; }

  /* ================= Minuteries ================= */
  var timers = [], rafId = null;
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; }
  function clearTimers() {
    timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    timers = [];
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  /* ================= Voix ================= */
  var Voice = {
    voice: null,
    ok: typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined',
    init: function () {
      if (!this.ok) return;
      var self = this;
      var pick = function () {
        var vs = window.speechSynthesis.getVoices() || [];
        var fr = vs.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf('fr') === 0; });
        self.voice = fr.filter(function (v) { return /google|natural|audrey|amelie|amélie|thomas|denise|julie/i.test(v.name); })[0] || fr[0] || null;
      };
      pick();
      try { window.speechSynthesis.onvoiceschanged = pick; } catch (e) { }
    },
    clean: function (t) {
      return String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, ' ').replace(/\s+/g, ' ').trim();
    },
    speak: function (t) {
      if (!this.ok) return;
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(this.clean(t));
        u.lang = 'fr-FR';
        if (this.voice) u.voice = this.voice;
        u.rate = 0.95; u.pitch = 1.05;
        window.speechSynthesis.speak(u);
      } catch (e) { }
    },
    auto: function (t) { if (P.settings.voice) this.speak(t); },
    stop: function () { if (this.ok) { try { window.speechSynthesis.cancel(); } catch (e) { } } }
  };
  Voice.init();

  /* ================= Sons ================= */
  var Sound = {
    ctx: null,
    get: function () {
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { this.ctx = new AC(); } catch (e) { return null; }
      }
      if (this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) { } }
      return this.ctx;
    },
    tone: function (freq, start, dur, type, vol) {
      var ctx = this.get(); if (!ctx) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      var t0 = ctx.currentTime + start;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    },
    play: function (name) {
      if (!P.settings.sound) return;
      var s = this;
      if (name === 'good') { s.tone(660, 0, 0.15); s.tone(880, 0.12, 0.25); }
      else if (name === 'bad') { s.tone(220, 0, 0.3, 'square', 0.08); s.tone(180, 0.15, 0.35, 'square', 0.08); }
      else if (name === 'click') { s.tone(500, 0, 0.06, 'triangle', 0.1); }
      else if (name === 'win') { [523, 659, 784, 1046].forEach(function (f, i) { s.tone(f, i * 0.13, 0.3, 'triangle', 0.18); }); }
      else if (name === 'tick') { s.tone(1000, 0, 0.05, 'sine', 0.05); }
      else if (name === 'flip') { s.tone(700, 0, 0.07, 'triangle', 0.08); }
    }
  };

  /* ================= Points et badges ================= */
  function addPoints(n) {
    if (!n) return;
    var before = level(P.points);
    P.points += n;
    save();
    var after = level(P.points);
    if (after !== before) toast(after.icon + ' Nouveau niveau : ' + after.name + ' !');
    if (P.points >= 1000) award('rich');
  }
  function award(id) {
    if (P.badges.indexOf(id) >= 0) return;
    var b = BADGES.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    P.badges.push(id); save();
    toast(b.icon + ' Badge gagné : ' + b.name + ' !');
    Sound.play('win');
  }
  function checkStarBadges() {
    var all1 = true, all3 = true;
    CATEGORIES.forEach(function (c) { var s = P.stars[c.id] || 0; if (s < 1) all1 = false; if (s < 3) all3 = false; });
    if (all1) award('allcats');
    if (all3) award('stars');
  }

  var toastQueue = [], toastBusy = false;
  function toast(msg) {
    toastQueue.push(msg);
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    var msg = toastQueue.shift();
    if (!msg) { toastBusy = false; return; }
    toastBusy = true;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('show'); }, 20);
    setTimeout(function () { el.classList.remove('show'); }, 2600);
    setTimeout(function () { el.remove(); nextToast(); }, 3000);
  }

  function confetti() {
    var box = document.createElement('div');
    box.className = 'confetti';
    var cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa'];
    for (var i = 0; i < 80; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * 0.8) + 's';
      p.style.animationDuration = (2 + Math.random() * 1.5) + 's';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 4500);
  }

  /* ================= Rendu ================= */
  var S = {}; // état de l'activité en cours
  function render(html) {
    clearTimers();
    Voice.stop();
    $app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function topbar(title, back) {
    var lv = level(P.points);
    return '<header class="topbar">' +
      '<button class="btn-icon" data-action="' + (back || 'home') + '" aria-label="Retour">' + (back ? '⬅️' : '🏠') + '</button>' +
      '<h1>' + title + '</h1>' +
      '<div class="pts" title="' + esc(lv.name) + '">' + lv.icon + ' <b>' + P.points + '</b> pts</div>' +
      '</header>';
  }
  function speakBtn(text) {
    if (!Voice.ok) return '';
    return '<button class="btn-speak" data-action="speak" data-text="' + esc(text) + '" aria-label="Écouter">🔊</button>';
  }
  function starsHtml(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '⭐' : '<span class="star-off">⭐</span>'; return s; }

  /* ================= Écrans ================= */
  var screens = {};

  screens.welcome = function () {
    render('<div class="screen center welcome">' +
      '<div class="logo">🚸</div>' +
      '<h1 class="title">Mon Permis Piéton</h1>' +
      '<p class="big">Bonjour ! Comment t’appelles-tu ?</p>' +
      '<input id="name" class="input" maxlength="20" placeholder="Ton prénom" value="' + esc(P.name) + '" autocomplete="off">' +
      '<button class="btn btn-go" data-action="saveName">C’est parti ! 🚀</button>' +
      '<button class="btn btn-ghost" data-action="skipName">Plus tard</button>' +
      '</div>');
    var input = document.getElementById('name');
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') actions.saveName(); });
  };

  screens.home = function () {
    var lv = level(P.points), nx = nextLevel(P.points);
    var pct = nx ? Math.round(100 * (P.points - lv.min) / (nx.min - lv.min)) : 100;
    var hello = P.name ? 'Bonjour ' + esc(P.name) + ' !' : 'Bonjour !';
    render('<div class="screen home">' +
      '<div class="hero">' +
      '<div class="logo">🚸</div>' +
      '<h1 class="title">Mon Permis Piéton</h1>' +
      '<p class="hello">' + hello + ' ' + speakBtn(hello + ' Que veux-tu faire ? Réviser, passer l’examen, ou jouer ?') + '</p>' +
      '<div class="level"><span class="lv-icon">' + lv.icon + '</span><div class="lv-txt"><b>' + lv.name + '</b> · ' + P.points + ' points' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      (nx ? '<small>Encore ' + (nx.min - P.points) + ' points pour devenir « ' + nx.name + ' » ' + nx.icon + '</small>' : '<small>Niveau maximum !</small>') +
      '</div></div>' +
      (P.exam.passed ? '<button class="permis-chip" data-action="diploma">🪪 J’ai mon permis piéton !</button>' : '') +
      '</div>' +
      '<div class="menu">' +
      '<button class="tile t-revise" data-action="categories"><span class="ti">📚</span><span class="tt">Réviser</span><span class="ts">Leçons et quiz par thème</span></button>' +
      '<button class="tile t-exam" data-action="examIntro"><span class="ti">📝</span><span class="tt">Examen</span><span class="ts">Passe ton permis piéton</span></button>' +
      '<button class="tile t-games" data-action="games"><span class="ti">🎮</span><span class="tt">Jeux à points</span><span class="ts">Chrono, traversée, mémo</span></button>' +
      '<button class="tile t-badges" data-action="badges"><span class="ti">🏅</span><span class="tt">Mes badges</span><span class="ts">' + P.badges.length + ' / ' + BADGES.length + ' gagnés</span></button>' +
      '</div>' +
      '<div class="home-foot"><button class="btn btn-ghost small" data-action="settings">⚙️ Réglages</button></div>' +
      '</div>');
  };

  /* ---------- Révision ---------- */
  screens.categories = function () {
    var html = topbar('Réviser') + '<div class="screen"><p class="intro">Choisis un thème. Lis les leçons, puis fais le quiz pour gagner des étoiles ⭐</p><div class="cats">';
    CATEGORIES.forEach(function (c) {
      html += '<button class="cat" style="--c:' + c.color + '" data-action="catMenu" data-id="' + c.id + '">' +
        '<span class="ci">' + c.icon + '</span><span class="cn">' + c.name + '</span>' +
        '<span class="cs">' + starsHtml(P.stars[c.id] || 0) + '</span>' +
        (P.lessonsDone[c.id] ? '<span class="cdone">📖 ✔</span>' : '') + '</button>';
    });
    render(html + '</div></div>');
  };

  screens.catMenu = function (id) {
    var c = catById(id);
    var nq = questionsOf(id).length, nl = LESSONS[id].length;
    render(topbar(c.icon + ' ' + c.name, 'categories') +
      '<div class="screen center">' +
      '<div class="cat-big" style="--c:' + c.color + '">' + c.icon + '</div>' +
      '<div class="stars-big">' + starsHtml(P.stars[id] || 0) + '</div>' +
      '<button class="btn btn-big" style="--c:' + c.color + '" data-action="lesson" data-id="' + id + '" data-i="0">📖 Les leçons <small>(' + nl + ' cartes)</small></button>' +
      '<button class="btn btn-big btn-go" data-action="quiz" data-id="' + id + '">✏️ Le quiz <small>(' + nq + ' questions)</small></button>' +
      '</div>');
  };

  screens.lesson = function (id, i) {
    var c = catById(id), list = LESSONS[id], L = list[i];
    var dots = list.map(function (_, k) { return '<i class="' + (k === i ? 'on' : k < i ? 'done' : '') + '"></i>'; }).join('');
    var last = i === list.length - 1;
    render(topbar(c.icon + ' Leçon ' + (i + 1) + ' / ' + list.length, 'catMenu" data-id="' + id) +
      '<div class="screen lesson">' +
      '<div class="dots">' + dots + '</div>' +
      '<div class="card lesson-card" style="--c:' + c.color + '">' +
      '<div class="illu-box">' + Illus.render(L.img) + '</div>' +
      '<h2>' + L.title + ' ' + speakBtn(L.title + '. ' + L.text) + '</h2>' +
      '<p class="lesson-text">' + L.text + '</p>' +
      '</div>' +
      '<div class="nav-row">' +
      (i > 0 ? '<button class="btn btn-ghost" data-action="lesson" data-id="' + id + '" data-i="' + (i - 1) + '">⬅️ Avant</button>' : '<span></span>') +
      (last ? '<button class="btn btn-go" data-action="lessonDone" data-id="' + id + '">J’ai compris ! ✏️ Quiz</button>'
        : '<button class="btn btn-go" data-action="lesson" data-id="' + id + '" data-i="' + (i + 1) + '">Suivant ➡️</button>') +
      '</div></div>');
    Voice.auto(L.title + '. ' + L.text);
  };

  /* ---------- Quiz de révision (correction immédiate) ---------- */
  function startQuiz(id) {
    S = { mode: 'quiz', cat: id, list: shuffle(questionsOf(id)).map(prepare), i: 0, good: 0, answered: false };
    showQuizQuestion();
  }
  function questionBlock(pq, opts) {
    opts = opts || {};
    var q = pq.src;
    var read = q.q + ' ' + pq.answers.map(function (a, k) { return 'Réponse ' + LETTERS[k] + ' : ' + a.text + '.'; }).join(' ');
    var html = '<div class="card qcard">' +
      '<div class="illu-box">' + Illus.render(q.img) + '</div>' +
      '<h2 class="question">' + q.q + ' ' + speakBtn(read) + '</h2>' +
      '<div class="answers">';
    pq.answers.forEach(function (a, k) {
      html += '<button class="answer" data-action="' + opts.action + '" data-i="' + k + '"><span class="letter">' + LETTERS[k] + '</span><span class="txt">' + a.text + '</span></button>';
    });
    html += '</div></div>';
    return { html: html, read: read };
  }
  function showQuizQuestion() {
    var c = catById(S.cat), pq = S.list[S.i];
    S.answered = false;
    var b = questionBlock(pq, { action: 'quizPick' });
    var pct = Math.round(100 * S.i / S.list.length);
    render(topbar(c.icon + ' Quiz', 'catMenu" data-id="' + S.cat) +
      '<div class="screen">' +
      '<div class="progress"><div class="bar"><i style="width:' + pct + '%"></i></div><span>Question ' + (S.i + 1) + ' / ' + S.list.length + '</span></div>' +
      b.html + '<div id="feedback"></div></div>');
    Voice.auto(b.read);
  }
  function feedbackHtml(ok, pq, nextAction, nextLabel) {
    var good = pq.answers[correctIndex(pq)].text;
    var cheers = ['Bravo !', 'Super !', 'Génial !', 'Excellent !', 'Bien joué !'];
    var title = ok ? '✅ ' + cheers[Math.floor(Math.random() * cheers.length)] : '❌ Pas tout à fait…';
    return '<div class="feedback ' + (ok ? 'ok' : 'ko') + '">' +
      '<b>' + title + '</b>' +
      (ok ? '' : '<p>La bonne réponse : <b>' + good + '</b></p>') +
      '<p>💡 ' + pq.src.ex + '</p>' +
      '<button class="btn btn-go" data-action="' + nextAction + '">' + nextLabel + '</button></div>';
  }
  function markAnswers(pq, picked) {
    var btns = document.querySelectorAll('.answer');
    btns.forEach(function (b, k) {
      b.disabled = true;
      if (pq.answers[k].ok) b.classList.add('right');
      else if (k === picked) b.classList.add('wrong');
    });
  }

  function finishQuiz() {
    var c = catById(S.cat), n = S.list.length, g = S.good;
    var ratio = g / n;
    var stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.5 ? 1 : 0;
    var prev = P.stars[S.cat] || 0;
    if (stars > prev) { P.stars[S.cat] = stars; save(); }
    var pts = g * 10 + (stars === 3 ? 30 : 0);
    addPoints(pts);
    award('quiz');
    checkStarBadges();
    if (stars >= 2) { Sound.play('win'); confetti(); }
    var msg = stars === 3 ? 'Parfait, tu es un champion !' : stars === 2 ? 'Très bien ! Encore un petit effort pour 3 étoiles.' : stars === 1 ? 'C’est un bon début. Relis les leçons et réessaie !' : 'Relis les leçons, puis réessaie. Tu vas y arriver !';
    render(topbar(c.icon + ' Résultat', 'catMenu" data-id="' + S.cat) +
      '<div class="screen center">' +
      '<div class="stars-huge">' + starsHtml(stars) + '</div>' +
      '<h2 class="score">' + g + ' / ' + n + '</h2>' +
      '<p class="big">' + msg + '</p>' +
      '<p class="gain">+' + pts + ' points 🎉</p>' +
      '<button class="btn btn-go btn-big" data-action="quiz" data-id="' + S.cat + '">🔁 Rejouer</button>' +
      '<button class="btn btn-big" style="--c:' + c.color + '" data-action="lesson" data-id="' + S.cat + '" data-i="0">📖 Revoir les leçons</button>' +
      '<button class="btn btn-ghost" data-action="categories">Autres thèmes</button>' +
      '</div>');
    Voice.auto(g + ' bonnes réponses sur ' + n + '. ' + msg);
  }

  /* ---------- Examen ---------- */
  screens.examIntro = function () {
    var best = P.exam.best !== null ? '<p>🏆 Meilleur score : <b>' + P.exam.best + ' / ' + EXAM_SIZE + '</b></p>' : '';
    var rules = 'L’examen du permis piéton. Il y a ' + EXAM_SIZE + ' questions. Pour chaque question, choisis une réponse, puis appuie sur Valider. Il faut au moins ' + EXAM_PASS + ' bonnes réponses pour avoir ton permis. Les réponses sont données à la fin. Bonne chance !';
    render(topbar('Examen') +
      '<div class="screen center">' +
      '<div class="exam-badge">📝</div>' +
      '<h2>L’examen du permis piéton ' + speakBtn(rules) + '</h2>' +
      '<ul class="rules">' +
      '<li>📋 <b>' + EXAM_SIZE + ' questions</b> sur tous les thèmes</li>' +
      '<li>👆 Choisis une réponse, puis appuie sur <b>Valider</b></li>' +
      '<li>🎯 Il faut <b>' + EXAM_PASS + ' bonnes réponses</b> pour avoir ton permis</li>' +
      '<li>🤫 Comme au vrai examen, la correction est à la fin</li>' +
      '</ul>' +
      '<label class="switch"><input type="checkbox" id="timerOpt" ' + (P.settings.timer ? 'checked' : '') + '> ⏱️ Avec chrono (' + EXAM_TIME + ' secondes par question)</label>' +
      best +
      '<button class="btn btn-go btn-big" data-action="examStart">C’est parti ! 🚦</button>' +
      '</div>');
    document.getElementById('timerOpt').addEventListener('change', function (e) { P.settings.timer = e.target.checked; save(); });
  };

  function buildExam() {
    var cats = shuffle(CATEGORIES.map(function (c) { return c.id; }));
    var per = {}, base = Math.floor(EXAM_SIZE / cats.length), extra = EXAM_SIZE - base * cats.length;
    cats.forEach(function (id, k) { per[id] = base + (k < extra ? 1 : 0); });
    var list = [];
    cats.forEach(function (id) { list = list.concat(shuffle(questionsOf(id)).slice(0, per[id])); });
    return shuffle(list).map(prepare);
  }
  function startExam() {
    S = { mode: 'exam', list: buildExam(), i: 0, picks: [], sel: null, timed: P.settings.timer };
    showExamQuestion();
  }
  function showExamQuestion() {
    var pq = S.list[S.i];
    S.sel = null;
    var b = questionBlock(pq, { action: 'examPick' });
    var num = (S.i + 1 < 10 ? '0' : '') + (S.i + 1);
    render('<div class="exam">' +
      '<header class="exam-top">' +
      '<button class="btn-icon" data-action="examQuit" aria-label="Quitter">✖️</button>' +
      '<div class="exam-num">Question <b>' + num + '</b> / ' + EXAM_SIZE + '</div>' +
      (S.timed ? '<div class="exam-timer" id="timer">' + EXAM_TIME + '</div>' : '<div class="exam-timer off">∞</div>') +
      '</header>' +
      (S.timed ? '<div class="timebar"><i id="timebar"></i></div>' : '') +
      '<div class="screen">' + b.html +
      '<div class="exam-actions"><button class="btn btn-validate" id="validate" data-action="examValidate" disabled>Valider ✔</button></div>' +
      '</div></div>');
    Voice.auto(b.read);
    if (S.timed) {
      var left = EXAM_TIME, t0 = Date.now();
      var tEl = document.getElementById('timer'), bar = document.getElementById('timebar');
      every(function () {
        var el = (Date.now() - t0) / 1000;
        left = Math.max(0, EXAM_TIME - el);
        var sec = Math.ceil(left);
        if (tEl.textContent !== String(sec)) {
          tEl.textContent = sec;
          if (sec <= 5 && sec > 0) Sound.play('tick');
        }
        bar.style.width = (100 * left / EXAM_TIME) + '%';
        tEl.classList.toggle('hurry', left <= 5);
        if (left <= 0) examNext(S.sel);
      }, 100);
    }
  }
  function examNext(pick) {
    clearTimers();
    S.picks.push(pick === null || pick === undefined ? -1 : pick);
    S.i++;
    if (S.i >= S.list.length) finishExam();
    else showExamQuestion();
  }
  function finishExam() {
    var good = 0;
    S.list.forEach(function (pq, k) { if (S.picks[k] >= 0 && pq.answers[S.picks[k]].ok) good++; });
    var faults = EXAM_SIZE - good, passed = good >= EXAM_PASS;
    S.good = good;
    P.exam.last = good;
    if (P.exam.best === null || good > P.exam.best) P.exam.best = good;
    if (passed) { P.exam.passed = true; P.exam.date = new Date().toISOString(); P.exam.score = Math.max(P.exam.score || 0, good); }
    save();
    var pts = good * 10 + (passed ? 100 : 0);
    addPoints(pts);
    if (passed) { award('permis'); Sound.play('win'); confetti(); }
    else Sound.play('bad');
    if (good === EXAM_SIZE) award('perfect');
    var msg = passed
      ? (faults === 0 ? 'Zéro faute ! Incroyable !' : 'Seulement ' + faults + ' faute' + (faults > 1 ? 's' : '') + '. Tu as ton permis piéton !')
      : 'Tu as ' + faults + ' fautes. Il faut au moins ' + EXAM_PASS + ' bonnes réponses. Révise et réessaie, tu vas y arriver !';
    render(topbar('Résultat de l’examen') +
      '<div class="screen center">' +
      (passed ? '<div class="stamp">PERMIS<br>OBTENU</div>' : '<div class="result-emoji">💪</div>') +
      '<h2 class="score">' + good + ' / ' + EXAM_SIZE + '</h2>' +
      '<p class="big">' + msg + '</p>' +
      '<p class="gain">+' + pts + ' points</p>' +
      (passed ? '<button class="btn btn-go btn-big" data-action="diploma">🪪 Voir mon diplôme</button>' : '') +
      '<button class="btn btn-big btn-blue" data-action="examReview">🔍 Voir la correction</button>' +
      '<button class="btn btn-big ' + (passed ? 'btn-ghost' : 'btn-go') + '" data-action="examIntro">🔁 Repasser l’examen</button>' +
      '<button class="btn btn-ghost" data-action="home">🏠 Accueil</button>' +
      '</div>');
    Voice.auto(good + ' bonnes réponses sur ' + EXAM_SIZE + '. ' + msg);
  }
  screens.examReview = function () {
    var html = topbar('Correction', 'examResultBack') + '<div class="screen"><div class="review">';
    S.list.forEach(function (pq, k) {
      var pick = S.picks[k], ok = pick >= 0 && pq.answers[pick].ok;
      var good = pq.answers[correctIndex(pq)].text;
      html += '<div class="rev ' + (ok ? 'ok' : 'ko') + '">' +
        '<div class="rev-head"><span class="rev-n">' + (k + 1) + '</span> ' + (ok ? '✅' : '❌') + ' <b>' + pq.src.q + '</b></div>' +
        '<div class="rev-body"><div class="rev-illu">' + Illus.render(pq.src.img) + '</div><div>' +
        (ok ? '' : '<p>Ta réponse : <s>' + (pick >= 0 ? pq.answers[pick].text : 'pas de réponse (temps écoulé)') + '</s></p>') +
        '<p>Bonne réponse : <b>' + good + '</b></p>' +
        '<p class="rev-ex">💡 ' + pq.src.ex + '</p></div></div></div>';
    });
    html += '</div><button class="btn btn-go btn-big" data-action="examIntro">🔁 Repasser l’examen</button></div>';
    render(html);
  };

  screens.diploma = function () {
    var name = P.name || 'Super piéton';
    var d = P.exam.date ? new Date(P.exam.date) : new Date();
    var date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    render(topbar('Mon diplôme') +
      '<div class="screen center">' +
      '<div class="diploma" id="diploma">' +
      '<div class="dip-top">🚸 RÉPUBLIQUE DES PIÉTONS 🚸</div>' +
      '<h2>PERMIS PIÉTON</h2>' +
      '<div class="dip-photo">🧒</div>' +
      '<p>Ce permis est délivré à</p>' +
      '<p class="dip-name">' + esc(name) + '</p>' +
      '<p>qui sait marcher sur le trottoir, traverser la rue, respecter les feux, reconnaître les panneaux et se faire voir.</p>' +
      '<p class="dip-score">Meilleur score : ' + (P.exam.best !== null ? P.exam.best : '-') + ' / ' + EXAM_SIZE + '</p>' +
      '<div class="dip-foot"><span>Le ' + date + '</span><span class="dip-sign">👮 L’agent de la circulation</span></div>' +
      '<div class="dip-seal">⭐</div>' +
      '</div>' +
      (P.name ? '' : '<p><button class="btn btn-ghost small" data-action="settings">✏️ Ajouter mon prénom</button></p>') +
      '<button class="btn btn-go btn-big no-print" data-action="print">🖨️ Imprimer</button>' +
      '<button class="btn btn-ghost no-print" data-action="home">🏠 Accueil</button>' +
      '</div>');
  };

  /* ---------- Jeux ---------- */
  screens.games = function () {
    render(topbar('Jeux à points') +
      '<div class="screen"><div class="games">' +
      '<button class="game" data-action="chronoIntro"><span class="gi">⚡</span><span class="gt">Défi chrono</span><span class="gs">Réponds au maximum de questions en 60 secondes !</span><span class="gb">🏆 Record : ' + P.best.chrono + '</span></button>' +
      '<button class="game" data-action="traverseIntro"><span class="gi">🦓</span><span class="gt">Traverse la rue</span><span class="gs">Regarde, attends le bonhomme vert et traverse au bon moment.</span><span class="gb">🏆 Record : ' + P.best.traverse + '</span></button>' +
      '<button class="game" data-action="memoStart"><span class="gi">🧠</span><span class="gt">Mémo des panneaux</span><span class="gs">Retrouve chaque panneau et son nom.</span><span class="gb">🏆 Record : ' + P.best.memo + '</span></button>' +
      '</div></div>');
  };

  /* ----- Défi chrono ----- */
  screens.chronoIntro = function () {
    var txt = 'Défi chrono ! Tu as ' + CHRONO_TIME + ' secondes pour répondre au plus de questions possible. Chaque bonne réponse rapporte 10 points. Enchaîne les bonnes réponses pour multiplier tes points !';
    render(topbar('Défi chrono', 'games') +
      '<div class="screen center">' +
      '<div class="exam-badge">⚡</div>' +
      '<h2>Défi chrono ' + speakBtn(txt) + '</h2>' +
      '<ul class="rules"><li>⏱️ <b>' + CHRONO_TIME + ' secondes</b></li><li>✅ Bonne réponse : <b>+10 points</b></li>' +
      '<li>🔥 3 bonnes réponses de suite : points <b>×2</b>, 6 de suite : <b>×3</b></li><li>🏆 Ton record : <b>' + P.best.chrono + '</b></li></ul>' +
      '<button class="btn btn-go btn-big" data-action="chronoStart">Go ! ⚡</button></div>');
  };
  function startChrono() {
    S = { mode: 'chrono', pool: shuffle(QUESTIONS), qi: 0, score: 0, streak: 0, good: 0, total: 0, left: CHRONO_TIME, paused: false, ended: false };
    showChronoQuestion();
    var last = Date.now();
    every(function () {
      var now = Date.now(), dt = (now - last) / 1000; last = now;
      if (S.paused || S.ended) return;
      S.left -= dt;
      var el = document.getElementById('ctime');
      if (el) { el.textContent = Math.max(0, Math.ceil(S.left)); el.classList.toggle('hurry', S.left <= 10); }
      var bar = document.getElementById('cbar');
      if (bar) bar.style.width = Math.max(0, 100 * S.left / CHRONO_TIME) + '%';
      if (S.left <= 0) endChrono();
    }, 100);
  }
  function chronoMult() { return S.streak >= 6 ? 3 : S.streak >= 3 ? 2 : 1; }
  function showChronoQuestion() {
    if (S.qi >= S.pool.length) { S.pool = shuffle(QUESTIONS); S.qi = 0; }
    S.pq = prepare(S.pool[S.qi++]);
    S.paused = false;
    var b = questionBlock(S.pq, { action: 'chronoPick' });
    var box = document.getElementById('chronoBody');
    var head = '<div class="chrono-head"><div class="chip">⏱️ <b id="ctime">' + Math.max(0, Math.ceil(S.left)) + '</b> s</div>' +
      '<div class="chip">⭐ <b id="cscore">' + S.score + '</b></div><div class="chip ' + (chronoMult() > 1 ? 'fire' : '') + '">🔥 ×' + chronoMult() + '</div></div>' +
      '<div class="timebar"><i id="cbar" style="width:' + (100 * S.left / CHRONO_TIME) + '%"></i></div>';
    if (!box) {
      $app.innerHTML = topbar('Défi chrono', 'games') + '<div class="screen" id="chronoWrap">' + head + '<div id="chronoBody">' + b.html + '</div></div>';
    } else {
      document.getElementById('chronoWrap').innerHTML = head + '<div id="chronoBody">' + b.html + '</div>';
    }
  }
  function endChrono() {
    if (S.ended) return;
    S.ended = true;
    clearTimers();
    var record = S.score > P.best.chrono;
    if (record) { P.best.chrono = S.score; save(); }
    addPoints(S.score);
    if (S.score >= 150) award('chrono');
    Sound.play('win');
    if (record) confetti();
    var msg = 'Temps écoulé ! Tu as ' + S.good + ' bonnes réponses et ' + S.score + ' points.' + (record ? ' Nouveau record !' : '');
    render(topbar('Défi chrono', 'games') +
      '<div class="screen center">' +
      '<div class="result-emoji">' + (record ? '🏆' : '⏰') + '</div>' +
      '<h2 class="score">' + S.score + ' points</h2>' +
      (record ? '<p class="gain">Nouveau record !</p>' : '<p>Record : ' + P.best.chrono + '</p>') +
      '<p class="big">' + S.good + ' bonne' + (S.good > 1 ? 's' : '') + ' réponse' + (S.good > 1 ? 's' : '') + ' sur ' + S.total + '</p>' +
      '<button class="btn btn-go btn-big" data-action="chronoStart">🔁 Rejouer</button>' +
      '<button class="btn btn-ghost" data-action="games">🎮 Autres jeux</button></div>');
    Voice.auto(msg);
  }

  /* ----- Traverse la rue ----- */
  screens.traverseIntro = function () {
    var txt = 'Traverse la rue ! Aide l’enfant à traverser. Regarde à gauche, à droite, puis encore à gauche. Attends que le bonhomme soit vert et que les voitures soient arrêtées. Puis appuie sur Traverser. Attention, il y a 3 vies !';
    render(topbar('Traverse la rue', 'games') +
      '<div class="screen center">' +
      '<div class="exam-badge">🦓</div>' +
      '<h2>Traverse la rue ' + speakBtn(txt) + '</h2>' +
      '<ul class="rules">' +
      '<li>👀 Appuie sur <b>Gauche</b>, <b>Droite</b>, puis encore <b>Gauche</b> : bonus !</li>' +
      '<li>🟢 Attends le <b>bonhomme vert</b></li>' +
      '<li>🚗 Attends que les voitures soient <b>arrêtées</b> (attention aux clignotants !)</li>' +
      '<li>🚶 Puis appuie sur <b>Traverser</b></li>' +
      '<li>❤️ Tu as <b>3 vies</b> pour faire <b>8 traversées</b></li>' +
      '</ul>' +
      '<button class="btn btn-go btn-big" data-action="traverseStart">Jouer ! 🚦</button></div>');
  };

  function startTraverse() {
    var T = {
      mode: 'traverse', score: 0, lives: 3, done: 0, goal: 8,
      phase: 'red', phaseLeft: 3 + Math.random() * 3,
      cars: [], spawnIn: 0.5, looks: [], kidY: 142, crossing: false, crossT: 0,
      msg: 'Regarde à gauche et à droite, et attends le bonhomme vert.', msgType: '', ended: false, cooldown: 0
    };
    S = T;
    render(topbar('Traverse la rue', 'games') +
      '<div class="screen game-screen">' +
      '<div class="chrono-head"><div class="chip">❤️ <b id="tlives">3</b></div><div class="chip">🚶 <b id="tdone">0</b> / ' + T.goal + '</div><div class="chip">⭐ <b id="tscore">0</b></div></div>' +
      '<div class="road-box">' + traverseSvg() + '</div>' +
      '<div class="tmsg" id="tmsg">' + T.msg + '</div>' +
      '<div class="tbtns">' +
      '<button class="btn btn-look" data-action="look" data-dir="L">👈 Gauche</button>' +
      '<button class="btn btn-cross" data-action="cross">🚶 Traverser</button>' +
      '<button class="btn btn-look" data-action="look" data-dir="R">Droite 👉</button>' +
      '</div></div>');
    var last = performance.now();
    var loop = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      traverseUpdate(dt);
      traverseDraw();
      if (!S.ended && S.mode === 'traverse') rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }
  function traverseSvg() {
    var g = '<rect width="240" height="150" fill="#bfe6ff"/>';
    var hs = ['🏠', '🏢', '🏫', '🏪', '🏡'];
    for (var i = 0; i < 5; i++) g += Illus.emoji(hs[i], 24 + i * 48, 20, 28);
    g += '<rect y="38" width="240" height="20" fill="#d9dee4"/><rect y="56" width="240" height="2.5" fill="#9aa4ae"/>' +
      '<rect y="118" width="240" height="32" fill="#d9dee4"/><rect y="117" width="240" height="2.5" fill="#9aa4ae"/>' +
      '<rect y="58" width="240" height="60" fill="#5a6069"/>' +
      '<line x1="0" y1="88" x2="240" y2="88" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/>';
    for (var z = 0; z < 6; z++) g += '<rect x="100" y="' + (60.5 + z * 9.6) + '" width="40" height="5.5" fill="#f4f4f4"/>';
    g += '<rect x="96" y="90" width="2" height="27" fill="#fff"/><rect x="142" y="59" width="2" height="27" fill="#fff"/>';
    g += '<rect x="167" y="22" width="3" height="34" fill="#555"/><g id="tlight" transform="translate(155 -6) scale(.27)">' + Illus.pedLightGroup('red') + '</g>';
    g += '<g id="tcars"></g><g id="tkid"></g><g id="tfx"></g>';
    return Illus.svg(g, '0 0 240 150', 'illu road');
  }
  var STOP_POS = 100, CAR_GAP = 62;
  function carX(c) { return c.lane === 'b' ? -30 + c.pos : 270 - c.pos; }
  function traverseUpdate(dt) {
    var T = S;
    if (T.ended) return;
    if (T.cooldown > 0) T.cooldown -= dt;
    // Phases du feu (gelées pendant la traversée)
    if (!T.crossing) {
      T.phaseLeft -= dt;
      if (T.phaseLeft <= 0) {
        if (T.phase === 'red') {
          T.phase = 'green'; T.phaseLeft = 5.5;
          // Voiture qui tourne : elle ne s'arrête pas
          if (Math.random() < 0.45) {
            var lane = Math.random() < 0.5 ? 'b' : 't';
            var free = !T.cars.some(function (c) { return c.lane === lane && c.pos < STOP_POS + 5 && c.pos > -10; });
            if (free) T.cars.push({ lane: lane, pos: -10, speed: 55, ignore: true, color: '#fb8c00', moving: true });
          }
        } else {
          T.phase = 'red'; T.phaseLeft = 3 + Math.random() * 3.5;
        }
      }
    }
    // Apparition des voitures
    T.spawnIn -= dt;
    if (T.spawnIn <= 0) {
      T.spawnIn = (T.phase === 'red' ? 1.1 : 2.4) + Math.random() * 1.6;
      var ln = Math.random() < 0.5 ? 'b' : 't';
      var lastCar = T.cars.filter(function (c) { return c.lane === ln; }).sort(function (a, b) { return a.pos - b.pos; })[0];
      if (!lastCar || lastCar.pos > CAR_GAP + 5) {
        var cols = ['#e53935', '#1e88e5', '#43a047', '#8e24aa', '#00897b', '#6d4c41'];
        T.cars.push({ lane: ln, pos: -30, speed: 55 + Math.random() * 35, ignore: false, color: cols[Math.floor(Math.random() * cols.length)], moving: true });
      }
    }
    // Déplacement
    var pedGreen = T.phase === 'green' || T.crossing;
    ['b', 't'].forEach(function (lane) {
      var cs = T.cars.filter(function (c) { return c.lane === lane; }).sort(function (a, b) { return b.pos - a.pos; });
      var leader = null;
      cs.forEach(function (c) {
        var limit = Infinity;
        if (pedGreen && !c.ignore && c.pos <= STOP_POS + 0.5) limit = STOP_POS;
        if (leader) limit = Math.min(limit, leader.pos - CAR_GAP);
        var np = c.pos + c.speed * dt;
        if (np > limit) { c.pos = Math.max(c.pos, limit); c.moving = false; }
        else { c.pos = np; c.moving = true; }
        leader = c;
      });
    });
    T.cars = T.cars.filter(function (c) { return c.pos < 330; });
    // Traversée
    if (T.crossing) {
      T.crossT += dt;
      var d = 2.2;
      T.kidY = 142 - (142 - 54) * Math.min(1, T.crossT / d);
      if (T.crossT >= d) {
        T.crossing = false;
        T.done++;
        var bonus = 0, look = '';
        var l3 = T.looks.slice(-3).join('');
        if (l3 === 'LRL') { bonus = 50; look = 'Parfait : gauche, droite, gauche ! +50'; }
        else if (T.looks.indexOf('L') >= 0 && T.looks.indexOf('R') >= 0) { bonus = 20; look = 'Bien regardé ! +20 (encore mieux : gauche, droite, gauche)'; }
        else look = 'Pense à regarder à gauche et à droite avant de traverser !';
        T.score += 100 + bonus;
        Sound.play('good');
        setMsg('✅ Bravo, traversée réussie ! +100. ' + look, 'ok');
        if (T.done >= T.goal) { T.cooldown = 99; later(function () { endTraverse(true); }, 900); }
        else {
          later(function () {
            if (S !== T) return;
            T.kidY = 142; T.looks = []; T.phase = 'red'; T.phaseLeft = 3 + Math.random() * 3; T.cooldown = 0;
            setMsg('Nouvelle traversée ! Regarde bien et attends le vert.', '');
          }, 1300);
          T.cooldown = 1.4;
        }
      }
    }
  }
  function traverseDraw() {
    var T = S;
    var carsEl = document.getElementById('tcars');
    if (!carsEl) return;
    var html = '';
    T.cars.forEach(function (c) {
      var y = c.lane === 'b' ? 116 : 86;
      html += Illus.car(carX(c), y, c.lane === 'b' ? 1 : -1, c.color, { blink: c.ignore && Math.floor(performance.now() / 300) % 2 === 0, motion: c.moving });
    });
    carsEl.innerHTML = html;
    var kid = document.getElementById('tkid');
    var walking = T.crossing && Math.floor(performance.now() / 180) % 2 === 0;
    var say = T.lookFx && performance.now() < T.lookFx.until ? T.lookFx.dir : null;
    var kh = Illus.person(120, T.kidY, 0.6, '#ff7043', { walk: walking });
    if (say) kh += '<g>' + Illus.emoji(say === 'L' ? '👈👀' : '👀👉', 120, T.kidY - 46, 13) + '</g>';
    kid.innerHTML = kh;
    var light = document.getElementById('tlight');
    var state = (T.phase === 'green' || T.crossing) ? 'green' : 'red';
    if (light.getAttribute('data-s') !== state) { light.innerHTML = Illus.pedLightGroup(state); light.setAttribute('data-s', state); }
    document.getElementById('tlives').textContent = T.lives;
    document.getElementById('tdone').textContent = T.done;
    document.getElementById('tscore').textContent = T.score;
  }
  function setMsg(m, type) {
    var el = document.getElementById('tmsg');
    if (!el) return;
    el.textContent = m;
    el.className = 'tmsg ' + (type || '');
  }
  function traverseLook(dir) {
    var T = S;
    if (T.mode !== 'traverse' || T.ended || T.crossing) return;
    T.looks.push(dir);
    T.lookFx = { dir: dir, until: performance.now() + 700 };
    Sound.play('click');
    var l3 = T.looks.slice(-3).join('');
    if (l3 === 'LRL') setMsg('👀 Gauche, droite, gauche : parfait ! Maintenant, le bonhomme est-il vert ?', 'ok');
    else setMsg(dir === 'L' ? '👈 Tu regardes à gauche…' : '👉 Tu regardes à droite…', '');
  }
  function traverseCross() {
    var T = S;
    if (T.mode !== 'traverse' || T.ended || T.crossing || T.cooldown > 0) return;
    var danger = T.cars.some(function (c) { return c.moving && c.pos > 62 && c.pos < 200; });
    if (T.phase !== 'green') return traverseFail('🔴 Le bonhomme est rouge ! On attend le vert.');
    if (danger) return traverseFail('🚗 Attention, une voiture roule encore ! Attends qu’elle soit passée ou arrêtée.');
    T.crossing = true; T.crossT = 0;
    setMsg('🚶 Je traverse tout droit, sans courir…', '');
  }
  function traverseFail(m) {
    var T = S;
    T.lives--;
    Sound.play('bad');
    setMsg(m, 'ko');
    T.cooldown = 1.2;
    var box = document.querySelector('.road-box');
    if (box) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    if (T.lives <= 0) { T.cooldown = 99; later(function () { endTraverse(false); }, 1300); }
  }
  function endTraverse(win) {
    var T = S;
    if (T.ended) return;
    T.ended = true;
    clearTimers();
    if (win) T.score += T.lives * 50;
    var record = T.score > P.best.traverse;
    if (record) { P.best.traverse = T.score; save(); }
    addPoints(T.score);
    if (win) { award('traverse'); Sound.play('win'); confetti(); }
    var msg = win ? 'Bravo ! Tu as réussi les ' + T.goal + ' traversées !' : 'Oh ! Plus de vies. Tu as réussi ' + T.done + ' traversée' + (T.done > 1 ? 's' : '') + '.';
    render(topbar('Traverse la rue', 'games') +
      '<div class="screen center">' +
      '<div class="result-emoji">' + (win ? '🏆' : '💪') + '</div>' +
      '<h2 class="score">' + T.score + ' points</h2>' +
      '<p class="big">' + msg + '</p>' +
      (win ? '<p>Bonus vies restantes : +' + (T.lives * 50) + '</p>' : '<p>Rappel : bonhomme vert ET voitures arrêtées !</p>') +
      (record ? '<p class="gain">Nouveau record !</p>' : '<p>Record : ' + P.best.traverse + '</p>') +
      '<button class="btn btn-go btn-big" data-action="traverseStart">🔁 Rejouer</button>' +
      '<button class="btn btn-ghost" data-action="games">🎮 Autres jeux</button></div>');
    Voice.auto(msg);
  }

  /* ----- Mémo des panneaux ----- */
  function startMemo() {
    var signs = shuffle(MEMO_SIGNS).slice(0, 6);
    var cards = [];
    signs.forEach(function (s) {
      cards.push({ pair: s.id, kind: 'sign', sign: s.id, name: s.name });
      cards.push({ pair: s.id, kind: 'name', sign: s.id, name: s.name });
    });
    S = { mode: 'memo', cards: shuffle(cards), open: [], found: 0, moves: 0, lock: false, t0: Date.now() };
    var html = topbar('Mémo des panneaux', 'games') +
      '<div class="screen">' +
      '<p class="intro">Retourne deux cartes : trouve chaque <b>panneau</b> et son <b>nom</b> !</p>' +
      '<div class="chrono-head"><div class="chip">🔄 <b id="mmoves">0</b> coups</div><div class="chip">✅ <b id="mfound">0</b> / 6</div></div>' +
      '<div class="memo">';
    S.cards.forEach(function (c, k) {
      html += '<button class="mcard" data-action="memoFlip" data-i="' + k + '"><span class="mback">❓</span><span class="mface">' +
        (c.kind === 'sign' ? Illus.sign(c.sign) : '<span class="mname">' + c.name + '</span>') + '</span></button>';
    });
    render(html + '</div></div>');
  }
  function memoFlip(k) {
    if (S.mode !== 'memo' || S.lock) return;
    var c = S.cards[k];
    var el = document.querySelectorAll('.mcard')[k];
    if (c.found || S.open.indexOf(k) >= 0) return;
    el.classList.add('flipped');
    Sound.play('flip');
    if (c.kind === 'name') Voice.auto(c.name);
    S.open.push(k);
    if (S.open.length === 2) {
      S.moves++;
      document.getElementById('mmoves').textContent = S.moves;
      var a = S.cards[S.open[0]], b = S.cards[S.open[1]];
      var els = document.querySelectorAll('.mcard');
      if (a.pair === b.pair && a.kind !== b.kind) {
        a.found = b.found = true;
        els[S.open[0]].classList.add('found'); els[S.open[1]].classList.add('found');
        S.open = [];
        S.found++;
        document.getElementById('mfound').textContent = S.found;
        Sound.play('good');
        Voice.auto('Bravo ! ' + a.name);
        if (S.found === 6) later(endMemo, 900);
      } else {
        S.lock = true;
        var o = S.open.slice();
        later(function () {
          o.forEach(function (i) { els[i].classList.remove('flipped'); });
          S.open = []; S.lock = false;
        }, 1100);
      }
    }
  }
  function endMemo() {
    var score = Math.max(50, 300 - (S.moves - 6) * 15);
    var record = score > P.best.memo;
    if (record) { P.best.memo = score; save(); }
    addPoints(score);
    award('memo');
    Sound.play('win'); confetti();
    var msg = 'Bravo ! Tu as trouvé tous les panneaux en ' + S.moves + ' coups.';
    render(topbar('Mémo des panneaux', 'games') +
      '<div class="screen center">' +
      '<div class="result-emoji">🧠</div>' +
      '<h2 class="score">' + score + ' points</h2>' +
      '<p class="big">' + msg + '</p>' +
      (record ? '<p class="gain">Nouveau record !</p>' : '<p>Record : ' + P.best.memo + '</p>') +
      '<button class="btn btn-go btn-big" data-action="memoStart">🔁 Rejouer</button>' +
      '<button class="btn btn-ghost" data-action="games">🎮 Autres jeux</button></div>');
    Voice.auto(msg);
  }

  /* ---------- Badges ---------- */
  screens.badges = function () {
    var html = topbar('Mes badges') + '<div class="screen">' +
      '<div class="stats">' +
      '<div class="stat"><b>' + P.points + '</b><span>points</span></div>' +
      '<div class="stat"><b>' + CATEGORIES.reduce(function (s, c) { return s + (P.stars[c.id] || 0); }, 0) + ' / ' + (CATEGORIES.length * 3) + '</b><span>étoiles</span></div>' +
      '<div class="stat"><b>' + (P.exam.best !== null ? P.exam.best + '/20' : '-') + '</b><span>examen</span></div>' +
      '</div><div class="badges">';
    BADGES.forEach(function (b) {
      var got = P.badges.indexOf(b.id) >= 0;
      html += '<div class="badge ' + (got ? 'got' : '') + '"><span class="bi">' + (got ? b.icon : '🔒') + '</span><b>' + b.name + '</b><small>' + b.desc + '</small></div>';
    });
    html += '</div><h3>🏆 Mes records</h3><div class="stats">' +
      '<div class="stat"><b>' + P.best.chrono + '</b><span>⚡ Chrono</span></div>' +
      '<div class="stat"><b>' + P.best.traverse + '</b><span>🦓 Traversée</span></div>' +
      '<div class="stat"><b>' + P.best.memo + '</b><span>🧠 Mémo</span></div></div></div>';
    render(html);
  };

  /* ---------- Réglages ---------- */
  screens.settings = function () {
    render(topbar('Réglages') +
      '<div class="screen settings">' +
      '<label class="field">Prénom (pour le diplôme)<input id="sname" class="input" maxlength="20" value="' + esc(P.name) + '"></label>' +
      '<label class="switch"><input type="checkbox" id="svoice" ' + (P.settings.voice ? 'checked' : '') + (Voice.ok ? '' : ' disabled') + '> 🔊 Lire les questions à voix haute' + (Voice.ok ? '' : ' (non disponible sur cet appareil)') + '</label>' +
      '<label class="switch"><input type="checkbox" id="ssound" ' + (P.settings.sound ? 'checked' : '') + '> 🎵 Petits bruitages</label>' +
      '<label class="switch"><input type="checkbox" id="stimer" ' + (P.settings.timer ? 'checked' : '') + '> ⏱️ Chrono pendant l’examen</label>' +
      '<button class="btn btn-go btn-big" data-action="saveSettings">✔ Enregistrer</button>' +
      '<hr><p class="small-note">Pour les parents : la progression est enregistrée uniquement sur cet appareil.</p>' +
      '<button class="btn btn-danger" data-action="reset">🗑️ Tout recommencer à zéro</button>' +
      '</div>');
  };

  /* ================= Actions ================= */
  var actions = {
    home: function () { screens.home(); },
    saveName: function () {
      var el = document.getElementById('name');
      P.name = (el ? el.value : '').trim().slice(0, 20);
      P.welcomed = true; save();
      screens.home();
      Voice.auto(P.name ? 'Bonjour ' + P.name + ' ! Bienvenue.' : 'Bienvenue !');
    },
    skipName: function () { P.welcomed = true; save(); screens.home(); },
    speak: function (d) { Voice.speak(d.text); },
    categories: function () { screens.categories(); },
    catMenu: function (d) { screens.catMenu(d.id); },
    lesson: function (d) { screens.lesson(d.id, parseInt(d.i, 10) || 0); },
    lessonDone: function (d) {
      if (!P.lessonsDone[d.id]) { P.lessonsDone[d.id] = true; save(); addPoints(20); award('lesson'); }
      startQuiz(d.id);
    },
    quiz: function (d) { startQuiz(d.id); },
    quizPick: function (d) {
      if (S.mode !== 'quiz' || S.answered) return;
      S.answered = true;
      var k = parseInt(d.i, 10), pq = S.list[S.i], ok = pq.answers[k].ok;
      if (ok) S.good++;
      markAnswers(pq, k);
      Sound.play(ok ? 'good' : 'bad');
      var last = S.i === S.list.length - 1;
      var fb = document.getElementById('feedback');
      fb.innerHTML = feedbackHtml(ok, pq, 'quizNext', last ? 'Voir mon résultat 🏁' : 'Question suivante ➡️');
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      Voice.auto((ok ? 'Bravo ! ' : 'Pas tout à fait. La bonne réponse est : ' + pq.answers[correctIndex(pq)].text + '. ') + pq.src.ex);
    },
    quizNext: function () { S.i++; if (S.i >= S.list.length) finishQuiz(); else showQuizQuestion(); },
    examIntro: function () { screens.examIntro(); },
    examStart: function () { startExam(); },
    examPick: function (d) {
      if (S.mode !== 'exam') return;
      S.sel = parseInt(d.i, 10);
      document.querySelectorAll('.answer').forEach(function (b, k) { b.classList.toggle('selected', k === S.sel); });
      document.getElementById('validate').disabled = false;
      Sound.play('click');
    },
    examValidate: function () { if (S.mode === 'exam' && S.sel !== null) examNext(S.sel); },
    examQuit: function () { ask('Arrêter l’examen ? Tes réponses seront perdues.', function () { screens.home(); }); },
    examReview: function () { screens.examReview(); },
    examResultBack: function () { finishExamView(); },
    diploma: function () { screens.diploma(); },
    print: function () { try { window.print(); } catch (e) { } },
    games: function () { screens.games(); },
    chronoIntro: function () { screens.chronoIntro(); },
    chronoStart: function () { clearTimers(); Voice.stop(); $app.innerHTML = ''; startChrono(); },
    chronoPick: function (d) {
      if (S.mode !== 'chrono' || S.paused || S.ended) return;
      S.paused = true;
      S.total++;
      var k = parseInt(d.i, 10), pq = S.pq, ok = pq.answers[k].ok;
      markAnswers(pq, k);
      if (ok) {
        S.streak++; S.good++;
        var gain = 10 * chronoMult();
        S.score += gain;
        Sound.play('good');
        flash('+' + gain, true);
      } else {
        S.streak = 0;
        Sound.play('bad');
        flash('😬', false);
      }
      var sc = document.getElementById('cscore'); if (sc) sc.textContent = S.score;
      later(function () { if (!S.ended) showChronoQuestion(); }, ok ? 650 : 1600);
    },
    traverseIntro: function () { screens.traverseIntro(); },
    traverseStart: function () { startTraverse(); },
    look: function (d) { traverseLook(d.dir); },
    cross: function () { traverseCross(); },
    memoStart: function () { startMemo(); },
    memoFlip: function (d) { memoFlip(parseInt(d.i, 10)); },
    badges: function () { screens.badges(); },
    settings: function () { screens.settings(); },
    saveSettings: function () {
      P.name = document.getElementById('sname').value.trim().slice(0, 20);
      P.settings.voice = document.getElementById('svoice').checked;
      P.settings.sound = document.getElementById('ssound').checked;
      P.settings.timer = document.getElementById('stimer').checked;
      save();
      toast('✔ Réglages enregistrés');
      screens.home();
    },
    reset: function () {
      ask('Effacer toute la progression (points, étoiles, badges, permis) ?', function () {
        P = defaults(); save();
        screens.welcome();
      });
    },
    askYes: function () { var fn = askFn; closeAsk(); if (fn) fn(); },
    askNo: function () { closeAsk(); }
  };

  function finishExamView() {
    // Revenir à l'écran de résultat sans recompter les points
    var good = S.good, faults = EXAM_SIZE - good, passed = good >= EXAM_PASS;
    render(topbar('Résultat de l’examen') +
      '<div class="screen center">' +
      (passed ? '<div class="stamp">PERMIS<br>OBTENU</div>' : '<div class="result-emoji">💪</div>') +
      '<h2 class="score">' + good + ' / ' + EXAM_SIZE + '</h2>' +
      '<p class="big">' + (passed ? 'Tu as ton permis piéton !' : faults + ' fautes : révise et réessaie !') + '</p>' +
      (passed ? '<button class="btn btn-go btn-big" data-action="diploma">🪪 Voir mon diplôme</button>' : '') +
      '<button class="btn btn-big btn-blue" data-action="examReview">🔍 Voir la correction</button>' +
      '<button class="btn btn-big btn-go" data-action="examIntro">🔁 Repasser l’examen</button>' +
      '<button class="btn btn-ghost" data-action="home">🏠 Accueil</button></div>');
  }

  /* Petite fenêtre de confirmation intégrée à la page */
  var askFn = null;
  function ask(msg, onYes) {
    closeAsk();
    askFn = onYes;
    var el = document.createElement('div');
    el.className = 'modal';
    el.id = 'askModal';
    el.innerHTML = '<div class="modal-box"><p class="big"></p><div class="nav-row">' +
      '<button class="btn btn-ghost" data-action="askNo">Non</button>' +
      '<button class="btn btn-danger" data-action="askYes">Oui</button></div></div>';
    el.querySelector('p').textContent = msg;
    document.body.appendChild(el);
  }
  function closeAsk() { var m = document.getElementById('askModal'); if (m) m.remove(); askFn = null; }

  function flash(text, ok) {
    var el = document.createElement('div');
    el.className = 'flash ' + (ok ? 'ok' : 'ko');
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 900);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    var name = el.getAttribute('data-action');
    var fn = actions[name];
    if (!fn) return;
    e.preventDefault();
    fn(el.dataset);
  });

  /* Clavier : 1/2/3 ou A/B/C pour répondre, Entrée pour valider */
  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.tagName === 'INPUT') return;
    var key = e.key.toLowerCase();
    var map = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
    if (S.mode === 'traverse' && !S.ended && document.getElementById('tcars')) {
      if (e.key === 'ArrowLeft') traverseLook('L');
      else if (e.key === 'ArrowRight') traverseLook('R');
      else if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); traverseCross(); }
      return;
    }
    if (map[key] !== undefined) {
      var btn = document.querySelectorAll('.answer')[map[key]];
      if (btn && !btn.disabled) btn.click();
    } else if (e.key === 'Enter') {
      var v = document.getElementById('validate') || document.querySelector('.feedback .btn');
      if (v && !v.disabled) { e.preventDefault(); v.click(); }
    }
  });

  // Démarrage
  if (P.welcomed) screens.home(); else screens.welcome();

  // Pour les tests automatiques
  window.__codePieton = { state: function () { return P; }, S: function () { return S; } };
})();
