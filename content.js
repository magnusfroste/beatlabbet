'use strict';
// Beatlabbet's content: task generators and banks. The patterns are simplified, typical patterns of
// a style – no songs. Tempos are given as rough ranges ("ca"), as styles vary.

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---- Station 1: pulse and tempo -------------------------------------------------------------
// tempos where 60 000 / BPM is a whole number of milliseconds
const TAP_BPM = [70, 80, 90, 100, 110, 120];
const TEMPO_TASKS = {
  msPerBeat() {
    const b = pick([60, 75, 80, 96, 100, 120, 125, 150]); const a = 60000 / b;
    return { type: 'msPerBeat', q: `Ett beat går i <b>${b} BPM</b>. Hur många millisekunder är det mellan två slag?`, answer: a, unit: 'ms',
      why: `1 minut = 60 s = 60 000 ms. Det ska rymmas ${b} slag, så 60 000 / ${b} = <b>${a} ms</b> per slag.`,
      trap: `Vanligt fel: ${b} / 60 = ${fmt(b / 60, 2)} – det är antal slag per <i>sekund</i>, inte tiden mellan slagen.` };
  },
  bpmFromMs() {
    const ms = pick([1000, 800, 750, 625, 600, 500, 480, 400]); const a = 60000 / ms;
    return { type: 'bpmFromMs', q: `Det går <b>${ms} ms</b> mellan varje slag. Vilket tempo är det i BPM?`, answer: a, unit: 'BPM',
      why: `BPM = slag per minut = 60 000 ms / ${ms} ms = <b>${a} BPM</b>.`,
      trap: 'Kortare tid mellan slagen ger fler slag per minut: tid per slag och BPM är omvänt proportionella.' };
  },
  barSeconds() {
    const b = pick([60, 80, 96, 100, 120, 150]); const a = 240 / b;
    return { type: 'barSeconds', q: `En takt i 4/4 har fyra slag. Hur många <b>sekunder</b> är en takt i <b>${b} BPM</b>?`, answer: a, unit: 's',
      why: `Ett slag är 60 / ${b} = ${fmt(60 / b, 3)} s. Fyra slag: 4 · ${fmt(60 / b, 3)} = <b>${fmt(a, 1)} s</b>.`,
      trap: 'Glöm inte att en takt är fyra slag – inte ett.' };
  },
  sixteenth() {
    const b = pick([60, 75, 100, 120, 125, 150]); const a = 15000 / b;
    return { type: 'sixteenth', q: `En sextondel är 1/4 av ett slag. Hur många <b>ms</b> är en sextondel i <b>${b} BPM</b>?`, answer: a, unit: 'ms',
      why: `Ett slag: 60 000 / ${b} = ${60000 / b} ms. En sextondel är en fjärdedel av det: ${60000 / b} / 4 = <b>${a} ms</b>. Det är tiden mellan två rutor i rutnätet.`,
      trap: 'En sextondel är kortare än ett slag – svaret ska vara mindre än tiden för ett helt slag.' };
  },
  beatsIn() {
    const opts = []; for (const b of [60, 80, 90, 100, 120, 140]) for (const s of [15, 30, 45]) if ((b * s) % 60 === 0) opts.push([b, s]);
    const [b, s] = pick(opts); const a = (b * s) / 60;
    return { type: 'beatsIn', q: `Ett klipp i ditt flöde är <b>${s} sekunder</b> och musiken går i <b>${b} BPM</b>. Hur många slag hinns med?`, answer: a, unit: 'slag',
      why: `${b} slag per 60 s. ${s} s är ${s}/60 = ${fmt(s / 60, 2)} av en minut, så ${b} · ${s}/60 = <b>${a} slag</b>. Dubbelt så lång tid ger dubbelt så många slag – proportionalitet.`,
      trap: `Räkna med minuter: ${s} s är inte en hel minut.` };
  },
  doubleTime() {
    const b = pick([60, 75, 80, 100, 120, 125, 150]); const a = 30000 / b;
    return { type: 'doubleTime', q: `Ett beat går i <b>${b} BPM</b>. Producenten dubblar tempot. Hur många <b>ms</b> blir det då mellan slagen?`, answer: a, unit: 'ms',
      why: `Dubbelt tempo = ${2 * b} BPM. 60 000 / ${2 * b} = <b>${a} ms</b>. Dubbelt så många slag på samma tid ger halva tiden per slag.`,
      trap: 'Dubbelt tempo betyder inte dubbelt så lång tid – det blir tvärtom kortare.' };
  },
};

