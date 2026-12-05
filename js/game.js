(function () {
  'use strict';

  const STORE_KEY = 'kebunHuruf.v1';
  const PRAISE = ['Masya Allah!', 'Subhanallah!', 'Hebat sekali!', 'Pintarnya kamu!', 'Alhamdulillah!', 'Semangat!', 'Kamu hebat!'];
  const WRONG_TEXT = ['Ayo coba lagi, kamu pasti bisa!', 'Hampir benar! Dengarkan sekali lagi ya.', 'Semangat, coba sekali lagi!'];
  const ISTIRAHAT_MS = 5 * 60 * 1000;
  const app = document.getElementById('app');

  // Setiap kelompok punya satu level per tahap
  const LEVELS = [];
  BATCHES.forEach(function (batch, b) {
    STAGES.forEach(function (stage, s) {
      LEVELS.push({ id: b + '-' + s, no: LEVELS.length + 1, batch: b, stage: s });
    });
  });

  const BADGES = [
    { id: 'pengenal', nama: 'Pengenal Huruf', icon: '🔤', test: function (s) { return stageDone(s, 0); } },
    { id: 'pembaca-fathah', nama: 'Pembaca Bunyi A', icon: '🎯', test: function (s) { return stageDone(s, 1); } },
    { id: 'pembaca-harakat', nama: 'Pembaca Bunyi I dan U', icon: '🥇', test: function (s) { return stageDone(s, 2); } },
    { id: 'penyambung', nama: 'Penyambung Huruf', icon: '🔗', test: function (s) { return stageDone(s, 3); } },
    { id: 'tanpa-salah', nama: 'Sempurna Masya Allah', icon: '🌟', test: function (s) { return Object.values(s.stars).some(function (v) { return v === 3; }); } },
    { id: 'juara-kebun', nama: 'Juara Kebun', icon: '🏆', test: function (s) { return LEVELS.every(function (l) { return (s.stars[l.id] || 0) >= 1; }); } }
  ];

  let save = loadSave();
  let quiz = null;
  let istirahat = false;
  let mulai = Date.now();

  function bisaSimpan() {
    try {
      localStorage.setItem(STORE_KEY + '.cek', '1');
      localStorage.removeItem(STORE_KEY + '.cek');
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadSave() {
    // Kalau browser memblokir penyimpanan (mode privat), peta memberi tahu
    if (!bisaSimpan()) return { stars: {}, badges: [], tersimpan: false };
    try {
      const d = JSON.parse(localStorage.getItem(STORE_KEY));
      if (d && d.stars && d.badges) {
        d.tersimpan = true;
        return d;
      }
    } catch (e) { /* data lama rusak, mulai baru */ }
    return { stars: {}, badges: [], tersimpan: true };
  }

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(save));
    } catch (e) {
      save.tersimpan = false;
    }
  }

  function stageDone(s, stage) {
    return LEVELS.filter(function (l) { return l.stage === stage; })
      .every(function (l) { return (s.stars[l.id] || 0) >= 1; });
  }

  function checkBadges() {
    const earned = [];
    BADGES.forEach(function (b) {
      if (save.badges.indexOf(b.id) === -1 && b.test(save)) {
        save.badges.push(b.id);
        earned.push(b);
      }
    });
    persist();
    return earned;
  }

  function isUnlocked(i) {
    return i === 0 || (save.stars[LEVELS[i - 1].id] || 0) >= 1;
  }

  function starsText(n) {
    return '★'.repeat(n) + '☆'.repeat(3 - n);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pick(arr, n) {
    return shuffle(arr).slice(0, n);
  }

  function kelompok(ch) {
    for (let i = 0; i < MIRIP.length; i++) {
      if (MIRIP[i].indexOf(ch) !== -1) return i;
    }
    return -1;
  }

  // Huruf lain yang bentuknya tidak mirip, supaya pilihan tidak membingungkan
  function lainBeda(h, n) {
    const kj = kelompok(h.ch);
    const beda = HURUF.filter(function (x) {
      return x.ch !== h.ch && kelompok(x.ch) !== kj;
    });
    return pick(beda, n);
  }

  // Bandingkan jawaban tanpa karakter penyambung huruf (ZWJ) atau tatweel
  function sama(a, b) {
    function bersih(s) {
      s = String(s).replace(/[\u200D\u0640]/g, '');
      return s.normalize ? s.normalize('NFC') : s;
    }
    return bersih(a) === bersih(b);
  }

  function makeQuestion(stage, h) {
    if (stage === 0) {
      const options = shuffle([h.ch].concat(lainBeda(h, 2).map(function (x) { return x.ch; })));
      return { audio: h.ch, prompt: 'Dengarkan, lalu tap huruf yang kamu dengar', options: options, correct: h.ch, sebut: h.nama };
    }

    if (stage === 1) {
      const fat = HARAKAT[0].tanda;
      const correct = h.ch + fat;
      const options = shuffle([correct].concat(lainBeda(h, 2).map(function (x) { return x.ch + fat; })));
      return { audio: correct, prompt: 'Dengarkan, lalu tap yang bunyinya sama', options: options, correct: correct, sebut: h.nama + ' fathah' };
    }

    // stage 2: kasrah atau dhammah, pilihan berisi tiga harakat dari huruf yang sama
    const hk = Math.random() < 0.5 ? HARAKAT[1] : HARAKAT[2];
    const correct = h.ch + hk.tanda;
    const options = shuffle(HARAKAT.map(function (x) { return h.ch + x.tanda; }));
    return { audio: correct, prompt: 'Dengarkan, lalu tap bunyi yang kamu dengar', options: options, correct: correct, sebut: h.nama + ' ' + hk.nama };
  }

  // Tahap huruf sambung: 4 soal acak dari huruf yang bisa disambung
  function makeSambung(batch) {
    const pool = [];
    batch.forEach(function (h) {
      if (TIDAK_SAMBUNG.indexOf(h.ch) !== -1) return;
      POSISI.forEach(function (p) { pool.push({ h: h, p: p }); });
    });
    return pick(pool, 4).map(function (x) {
      const forms = POSISI.map(function (p) { return p.bentuk(x.h.ch); });
      return {
        audio: x.h.ch,
        prompt: 'Tap bentuk huruf ini yang ' + x.p.frase,
        options: shuffle(forms),
        correct: x.p.bentuk(x.h.ch),
        sebut: x.h.nama
      };
    });
  }

  function buildQuestions(lv) {
    const batch = BATCHES[lv.batch];
    if (lv.stage === 3) return makeSambung(batch);
    return shuffle(batch.map(function (h) { return makeQuestion(lv.stage, h); }));
  }

  function showIstirahat() {
    quiz = null;
    app.innerHTML =
      '<div class="card">' +
      '<div class="bunny big" aria-hidden="true">🐰</div>' +
      '<h2>Istirahat dulu ya!</h2>' +
      '<p class="msg">Masya Allah, kamu sudah hebat! Kelinci mau minum air dulu. Yuk istirahat sebentar ya.</p>' +
      '<div class="row"><button class="primary" data-act="lanjut">Lanjut main</button></div>' +
      '</div>';
    window.scrollTo(0, 0);
  }

  function showMap() {
    quiz = null;
    const total = Object.values(save.stars).reduce(function (a, b) { return a + b; }, 0);

    const badgesHtml = BADGES.map(function (b) {
      const on = save.badges.indexOf(b.id) !== -1 ? ' on' : '';
      return '<div class="badge' + on + '"><span aria-hidden="true">' + b.icon + '</span><small>' + b.nama + '</small></div>';
    }).join('');

    // Jalur berkelok seperti Duolingo: hijau = selesai, biru = berikutnya, abu-abu = terkunci
    const plots = BATCHES.map(function (batch, b) {
      const nodes = STAGES.map(function (st, s) {
        const i = b * STAGES.length + s;
        const n = save.stars[LEVELS[i].id] || 0;
        const locked = !isUnlocked(i);
        const current = !locked && n === 0;
        const cls = 'node' + (locked ? ' locked' : '') + (current ? ' current' : '');
        const icon = locked ? '🔒' : (n ? '✓' : '▶');
        return '<div class="lvl pos' + (s % 2) + '">' +
          '<button class="' + cls + '" data-act="level" data-i="' + i + '"' + (locked ? ' disabled' : '') +
          ' aria-label="Level ' + LEVELS[i].no + ', ' + st.nama + (locked ? ', masih terkunci' : '') + '">' +
          '<span aria-hidden="true">' + icon + '</span></button>' +
          '<small class="node-name">' + st.nama + '</small>' +
          '<span class="stars" aria-label="' + n + ' dari 3 bintang"><span aria-hidden="true">' + starsText(n) + '</span></span></div>';
      }).join('');
      const letters = batch.map(function (h) { return '<span>' + h.ch + '</span>'; }).join('');
      return '<section class="plot"><div class="letters">' + letters + '</div><div class="path">' + nodes + '</div></section>';
    }).join('');

    app.innerHTML =
      '<header class="top"><div class="bunny" aria-hidden="true">🐰</div><div><h1>Kebun Huruf</h1>' +
      '<p>Ayo bantu Kelinci memetik wortel dengan mengenal huruf hijaiyah. Semangat!</p></div></header>' +
      '<div class="scorebar"><span><span aria-hidden="true">⭐</span> ' + total + ' / ' + (LEVELS.length * 3) + '</span>' +
      '<span><span aria-hidden="true">🔥</span> ' + streakDays() + ' hari</span>' +
      '<span><span aria-hidden="true">🏅</span> ' + save.badges.length + ' / ' + BADGES.length + '</span></div>' +
      (total === 0 ? '<p class="kosong">Belum ada bintang. Ayo mulai level pertama, nanti bintangnya berkumpul di sini.</p>' : '') +
      (save.tersimpan === false ? '<p class="kosong">Browser ini tidak mengizinkan penyimpanan, jadi bintang bisa hilang saat halaman ditutup.</p>' : '') +
      '<section class="badges">' + badgesHtml + '</section>' +
      plots +
      '<footer><button class="ghost small" data-act="reset">Mulai dari awal</button></footer>';
    window.scrollTo(0, 0);
  }

  function showIntro(i) {
    quiz = null;
    const lv = LEVELS[i];
    const batch = BATCHES[lv.batch];
    const st = STAGES[lv.stage];
    const letters = batch.map(function (h) {
      return '<button class="big-letter" data-act="say" data-t="' + h.ch + '"' +
        ' aria-label="Dengar bunyi huruf ' + h.nama + '"><span>' + h.ch +
        '</span><small>' + h.nama + '</small></button>';
    }).join('');

    app.innerHTML =
      '<div class="card">' +
      '<div class="quiz-top"><button class="ghost small" data-act="map">← Peta</button></div>' +
      '<h2>Level ' + lv.no + '</h2>' +
      '<p class="stage">' + st.nama + '</p>' +
      '<p class="desc">' + st.deskripsi + '</p>' +
      '<div class="letter-row">' + letters + '</div>' +
      '<p class="hint">Tap huruf untuk mendengar bunyinya</p>' +
      '<button class="primary" data-act="start" data-i="' + i + '">Mulai ▶</button>' +
      '</div>';
  }

  function runQuiz(i) {
    quiz = { i: i, qs: buildQuestions(LEVELS[i]), idx: 0, wrong: 0, busy: false };
    renderQuestion();
  }

  function renderQuestion() {
    const q = quiz.qs[quiz.idx];
    const pct = Math.round((quiz.idx / quiz.qs.length) * 100);
    const opts = q.options.map(function (o) {
      return '<button class="opt" data-act="opt" data-v="' + o + '"><span>' + o + '</span></button>';
    }).join('');

    app.innerHTML =
      '<div class="quiz">' +
      '<div class="quiz-top"><button class="close" data-act="map" aria-label="Keluar dari soal">✕</button>' +
      '<div class="progress" role="progressbar" aria-label="Soal ' + (quiz.idx + 1) + ' dari ' + quiz.qs.length + '"' +
      ' aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
      '<div class="fill" style="width:' + pct + '%"></div></div></div>' +
      '<p class="prompt">' + q.prompt + '</p>' +
      '<button class="speaker" data-act="play" aria-label="Dengarkan lagi">🔊</button>' +
      '<div class="options' + (q.options.length === 3 ? ' three' : '') + '">' + opts + '</div>' +
      '</div>' +
      '<div class="bar" id="bar" role="status" aria-live="polite"></div>';
  }

  function playCurrent() {
    if (quiz) TTS.speak(quiz.qs[quiz.idx].audio, 'ar');
  }

  function answer(btn) {
    if (!quiz || quiz.busy) return;
    const q = quiz.qs[quiz.idx];
    const bar = document.getElementById('bar');

    if (sama(btn.dataset.v, q.correct)) {
      quiz.busy = true;
      btn.classList.add('right');
      document.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; });
      const praise = pick(PRAISE, 1)[0];
      bar.className = 'bar ok';
      bar.innerHTML = '<div class="bar-in"><span>⭐ ' + praise + '</span><button class="next" data-act="next">Lanjut</button></div>';
      TTS.speak(praise, 'id');
    } else {
      quiz.wrong++;
      btn.classList.add('wrong');
      // Tunjukkan jawaban yang benar, lalu sebut namanya dalam bahasa Indonesia
      const benar = Array.prototype.slice.call(document.querySelectorAll('.opt')).find(function (b) {
        return sama(b.dataset.v, q.correct);
      });
      if (benar) benar.classList.add('right');
      const msg = pick(WRONG_TEXT, 1)[0];
      bar.className = 'bar bad';
      bar.innerHTML = '<div class="bar-in"><span>' + msg + ' Jawabannya <b>' + q.correct + '</b>, ' +
        q.sebut + '.</span></div>';
      TTS.speak(msg + ' Ini ' + q.sebut + '.', 'id');
      setTimeout(playCurrent, 1600);
    }
  }

  function next() {
    if (!quiz || !quiz.busy) return;
    quiz.idx++;
    quiz.busy = false;
    if (quiz.idx >= quiz.qs.length) {
      finish();
    } else {
      renderQuestion();
    }
  }

  function finish() {
    const i = quiz.i;
    const lv = LEVELS[i];
    const stars = quiz.wrong === 0 ? 3 : (quiz.wrong === 1 ? 2 : 1);
    save.stars[lv.id] = Math.max(save.stars[lv.id] || 0, stars);
    updateStreak();
    const earned = checkBadges();
    quiz = null;

    // Setelah 5 menit main, kelinci minta istirahat sebelum level berikutnya
    if (Date.now() - mulai > ISTIRAHAT_MS) istirahat = true;

    const msg = stars === 3 ? 'Masya Allah! Sempurna, tidak ada yang salah!'
      : (stars === 2 ? 'Hebat! Sedikit lagi jadi sempurna!' : 'Alhamdulillah, selesai! Yuk main lagi biar makin pintar.');
    const next = i + 1 < LEVELS.length ? i + 1 : null;

    app.innerHTML =
      '<div class="card">' +
      '<div class="bunny big" aria-hidden="true">🐰</div>' +
      '<h2>Level ' + lv.no + ' selesai!</h2>' +
      '<div class="big-stars"><span aria-hidden="true">' + starsText(stars) + '</span>' +
      '<span class="sr">' + stars + ' dari 3 bintang</span></div>' +
      '<p class="msg">' + msg + '</p>' +
      earned.map(function (b) { return '<div class="new-badge"><span aria-hidden="true">' + b.icon + '</span> Lencana baru: ' + b.nama + '</div>'; }).join('') +
      '<div class="row">' +
      '<button class="ghost" data-act="map">Peta</button>' +
      '<button class="ghost" data-act="level" data-i="' + i + '">Main lagi</button>' +
      (next !== null ? '<button class="primary" data-act="level" data-i="' + next + '">Berikutnya ▶</button>' : '') +
      '</div></div>';

    TTS.speak(msg, 'id');
  }

  function streakDays() {
    return save.streak || 0;
  }

  // Hari berturut-turut: naik saat menyelesaikan level di hari baru
  function updateStreak() {
    const today = new Date().toDateString();
    if (save.lastDay === today) return;
    const kemarin = new Date(Date.now() - 86400000).toDateString();
    save.streak = save.lastDay === kemarin ? streakDays() + 1 : 1;
    save.lastDay = today;
  }

  function resetAll() {
    if (!confirm('Hapus semua bintang dan lencana?')) return;
    save = { stars: {}, badges: [], tersimpan: save.tersimpan };
    persist();
    showMap();
  }

  app.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;

    if (act === 'lanjut') {
      istirahat = false;
      mulai = Date.now();
      showMap();
      return;
    }
    if (istirahat) return showIstirahat();

    if (act === 'map') showMap();
    else if (act === 'level') showIntro(parseInt(el.dataset.i, 10));
    else if (act === 'start') {
      runQuiz(parseInt(el.dataset.i, 10));
      playCurrent();
    }
    else if (act === 'say') TTS.speak(el.dataset.t, 'ar');
    else if (act === 'play') playCurrent();
    else if (act === 'opt') answer(el);
    else if (act === 'next') {
      next();
      playCurrent();
    }
    else if (act === 'reset') resetAll();
  });

  showMap();
})();
