'use strict';
// Beatlabbet's instrument: drums, bass and chords synthesised with the Web Audio API (no samples, no
// files), a 16-step grid that works with touch, mouse and keyboard, and a sequencer whose playhead
// moves whether the sound is on or off. Nothing makes a sound before a tap: the AudioContext is only
// made by core.js's audio() after the pupil has pressed something, and only when the sound is on.

const INST = [
  { id: 'kick', name: 'Kick', sym: '●', long: 'kick (bastrumma)' },
  { id: 'snare', name: 'Virvel', sym: '■', long: 'virvel (eller klapp)' },
  { id: 'hat', name: 'Hihat', sym: '✕', long: 'hihat' },
  { id: 'bass', name: 'Bas', sym: '▬', long: 'bas' },
  { id: 'chord', name: 'Ackord', sym: '▲', long: 'ackord' },
];
const INST_BY = Object.fromEntries(INST.map((i) => [i.id, i]));
// how a 4/4 bar of sixteenths is counted: 1 e & a 2 e & a …
const COUNT = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
const countName = (s) => `${Math.floor(s / 4) + 1}${['', 'e', '&', 'a'][s % 4]}`;
// "1 2& 3a" -> step numbers 0–15
const steps = (txt) => (txt || '').trim().split(/\s+/).filter(Boolean).map((w) => {
  const m = /^([1-4])(e|&|a)?$/.exec(w); if (!m) throw new Error('bad count ' + w);
  return (Number(m[1]) - 1) * 4 + ['', 'e', '&', 'a'].indexOf(m[2] || '');
});
const EIGHTHS = '1 1& 2 2& 3 3& 4 4&';
const empty = (rows) => Object.fromEntries(rows.map((r) => [r, Array(16).fill(false)]));
function pattern(def, rows) {
  const p = empty(rows || Object.keys(def));
  for (const [r, txt] of Object.entries(def)) { if (!p[r]) p[r] = Array(16).fill(false); for (const s of steps(txt)) p[r][s] = true; }
  return p;
}

// chords: root as a MIDI note (C3 = 48) and major/minor
const CHORDS = { C: [48, 4], Dm: [50, 3], Em: [52, 3], F: [53, 4], G: [55, 4], Am: [57, 3] };
const PROGS = [['Am', 'F', 'C', 'G'], ['C', 'G', 'Am', 'F'], ['Dm', 'Am', 'C', 'G'], ['F', 'G', 'Em', 'Am'], ['Am', 'Am', 'Dm', 'Em']];
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

function makeSynth(G) {
  let c = null; let out = null; let noise = null;
  const on = () => G.store.get('sound', true);
  // the AudioContext only when the sound is on – and audio() is only ever reached from a tap
  function ctx() {
    if (!on()) return null;
    const a = G.audio(); if (!a) return null;
    if (a !== c) {
      c = a; const comp = c.createDynamicsCompressor(); out = c.createGain(); out.gain.value = 0.45; out.connect(comp).connect(c.destination);
      noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.5), c.sampleRate); const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return c;
  }
  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  function osc(t, type, freq, peak, decay, to) {
    const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + Math.min(0.15, decay));
    env(g, t, peak, 0.004, decay); o.connect(g).connect(out); o.start(t); o.stop(t + decay + 0.05);
  }
  function hiss(t, type, freq, peak, decay) {
    const s = c.createBufferSource(); const f = c.createBiquadFilter(); const g = c.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq;
    env(g, t, peak, 0.002, decay); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + decay + 0.05);
  }
  // one hit of an instrument at the AudioContext time t; stepSec is a sixteenth's length
  function hit(id, t, stepSec, chordName = 'Am') {
    if (!c) return;
    const [root, third] = CHORDS[chordName] || CHORDS.Am;
    if (id === 'kick') osc(t, 'sine', 150, 0.95, 0.38, 42);
    else if (id === 'snare') { hiss(t, 'highpass', 1300, 0.45, 0.17); osc(t, 'triangle', 190, 0.25, 0.09); }
    else if (id === 'hat') hiss(t, 'highpass', 7200, 0.2, 0.05);
    else if (id === 'bass') {
      const o = c.createOscillator(); const f = c.createBiquadFilter(); const g = c.createGain(); const d = Math.min(0.6, stepSec * 1.7);
      o.type = 'sawtooth'; o.frequency.value = mtof(root - 12); f.type = 'lowpass'; f.frequency.value = 520;
      env(g, t, 0.32, 0.008, d); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + d + 0.05);
    } else if (id === 'chord') for (const n of [root + 12, root + 12 + third, root + 19]) osc(t, 'triangle', mtof(n), 0.07, Math.min(0.9, stepSec * 2.4));
  }
  // a short sound now (for a tap on a grid cell or the tap pad)
  function now(id, chordName) { if (ctx()) hit(id, c.currentTime + 0.01, 0.12, chordName); }
  return { ctx, hit, now, on };
}

