'use strict';
// Beatlabbet's stations. core.js (stations, stars, quiz, result) and synth.js (sound, grid, sequencer)
// do the general work; content.js holds the tasks.

const G = game({ id: 'beatlabbet', stations: [
  { id: 'tempo', max: 6, start: startTempo },
  { id: 'notes', max: 6, start: startNotes },
  { id: 'genre', max: 4, start: startGenre },
  { id: 'form', max: 5, start: startForm },
  { id: 'studio', max: 5, start: startStudio },
  { id: 'quiz', bank: BANK, n: 8 },
] });
const { feedback, finish } = G;
const synth = makeSynth(G);
const OK = '✓ Rätt!'; const NO = '✗ Inte riktigt.';

// ---- shared helpers ------------------------------------------------------------------------
// a round of tasks; a task missed on the first try comes back once at the end as an unscored "Repris"
function rounds(sid, tasks, { show, again, doneText }) {
  const max = tasks.length; const queue = tasks.map((t) => ({ t, scored: true })); let i = 0; let got = 0; let reprise = 0; let streak = 0;
  const work = $(sid + '-work'); const end = $(sid + '-end'); end.innerHTML = ''; work.hidden = false;
  const step = () => {
    if (i >= queue.length) {
      work.hidden = true; $(sid + '-count').textContent = '';
      finish(sid, got, max, end, `rätt på första försöket. ${doneText}`); end.scrollIntoView?.({ block: 'nearest' }); return;
    }
    const q = queue[i]; $(sid + '-count').textContent = (q.scored ? `${i + 1}/${max}` : 'Repris – utan poäng') + (streak >= 2 ? ` · ${streak} i rad` : '');
    show(q.t, (first) => {
      if (q.scored && first) got++; streak = first ? streak + 1 : 0;
      if (!first && q.scored && again && reprise < 2) { const v = again(q.t); if (v) { queue.push({ t: v, scored: false }); reprise++; } }
      i++; step();
    });
  };
  step();
}
function nextButton(id, label, go) { const b = $(id); b.hidden = false; b.textContent = label; b.onclick = () => { b.hidden = true; go(); }; b.focus({ preventScroll: true }); }
function parseAnswer(txt) {
  const t = String(txt).replace(/\s|ms|bpm|s$|st$|slag/gi, '').replace(',', '.');
  const m = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t); if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
  return t === '' ? NaN : Number(t);
}
// a typed number (or fraction); calls done(firstTry) when the pupil may go on
function askNumber(box, fb, task, done) {
  box.innerHTML = `<form class="ans" autocomplete="off"><input inputmode="${task.fraction ? 'text' : 'decimal'}" aria-label="Ditt svar" placeholder="${task.fraction ? 't.ex. 3/8' : 'svar'}">${task.unit ? `<span class="unit">${task.unit}</span>` : ''}<button class="primary" type="submit">Kolla</button></form>`;
  const form = box.querySelector('form'); const inp = form.querySelector('input'); let tries = 0;
  form.onsubmit = (e) => {
    e.preventDefault(); const v = parseAnswer(inp.value);
    if (Number.isNaN(v)) { fb.className = 'feedback'; fb.textContent = task.fraction ? 'Skriv ett bråk, till exempel 3/8.' : 'Skriv ett tal.'; return; }
    const ok = Math.abs(v - task.answer) <= Math.max(0.011, Math.abs(task.answer) * 0.005);
    if (ok) { feedback(fb, true, `${OK} ${task.why}`); form.querySelector('button').disabled = inp.disabled = true; done(tries === 0); return; }
    tries++; sk('hint');
    if (tries === 1) { feedback(fb, false, `${NO} ${task.trap || ''} Prova en gång till.`); inp.select(); return; }
    feedback(fb, false, `${NO} Så här räknar man: ${task.why}`); form.querySelector('button').disabled = inp.disabled = true; done(false);
  };
  setTimeout(() => inp.focus({ preventScroll: true }), 50);
}