// ---- Station 2: note values as fractions --------------------------------------------------
const VALUES = [ // [name, fraction text, sixteenths]
  ['helnot', '1', 16], ['halvnot', '1/2', 8], ['fjärdedelsnot', '1/4', 4], ['åttondelsnot', '1/8', 2], ['sextondelsnot', '1/16', 1],
];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (n, d = 16) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const NOTE_TASKS = {
  every() {
    const [name, f, len] = pick([['fjärdedel', '1/4', 4], ['åttondel', '1/8', 2], ['halvnot', '1/2', 8]]);
    const row = pick(['kick', 'hat']); const want = Array.from({ length: 16 }, (_, s) => s % len === 0);
    return { type: 'place', row, want,
      q: `Takten är 16 rutor (sextondelar). Sätt <b>${INST_BY[row].long}</b> på början av varje <b>${name}</b> (${f} av takten).`,
      why: `En ${name} är ${f} av takten = 16 · ${f} = ${len} rutor. Ett slag var ${len}:e ruta: ${want.map((v, s) => (v ? countName(s) : null)).filter(Boolean).join(', ')} – ${16 / len} slag.` };
  },
  at() {
    const n = pick([2, 6, 10, 14, 3, 5, 7, 9, 11, 12, 13, 15, 4]); const f = frac(n);
    const want = Array.from({ length: 16 }, (_, s) => s === n);
    return { type: 'place', row: pick(['kick', 'snare']), want,
      q: `Sätt ett enda slag precis när <b>${f}</b> av takten har gått.`,
      why: `${f} av 16 rutor = 16 · ${f} = ${n} rutor har gått. Slaget hamnar alltså på ruta ${n + 1}, som räknas <b>${countName(n)}</b>. (Ruta 1 är taktens start, när 0 har gått.)` };
  },
  two() {
    const pool = [2, 3, 5, 6, 7, 10, 11, 13, 14]; const a = pick([4, 8, 12]); const b = pick(pool.filter((x) => x !== a));
    const want = Array.from({ length: 16 }, (_, s) => s === a || s === b); const fa = frac(a); const fb = frac(b);
    return { type: 'place', row: 'snare', want,
      q: `Sätt virvel på två ställen: när <b>${fa}</b> och när <b>${fb}</b> av takten har gått.`,
      why: `16 · ${fa} = ${a} → ruta ${a + 1} (${countName(a)}). 16 · ${fb} = ${b} → ruta ${b + 1} (${countName(b)}).` };
  },
  part() {
    const n = pick([2, 4, 6, 8, 10, 12, 3, 5, 14]); const f = frac(n);
    return { type: 'number', q: `Hur stor del av takten är <b>${n} sextondelar</b>? Svara med ett bråk i enklaste form (t.ex. 3/8).`, answer: n / 16, unit: '', fraction: true,
      why: `${n} av 16 = ${n}/16${f !== `${n}/16` ? ` = <b>${f}</b> (förkorta med ${gcd(n, 16)})` : ''}.`, trap: 'Takten har 16 sextondelar – det är nämnaren.' };
  },
  howMany() {
    const [[an, , al], [bn, , bl]] = pick([[VALUES[1], VALUES[3]], [VALUES[1], VALUES[2]], [VALUES[2], VALUES[4]], [VALUES[0], VALUES[3]], [VALUES[2], VALUES[3]], [VALUES[1], VALUES[4]]]);
    const a = al / bl;
    return { type: 'number', q: `Hur många <b>${bn}er</b> är lika långa som en <b>${an}</b>?`, answer: a, unit: 'st',
      why: `En ${an} är ${al} rutor, en ${bn} ${bl} ${bl === 1 ? 'ruta' : 'rutor'}. ${al} / ${bl} = <b>${a}</b>.`, trap: 'Ju större nämnare, desto kortare not.' };
  },
  fill() {
    // a bar started with one or two notes; the rest is filled with as few notes as possible
    for (;;) {
      const given = []; let used = 0; const k = pick([1, 2]);
      for (let i = 0; i < k; i++) { const v = pick([8, 4, 4, 2, 2, 1]); if (used + v < 16) { given.push(v); used += v; } }
      const left = 16 - used; if (!given.length || left < 3) continue;
      const best = [8, 4, 2, 1].filter((v) => left & v);
      if (best.length < 2) continue;
      return { type: 'fill', given, left, best,
        q: `Takten har börjat med ${given.map((v) => frac(v)).join(' + ')}. Fyll resten <b>exakt</b> – med så <b>få</b> notvärden som möjligt.`,
        why: `Kvar: 16 − ${used} = ${left} sextondelar = ${frac(left)} av takten. Ta det största som får plats, sedan nästa: ${best.map((v) => frac(v)).join(' + ')} = ${frac(left)}. Det blir ${best.length} notvärden.` };
    }
  },
};