// The sequencer: a look-ahead clock on performance.now(). Audio is scheduled on the AudioContext's
// clock when the sound is on; the playhead (onStep) runs either way, so every task works without sound.
function makeSeq(synth, { getPattern, getBpm, getChord, onStep, bars = 0, onEnd }) {
  let timer = 0; let next = 0; let step = 0; let bar = 0; let playing = false; const vis = new Set();
  function tick() {
    const now = performance.now(); const c = synth.ctx();
    while (playing && next < now + 120) {
      if (bars && bar >= bars) { const at = next; later(() => { stop(); onEnd?.(); }, at - now); playing = false; break; }
      const dur = 60000 / getBpm() / 4; const p = getPattern(bar) || {}; const s = step; const b = bar; const delay = Math.max(0, next - now);
      if (c) { const at = c.currentTime + delay / 1000; for (const r of Object.keys(p)) if (p[r][s]) synth.hit(r, at, dur / 1000, getChord ? getChord(b) : 'Am'); }
      later(() => onStep?.(s, b), delay);
      next += dur; step++; if (step === 16) { step = 0; bar++; }
    }
  }
  function later(fn, ms) { const id = setTimeout(() => { vis.delete(id); fn(); }, ms); vis.add(id); }
  function play() { if (playing) return; playing = true; step = 0; bar = 0; next = performance.now() + 40; clearInterval(timer); timer = setInterval(tick, 25); tick(); }
  function stop() { playing = false; clearInterval(timer); for (const id of vis) clearTimeout(id); vis.clear(); onStep?.(-1, -1); }
  return { play, stop, get playing() { return playing; } };
}