// ---- Station 1: pulse and tempo -------------------------------------------------------------
function startTempo() {
  $('tempo-explore').hidden = false; $('tempo-work').hidden = true; $('tempo-end').innerHTML = ''; $('tempo-count').textContent = 'utforska';
  const slider = $('tempo-slider'); const dot = $('tempo-dot'); let bpm = Number(slider.value);
  const flash = (s) => { if (s >= 0 && s % 4 === 0) { dot.classList.remove('beat'); void dot.offsetWidth; dot.classList.add('beat'); dot.dataset.n = s / 4 + 1; } };
  const pulse = { kick: Array.from({ length: 16 }, (_, s) => s === 0), hat: Array.from({ length: 16 }, (_, s) => s % 4 === 0 && s > 0) };
  const seq = makeSeq(synth, { getPattern: () => pulse, getBpm: () => bpm, onStep: flash });
  const show = () => {
    bpm = Number(slider.value); $('tempo-bpm').textContent = `${bpm} BPM`;
    $('tempo-calc').innerHTML = `1 slag = 60 / ${bpm} s = <b>${fmt(60 / bpm, 3)} s</b> = <b>${fmt(60000 / bpm, 0)} ms</b><br>1 takt (4 slag) = <b>${fmt(240 / bpm, 2)} s</b> · 1 ruta (sextondel) = <b>${fmt(15000 / bpm, 0)} ms</b>`;
  };
  slider.oninput = show; show();
  const pb = $('tempo-play');
  const setPlay = (on) => { if (on) seq.play(); else seq.stop(); pb.textContent = on ? '■ Stoppa' : '▶ Spela pulsen'; pb.setAttribute('aria-pressed', String(on)); };
  pb.onclick = () => setPlay(!seq.playing); setPlay(false);
  G.cleanups.push(() => seq.stop());
  $('tempo-go').onclick = () => { setPlay(false); $('tempo-explore').hidden = true; runTempo(); };
}
function tapTask() { return { type: 'tap', target: pick(TAP_BPM.filter((b) => b !== tapTask.last)) }; }
function runTempo() {
  const kinds = shuffle(Object.keys(TEMPO_TASKS)).slice(0, 4);
  const t1 = tapTask(); tapTask.last = t1.target; const t2 = tapTask();
  const tasks = [t1, TEMPO_TASKS[kinds[0]](), TEMPO_TASKS[kinds[1]](), t2, TEMPO_TASKS[kinds[2]](), TEMPO_TASKS[kinds[3]]()];
  rounds('tempo', tasks, {
    again: (t) => (t.type === 'tap' ? null : TEMPO_TASKS[t.type]()),
    doneText: 'Det här kan du nu: räkna mellan BPM och tid per slag – omvänd proportionalitet.',
    show(t, done) {
      const fb = $('tempo-fb'); fb.textContent = ''; fb.className = 'feedback';
      if (t.type !== 'tap') { $('tempo-q').innerHTML = t.q; askNumber($('tempo-box'), fb, t, (first) => nextButton('tempo-next', 'Nästa', () => done(first))); return; }
      tapRound(t, fb, done);
    },
  });
}
// tap along with a pulse you see (and hear, when the sound is on); the app measures your tempo
function tapRound(t, fb, done) {
  $('tempo-q').innerHTML = 'Tappa i takt med pulsen – <b>8 tryck</b>. Titta på pricken (eller lyssna). Vilket tempo är det?';
  const box = $('tempo-box');
  box.innerHTML = `<div class="tapzone"><span class="dot big" id="tap-dot" aria-hidden="true" data-bpm="${t.target}"></span><button class="pad" id="tap-pad" type="button" aria-label="Tappa här – tryck i takt med pulsen. Mellanslag eller Enter fungerar också.">Tappa här</button><p class="taps" id="tap-n" aria-live="polite">0 av 8 tryck</p></div>`;
  const dot = $('tap-dot'); const pad = $('tap-pad'); const taps = []; let over = false; let tries = 0;
  const seq = makeSeq(synth, { getPattern: () => ({ kick: Array.from({ length: 16 }, (_, s) => s % 4 === 0) }), getBpm: () => t.target,
    onStep: (s) => { if (s >= 0 && s % 4 === 0) { dot.classList.remove('beat'); void dot.offsetWidth; dot.classList.add('beat'); } } });
  seq.play(); G.cleanups.push(() => seq.stop());
  const tap = () => {
    if (over) return; const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2500) taps.length = 0;
    taps.push(now); pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); synth.now('hat');
    $('tap-n').textContent = `${taps.length} av 8 tryck`;
    if (taps.length >= 8) judge();
  };
  const judge = () => {
    const iv = taps.slice(1).map((x, i) => x - taps[i]).sort((a, b) => a - b); const med = iv[Math.floor(iv.length / 2)];
    const yours = Math.round(60000 / med); const ms = Math.round(60000 / t.target);
    const calc = `Mittvärdet mellan dina tryck: ${Math.round(med)} ms → 60 000 / ${Math.round(med)} ≈ <b>${yours} BPM</b>. Pulsen gick i <b>${t.target} BPM</b> (${ms} ms mellan slagen).`;
    if (Math.abs(yours - t.target) <= Math.max(5, t.target * 0.06)) {
      over = true; seq.stop(); feedback(fb, true, `${OK} ${calc}`); nextButton('tempo-next', 'Nästa', () => done(tries === 0)); return;
    }
    tries++; sk('hint'); taps.length = 0; $('tap-n').textContent = '0 av 8 tryck';
    const dir = yours > t.target ? 'för snabbt – vänta lite längre mellan trycken' : 'för långsamt – tryck lite tätare';
    if (tries >= 2) { over = true; seq.stop(); feedback(fb, false, `${NO} ${calc}`); nextButton('tempo-next', 'Nästa', () => done(false)); return; }
    feedback(fb, false, `${NO} Du tappade ${dir}. ${calc.replace(/Pulsen gick.*$/, '')} Prova igen – försök trycka precis när pricken lyser.`);
  };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
  pad.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tap(); } });
  pad.addEventListener('click', (e) => e.preventDefault());
  setTimeout(() => pad.focus({ preventScroll: true }), 50);
}