// ---- Station 3: patterns of styles -----------------------------------------------------------
const GENRES = [
  { name: 'House', bpm: 'ca 120–128 BPM', play: 124, text: 'Kick på varje slag: 1, 2, 3 och 4 ("fyra på golvet"). Virvel (klapp) på 2 och 4. Hihat på alla &.',
    p: { kick: '1 2 3 4', snare: '2 4', hat: '1& 2& 3& 4&' } },
  { name: 'Rockkomp', bpm: 'ca 100–140 BPM', play: 116, text: 'Kick på 1 och 3. Virvel på 2 och 4. Hihat på alla åttondelar: 1 & 2 & 3 & 4 &.',
    p: { kick: '1 3', snare: '2 4', hat: EIGHTHS } },
  { name: 'Rock med extra kick', bpm: 'ca 100–130 BPM', play: 112, text: 'Kick på 1, 3 och &-et efter 3. Virvel på 2 och 4. Hihat på alla åttondelar.',
    p: { kick: '1 3 3&', snare: '2 4', hat: EIGHTHS } },
  { name: 'Boom bap (90-talshiphop)', bpm: 'ca 85–95 BPM', play: 90, text: 'Kick på 1, 2& och 3&. Virvel på 2 och 4. Hihat på alla åttondelar.',
    p: { kick: '1 2& 3&', snare: '2 4', hat: EIGHTHS } },
  { name: 'Trap', bpm: 'ca 130–150 BPM, men känns hälften så snabbt', play: 140, text: 'Halvtempokänsla: virveln bara på 3. Kick på 1 och 2&. Hihat på alla åttondelar plus en liten rulle på 4e och 4a.',
    p: { kick: '1 2&', snare: '3', hat: EIGHTHS + ' 4e 4a' } },
  { name: 'Reggaeton (dembow)', bpm: 'ca 90–100 BPM', play: 95, text: 'Kick på varje slag. Virveln spelar dembow-rytmen: 1a, 2&, 3a och 4&.',
    p: { kick: '1 2 3 4', snare: '1a 2& 3a 4&' } },
  { name: 'Reggae (one drop)', bpm: 'ca 65–80 BPM', play: 74, text: 'Kick och virvel tillsammans bara på 3 – slag 1 är tomt. Hihat på alla åttondelar. Ackorden på efterslagen: alla &.',
    p: { kick: '3', snare: '3', hat: EIGHTHS, chord: '1& 2& 3& 4&' } },
  { name: 'Dansband och polka ("umpa")', bpm: 'ofta snabbt', play: 128, text: 'Bas på 1 och 3, ackord på 2 och 4. Kick tillsammans med basen.',
    p: { kick: '1 3', bass: '1 3', chord: '2 4' } },
  { name: 'Drum and bass', bpm: 'ca 160–180 BPM', play: 172, text: 'Kick på 1 och 3&. Virvel på 2 och 4. Hihat på alla åttondelar. Det som gör stilen är det höga tempot.',
    p: { kick: '1 3&', snare: '2 4', hat: EIGHTHS } },
  { name: 'Trance med offbeat-bas', bpm: 'ca 130–140 BPM', play: 136, text: 'Kick på varje slag. Basen på alla & – mellan kickarna. Hihat på alla e och a.',
    p: { kick: '1 2 3 4', bass: '1& 2& 3& 4&', hat: '1e 1a 2e 2a 3e 3a 4e 4a' } },
  { name: 'Funk', bpm: 'ca 95–115 BPM', play: 104, text: 'Kick på 1, 1& och 3&. Virvel på 2 och 4. Hihat på alla sextondelar – alla 16 rutor.',
    p: { kick: '1 1& 3&', snare: '2 4', hat: '1 1e 1& 1a 2 2e 2& 2a 3 3e 3& 3a 4 4e 4& 4a' } },
  { name: 'Lo-fi hiphop', bpm: 'ca 70–90 BPM', play: 80, text: 'Kick på 1 och 3&. Virvel på 2 och 4. Ackord på 1 och 3 – lugnt och luftigt.',
    p: { kick: '1 3&', snare: '2 4', chord: '1 3' } },
  { name: 'Marsch', bpm: 'ca 110–120 BPM', play: 116, text: 'Kick på 1 och 3. Virvel på alla fyra slagen. Bas på 1 och 3.',
    p: { kick: '1 3', snare: '1 2 3 4', bass: '1 3' } },
];