// The grid: one row per instrument, 16 steps. Wide screens show the bar in one line; narrow ones in two
// blocks of 8 (steps 1–8 above 9–16) so every cell stays a real tap target. One Tab stop: the arrow
// keys move, Space or Enter toggles.
function makeGrid(host, { rows, onChange, ruler = false, label = 'Rutnät', synth, chord = () => 'Am' }) {
  let state = empty(rows); let cells = {}; let heads = []; let locked = false; let fr = 0; let fs = 0; let now = -1;
  const mq = matchMedia('(min-width: 900px)');
  function build() {
    const wide = mq.matches; host.className = 'grid ' + (wide ? 'wide' : 'split'); host.innerHTML = '';
    host.setAttribute('role', 'group'); host.setAttribute('aria-label', label);
    cells = {}; heads = [];
    if (!wide) {
      const lg = document.createElement('p'); lg.className = 'legend';
      lg.innerHTML = rows.map((r) => `<span class="lab-${r}"><b aria-hidden="true">${INST_BY[r].sym}</b> ${INST_BY[r].name}</span>`).join('');
      host.append(lg);
    }
    for (const [a, b] of wide ? [[0, 16]] : [[0, 8], [8, 16]]) {
      const blk = document.createElement('div'); blk.className = 'block'; blk.style.setProperty('--n', b - a);
      blk.append(Object.assign(document.createElement('span'), { className: 'corner' }));
      for (let s = a; s < b; s++) { const h = document.createElement('span'); h.className = 'head' + (s % 4 === 0 ? ' beat' : ''); h.textContent = COUNT[s]; h.setAttribute('aria-hidden', 'true'); heads[s] = h; blk.append(h); }
      for (const r of rows) {
        const lab = document.createElement('span'); lab.className = 'rowlab lab-' + r; lab.innerHTML = `<b aria-hidden="true">${INST_BY[r].sym}</b><i>${INST_BY[r].name}</i>`; blk.append(lab);
        for (let s = a; s < b; s++) {
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = `cell r-${r} g${Math.floor(s / 4) % 2}`;
          btn.dataset.r = r; btn.dataset.s = s; btn.setAttribute('aria-label', `${INST_BY[r].name}, ${countName(s)} (steg ${s + 1})`);
          btn.addEventListener('click', () => toggle(r, s)); (cells[r] ||= [])[s] = btn; blk.append(btn);
        }
      }
      if (ruler) {
        blk.append(Object.assign(document.createElement('span'), { className: 'corner' }));
        for (let s = a; s < b; s++) { const m = document.createElement('span'); m.className = 'tick'; m.setAttribute('aria-hidden', 'true'); m.textContent = ['0', '1/4', '1/2', '3/4'][s / 4] ?? ''; blk.append(m); }
      }
      host.append(blk);
    }
    paint(); setStep(now);
  }
  function roving() { for (const r of rows) for (let s = 0; s < 16; s++) cells[r][s].tabIndex = r === rows[fr] && s === fs ? 0 : -1; }
  function paint() {
    for (const r of rows) for (let s = 0; s < 16; s++) {
      const b = cells[r][s]; const v = state[r][s]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', String(v)); b.textContent = v ? INST_BY[r].sym : '';
      b.disabled = locked;
    }
    roving();
  }
  function clearMarks() { host.querySelectorAll('.miss,.extra').forEach((b) => b.classList.remove('miss', 'extra')); }
  function toggle(r, s) {
    if (locked) return; fr = rows.indexOf(r); fs = s; state[r][s] = !state[r][s]; clearMarks(); paint();
    if (state[r][s]) synth?.now(r, chord());
    onChange?.(get());
  }
  const token = {}; host._grid = token;
  host.onkeydown = (e) => {
    const t = e.target; if (!t.classList?.contains('cell')) return;
    const k = e.key; let r = rows.indexOf(t.dataset.r); let s = Number(t.dataset.s);
    if (k === 'ArrowRight') s = (s + 1) % 16; else if (k === 'ArrowLeft') s = (s + 15) % 16;
    else if (k === 'ArrowDown') r = Math.min(rows.length - 1, r + 1); else if (k === 'ArrowUp') r = Math.max(0, r - 1);
    else if (k === 'Home') s = 0; else if (k === 'End') s = 15; else return;
    e.preventDefault(); fr = r; fs = s; roving(); cells[rows[r]][s].focus();
  };
  function get() { return Object.fromEntries(rows.map((r) => [r, [...state[r]]])); }
  function set(p) { state = empty(rows); for (const r of rows) if (p?.[r]) state[r] = p[r].map(Boolean).slice(0, 16); clearMarks(); paint(); }
  function setStep(s) {
    now = s; for (const r of rows) for (let i = 0; i < 16; i++) cells[r][i].classList.toggle('now', i === s);
    heads.forEach((h, i) => h.classList.toggle('now', i === s));
  }
  // show the difference to a target: what is missing (dashed, +) and what is too much (✕)
  function mark(target) {
    clearMarks(); const miss = []; const extra = [];
    for (const r of rows) for (let s = 0; s < 16; s++) {
      const want = !!target[r]?.[s]; if (want && !state[r][s]) { cells[r][s].classList.add('miss'); miss.push([r, s]); }
      if (!want && state[r][s]) { cells[r][s].classList.add('extra'); extra.push([r, s]); }
    }
    return { miss, extra };
  }
  function lock(v) { locked = v; paint(); }
  const onMq = () => { if (!host.isConnected || host._grid !== token) { mq.removeEventListener('change', onMq); return; } build(); };
  mq.addEventListener('change', onMq); build();
  return { get, set, setStep, mark, lock, clearMarks, el: host, rows, focusCell: (r, s) => cells[r][s].focus() };
}
const same = (a, b, rows) => rows.every((r) => a[r].every((v, i) => !!v === !!b[r]?.[i]));
const listSteps = (arr) => arr.map((x) => countName(x[1])).join(', ');