// ---- Station 2: note values as fractions -------------------------------------------------
function startNotes() {
  $('notes-explore').hidden = false; $('notes-work').hidden = true; $('notes-end').innerHTML = ''; $('notes-count').textContent = 'utforska';
  $('notes-ladder').innerHTML = VALUES.map(([name, f, len]) => `<div class="lrow"><span class="lname"><b>${f}</b> ${name}</span><span class="lbar" aria-label="${name}: ${len} ${len === 1 ? 'ruta' : 'rutor'} av 16">${Array.from({ length: 16 }, (_, s) => `<i class="${s % len === 0 ? 'st' : ''} ${Math.floor(s / len) % 2 ? 'alt' : ''}"></i>`).join('')}</span><span class="lnum">${len}</span></div>`).join('');
  $('notes-go').onclick = () => { $('notes-explore').hidden = true; runNotes(); };
}
function runNotes() {
  const N = NOTE_TASKS; const tasks = [N.every(), N.at(), pick([N.part, N.howMany])(), N.fill(), N.at(), N.two()];
  rounds('notes', tasks, {
    again: (t) => (t.type === 'fill' ? N.fill() : t.type === 'number' ? pick([N.part, N.howMany])() : N.at()),
    doneText: 'Det här kan du nu: se notvärden som bråk av en takt och räkna med dem.',
    show(t, done) {
      const fb = $('notes-fb'); fb.textContent = ''; fb.className = 'feedback'; $('notes-q').innerHTML = t.q; $('notes-actions').innerHTML = ''; const box = $('notes-box');
      const next = (first) => nextButton('notes-next', 'Nästa', () => done(first));
      if (t.type === 'number') { askNumber(box, fb, t, next); return; }
      if (t.type === 'place') { placeTask(t, box, fb, next); return; }
      fillTask(t, box, fb, next);
    },
  });
}
function addActions(host, list) {
  host.innerHTML = ''; return list.map(([label, cls, fn, aria]) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = label; if (aria) b.setAttribute('aria-label', aria); b.onclick = fn; host.append(b); return b; });
}
function placeTask(t, box, fb, next) {
  box.innerHTML = '<div class="gridwrap"></div>';
  const grid = makeGrid(box.firstChild, { rows: [t.row], ruler: true, label: 'Rutnät med en rad', synth });
  const want = { [t.row]: t.want }; let tries = 0; let bpm = 96;
  const seq = makeSeq(synth, { getPattern: () => grid.get(), getBpm: () => bpm, onStep: (s) => grid.setStep(s), bars: 2 });
  G.cleanups.push(() => seq.stop());
  const [play, check] = addActions($('notes-actions'), [
    ['▶ Spela', 'secondary', () => { if (seq.playing) seq.stop(); else seq.play(); }],
    ['Kolla', 'primary', () => {
      seq.stop();
      if (same(grid.get(), want, [t.row])) { grid.lock(true); check.disabled = true; feedback(fb, true, `${OK} ${t.why}`); next(tries === 0); return; }
      tries++; sk('hint'); const { miss, extra } = grid.mark(want);
      const parts = []; if (miss.length) parts.push(`saknas (streckad ruta med +): ${listSteps(miss)}`); if (extra.length) parts.push(`för mycket (✕): ${listSteps(extra)}`);
      if (tries >= 2) { grid.set(want); grid.lock(true); check.disabled = true; feedback(fb, false, `${NO} Så här blir det: ${t.why}`); next(false); return; }
      feedback(fb, false, `${NO} ${parts.join('; ')}. Rätta och kolla igen.`);
    }],
  ]);
  void play;
}
function fillTask(t, box, fb, next) {
  let mine = []; let tries = 0; const used = t.given.reduce((a, b) => a + b, 0);
  box.innerHTML = '<div class="fillbar" id="fill-bar" role="img"></div><p class="fillsum" id="fill-sum" aria-live="polite"></p>';
  const paint = () => {
    const segs = [...t.given.map((v) => [v, 'given']), ...mine.map((v) => [v, 'mine'])]; const fill = segs.reduce((a, [v]) => a + v, 0);
    $('fill-bar').innerHTML = segs.map(([v, c]) => `<span class="seg ${c}" style="flex:${v}">${v > 1 ? frac(v) : ''}</span>`).join('') + (fill < 16 ? `<span class="seg rest" style="flex:${16 - fill}">${frac(16 - fill)} kvar</span>` : '');
    $('fill-bar').setAttribute('aria-label', `Takten: ${segs.map(([v]) => frac(v)).join(' + ')}${fill < 16 ? `, ${frac(16 - fill)} kvar` : ', full'}`);
    $('fill-sum').innerHTML = `${segs.map(([v]) => `${v}`).join(' + ')} = ${fill} av 16 rutor`;
  };
  const add = (v) => {
    const fill = used + mine.reduce((a, b) => a + b, 0);
    if (fill + v > 16) { fb.className = 'feedback no'; fb.textContent = `✗ ${frac(v)} = ${v} ${v === 1 ? 'ruta' : 'rutor'} får inte plats – bara ${16 - fill} kvar.`; sk('hint'); return; }
    mine.push(v); synth.now('bass'); fb.textContent = ''; paint();
    if (fill + v === 16) judge();
  };
  const judge = () => {
    if (mine.length === t.best.length) { feedback(fb, true, `${OK} ${t.why}`); btns.forEach((b) => { b.disabled = true; }); next(tries === 0); return; }
    tries++; sk('hint');
    if (tries >= 2) { mine = [...t.best]; paint(); btns.forEach((b) => { b.disabled = true; }); feedback(fb, false, `${NO} Takten är full, men det går med färre. ${t.why}`); next(false); return; }
    feedback(fb, false, `${NO} Takten är full – men med ${mine.length} notvärden. Det går med färre. Tips: börja med det största som får plats. Tryck Ångra och prova igen.`);
  };
  const btns = addActions($('notes-actions'), [
    ...VALUES.slice(1).map(([name, f, len]) => [`+ ${f}`, 'secondary', () => add(len), `Lägg till en ${name}, ${f}`]),
    ['Ångra', 'ghost', () => { mine.pop(); fb.textContent = ''; fb.className = 'feedback'; paint(); }],
  ]);
  paint();
}