// ---- Station 4: song form ------------------------------------------------------------------
const PARTS = ['Intro', 'Vers', 'Refräng', 'Brygga', 'Outro'];
const PART_SYM = { Intro: '▷', Vers: 'V', Refräng: 'R', Brygga: 'B', Outro: '◁' };
const FORMS = [
  { f: ['Intro', 'Vers', 'Refräng', 'Vers', 'Refräng', 'Brygga', 'Refräng', 'Outro'], text: 'Intro. Sedan vers och refräng – två gånger. Därefter en brygga, en sista refräng och en outro.' },
  { f: ['Refräng', 'Vers', 'Refräng', 'Vers', 'Refräng', 'Outro'], text: 'Ingen intro – låten börjar direkt med refrängen. Sedan vers, refräng, vers, refräng och sist en outro.' },
  { f: ['Intro', 'Refräng', 'Vers', 'Refräng'], text: 'En kort version för ett klipp: intro, refräng, vers och refrängen igen.' },
  { f: ['Intro', 'Vers', 'Vers', 'Refräng', 'Brygga', 'Refräng', 'Refräng'], text: 'Intro och två verser i rad. Sedan refräng, en brygga och refrängen två gånger på slutet.' },
  { f: ['Vers', 'Vers', 'Vers', 'Vers'], text: 'En visa: fyra verser efter varandra, utan refräng.' },
  { f: ['Intro', 'Vers', 'Refräng', 'Vers', 'Refräng', 'Outro'], text: 'Intro, vers, refräng, vers, refräng och en outro.' },
  { f: ['Intro', 'Refräng', 'Vers', 'Refräng', 'Brygga', 'Refräng', 'Outro'], text: 'Intro, refräng, vers, refräng. Sedan en brygga, en sista refräng och en outro.' },
  { f: ['Vers', 'Refräng', 'Vers', 'Refräng', 'Brygga', 'Refräng'], text: 'Börja med versen. Vers och refräng två gånger, sedan brygga och en sista refräng.' },
];
const LETTER_FORMS = [
  { f: 'A B A B C B', ask: 'refrängen', ans: 'B', why: 'B kommer tillbaka flest gånger och avslutar låten – typiskt för en refräng. A kommer före varje B (versen), C bara en gång sent i låten (bryggan).' },
  { f: 'A B A B C B', ask: 'bryggan', ans: 'C', why: 'C kommer bara en gång, sent i låten, före den sista refrängen B. Så brukar en brygga ligga.' },
  { f: 'A A B A B C B B', ask: 'versen', ans: 'A', why: 'A kommer först och före refrängerna (B). Verserna har ofta samma melodi men ny text.' },
  { f: 'A A B A B C B B', ask: 'refrängen', ans: 'B', why: 'B upprepas flest gånger och står sist – två gånger på slutet. Det är refrängen.' },
  { f: 'A B A B A B', ask: 'refrängen', ans: 'B', why: 'A och B växlar. A kommer först och följs av B – versen och sedan refrängen.' },
  { f: 'B A B A B C B', ask: 'bryggan', ans: 'C', why: 'C förekommer en gång, nära slutet, mellan två refränger. Låten börjar med refrängen (B).' },
  { f: 'B A B A B C B', ask: 'versen', ans: 'A', why: 'Låten börjar med refrängen B. A kommer mellan refrängerna – det är versen.' },
];
const FORM_BPM = [60, 80, 96, 120, 128, 150];

