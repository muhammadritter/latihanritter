/* Latihan TOEFL ITP — Ritter
 * Aplikasi satu halaman, tanpa server. Bank soal dimuat dari data/bank.json,
 * ditambah soal buatan generator (js/generators.js). Riwayat disimpan di browser.
 */
(function () {
  'use strict';

  const G = window.TOEFLGen;
  const $ = (id) => document.getElementById(id);
  const LETTERS = ['A', 'B', 'C', 'D'];
  const SECTION_NAME = {
    structure: 'Structure', written: 'Written Expression', listening: 'Listening',
    reading: 'Reading', vocab: 'Kosakata & Idiom'
  };
  const MODES = [
    { key: 'structure', title: 'Structure', desc: 'Melengkapi kalimat: tenses, clause, inversi, conditional.', count: '15', minutes: 10 },
    { key: 'written', title: 'Written Expression', desc: 'Temukan bagian kalimat yang salah.', count: '15', minutes: 10 },
    { key: 'listening', title: 'Listening', desc: 'Percakapan pendek, dibacakan oleh suara browser.', count: '10', minutes: 8 },
    { key: 'reading', title: 'Reading', desc: 'Dua bacaan akademik: ide pokok, detail, kosakata, rujukan.', count: '±14', minutes: 16 },
    { key: 'vocab', title: 'Kosakata & Idiom', desc: 'Sinonim TOEFL, arti kata, dan idiom Listening.', count: '15', minutes: 6 },
    { key: 'mix', title: 'Simulasi Mini', desc: 'Campuran semua bagian dengan urutan seperti tes asli.', count: '±40', minutes: 40, featured: true }
  ];
  const MODE_BY_KEY = Object.fromEntries(MODES.map((m) => [m.key, m]));

  /* ---------- Penyimpanan lokal ---------- */
  const store = {
    get(k, d) {
      try { const v = window.localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
    },
    set(k, v) {
      try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ }
    }
  };
  const settings = Object.assign({ instant: true, timer: true, rate: '1' }, store.get('lr_settings', {}));
  let seen = store.get('lr_seen', {});
  let history = store.get('lr_history', []);
  let bank = null;
  let S = null; // sesi aktif

  const saveSettings = () => store.set('lr_settings', settings);
  function persistSeen() {
    const keys = Object.keys(seen);
    if (keys.length > 4000) {
      keys.filter((k) => k.startsWith('gen:')).forEach((k) => { delete seen[k]; });
    }
    store.set('lr_seen', seen);
  }
  const seenCount = (k) => seen[k] || 0;

  function leastSeen(items, n, keyFn) {
    return G.shuffle(items)
      .map((it) => ({ it, c: seenCount(keyFn(it)) }))
      .sort((a, b) => a.c - b.c)
      .slice(0, n)
      .map((x) => x.it);
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Suara (Listening) ---------- */
  const TTS = {
    ok: typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined',
    voices: [],
    load() {
      if (!this.ok) return;
      const set = () => {
        this.voices = window.speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
      };
      set();
      try { window.speechSynthesis.addEventListener('voiceschanged', set); } catch (e) { window.speechSynthesis.onvoiceschanged = set; }
    },
    cast() {
      const v = this.voices;
      if (!v.length) return { W: null, M: null };
      const us = v.filter((x) => /en[-_]US/i.test(x.lang));
      const pool = us.length ? us : v;
      const isF = (x) => /female|samantha|victoria|karen|zira|susan|jenny|aria|allison|ava|serena|moira|tessa|fiona|joanna|google us english/i.test(x.name);
      const isM = (x) => !isF(x) && /\bmale\b|daniel|alex|david|mark|guy|fred|tom|aaron|arthur|rishi|matthew|christopher/i.test(x.name);
      const W = pool.find(isF) || pool[0];
      const M = pool.find(isM) || v.find(isM) || pool.find((x) => x !== W) || W;
      return { W, M };
    },
    speak(dialog, question, onEnd) {
      if (!this.ok) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const cast = this.cast();
      const same = cast.W === cast.M;
      const rate = parseFloat(settings.rate) || 1;
      const lines = dialog.map((d) => ({ text: d.t, voice: cast[d.s] || cast.W, pitch: same ? (d.s === 'W' ? 1.2 : 0.8) : 1 }));
      lines.push({ text: 'Question. ' + question, voice: cast.M || cast.W, pitch: same ? 0.95 : 1, pause: true });
      lines.forEach((l, i) => {
        const u = new window.SpeechSynthesisUtterance(l.text);
        if (l.voice) { u.voice = l.voice; u.lang = l.voice.lang; } else { u.lang = 'en-US'; }
        u.rate = rate;
        u.pitch = l.pitch;
        if (i === lines.length - 1 && onEnd) u.onend = onEnd;
        synth.speak(u);
      });
    },
    stop() { if (this.ok) window.speechSynthesis.cancel(); }
  };

  /* ---------- Menyusun sesi ---------- */
  function mcqFrom(item, extra) {
    const order = G.shuffle([0, 1, 2, 3]);
    return Object.assign({
      kind: 'mcq',
      options: order.map((i) => item.options[i]),
      answer: order.indexOf(item.answer),
      explain: item.explain,
      user: null
    }, extra);
  }

  function buildStructure(n) {
    const nGen = Math.ceil(n / 2);
    const out = [];
    const ids = new Set();
    for (let t = 0; out.length < nGen && t < 300; t++) {
      const g = G.generateStructure();
      if (ids.has(g.id) || seenCount(g.id) > 1) continue;
      ids.add(g.id);
      out.push(mcqFrom(g, { section: 'structure', topic: g.topic, prompt: g.prompt, keys: [g.id] }));
    }
    leastSeen(bank.structure, n - out.length, (x) => x.id).forEach((x) => {
      out.push(mcqFrom(x, { section: 'structure', topic: x.topic, prompt: x.prompt, keys: [x.id] }));
    });
    return G.shuffle(out);
  }

  function buildWritten(n) {
    return leastSeen(bank.written, n, (x) => x.id).map((b) => {
      const variants = b.errors.map((e, i) => ({ i, c: seenCount(`we:${b.id}:${e.p}`) }));
      const minC = Math.min.apply(null, variants.map((v) => v.c));
      const choice = G.pick(variants.filter((v) => v.c === minC)).i;
      const g = G.generateWritten(b, choice);
      const parts = g.segments.filter((s) => s.u !== undefined).map((s) => s.u);
      return {
        kind: 'written', section: 'written', topic: b.topic, segments: g.segments,
        options: parts, answer: g.answer, fix: g.fix, wrong: g.wrong, explain: g.explain,
        keys: [b.id, g.id], user: null
      };
    });
  }

  function buildListening(n) {
    return leastSeen(bank.listening, n, (x) => x.id).map((x) => mcqFrom(x, {
      kind: 'listening', section: 'listening', topic: 'Part A — percakapan pendek',
      dialog: x.dialog, prompt: x.question, keys: [x.id], plays: 0
    }));
  }

  function buildReading(nPassages) {
    const out = [];
    leastSeen(bank.reading, nPassages, (x) => x.id).forEach((p) => {
      p.questions.forEach((q, j) => {
        out.push(mcqFrom(q, {
          kind: 'reading', section: 'reading', topic: p.title, passage: p,
          prompt: q.prompt, keys: j === 0 ? [p.id, q.id] : [q.id]
        }));
      });
    });
    return out;
  }

  function buildVocab(nWords, nIdioms) {
    const out = [];
    const ids = new Set();
    const add = (fn, src, count) => {
      for (let t = 0, k = 0; k < count && t < 300; t++) {
        const g = fn(src);
        const word = g.id.split(':')[3] || g.id;
        if (ids.has(word)) continue;
        ids.add(word);
        k++;
        out.push(mcqFrom(g, { section: 'vocab', topic: g.topic, prompt: g.prompt, keys: [g.id], html: true }));
      }
    };
    add(G.generateVocab, bank.vocab, nWords);
    add(G.generateIdiom, bank.idioms, nIdioms);
    return G.shuffle(out);
  }

  function buildSession(mode) {
    switch (mode) {
      case 'structure': return buildStructure(15);
      case 'written': return buildWritten(15);
      case 'listening': return buildListening(10);
      case 'reading': return buildReading(2);
      case 'vocab': return buildVocab(10, 5);
      default:
        return [].concat(buildListening(10), buildStructure(8), buildWritten(10), buildReading(1), buildVocab(3, 2));
    }
  }

  /* ---------- Navigasi layar ---------- */
  function show(id) {
    ['home', 'quiz', 'result'].forEach((s) => { $(s).hidden = s !== id; });
    $('quizMeta').hidden = id !== 'quiz';
    window.scrollTo(0, 0);
  }

  function confirmBox(title, text, okLabel) {
    return new Promise((resolve) => {
      $('modalTitle').textContent = title;
      $('modalText').textContent = text;
      $('modalOk').textContent = okLabel || 'Ya';
      $('modal').hidden = false;
      const done = (v) => {
        $('modal').hidden = true;
        $('modalOk').onclick = null;
        $('modalCancel').onclick = null;
        resolve(v);
      };
      $('modalOk').onclick = () => done(true);
      $('modalCancel').onclick = () => done(false);
    });
  }

  /* ---------- Beranda ---------- */
  function renderHome() {
    $('modes').innerHTML = MODES.map((m) => `
      <button class="mode${m.featured ? ' featured' : ''}" data-mode="${m.key}" type="button">
        <span class="m-title">${m.title}</span>
        <span class="m-desc">${m.desc}</span>
        <span class="m-meta">${m.count} soal · ${m.minutes} menit</span>
      </button>`).join('');
    $('modes').querySelectorAll('.mode').forEach((b) => {
      b.addEventListener('click', () => startSession(b.dataset.mode));
    });

    $('setInstant').checked = !!settings.instant;
    $('setTimer').checked = !!settings.timer;
    $('setRate').value = settings.rate;

    renderStats();
  }

  function renderStats() {
    const recent = history.slice(-40);
    const agg = {};
    recent.forEach((h) => {
      Object.entries(h.by || {}).forEach(([sec, v]) => {
        agg[sec] = agg[sec] || { c: 0, n: 0 };
        agg[sec].c += v[0];
        agg[sec].n += v[1];
      });
    });
    const secs = Object.keys(SECTION_NAME);
    $('sectionStats').innerHTML = secs.map((s) => {
      const a = agg[s];
      const val = a && a.n ? Math.round((a.c / a.n) * 100) + '%' : '–';
      const sub = a && a.n ? `${a.c} benar dari ${a.n}` : 'belum ada data';
      return `<div class="stat"><div class="s-name">${SECTION_NAME[s]}</div><div class="s-val">${val}</div><div class="s-sub">${sub}</div></div>`;
    }).join('');

    if (!history.length) {
      $('history').innerHTML = '<p class="empty">Belum ada riwayat. Mulai latihan pertama kamu di atas.</p>';
      return;
    }
    const fmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const rows = history.slice(-8).reverse().map((h) => {
      const pct = Math.round((h.c / h.n) * 100);
      return `<li><span>${fmt.format(new Date(h.t))} · ${esc((MODE_BY_KEY[h.mode] || {}).title || h.mode)}</span><strong>${h.c}/${h.n} (${pct}%)</strong></li>`;
    }).join('');
    $('history').innerHTML = `<ul class="history-list">${rows}</ul>
      <p style="margin-top:10px"><button class="link-btn" id="resetBtn" type="button">Hapus riwayat</button></p>`;
    $('resetBtn').addEventListener('click', async () => {
      const ok = await confirmBox('Hapus riwayat?', 'Riwayat skor dan catatan soal yang sudah dikerjakan akan dihapus dari browser ini.', 'Hapus');
      if (!ok) return;
      history = [];
      seen = {};
      store.set('lr_history', history);
      store.set('lr_seen', seen);
      renderStats();
    });
  }

  function renderBankInfo() {
    const weVar = bank.written.reduce((a, w) => a + w.errors.length, 0);
    const rq = bank.reading.reduce((a, r) => a + r.questions.length, 0);
    const d = new Date(bank.meta.updated + 'T00:00:00');
    const dateStr = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    $('bankInfo').textContent =
      `Bank soal: ${bank.structure.length} Structure · ${bank.written.length} kalimat Written Expression (${weVar} variasi) · ` +
      `${bank.listening.length} Listening · ${bank.reading.length} bacaan (${rq} soal) · ${bank.vocab.length} kosakata · ` +
      `${bank.idioms.length} idiom, ditambah soal Structure dan kosakata buatan generator di setiap sesi. ` +
      `Diperbarui ${dateStr}.`;
  }

  /* ---------- Sesi ---------- */
  function startSession(mode) {
    TTS.stop();
    const qs = buildSession(mode);
    const m = MODE_BY_KEY[mode];
    S = {
      mode, qs, i: 0, done: false,
      instant: !!settings.instant,
      start: Date.now(),
      endAt: settings.timer ? Date.now() + m.minutes * 60000 : null,
      tick: null, passageId: null
    };
    show('quiz');
    $('qGrid').hidden = S.instant;
    $('submitRow').hidden = S.instant;
    $('prevBtn').hidden = S.instant;
    if (!S.instant) renderGrid();
    startTimer();
    renderQuestion();
  }

  function startTimer() {
    clearInterval(S && S.tick);
    const el = $('timer');
    const fmt = (ms) => {
      const s = Math.max(0, Math.round(ms / 1000));
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };
    const update = () => {
      if (!S || S.done) return;
      if (S.endAt) {
        const left = S.endAt - Date.now();
        el.textContent = '⏱ ' + fmt(left);
        el.classList.toggle('low', left < 60000);
        if (left <= 0) finish(true);
      } else {
        el.textContent = '⏱ ' + fmt(Date.now() - S.start);
        el.classList.remove('low');
      }
    };
    update();
    S.tick = setInterval(update, 1000);
  }

  function renderPassage(q) {
    const box = $('passage');
    if (q.kind !== 'reading') { box.hidden = true; S.passageId = null; return; }
    if (S.passageId === q.passage.id && !box.hidden) return;
    S.passageId = q.passage.id;
    box.innerHTML = `<h3>${esc(q.passage.title)}</h3>` +
      q.passage.paragraphs.map((p, i) => `<p><span class="pn">(${i + 1})</span>${esc(p)}</p>`).join('');
    box.hidden = false;
    box.scrollTop = 0;
  }

  function transcriptHTML(q) {
    return '<div class="transcript">' +
      q.dialog.map((d) => `<div><span class="spk">${d.s === 'W' ? 'Woman' : 'Man'}:</span>${esc(d.t)}</div>`).join('') +
      `<div><span class="spk">Narrator:</span>${esc(q.prompt)}</div></div>`;
  }

  function weSentenceHTML(q, reveal) {
    let k = -1;
    return q.segments.map((s) => {
      if (s.u === undefined) return esc(s.t);
      k++;
      const mark = reveal && k === q.answer ? ' style="color:var(--bad)"' : '';
      return `<span class="we-part"${mark}>${esc(s.u)}<sub>${LETTERS[k]}</sub></span>`;
    }).join('');
  }

  function renderQuestion() {
    const q = S.qs[S.i];
    const n = S.qs.length;
    $('qCounter').textContent = `Soal ${S.i + 1} dari ${n}`;
    $('qSection').textContent = SECTION_NAME[q.section];
    $('qTopic').textContent = q.topic || '';
    const answered = S.qs.filter((x) => x.user !== null).length;
    $('progressBar').style.width = `${(answered / n) * 100}%`;
    renderPassage(q);

    let html = '';
    if (q.kind === 'listening') {
      if (TTS.ok) {
        html += `<div class="audio-box">
          <button class="btn primary" id="playBtn" type="button">▶ Putar percakapan</button>
          <span class="hint" id="playHint">${q.plays ? `Sudah diputar ${q.plays}×` : 'Dengarkan dulu, lalu jawab. Di tes asli audio hanya diputar sekali.'}</span>
        </div>`;
      } else {
        html += `<p class="q-instr">Browser ini tidak mendukung suara. Baca transkrip berikut sekali, lalu jawab.</p>${transcriptHTML(q)}`;
      }
      html += `<div class="q-prompt">${esc(q.prompt)}</div>`;
    } else if (q.kind === 'written') {
      html += `<p class="q-instr">Pilih bagian bergaris yang <b>salah</b>.</p>
        <div class="we-sentence">${weSentenceHTML(q, false)}</div>`;
    } else {
      html += `<div class="q-prompt">${q.html ? q.prompt : esc(q.prompt).replace(/____/g, '<b>______</b>')}</div>`;
    }
    html += '<div class="options">' + q.options.map((o, i) =>
      `<button class="opt" data-i="${i}" type="button"><span class="letter">${LETTERS[i]}</span><span>${q.html ? o : esc(o)}</span></button>`
    ).join('') + '</div>';
    $('qCard').innerHTML = html;

    $('qCard').querySelectorAll('.opt').forEach((b) => {
      b.addEventListener('click', () => choose(parseInt(b.dataset.i, 10)));
    });
    const play = $('playBtn');
    if (play) {
      play.addEventListener('click', () => {
        q.plays = (q.plays || 0) + 1;
        $('playHint').textContent = 'Memutar…';
        TTS.speak(q.dialog, q.prompt, () => {
          const h = $('playHint');
          if (h) h.textContent = `Sudah diputar ${q.plays}×`;
        });
      });
    }

    $('feedback').hidden = true;
    if (q.user !== null) {
      if (S.instant) reveal(q); else markSelected(q);
    }
    updateNav();
    if (!S.instant) renderGrid();
  }

  function choose(i) {
    if (!S || S.done) return;
    const q = S.qs[S.i];
    if (S.instant && q.user !== null) return;
    q.user = i;
    if (S.instant) {
      reveal(q);
    } else {
      markSelected(q);
      renderGrid();
    }
    $('progressBar').style.width = `${(S.qs.filter((x) => x.user !== null).length / S.qs.length) * 100}%`;
    updateNav();
  }

  function markSelected(q) {
    $('qCard').querySelectorAll('.opt').forEach((b, i) => b.classList.toggle('selected', i === q.user));
  }

  function reveal(q) {
    const btns = $('qCard').querySelectorAll('.opt');
    btns.forEach((b, i) => {
      b.classList.add('locked');
      b.setAttribute('aria-disabled', 'true');
      if (i === q.answer) b.classList.add('correct');
      else if (i === q.user) b.classList.add('wrong');
    });
    if (q.kind === 'written') {
      $('qCard').querySelector('.we-sentence').innerHTML = weSentenceHTML(q, true);
    }
    const ok = q.user === q.answer;
    const fb = $('feedback');
    fb.className = 'feedback ' + (ok ? 'ok' : 'no');
    fb.innerHTML = feedbackHTML(q, ok);
    fb.hidden = false;
  }

  function feedbackHTML(q, ok) {
    let h = `<div class="fb-title">${ok ? 'Benar!' : 'Kurang tepat.'}</div>`;
    if (q.kind === 'written') {
      h += `<p>Bagian yang salah: <b>(${LETTERS[q.answer]}) ${esc(q.wrong)}</b> → seharusnya <b>${esc(q.fix)}</b>.</p>`;
    } else if (!ok) {
      h += `<p>Jawaban yang benar: <b>(${LETTERS[q.answer]}) ${q.html ? q.options[q.answer] : esc(q.options[q.answer])}</b></p>`;
    }
    h += `<p>${q.explain}</p>`;
    if (q.kind === 'listening') h += transcriptHTML(q);
    return h;
  }

  function updateNav() {
    const q = S.qs[S.i];
    const last = S.i === S.qs.length - 1;
    const next = $('nextBtn');
    if (S.instant) {
      next.textContent = last ? 'Lihat hasil' : (q.user === null ? 'Lewati' : 'Lanjut');
    } else {
      next.textContent = last ? 'Kumpulkan' : 'Berikutnya';
      $('prevBtn').disabled = S.i === 0;
    }
  }

  function go(delta) {
    if (!S || S.done) return;
    TTS.stop();
    const ni = S.i + delta;
    if (ni < 0) return;
    if (ni >= S.qs.length) { submit(); return; }
    S.i = ni;
    renderQuestion();
    if (S.qs[S.i].kind !== 'reading') window.scrollTo(0, 0);
  }

  async function submit() {
    if (!S.instant) {
      const empty = S.qs.filter((q) => q.user === null).length;
      const msg = empty ? `Masih ada ${empty} soal yang belum dijawab. Kumpulkan sekarang?` : 'Kumpulkan semua jawaban sekarang?';
      const ok = await confirmBox('Kumpulkan jawaban', msg, 'Kumpulkan');
      if (!ok) return;
    }
    finish(false);
  }

  function renderGrid() {
    $('qGrid').innerHTML = S.qs.map((q, i) =>
      `<button type="button" data-i="${i}" class="${q.user !== null ? 'answered' : ''}${i === S.i ? ' current' : ''}">${i + 1}</button>`
    ).join('');
    $('qGrid').querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => { TTS.stop(); S.i = parseInt(b.dataset.i, 10); renderQuestion(); });
    });
  }

  /* ---------- Hasil ---------- */
  function finish(timeUp) {
    if (!S || S.done) return;
    S.done = true;
    clearInterval(S.tick);
    TTS.stop();

    const by = {};
    const topics = {};
    let c = 0;
    S.qs.forEach((q) => {
      const ok = q.user === q.answer;
      by[q.section] = by[q.section] || [0, 0];
      by[q.section][1]++;
      if (ok) { by[q.section][0]++; c++; } else if (q.topic) topics[q.topic] = (topics[q.topic] || 0) + 1;
      if (q.user !== null) q.keys.forEach((k) => { seen[k] = seenCount(k) + 1; });
    });
    persistSeen();
    const n = S.qs.length;
    const dur = Date.now() - S.start;
    history.push({ t: Date.now(), mode: S.mode, c, n, by, dur });
    if (history.length > 200) history = history.slice(-200);
    store.set('lr_history', history);

    renderResult(c, n, by, topics, dur, timeUp);
    show('result');
  }

  function renderResult(c, n, by, topics, dur, timeUp) {
    const pct = Math.round((c / n) * 100);
    const mins = Math.floor(dur / 60000), secs = Math.round((dur % 60000) / 1000);
    const msg = pct >= 80 ? 'Mantap! Pertahankan, lalu coba Simulasi Mini.'
      : pct >= 60 ? 'Lumayan. Ulangi rumus pada topik yang masih salah, lalu latihan lagi.'
        : 'Pelajari lagi rumus pada topik yang salah di modul, lalu coba lagi dengan soal baru.';
    $('scoreCard').innerHTML = `
      <div class="muted">${esc(MODE_BY_KEY[S.mode].title)}${timeUp ? ' · waktu habis' : ''}</div>
      <div class="score-big">${c}/${n}</div>
      <div class="score-sub"><b>${pct}%</b> benar · waktu ${mins} menit ${secs} detik</div>
      <p style="margin-top:10px">${msg}</p>`;

    $('breakdown').innerHTML = '<h2>Per bagian</h2>' + Object.entries(by).map(([s, v]) => {
      const p = Math.round((v[0] / v[1]) * 100);
      return `<div class="bar-row"><span>${SECTION_NAME[s]}</span><div class="bar"><span style="width:${p}%"></span></div><span class="pct">${v[0]}/${v[1]}</span></div>`;
    }).join('');

    const tlist = Object.entries(topics).sort((a, b) => b[1] - a[1]);
    $('weakTopics').innerHTML = tlist.length
      ? '<h2>Topik yang perlu diulang</h2><div class="topic-list">' +
        tlist.map(([t, k]) => `<span class="chip">${esc(t)} · ${k}</span>`).join('') + '</div>'
      : '<h2>Topik yang perlu diulang</h2><p class="empty">Tidak ada. Semua jawaban benar.</p>';

    renderReview();
  }

  function renderReview() {
    const only = $('onlyWrong').checked;
    const items = S.qs.map((q, i) => ({ q, i })).filter(({ q }) => !only || q.user !== q.answer);
    if (!items.length) {
      $('review').innerHTML = '<p class="empty">Tidak ada jawaban yang salah.</p>';
      return;
    }
    $('review').innerHTML = items.map(({ q, i }) => {
      const ok = q.user === q.answer;
      const your = q.user === null ? '<span class="no">tidak dijawab</span>'
        : `<span class="${ok ? 'ok' : 'no'}">(${LETTERS[q.user]}) ${q.html ? q.options[q.user] : esc(q.options[q.user])}</span>`;
      let qText;
      if (q.kind === 'written') qText = weSentenceHTML(q, true);
      else if (q.html) qText = q.prompt;
      else qText = esc(q.prompt);
      let extra = '';
      if (q.kind === 'written') extra = ` → seharusnya <b>${esc(q.fix)}</b>`;
      return `<div class="review-item">
        <div class="ri-q">${i + 1}. <span class="chip muted">${SECTION_NAME[q.section]}</span> ${qText}</div>
        ${q.kind === 'reading' ? `<div class="ri-x">Bacaan: ${esc(q.passage.title)}</div>` : ''}
        <div class="ri-a">Jawaban kamu: ${your}</div>
        <div class="ri-a">Kunci: <span class="ok">(${LETTERS[q.answer]}) ${q.html ? q.options[q.answer] : esc(q.options[q.answer])}</span>${extra}</div>
        <div class="ri-x">${q.explain}</div>
        ${q.kind === 'listening' ? transcriptHTML(q) : ''}
      </div>`;
    }).join('');
  }

  /* ---------- Event ---------- */
  function bind() {
    $('brandBtn').addEventListener('click', async () => {
      if (S && !S.done && !$('quiz').hidden) {
        const ok = await confirmBox('Keluar dari latihan?', 'Jawaban pada sesi ini tidak akan disimpan.', 'Keluar');
        if (!ok) return;
        S.done = true;
        clearInterval(S.tick);
        TTS.stop();
      }
      renderHome();
      show('home');
    });
    $('exitBtn').addEventListener('click', () => $('brandBtn').click());
    $('nextBtn').addEventListener('click', () => go(1));
    $('prevBtn').addEventListener('click', () => go(-1));
    $('submitBtn').addEventListener('click', submit);
    $('againBtn').addEventListener('click', () => startSession(S.mode));
    $('homeBtn').addEventListener('click', () => { renderHome(); show('home'); });
    $('onlyWrong').addEventListener('change', renderReview);
    $('setInstant').addEventListener('change', (e) => { settings.instant = e.target.checked; saveSettings(); });
    $('setTimer').addEventListener('change', (e) => { settings.timer = e.target.checked; saveSettings(); });
    $('setRate').addEventListener('change', (e) => { settings.rate = e.target.value; saveSettings(); });

    document.addEventListener('keydown', (e) => {
      if (!$('modal').hidden || $('quiz').hidden || !S || S.done) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      const map = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
      if (k in map) { e.preventDefault(); choose(map[k]); }
      else if (k === 'enter') { e.preventDefault(); go(1); }
      else if (!S.instant && k === 'arrowright') go(1);
      else if (!S.instant && k === 'arrowleft') go(-1);
    });
  }

  /* Soal tambahan mingguan: data/extra/index.json berisi { "files": ["2026-12-07.json", …] } */
  async function mergeExtras() {
    try {
      const r = await fetch('data/extra/index.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const idx = await r.json();
      const files = Array.isArray(idx.files) ? idx.files : [];
      const parts = await Promise.all(files.map((f) =>
        fetch('data/extra/' + f, { cache: 'no-cache' }).then((x) => (x.ok ? x.json() : null)).catch(() => null)));
      const keyOf = (x) => (Array.isArray(x) ? x[0] : x.id);
      parts.forEach((p) => {
        if (!p) return;
        ['structure', 'written', 'listening', 'reading', 'vocab', 'idioms'].forEach((k) => {
          if (!Array.isArray(p[k])) return;
          const have = new Set(bank[k].map(keyOf));
          bank[k] = bank[k].concat(p[k].filter((x) => !have.has(keyOf(x))));
        });
        if (p.meta && p.meta.updated && p.meta.updated > bank.meta.updated) bank.meta.updated = p.meta.updated;
      });
    } catch (e) { /* tanpa soal tambahan */ }
  }

  async function init() {
    bind();
    TTS.load();
    try {
      const res = await fetch('data/bank.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      bank = await res.json();
      await mergeExtras();
    } catch (e) {
      $('bankInfo').textContent = 'Bank soal gagal dimuat. Periksa koneksi lalu muat ulang halaman.';
      $('modes').innerHTML = '';
      return;
    }
    renderBankInfo();
    renderHome();
  }

  init();
})();