// ---- Station 3: patterns of styles -------------------------------------------------------
function startGenre() {
  const tasks = shuffle(GENRES).slice(0, 4).map((g) => ({ ...g, rows: INST.map((i) => i.id).filter((r) => g.p[r]) }))
    .sort((a, b) => Object.values(a.p).join(' ').length - Object.values(b.p).join(' ').length);
  let seq = null; G.cleanups.push(() => seq?.stop());
  rounds('genre', tasks, {
    doneText: 'Det här kan du nu: läsa en beskrivning av ett trummönster och bygga det i en stegsekvenserare.',
    show(t, done) {
      const fb = $('genre-fb'); fb.textContent = ''; fb.className = 'feedback'; seq?.stop();
      $('genre-name').textContent = t.name; $('genre-bpm').textContent = t.bpm; $('genre-text').textContent = t.text;
      const want = pattern(t.p, t.rows); let tries = 0; let solved = false;
      const grid = makeGrid($('genre-grid'), { rows: t.rows, label: `Rutnät för ${t.name}`, synth });
      const pb = $('genre-play'); const setPb = (on) => { pb.textContent = on ? '■ Stoppa' : `▶ Spela (${t.play} BPM)`; pb.setAttribute('aria-pressed', String(on)); };
      seq = makeSeq(synth, { getPattern: () => grid.get(), getBpm: () => t.play, onStep: (s) => { grid.setStep(s); if (s < 0) setPb(false); } });
      setPb(false); pb.onclick = () => { if (seq.playing) seq.stop(); else { seq.play(); setPb(true); } };
      $('genre-hint').disabled = false; $('genre-check').disabled = false;
      $('genre-hint').onclick = () => {
        sk('hint'); const g = grid.get(); const miss = []; for (const r of t.rows) for (let s = 0; s < 16; s++) if (want[r][s] && !g[r][s]) miss.push([r, s]);
        const ex = []; for (const r of t.rows) for (let s = 0; s < 16; s++) if (!want[r][s] && g[r][s]) ex.push([r, s]);
        if (ex.length) { const [r, s] = ex[0]; fb.className = 'feedback'; fb.textContent = `Ledtråd: ${INST_BY[r].name} på ${countName(s)} ska inte vara med.`; return; }
        if (!miss.length) { fb.className = 'feedback'; fb.textContent = 'Ledtråd: allt ser rätt ut – tryck Kolla mönstret.'; return; }
        const [r, s] = miss[0]; fb.className = 'feedback'; fb.textContent = `Ledtråd: ${INST_BY[r].name} på ${countName(s)} (ruta ${s + 1}). Räkna 1 e & a ovanför rutorna.`;
      };
      $('genre-check').onclick = () => {
        if (solved) return;
        if (same(grid.get(), want, t.rows)) {
          solved = true; grid.lock(true); $('genre-check').disabled = true; $('genre-hint').disabled = true;
          feedback(fb, true, `${OK} Så låter ${t.name} – förenklat. Typiskt tempo: ${t.bpm}. Tryck Spela och lyssna.`); nextButton('genre-next', 'Nästa', () => done(tries === 0)); return;
        }
        tries++; sk('hint'); const { miss, extra } = grid.mark(want);
        const parts = []; if (miss.length) parts.push(`${miss.length} saknas (streckade, +)`); if (extra.length) parts.push(`${extra.length} för mycket (✕)`);
        const rowsWrong = [...new Set([...miss, ...extra].map(([r]) => INST_BY[r].name))].join(', ');
        if (tries >= 3) {
          solved = true; grid.set(want); grid.lock(true); $('genre-check').disabled = true; $('genre-hint').disabled = true;
          feedback(fb, false, `${NO} Här är mönstret. Läs beskrivningen igen och jämför: ${t.text}`); nextButton('genre-next', 'Nästa', () => done(false)); return;
        }
        feedback(fb, false, `${NO} ${parts.join(' och ')} – i raden ${rowsWrong}. Tips: 1, 2, 3, 4 är slagen; & ligger mitt emellan; e och a är sextondelarna runt &.`);
      };
    },
  });
}