// ---- Station 5: missions in the studio -------------------------------------------------------
// [group, text, test(beat)] – at most one mission per group in a round
const onAt = (row, list) => (b) => steps(list).every((s) => b.p[row][s]);
const count = (b, row) => b.p[row].filter(Boolean).length;
const MISSIONS = [
  ['kick', 'Kick på 1.', onAt('kick', '1')],
  ['kick', 'En synkop: kick på minst ett e, & eller a (mellan slagen).', (b) => b.p.kick.some((v, s) => v && s % 4 !== 0)],
  ['snare', 'Virvel på 2 och 4.', onAt('snare', '2 4')],
  ['snare', 'Halvtempo: virvel på 3 – och inte på 2 eller 4.', (b) => b.p.snare[8] && !b.p.snare[4] && !b.p.snare[12]],
  ['hat', 'Hihat på alla åttondelar (minst).', onAt('hat', EIGHTHS)],
  ['hat', 'Hihat i exakt 3/4 av rutorna, alltså 12 av 16.', (b) => count(b, 'hat') === 12],
  ['tempo', 'Hiphoptempo: mellan 85 och 95 BPM.', (b) => b.bpm >= 85 && b.bpm <= 95],
  ['tempo', 'Tempo där ett slag är exakt 500 ms.', (b) => b.bpm === 120],
  ['tempo', 'Tempo där en sextondel (en ruta) är exakt 125 ms.', (b) => b.bpm === 120],
  ['tempo', 'Tempo där en takt (4 slag) är exakt 3 sekunder.', (b) => b.bpm === 80],
  ['all', 'Använd alla fem raderna.', (b) => INST.every((i) => count(b, i.id) > 0)],
  ['bass', 'Basen i exakt 1/4 av rutorna (4 av 16).', (b) => count(b, 'bass') === 4],
  ['bass', 'Bas och kick på samma slag minst två gånger.', (b) => b.p.bass.filter((v, s) => v && b.p.kick[s]).length >= 2],
  ['chord', 'Ackord på efterslagen: på 2 och 4.', onAt('chord', '2 4')],
  ['chord', 'Byt till en annan ackordföljd än den första.', (b) => b.prog !== 0],
  ['space', 'En paus: minst ett slag (1, 2, 3 eller 4) där inget spelar alls.', (b) => [0, 4, 8, 12].some((s) => INST.every((i) => !b.p[i.id][s]))],
  ['share', 'Gör en delningskod av din beat.', (b) => b.shared],
];