// ---- Station 4: song form ------------------------------------------------------------------
// one bar per part when the form is played: what each part sounds like (a simple arrangement)
const PART_BEAT = {
  Intro: pattern({ hat: EIGHTHS, chord: '1' }, INST.map((i) => i.id)),
  Vers: pattern({ kick: '1 3', snare: '2 4', hat: EIGHTHS, bass: '1 3' }, INST.map((i) => i.id)),
  Refräng: pattern({ kick: '1 2 3 4', snare: '2 4', hat: '1& 2& 3& 4&', bass: '1 2& 3 4&', chord: '1 2& 4' }, INST.map((i) => i.id)),
  Brygga: pattern({ kick: '1', snare: '3', chord: '1 3', bass: '1' }, INST.map((i) => i.id)),
  Outro: pattern({ chord: '1', bass: '1' }, INST.map((i) => i.id)),
};
const PART_CHORD = { Intro: 'Am', Vers: 'Am', Refräng: 'F', Brygga: 'Dm', Outro: 'Am' };
function formTask(kind) {
  if (kind === 'build') { const f = pick(FORMS); return { type: 'build', ...f }; }
  if (kind === 'letters') return { type: 'letters', ...pick(LETTER_FORMS) };
  const f = pick(FORMS); const bpm = pick(FORM_BPM); const per = 8 * 4 * 60 / bpm; const bars = pick([4, 8]);
  return { type: 'time', f: f.f, bpm, bars, answer: f.f.length * bars * 4 * 60 / bpm,
    q: `Låten har formen nedan. Varje del är <b>${bars} takter</b> i 4/4 och tempot är <b>${bpm} BPM</b>. Hur många <b>sekunder</b> är låten?`, unit: 's',
    why: `${f.f.length} delar · ${bars} takter · 4 slag = ${f.f.length * bars * 4} slag. Ett slag är 60 / ${bpm} = ${fmt(60 / bpm, 4)} s. ${f.f.length * bars * 4} · ${fmt(60 / bpm, 4)} = <b>${fmt(f.f.length * bars * 4 * 60 / bpm, 1)} s</b>.`,
    trap: `Räkna först antalet slag: delar · takter · 4. (En del på ${bars} takter är ${fmt(per * bars / 8, 1)} s.)` };
}
function startForm() {
  const tasks = [formTask('build'), formTask('letters'), formTask('time'), formTask('build'), formTask('time')];
  let seq = null; G.cleanups.push(() => seq?.stop());
  rounds('form', tasks, {
    again: (t) => formTask(t.type),
    doneText: 'Det här kan du nu: bygga och känna igen en låts form och räkna ut hur lång den blir.',
    show(t, done) {
      seq?.stop(); const fb = $('form-fb'); fb.textContent = ''; fb.className = 'feedback'; const box = $('form-box'); const line = $('form-line');
      const next = (first) => nextButton('form-next', 'Nästa', () => done(first));
      let parts = t.type === 'build' ? [] : t.type === 'letters' ? t.f.split(' ') : [...t.f];
      const draw = (playing = -1) => {
        line.innerHTML = parts.length ? parts.map((p, i) => `<li class="blk ${PART_SYM[p] ? 'p-' + p : 'letter'} ${i === playing ? 'now' : ''}">${PART_SYM[p] ? `<span aria-hidden="true">${PART_SYM[p]}</span>` : ''}<b>${p}</b>${t.type === 'build' ? `<button type="button" class="x" data-i="${i}" aria-label="Ta bort ${p} på plats ${i + 1}">×</button>` : ''}</li>`).join('')
          : '<li class="blk empty">Tryck på delarna nedan för att bygga låten</li>';
        line.querySelectorAll('.x').forEach((b) => { b.onclick = () => { parts.splice(Number(b.dataset.i), 1); draw(); }; });
      };
      const playForm = () => {
        seq?.stop(); if (!parts.length || t.type === 'letters') return;
        seq = makeSeq(synth, { getPattern: (bar) => PART_BEAT[parts[bar]], getChord: (bar) => PART_CHORD[parts[bar]] || 'Am', getBpm: () => 120, bars: parts.length,
          onStep: (s, bar) => draw(s < 0 ? -1 : bar), onEnd: () => draw() });
        seq.play();
      };
      if (t.type === 'build') {
        $('form-q').innerHTML = `Bygg låten: ${t.text}`; draw();
        box.innerHTML = '<div class="row palette" id="form-pal"></div><div class="row" id="form-act"></div>';
        PARTS.forEach((p) => { const b = document.createElement('button'); b.type = 'button'; b.className = `part p-${p}`; b.innerHTML = `<span aria-hidden="true">${PART_SYM[p]}</span> ${p}`; b.setAttribute('aria-label', `Lägg till ${p}`); b.onclick = () => { if (parts.length < 10) { parts.push(p); draw(); synth.now('chord', PART_CHORD[p]); } }; $('form-pal').append(b); });
        let tries = 0;
        const btns = addActions($('form-act'), [
          ['▶ Spela formen', 'secondary', playForm, 'Spela formen, en takt per del'],
          ['Ångra', 'ghost', () => { parts.pop(); draw(); }],
          ['Kolla', 'primary', () => {
            if (parts.join() === t.f.join()) { seq?.stop(); feedback(fb, true, `${OK} ${t.f.length} delar: ${t.f.join(' – ')}. Tryck Spela formen och lyssna hur delarna skiljer sig.`); $('form-pal').querySelectorAll('button').forEach((b) => { b.disabled = true; }); btns[1].disabled = btns[2].disabled = true; next(tries === 0); return; }
            tries++; sk('hint');
            let k = 0; while (k < parts.length && parts[k] === t.f[k]) k++;
            const where = k < t.f.length ? `Plats ${k + 1} ska vara <b>${t.f[k]}</b>${parts[k] ? ` (du har ${parts[k]})` : ''}.` : `Det är för många delar – låten har ${t.f.length}.`;
            if (tries >= 3) { parts = [...t.f]; draw(); feedback(fb, false, `${NO} Så här blir formen: ${t.f.join(' – ')}.`); btns[1].disabled = btns[2].disabled = true; $('form-pal').querySelectorAll('button').forEach((b) => { b.disabled = true; }); next(false); return; }
            feedback(fb, false, `${NO} De första ${k} stämmer. ${where}`);
          }],
        ]);
        return;
      }
      if (t.type === 'letters') {
        $('form-q').innerHTML = `En låt har formen <b>${t.f}</b>. Vilken bokstav är troligast <b>${t.ask}</b>?`; draw();
        box.innerHTML = '<div class="choices" id="form-ch"></div>';
        const letters = [...new Set(t.f.split(' '))].sort();
        G.choices($('form-ch'), [t.ans, ...letters.filter((l) => l !== t.ans)].map((l) => l), (first) => { feedback(fb, true, `${OK} ${t.why}`); next(first); },
          () => feedback(fb, false, `${NO} Tänk: vad kommer tillbaka flest gånger, vad kommer först och vad bara en gång?`));
        return;
      }
      $('form-q').innerHTML = t.q; draw(); askNumber(box, fb, t, next);
    },
  });
}