// ---- The final quiz: [question, right, three wrong, explanation] -----------------------------
const BANK = [
  ['Vad betyder BPM?', 'Slag per minut', 'Bas per minut', 'Takter per minut', 'Beats per millisekund', 'BPM = beats per minute, alltså slag per minut. Det mäter tempot.'],
  ['Hur många ms är ett slag i 120 BPM?', '500 ms', '120 ms', '200 ms', '2 ms', '60 000 ms / 120 = 500 ms.'],
  ['Hur många ms är ett slag i 60 BPM?', '1 000 ms', '60 ms', '600 ms', '100 ms', 'Ett slag per sekund = 1 000 ms.'],
  ['Det går 400 ms mellan slagen. Vilket tempo är det?', '150 BPM', '40 BPM', '400 BPM', '100 BPM', '60 000 / 400 = 150.'],
  ['Tempot dubblas från 90 till 180 BPM. Vad händer med tiden mellan slagen?', 'Den halveras', 'Den dubblas', 'Den är samma', 'Den ökar med 90 ms', 'Tid per slag och BPM är omvänt proportionella: dubbelt tempo, halva tiden.'],
  ['Hur många sextondelar ryms i en takt i 4/4?', '16', '4', '8', '12', 'Fyra slag med fyra sextondelar i varje: 4 · 4 = 16.'],
  ['Hur stor del av en takt i 4/4 är en åttondelsnot?', '1/8', '1/4', '1/2', '1/16', 'Åtta åttondelar fyller takten, så en är 1/8.'],
  ['Vad är 1/4 + 1/8 + 1/8?', '1/2', '3/16', '1/3', '3/8', '1/8 + 1/8 = 2/8 = 1/4, och 1/4 + 1/4 = 1/2.'],
  ['Hur många åttondelar är lika långa som en halvnot?', '4', '2', '8', '16', 'En halvnot är 8 sextondelar, en åttondel 2: 8 / 2 = 4.'],
  ['När 3/4 av takten har gått – vilket slag är det?', 'Slag 4', 'Slag 3', 'Slag 2', '3&', 'Fyra slag i takten: efter 3/4 har tre slag gått, så nästa slag är 4.'],
  ['Hur räknar man sextondelarna i det första slaget?', '1 e & a', '1 2 3 4', '1 & 2 &', 'a e & 1', 'Varje slag delas i fyra: 1 e & a, 2 e & a …'],
  ['Vad kallas ett slag som hamnar mellan pulsens slag, till exempel på ett &?', 'Synkop', 'Ackord', 'Refräng', 'Takt', 'En synkop flyttar betoningen bort från slagen. Det ger driv.'],
  ['Vilket mönster brukar kallas "fyra på golvet"?', 'Kick på varje slag', 'Virvel på varje slag', 'Hihat på alla sextondelar', 'Kick bara på 1', 'Kicken på 1, 2, 3 och 4 – typiskt för house och disco.'],
  ['I ett vanligt rock- och popkomp ligger virveln på …', '2 och 4', '1 och 3', 'alla &', 'bara 1', 'Bas- eller kicktrumman på 1 och 3, virveln på 2 och 4 – efterslagen.'],
  ['Vad kännetecknar ofta trap?', 'Virvel på 3 och snabba hihat-rullar', 'Kick på alla sextondelar', 'Inga trummor alls', 'Virvel på alla slag', 'Tempot är högt men virveln på 3 ger en halvtempokänsla. Hihatarna rullar.'],
  ['Vilken del av en låt brukar upprepas med samma text?', 'Refrängen', 'Versen', 'Introt', 'Bryggan', 'Verserna byter ofta text, refrängen kommer tillbaka likadan.'],
  ['Vad är en brygga i en låt?', 'En del som skiljer sig och oftast kommer en gång, före sista refrängen', 'Samma sak som introt', 'Låtens första vers', 'När alla instrument tystnar för gott', 'Bryggan ger omväxling innan låten går tillbaka till refrängen.'],
  ['En låt har formen A B A B C B. Vilken bokstav är troligen refrängen?', 'B', 'A', 'C', 'Ingen', 'B kommer tillbaka flest gånger och avslutar låten.'],
  ['Varje del i en låt är 8 takter i 4/4 och tempot är 120 BPM. Hur lång är en del?', '16 sekunder', '8 sekunder', '32 sekunder', '4 sekunder', '8 takter · 4 slag = 32 slag. 32 · 0,5 s = 16 s.'],
  ['Hur många slag är 30 sekunder i 100 BPM?', '50', '30', '100', '300', '100 slag per minut, en halv minut ger 50 slag.'],
  ['Vad gör en stegsekvenserare (step sequencer)?', 'Spelar ett mönster av rutor om och om igen i ett tempo', 'Spelar in din röst', 'Stämmer en gitarr', 'Skriver noter på papper', 'Varje ruta är ett steg i takten; en markerad ruta spelas när spelhuvudet kommer dit.'],
  ['Vad kallas ett mönster som upprepas om och om igen i ett beat?', 'Loop', 'Brygga', 'Ackord', 'Outro', 'En loop är en bit – ofta en eller några takter – som spelas i ring.'],
  ['Vilket instrument ger oftast det låga "dunket" på 1:an?', 'Kick (bastrumma)', 'Hihat', 'Virvel', 'Ackord', 'Kicken är den djupa trumman. Hihaten är den ljusa, korta.'],
  ['Basen spelar på alla & mellan kickarna i 4/4. Hur många basslag blir det per takt?', '4', '8', '2', '16', '1& 2& 3& 4& – fyra efterslag.'],
  ['En sextondel i 120 BPM är 125 ms. Hur lång är en åttondel?', '250 ms', '62,5 ms', '125 ms', '500 ms', 'En åttondel är två sextondelar: 2 · 125 = 250 ms.'],
  ['Vad är reggaetons typiska virvelrytm kallad?', 'Dembow', 'One drop', 'Fyra på golvet', 'Shuffle', 'Dembow: 1a, 2&, 3a, 4& – över en kick på varje slag.'],
];