// ---- Station 5: the studio ---------------------------------------------------------------
const ROWS = INST.map((i) => i.id);
const DEFAULT_BEAT = { bpm: 100, prog: 0, p: pattern({ kick: '1 3', snare: '2 4', hat: EIGHTHS }, ROWS) };
// share code: v1.<bpm>.<prog>.<five rows as 4 hex digits> – everything lives in the link, nothing online
function encodeBeat(b) { return `1.${b.bpm}.${b.prog}.${ROWS.map((r) => parseInt(b.p[r].map((v) => (v ? 1 : 0)).join(''), 2).toString(16).padStart(4, '0')).join('-')}`; }
function decodeBeat(code) {
  const m = /^1\.(\d{2,3})\.(\d)\.([0-9a-f]{4}(?:-[0-9a-f]{4}){4})$/i.exec(String(code).trim().replace(/^.*#b=/, ''));
  if (!m) return null; const bpm = Number(m[1]); const prog = Number(m[2]); if (bpm < 60 || bpm > 180 || prog >= PROGS.length) return null;
  const hex = m[3].split('-'); const p = {};
  ROWS.forEach((r, i) => { const n = parseInt(hex[i], 16); p[r] = Array.from({ length: 16 }, (_, s) => !!(n & (1 << (15 - s)))); });
  return { bpm, prog, p };
}
const sharedInLink = () => decodeBeat(decodeURIComponent(location.hash.replace(/^#/, '')).replace(/^b=/, ''));
if (sharedInLink()) $('shared-banner').hidden = false;

function startStudio() {
  const fromLink = sharedInLink(); const saved = G.store.get('beat', null);
  const beat = structuredClone(fromLink || (saved && decodeBeat(saved)) || DEFAULT_BEAT); beat.shared = false;
  $('studio-end').innerHTML = ''; $('studio-work').hidden = false; $('studio-sharebox').hidden = true; $('shared-banner').hidden = true;
  const fb = $('studio-fb'); fb.textContent = fromLink ? 'Den delade beaten är inläst. Tryck Spela när du vill höra den.' : ''; fb.className = 'feedback';
  const save = () => G.store.set('beat', encodeBeat(beat));
  const grid = makeGrid($('studio-grid'), { rows: ROWS, label: 'Studions rutnät: fem instrument, 16 steg', synth, chord: () => PROGS[beat.prog][0],
    onChange: (p) => { beat.p = p; save(); checkMissions(); } });
  grid.set(beat.p);
  const seq = makeSeq(synth, { getPattern: () => beat.p, getBpm: () => beat.bpm, getChord: (bar) => PROGS[beat.prog][bar % 4], onStep: (s) => grid.setStep(s) });
  G.cleanups.push(() => seq.stop());
  const pb = $('studio-play'); const setPb = () => { pb.textContent = seq.playing ? '■ Stoppa' : '▶ Spela'; pb.setAttribute('aria-pressed', String(seq.playing)); };
  pb.onclick = () => { if (seq.playing) seq.stop(); else seq.play(); setPb(); }; setPb();
  const sl = $('studio-bpm');
  const showBpm = () => { $('studio-bpm-lab').textContent = `${beat.bpm} BPM`; $('studio-calc').innerHTML = `1 slag = 60 000 / ${beat.bpm} = <b>${fmt(60000 / beat.bpm, 0)} ms</b> · 1 ruta = <b>${fmt(15000 / beat.bpm, 1)} ms</b> · 1 takt = <b>${fmt(240 / beat.bpm, 2)} s</b>`; };
  sl.value = beat.bpm; sl.oninput = () => { beat.bpm = Number(sl.value); showBpm(); save(); checkMissions(); }; showBpm();
  const prog = $('studio-prog'); const showProg = () => { prog.textContent = `Ackord: ${PROGS[beat.prog].join(' – ')}`; prog.setAttribute('aria-label', `Ackordföljd ${PROGS[beat.prog].join(', ')}. Tryck för nästa.`); };
  prog.onclick = () => { beat.prog = (beat.prog + 1) % PROGS.length; showProg(); save(); checkMissions(); }; showProg();
  const pre = $('studio-preset');
  pre.innerHTML = '<option value="">Välj ett mönster …</option>' + GENRES.map((g, i) => `<option value="${i}">${g.name}</option>`).join('');
  pre.onchange = () => { const g = GENRES[Number(pre.value)]; if (!g) return; beat.p = pattern(g.p, ROWS); beat.bpm = g.play; sl.value = g.play; grid.set(beat.p); showBpm(); save(); checkMissions(); pre.value = ''; fb.className = 'feedback'; fb.textContent = `${g.name} är inläst – ändra det till ditt eget.`; };
  $('studio-clear').onclick = () => { beat.p = pattern({}, ROWS); grid.set(beat.p); save(); checkMissions(); };
  $('studio-share').onclick = () => {
    const code = encodeBeat(beat); beat.shared = true; history.replaceState(null, '', `#b=${code}`);
    $('studio-sharebox').hidden = false; $('studio-code').value = location.href; checkMissions();
    fb.className = 'feedback ok'; fb.textContent = `✓ Koden är klar: ${code}`;
  };
  $('studio-copy').onclick = async () => {
    const inp = $('studio-code'); let ok = false;
    try { await navigator.clipboard.writeText(inp.value); ok = true; } catch { inp.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } }
    fb.className = 'feedback'; fb.textContent = ok ? 'Länken är kopierad.' : 'Markera länken och kopiera den själv.';
  };
  $('studio-open').onclick = () => {
    const b = decodeBeat($('studio-paste').value);
    if (!b) { fb.className = 'feedback no'; fb.textContent = '✗ Koden gick inte att läsa. Den ser ut ungefär så här: 1.100.0.8888-0808-aaaa-0000-0000'; return; }
    Object.assign(beat, b); grid.set(beat.p); sl.value = beat.bpm; showBpm(); showProg(); save(); checkMissions(); fb.className = 'feedback ok'; fb.textContent = '✓ Beaten är inläst.';
  };
  // missions: five from the bank, one per group
  const groups = new Set(); const missions = [];
  for (const m of shuffle(MISSIONS)) if (!groups.has(m[0]) && missions.length < 5) { groups.add(m[0]); missions.push(m); }
  const ul = $('studio-missions'); let shown = false;
  function checkMissions() {
    ul.innerHTML = missions.map(([, text, test]) => { const ok = test(beat); return `<li class="${ok ? 'ok' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> ${text}<span class="sr"> – ${ok ? 'klart' : 'inte klart än'}</span></li>`; }).join('');
    if (!shown) { shown = true; }
  }
  checkMissions();
  $('studio-done').onclick = () => {
    seq.stop(); setPb(); const got = missions.filter(([, , test]) => test(beat)).length;
    $('studio-work').hidden = true; save();
    finish('studio', got, missions.length, $('studio-end'), `uppdrag klara. Din beat finns kvar på enheten${beat.shared ? ' och i länken' : ''}. Det här kan du nu: komponera ett beat med trummor, bas och ackord i ett digitalt verktyg.`);
  };
}
