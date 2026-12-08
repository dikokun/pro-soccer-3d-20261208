/* Menu flow (3 setup steps), keyboard input, HUD, radar, commentary
   ticker, pause / tactics / halftime panels and the shootout UI.
   Two UI languages: Indonesian (default) and English. */
'use strict';

const STR = {
  id: {
    offline: 'SIAP OFFLINE', heroChip: 'EDISI KONSOL • 100% OFFLINE • 11 VS 11 WEBGL 3D',
    heroSub: 'Rasakan atmosfer sepak bola konsol 100% offline langsung di browser. Pilih klub top Eropa atau tim nasional favorit, atur formasi & susunan pemain, pilih stadion megah, dan menangkan pertandingan!',
    playNow: 'MAIN SEKARANG (KICK-OFF)', pensFast: 'ADU PENALTI CEPAT', guide: 'PANDUAN KONTROL',
    hintPass: 'Umpan / Ganti (K/X)', hintShoot: 'Tembak (J/Spasi)', hintSprint: 'Lari Cepat (Shift)',
    step: 'Langkah', of: 'dari', pickTeams: 'PILIH TIM BERTANDING', back: 'Kembali',
    toStadium: 'Lanjut: Stadion', homeSide: 'TUAN RUMAH', awaySide: 'TIM TAMU',
    clubs: 'KLUB', nations: 'NEGARA', pickStadium: 'PILIH STADION & PENGATURAN',
    toLineup: 'Lanjut: Taktik & Formasi', arenaNote: 'ARENA PERTANDINGAN 3D',
    matchSettings: 'PENGATURAN PERTANDINGAN', weather: 'Waktu & Cuaca', duration: 'Durasi Per Babak',
    difficulty: 'Tingkat Kesulitan AI', camera: 'Sudut Kamera 3D',
    lineupTitle: 'FORMASI & SUSUNAN PEMAIN', preMatch: 'Persiapan Pra-Pertandingan',
    kickoff: 'MULAI KICK-OFF!', pickFormation: 'Pilih Formasi', mentality: 'Mentalitas Tim',
    lineupTip: 'Klik pemain di lapangan lalu pemain lain untuk menukar posisi, atau klik pemain cadangan untuk pergantian pemain.',
    bench: 'PEMAIN CADANGAN', clickSwap: 'Klik pemain untuk tukar',
    guideTitle: 'PANDUAN KONTROL KONSOL',
    gMove: 'Gerak & Arah', gMoveD: 'menggiring bola & mengarahkan umpan/tembakan.',
    gSprint: 'Lari Cepat (Sprint)', gSprintD: 'berlari lebih cepat (menguras stamina).',
    gPass: 'Umpan / Ganti Pemain', gPassD: 'umpan datar ke rekan yang bebas; saat bertahan menjadi tekel.',
    gShoot: 'Tembak / Sapu', gShootD: 'tahan untuk mengisi Power Bar, lepas untuk menembak keras!',
    gThrough: 'Terobosan / Tekel', gThroughD: 'umpan terobosan ke ruang kosong di depan rekan.',
    gLob: 'Umpan Lambung / Ganti', gLobD: 'umpan melambung jauh melewati lawan.',
    gSwitch: 'Ganti Pemain', gSwitchD: 'pindah kontrol ke pemain terdekat dengan bola.',
    gPause: 'Jeda', gPauseD: 'buka menu jeda: taktik, pergantian, kamera, bahasa.',
    gotIt: 'MENGERTI', shotPower: 'KEKUATAN TEMBAKAN',
    hPass: 'Umpan', hShoot: 'Tembak', hThrough: 'Terobosan', hLob: 'Lambung', hSprint: 'Lari', hSwitch: 'Ganti',
    pause: 'Jeda', htTip: 'Tukar posisi / buat pergantian pemain dari menu jeda babak kedua.',
    secondHalf: 'LANJUT BABAK 2 ▶', paused: 'PERTANDINGAN DIJEDA', resume: 'LANJUTKAN PERTANDINGAN',
    tactics: 'TAKTIK & PERGANTIAN PEMAIN', cameraBtn: 'GANTI SUDUT KAMERA', langBtn: 'Bahasa',
    restart: 'ULANGI PERTANDINGAN', quit: 'KELUAR KE MENU UTAMA',
    onPitch: 'DI LAPANGAN (klik untuk pilih)', done: 'SELESAI',
    shootout: 'ADU PENALTI', left: 'KIRI', center: 'TENGAH', right: 'KANAN',
    rematch: 'MAIN LAGI', toMenu: 'MENU UTAMA', pensDecide: 'TENTUKAN LEWAT ADU PENALTI',
    playAgain: 'MAIN LAGI', fullTime: 'FULL TIME', jersey: 'Jersey: Utama',
    picked: '✓ Stadion Terpilih', clickPick: 'Klik untuk pilih', fans: 'penonton',
    yourTurn: 'Giliran menendang', diveTurn: 'Arah lompatan kiper',
    pensPromptKick: '{team} — {p} bersiap. Pilih arah tembakan!',
    pensPromptDive: '{p} ({team}) menendang — pilih arah lompatan kipermu!',
    pensGoal: 'GOOOL!', pensSaved: 'DITEPIS KIPER!', pensMissed: 'MELEBAR!',
    pensWin: '{team} MENANG ADU PENALTI!',
    sayKickoff: 'Kick-off! {home} memulai pertandingan di {stadium}.',
    sayGoal: 'GOOOL! {p} mencetak gol untuk {team}!',
    sayChance: 'Peluang emas! {p} melepaskan tembakan keras!',
    saySave: 'Penyelamatan gemilang dari {p}!',
    saySub: 'Pergantian pemain: {inn} masuk, {out} keluar.',
    draw: 'HONOURS EVEN — SERI', winHome: '{team} MENANG!', winAway: '{team} MEMBAWA PULANG KEMENANGAN',
  },
  en: {
    offline: 'OFFLINE READY', heroChip: 'CONSOLE EDITION • 100% OFFLINE • 11 VS 11 WEBGL 3D',
    heroSub: 'Feel console football, 100% offline, right in your browser. Pick a top European club or your favourite national team, set the formation & lineup, choose a grand stadium, and win the match!',
    playNow: 'PLAY NOW (KICK-OFF)', pensFast: 'QUICK PENALTY SHOOTOUT', guide: 'CONTROLS GUIDE',
    hintPass: 'Pass / Switch (K/X)', hintShoot: 'Shoot (J/Space)', hintSprint: 'Sprint (Shift)',
    step: 'Step', of: 'of', pickTeams: 'PICK THE TEAMS', back: 'Back',
    toStadium: 'Next: Stadium', homeSide: 'HOME', awaySide: 'AWAY TEAM',
    clubs: 'CLUBS', nations: 'NATIONS', pickStadium: 'PICK STADIUM & SETTINGS',
    toLineup: 'Next: Tactics & Formation', arenaNote: '3D MATCH ARENA',
    matchSettings: 'MATCH SETTINGS', weather: 'Time & Weather', duration: 'Half Length',
    difficulty: 'AI Difficulty', camera: '3D Camera Angle',
    lineupTitle: 'FORMATION & LINEUP', preMatch: 'Pre-Match Preparation',
    kickoff: 'START KICK-OFF!', pickFormation: 'Pick Formation', mentality: 'Team Mentality',
    lineupTip: 'Click a player on the pitch then another to swap positions, or click a substitute to make a change.',
    bench: 'SUBSTITUTES', clickSwap: 'Click a player to swap',
    guideTitle: 'CONSOLE CONTROLS GUIDE',
    gMove: 'Move & Aim', gMoveD: 'dribble the ball & aim passes and shots.',
    gSprint: 'Sprint', gSprintD: 'run faster (drains stamina).',
    gPass: 'Pass / Switch Player', gPassD: 'flat pass to a free team-mate; a tackle when defending.',
    gShoot: 'Shoot / Clear', gShootD: 'hold to fill the Power Bar, release to strike it hard!',
    gThrough: 'Through Ball / Tackle', gThroughD: 'a through pass into space ahead of a team-mate.',
    gLob: 'Lob Pass / Switch', gLobD: 'a long lofted pass over the defence.',
    gSwitch: 'Switch Player', gSwitchD: 'switch control to the man nearest the ball.',
    gPause: 'Pause', gPauseD: 'open the pause menu: tactics, subs, camera, language.',
    gotIt: 'GOT IT', shotPower: 'SHOT POWER',
    hPass: 'Pass', hShoot: 'Shoot', hThrough: 'Through', hLob: 'Lob', hSprint: 'Sprint', hSwitch: 'Switch',
    pause: 'Pause', htTip: 'Swap positions / make substitutions from the second-half pause menu.',
    secondHalf: 'START SECOND HALF ▶', paused: 'MATCH PAUSED', resume: 'RESUME MATCH',
    tactics: 'TACTICS & SUBSTITUTIONS', cameraBtn: 'CHANGE CAMERA ANGLE', langBtn: 'Language',
    restart: 'RESTART MATCH', quit: 'QUIT TO MAIN MENU',
    onPitch: 'ON THE PITCH (click to pick)', done: 'DONE',
    shootout: 'PENALTY SHOOTOUT', left: 'LEFT', center: 'CENTER', right: 'RIGHT',
    rematch: 'PLAY AGAIN', toMenu: 'MAIN MENU', pensDecide: 'SETTLE IT ON PENALTIES',
    playAgain: 'PLAY AGAIN', fullTime: 'FULL TIME', jersey: 'Jersey: Home',
    picked: '✓ Stadium Selected', clickPick: 'Click to select', fans: 'fans',
    yourTurn: 'Your kick', diveTurn: 'Keeper dive',
    pensPromptKick: '{team} — {p} steps up. Pick your corner!',
    pensPromptDive: '{p} ({team}) shoots — pick your keeper\'s dive!',
    pensGoal: 'GOAL!', pensSaved: 'SAVED BY THE KEEPER!', pensMissed: 'WIDE!',
    pensWin: '{team} WIN THE SHOOTOUT!',
    sayKickoff: 'Kick-off! {home} get the match under way at {stadium}.',
    sayGoal: 'GOAL! {p} scores for {team}!',
    sayChance: 'Big chance! {p} lets fly!',
    saySave: 'A brilliant save from {p}!',
    saySub: 'Substitution: {inn} comes on, {out} goes off.',
    draw: 'HONOURS EVEN — A DRAW', winHome: '{team} WIN THE MATCH!', winAway: '{team} TAKE THE WIN',
  },
};

const SEL = {
  home: { kind: 'nation', idx: 0 },
  away: { kind: 'nation', idx: 2 },
  formation: '4-3-3', tactic: 'Balanced',
  stadium: 0, weather: 'night', perHalf: 180, difficulty: 'pro', camera: 'tv',
  lang: 'id', xiState: null, selDot: -1,
};

const $ = id => document.getElementById(id);
function t(key) { return (STR[SEL.lang] || STR.id)[key] || STR.id[key] || key; }
function fill(tpl, vars) { return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); }

const WEATHER_LABEL = {
  day: { id: '☀ Siang Cerah', en: '☀ Clear Day' }, sunset: { id: '🌇 Sore Senja', en: '🌇 Sunset' },
  night: { id: '🌙 Malam Sorot', en: '🌙 Floodlit Night' }, rain: { id: '🌧 Hujan Deras', en: '🌧 Heavy Rain' },
};
const DIFF_LABEL = { rookie: { id: 'Pemula', en: 'Rookie' }, pro: { id: 'Profesional', en: 'Professional' }, legend: { id: 'Legenda', en: 'Legend' } };
const CAM_LABEL = { tv: { id: 'Siaran TV', en: 'TV Broadcast' }, dynamic: { id: 'Dinamis', en: 'Dynamic' }, close: { id: 'Pro Close', en: 'Pro Close' } };
const TACTIC_LABEL = {
  Balanced: { id: ['Seimbang', 'Transisi menyerang & bertahan stabil'], en: ['Balanced', 'Stable in attack and defence'] },
  Attacking: { id: ['Menyerang', 'Tekanan tinggi, banyak pemain naik'], en: ['Attacking', 'High press, numbers forward'] },
  Defensive: { id: ['Bertahan', 'Garis pertahanan rapat, serangan balik'], en: ['Defensive', 'Compact lines, counter-attack'] },
  Possession: { id: ['Penguasaan', 'Tempo pelan, umpan-umpan pendek'], en: ['Possession', 'Slow tempo, short passing'] },
};

function teamList(kind) { return kind === 'club' ? CLUBS : NATIONS; }
function pickedTeam(side) { const s = SEL[side]; return teamList(s.kind)[s.idx]; }

function showScreen(id) {
  for (const s of ['screen-menu', 'screen-teams', 'screen-stadium', 'screen-lineup', 'screen-match', 'screen-result'])
    $(s).classList.toggle('hidden', s !== id);
}

function applyI18n() {
  document.querySelectorAll('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  $('lang-id').classList.toggle('active', SEL.lang === 'id');
  $('lang-en').classList.toggle('active', SEL.lang === 'en');
  $('lang-name').textContent = SEL.lang === 'id' ? 'Indonesia (ID)' : 'English (EN)';
  $('camera-name').textContent = CAM_LABEL[SEL.camera][SEL.lang];
  renderAllSetup();
}

/* ---------------- step 1: teams ---------------- */

function crestHTML(team) {
  return `<div class="crest-shield" style="background:linear-gradient(180deg, ${team.main}, ${team.trim})"><span>${team.code}</span></div>`;
}

function renderGrid(side) {
  const grid = $('grid-' + side);
  grid.innerHTML = '';
  teamList(SEL[side].kind).forEach((tm, i) => {
    const b = document.createElement('button');
    b.className = 'team-pick' + (i === SEL[side].idx ? ' picked' : '');
    b.innerHTML = `${crestHTML(tm)}<span class="tp-name">${tm.name}<small>OVR ${teamOVR(tm)}</small></span>`;
    b.onclick = () => { SEL[side].idx = i; renderGrid(side); renderCard(side); if (side === 'home') resetXI(); };
    grid.appendChild(b);
  });
}

function renderCard(side) {
  const tm = pickedTeam(side);
  $('crest-' + side).innerHTML = crestHTML(tm);
  $('name-' + side).textContent = tm.name;
  $('pick-name-' + side).textContent = tm.name;
  $('ratings-' + side).innerHTML =
    `<span>ATT <b>${tm.att}</b></span><span>MID <b>${tm.mid}</b></span><span>DEF <b>${tm.def}</b></span><span class="jr">${t('jersey')}</span>`;
  $('ovr-' + side).innerHTML = `<small>OVR</small>${teamOVR(tm)}`;
}

/* ---------------- step 2: stadium + settings ---------------- */

function renderStadiums() {
  const grid = $('stadium-grid');
  grid.innerHTML = '';
  STADIUMS.forEach((st, i) => {
    const b = document.createElement('button');
    b.className = 'stadium-card' + (i === SEL.stadium ? ' picked' : '');
    b.innerHTML = `<div class="st-top"><span class="st-city">${st.city}</span><span class="st-cap">👥 ${st.cap}</span></div>
      <div class="st-name">${st.name}</div><div class="st-desc">${st.desc[SEL.lang]}</div>
      <div class="st-state">${i === SEL.stadium ? t('picked') : t('clickPick')}</div>`;
    b.onclick = () => { SEL.stadium = i; renderStadiums(); };
    grid.appendChild(b);
  });
}

function renderChips(elId, values, current, onPick, labelFn) {
  const el = $(elId);
  el.innerHTML = '';
  for (const v of values) {
    const b = document.createElement('button');
    b.className = 'chip' + (v === current ? ' active' : '');
    b.textContent = labelFn ? labelFn(v) : v;
    b.onclick = () => onPick(v);
    el.appendChild(b);
  }
}

function renderSettings() {
  renderChips('weather-row', Object.keys(WEATHERS), SEL.weather,
    v => { SEL.weather = v; renderSettings(); }, v => WEATHER_LABEL[v][SEL.lang]);
  renderChips('duration-row', [120, 180, 300], SEL.perHalf,
    v => { SEL.perHalf = v; renderSettings(); }, v => (v / 60) + (SEL.lang === 'id' ? ' Menit' : ' Min'));
  renderChips('difficulty-row', Object.keys(DIFFICULTIES), SEL.difficulty,
    v => { SEL.difficulty = v; renderSettings(); }, v => DIFF_LABEL[v][SEL.lang]);
  renderChips('camera-row', CAMERAS, SEL.camera,
    v => { SEL.camera = v; renderSettings(); }, v => CAM_LABEL[v][SEL.lang]);
}

/* ---------------- step 3: lineup ---------------- */

function resetXI() {
  SEL.xiState = pickXI(pickedTeam('home'), SEL.formation);
  SEL.selDot = -1;
  renderLineup();
}

function renderLineup() {
  const home = pickedTeam('home');
  const squad = buildSquad(home);
  $('crest-lineup').innerHTML = crestHTML(home);
  $('name-lineup').textContent = home.name;
  $('formation-name').textContent = SEL.formation;
  $('ratings-lineup').innerHTML =
    `<span>ATT <b>${home.att}</b></span><span>MID <b>${home.mid}</b></span><span>DEF <b>${home.def}</b></span>`;
  renderChips('formation-row', Object.keys(FORMATIONS), SEL.formation,
    v => { SEL.formation = v; resetXI(); });
  // mentality list with descriptions
  const tr = $('tactic-row');
  tr.innerHTML = '';
  for (const key of Object.keys(TACTICS)) {
    const [label, desc] = TACTIC_LABEL[key][SEL.lang];
    const b = document.createElement('button');
    b.className = 'tactic-pick' + (key === SEL.tactic ? ' active' : '');
    b.innerHTML = `<b>${label}</b><small>${desc}</small>`;
    b.onclick = () => { SEL.tactic = key; renderLineup(); };
    tr.appendChild(b);
  }
  // pitch dots
  const pitch = $('lineup-pitch');
  pitch.innerHTML = '<div class="lp-line mid"></div><div class="lp-circle"></div><div class="lp-box top"></div><div class="lp-box bot"></div>';
  const spots = FORMATIONS[SEL.formation];
  SEL.xiState.xi.forEach((si, slot) => {
    const sp = squad[si];
    const [fx, fy] = spots[slot];
    const d = document.createElement('button');
    d.className = 'lp-dot' + (SEL.selDot === slot ? ' selected' : '');
    d.style.top = Math.min(93, (1 - fx) * 100) + '%';
    d.style.left = (fy * 100) + '%';
    d.innerHTML = `<span class="lp-no" style="background:${home.main};color:${home.main === '#f5f6fa' || home.main === '#f7f7f7' || home.main === '#f2f2f2' || home.main === '#e8e8e8' || home.main === '#ffdf00' ? '#111' : '#fff'}">${sp.no}</span><span class="lp-name">${sp.name} <b>${sp.ovr}</b></span>`;
    d.onclick = () => {
      if (SEL.selDot < 0) { SEL.selDot = slot; renderLineup(); return; }
      if (SEL.selDot === slot) { SEL.selDot = -1; renderLineup(); return; }
      const xi = SEL.xiState.xi;
      [xi[SEL.selDot], xi[slot]] = [xi[slot], xi[SEL.selDot]];
      SEL.selDot = -1; renderLineup();
    };
    pitch.appendChild(d);
  });
  // bench
  const bl = $('bench-list');
  bl.innerHTML = '';
  SEL.xiState.bench.forEach((si, bi) => {
    const sp = squad[si];
    const b = document.createElement('button');
    b.className = 'bench-row';
    b.innerHTML = `<span class="bench-no">${sp.no}</span><span class="bench-name">${sp.name}<small>${sp.pos} • ${SEL.lang === 'id' ? 'Cadangan' : 'Sub'}</small></span><span class="bench-ovr">${sp.ovr}</span>`;
    b.onclick = () => {
      if (SEL.selDot < 0) return;
      const xi = SEL.xiState.xi, bench = SEL.xiState.bench;
      const outSi = xi[SEL.selDot];
      xi[SEL.selDot] = si; bench[bi] = outSi;
      SEL.selDot = -1; renderLineup();
    };
    bl.appendChild(b);
  });
}

function renderAllSetup() {
  for (const side of ['home', 'away']) { renderGrid(side); renderCard(side); }
  renderStadiums(); renderSettings();
  if (SEL.xiState) renderLineup();
}

/* ---------------- flow ---------------- */

function initMenu() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.onclick = () => {
      const side = tab.dataset.side;
      SEL[side].kind = tab.dataset.kind; SEL[side].idx = 0;
      document.querySelectorAll(`.tab[data-side="${side}"]`)
        .forEach(x => x.classList.toggle('active', x === tab));
      renderGrid(side); renderCard(side);
      if (side === 'home') resetXI();
    };
  });
  $('lang-id').onclick = () => { SEL.lang = 'id'; applyI18n(); };
  $('lang-en').onclick = () => { SEL.lang = 'en'; applyI18n(); };
  $('btn-play').onclick = () => { audioUnlock(); showScreen('screen-teams'); };
  $('btn-pens').onclick = () => { audioUnlock(); startShootoutFlow(); };
  $('btn-guide').onclick = () => $('guide-modal').classList.remove('hidden');
  $('btn-guide-close').onclick = () => $('guide-modal').classList.add('hidden');
  $('btn-teams-back').onclick = () => showScreen('screen-menu');
  $('btn-to-stadium').onclick = () => showScreen('screen-stadium');
  $('btn-stadium-back').onclick = () => showScreen('screen-teams');
  $('btn-to-lineup').onclick = () => { resetXI(); showScreen('screen-lineup'); };
  $('btn-lineup-back').onclick = () => showScreen('screen-stadium');
  $('btn-kickoff').onclick = () => startGameFromMenu();
  resetXI();
  applyI18n();
}

function startGameFromMenu() {
  audioUnlock(); whistle(1);
  const home = pickedTeam('home'), away = pickedTeam('away');
  showScreen('screen-match');
  $('shoot-ui').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('sb-home-code').textContent = home.code;
  $('sb-away-code').textContent = away.code;
  $('sb-home-chip').style.background = home.main;
  $('sb-away-chip').style.background = away.main;
  SCENE.stadium = SEL.stadium; SCENE.weather = SEL.weather; SCENE.camera = SEL.camera;
  startMatch(home, away, {
    formation: SEL.formation, tactic: SEL.tactic,
    lengthSec: SEL.perHalf * 2, difficulty: SEL.difficulty,
    homeXI: { xi: [...SEL.xiState.xi], bench: [...SEL.xiState.bench] },
  });
  MATCH.paused = false; MATCH.htHold = true;
  beginRender();
}

/* ---------------- input ---------------- */

const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
};
window.addEventListener('keydown', e => {
  if (SHOOT.active) { shootKey(e); return; }
  if (KEYMAP[e.code]) { INPUT[KEYMAP[e.code]] = 1; e.preventDefault(); }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') INPUT.sprint = 1;
  if ((e.code === 'KeyK' || e.code === 'KeyX') && !e.repeat) INPUT.pass = true;
  if ((e.code === 'KeyL' || e.code === 'KeyC') && !e.repeat) INPUT.through = true;
  if (e.code === 'KeyU' && !e.repeat) INPUT.lob = true;
  if ((e.code === 'KeyJ' || e.code === 'Space') && !e.repeat) { INPUT.shootHeld = true; if (e.code === 'Space') e.preventDefault(); }
  if ((e.code === 'KeyQ' || e.code === 'KeyE') && !e.repeat) INPUT.switchP = true;
  if ((e.code === 'Escape' || e.code === 'KeyP') && !$('screen-match').classList.contains('hidden')) togglePause();
});
window.addEventListener('keyup', e => {
  if (KEYMAP[e.code]) INPUT[KEYMAP[e.code]] = 0;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') INPUT.sprint = 0;
  if ((e.code === 'KeyJ' || e.code === 'Space') && INPUT.shootHeld) { INPUT.shootHeld = false; INPUT.shootReleased = true; }
});

function togglePause() {
  if (SHOOT.active) return;
  MATCH.paused = !MATCH.paused;
  $('pause-menu').classList.toggle('hidden', !MATCH.paused);
  if (!MATCH.paused) $('tactics-panel').classList.add('hidden');
}

/* ---------------- HUD + commentary ---------------- */

function fmtClock(min) {
  const total = Math.floor(min * 60);
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

function showBanner(title, sub, ms) {
  $('banner-title').textContent = title;
  $('banner-sub').textContent = sub || '';
  $('banner').classList.remove('hidden');
  clearTimeout(showBanner.t);
  showBanner.t = setTimeout(() => $('banner').classList.add('hidden'), ms || 3000);
}

let tickerTimer = null;
function sayLine(text) {
  const el = $('ticker');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(tickerTimer);
  tickerTimer = setTimeout(() => el.classList.add('hidden'), 4200);
}

function wireSay() {
  MATCH.say = (key, d) => {
    const teamName = d.team !== undefined ? (d.team === 0 ? MATCH.homeTeam.name : MATCH.awayTeam.name) : '';
    if (key === 'kickoff') sayLine(fill(t('sayKickoff'), { home: MATCH.homeTeam.name, stadium: STADIUMS[SEL.stadium].name }));
    else if (key === 'goal') sayLine(fill(t('sayGoal'), { p: d.p ? d.p.name : '', team: teamName }));
    else if (key === 'chance') sayLine(fill(t('sayChance'), { p: d.p ? d.p.name : '' }));
    else if (key === 'save') sayLine(fill(t('saySave'), { p: d.p ? d.p.name : '' }));
    else if (key === 'sub') sayLine(fill(t('saySub'), { inn: d.in.name, out: d.out.name }));
  };
}

function drawRadar() {
  const cv = $('radar');
  if (!cv || !MATCH.ball) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  ctx.fillStyle = 'rgba(6,26,14,.88)';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1;
  ctx.strokeRect(7, 7, W - 14, H - 14);
  ctx.beginPath(); ctx.moveTo(W / 2, 7); ctx.lineTo(W / 2, H - 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 13, 0, Math.PI * 2); ctx.stroke();
  const px = x => 7 + (x + PITCH_L / 2) / PITCH_L * (W - 14);
  const pz = z => 7 + (z + PITCH_W / 2) / PITCH_W * (H - 14);
  for (const p of MATCH.players) {
    ctx.beginPath();
    ctx.fillStyle = p.team === 0 ? MATCH.homeTeam.main : MATCH.awayTeam.main;
    ctx.arc(px(p.x), pz(p.z), p === MATCH.controlled ? 3.4 : 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (p === MATCH.controlled) { ctx.strokeStyle = '#fff'; ctx.stroke(); }
  }
  ctx.beginPath(); ctx.fillStyle = '#fff';
  ctx.arc(px(MATCH.ball.x), pz(MATCH.ball.z), 2.2, 0, Math.PI * 2); ctx.fill();
}

function refreshHUD() {
  if (SHOOT.active) return;
  $('sb-home-score').textContent = MATCH.score[0];
  $('sb-away-score').textContent = MATCH.score[1];
  $('sb-clock').textContent = fmtClock(MATCH.clockMin);
  $('sb-half').textContent = MATCH.half === 1 ? '1ST' : '2ND';
  const p = MATCH.controlled;
  if (p) {
    $('tag-no').textContent = p.no;
    $('tag-name').textContent = p.name.toUpperCase();
    $('tag-sub').textContent = `${p.pos} • OVR ${p.ovr}`;
    $('tag-stamina').style.width = Math.round(p.stamina * 100) + '%';
    $('tag-stamina').style.background = p.stamina < .6 ? '#ffb02e' : '#37e08b';
    $('tag-stamina-pct').textContent = Math.round(p.stamina * 100) + '%';
  }
  $('tag-power').style.width = Math.round((MATCH.charging ? MATCH.charge : 0) * 100) + '%';
  drawRadar();
}

function wireMatchEvents() {
  MATCH.onGoal = (team, scorer) => {
    showBanner('GOAL!', `${scorer ? scorer.name : ''} · ${Math.floor(MATCH.clockMin) + 1}'`, 3200);
  };
  MATCH.onHalf = () => {
    $('ht-score').textContent = `${MATCH.homeTeam.code} ${MATCH.score[0]} - ${MATCH.score[1]} ${MATCH.awayTeam.code}`;
    const poss = MATCH.possTicks, tot = (poss[0] + poss[1]) || 1;
    $('ht-stats').innerHTML =
      `<span>POSSESSION<b>${Math.round(poss[0] / tot * 100)}% - ${Math.round(poss[1] / tot * 100)}%</b></span>` +
      `<span>SHOTS<b>${MATCH.shots[0]} - ${MATCH.shots[1]}</b></span>`;
    $('ht-panel').classList.remove('hidden');
  };
  MATCH.onEnd = () => showResult();
}

/* ---------------- pause / tactics ---------------- */

let tpOutSel = null;
function renderTacticsPanel() {
  renderChips('tp-formations', Object.keys(FORMATIONS), MATCH.formation,
    v => { applyFormation(0, v); renderTacticsPanel(); });
  renderChips('tp-tactics', Object.keys(TACTICS), MATCH.tactic,
    v => { MATCH.tactic = v; renderTacticsPanel(); }, v => TACTIC_LABEL[v][SEL.lang][0]);
  const out = $('tp-out');
  out.innerHTML = '';
  for (const p of MATCH.players.filter(x => x.team === 0)) {
    const b = document.createElement('button');
    b.className = 'sub-row' + (tpOutSel === p ? ' selected' : '');
    b.innerHTML = `<span class="bench-no">${p.no}</span><span class="bench-name">${p.name}<small>${p.pos} • ${Math.round(p.stamina * 100)}%</small></span><span class="bench-ovr">${p.ovr}</span>`;
    b.onclick = () => { tpOutSel = p; renderTacticsPanel(); };
    out.appendChild(b);
  }
  const inn = $('tp-in');
  inn.innerHTML = '';
  for (const p of MATCH.bench[0]) {
    const b = document.createElement('button');
    b.className = 'sub-row';
    b.innerHTML = `<span class="bench-no">${p.no}</span><span class="bench-name">${p.name}<small>${p.pos}</small></span><span class="bench-ovr">${p.ovr}</span>`;
    b.onclick = () => { if (tpOutSel) { makeSub(0, tpOutSel, p); tpOutSel = null; renderTacticsPanel(); } };
    inn.appendChild(b);
  }
}

function wirePauseMenu() {
  $('btn-pause').onclick = togglePause;
  $('btn-resume').onclick = togglePause;
  $('btn-tactics').onclick = () => { renderTacticsPanel(); $('pause-menu').classList.add('hidden'); $('tactics-panel').classList.remove('hidden'); };
  $('btn-tactics-close').onclick = () => { $('tactics-panel').classList.add('hidden'); if (MATCH.paused) $('pause-menu').classList.remove('hidden'); };
  $('btn-camera').onclick = () => {
    const i = CAMERAS.indexOf(SEL.camera);
    SEL.camera = CAMERAS[(i + 1) % CAMERAS.length];
    SCENE.camera = SEL.camera;
    $('camera-name').textContent = CAM_LABEL[SEL.camera][SEL.lang];
  };
  $('btn-lang').onclick = () => { SEL.lang = SEL.lang === 'id' ? 'en' : 'id'; applyI18n(); };
  $('btn-restart').onclick = () => { $('pause-menu').classList.add('hidden'); MATCH.paused = false; startGameFromMenu(); };
  $('btn-quit').onclick = () => {
    MATCH.paused = false;
    $('pause-menu').classList.add('hidden');
    $('screen-match').classList.add('hidden');
    showScreen('screen-menu');
    cancelAnimationFrame(rafId);
  };
  $('btn-ht-continue').onclick = () => {
    $('ht-panel').classList.add('hidden');
    MATCH.htResume = true;
    MATCH.stateT = 0.05;
  };
}

/* ---------------- result ---------------- */

function showResult() {
  const [h, a] = MATCH.score;
  showScreen('screen-result');
  $('rs-home-chip').style.background = MATCH.homeTeam.main;
  $('rs-away-chip').style.background = MATCH.awayTeam.main;
  $('rs-home-name').textContent = MATCH.homeTeam.name;
  $('rs-away-name').textContent = MATCH.awayTeam.name;
  $('rs-home-score').textContent = h;
  $('rs-away-score').textContent = a;
  $('result-verdict').textContent =
    h > a ? fill(t('winHome'), { team: MATCH.homeTeam.name.toUpperCase() }) :
    a > h ? fill(t('winAway'), { team: MATCH.awayTeam.name.toUpperCase() }) : t('draw');
  const list = $('scorer-list');
  list.innerHTML = '';
  for (const s of MATCH.scorers) {
    const li = document.createElement('li');
    li.textContent = `⚽ ${s.name} ${s.min}' (${s.team === 0 ? MATCH.homeTeam.code : MATCH.awayTeam.code})`;
    list.appendChild(li);
  }
  const poss = MATCH.possTicks, tot = (poss[0] + poss[1]) || 1;
  $('result-stats').innerHTML =
    `<span>POSSESSION<b>${Math.round(poss[0] / tot * 100)}% - ${Math.round(poss[1] / tot * 100)}%</b></span>` +
    `<span>SHOTS<b>${MATCH.shots[0]} - ${MATCH.shots[1]}</b></span>` +
    `<span>ON TARGET<b>${MATCH.onTarget[0]} - ${MATCH.onTarget[1]}</b></span>`;
  $('btn-pens-ft').classList.toggle('hidden', !MATCH.drew);
  $('btn-again').onclick = () => startGameFromMenu();
  $('btn-menu').onclick = () => showScreen('screen-menu');
  $('btn-pens-ft').onclick = () => startShootoutFlow();
}

/* ---------------- shootout ---------------- */

function startShootoutFlow() {
  audioUnlock();
  showScreen('screen-match');
  $('hud').classList.add('hidden');
  $('shoot-ui').classList.remove('hidden');
  $('shoot-done').classList.add('hidden');
  $('pause-menu').classList.add('hidden');
  $('ht-panel').classList.add('hidden');
  SCENE.stadium = SEL.stadium; SCENE.weather = SEL.weather; SCENE.camera = 'tv';
  startShootout(pickedTeam('home'), pickedTeam('away'));
  MATCH.paused = false;
  beginRender();
  refreshShootUI();
}

function shootDots(team) {
  const res = SHOOT.results[team];
  let html = '';
  const n = Math.max(5, res.length);
  for (let i = 0; i < n; i++) {
    const cls = i < res.length ? (res[i] ? 'dot goal' : 'dot miss') : 'dot';
    html += `<span class="${cls}"></span>`;
  }
  return html;
}

function refreshShootUI() {
  $('shoot-dots').innerHTML =
    `<div class="dots-row"><span class="dots-team">${SHOOT.homeTeam.code}</span>${shootDots(0)}</div>` +
    `<div class="dots-row"><span class="dots-team">${SHOOT.awayTeam.code}</span>${shootDots(1)}</div>`;
  $('shoot-score').textContent = `${SHOOT.score[0]} - ${SHOOT.score[1]}`;
  const k = SHOOT.kicker;
  if (SHOOT.phase === 'aim' && k) {
    $('shoot-prompt').textContent = SHOOT.turn === 0
      ? fill(t('pensPromptKick'), { team: SHOOT.homeTeam.name, p: k.name })
      : fill(t('pensPromptDive'), { team: SHOOT.awayTeam.name, p: k.name });
  }
}

function shootKey(e) {
  if (SHOOT.phase !== 'aim') return;
  const dir = { KeyA: -1, ArrowLeft: -1, KeyW: 0, ArrowUp: 0, KeyD: 1, ArrowRight: 1 }[e.code];
  if (dir === undefined) return;
  e.preventDefault();
  pickShootDir(dir);
}

function pickShootDir(dir) {
  if (SHOOT.phase !== 'aim') return;
  if (SHOOT.turn === 0) SHOOT.aim = dir; else SHOOT.keepAim = dir;
  strike();
  $('shoot-prompt').textContent = '…';
}

function wireShootout() {
  document.querySelectorAll('#shoot-ui [data-dir]').forEach(b => {
    b.onclick = () => pickShootDir(parseInt(b.dataset.dir, 10));
  });
  SHOOT.onSetup = () => { $('shoot-msg').textContent = ''; refreshShootUI(); };
  SHOOT.onResult = () => {
    $('shoot-msg').textContent =
      SHOOT.outcome === 'goal' ? t('pensGoal') : SHOOT.outcome === 'saved' ? t('pensSaved') : t('pensMissed');
    refreshShootUI();
  };
  SHOOT.onDone = () => {
    const w = SHOOT.winner === 0 ? SHOOT.homeTeam : SHOOT.awayTeam;
    $('shoot-winner').textContent = fill(t('pensWin'), { team: w.name.toUpperCase() });
    $('shoot-done').classList.remove('hidden');
    $('shoot-prompt').textContent = '';
    refreshShootUI();
  };
  $('btn-shoot-again').onclick = () => startShootoutFlow();
  $('btn-shoot-menu').onclick = () => {
    SHOOT.active = false;
    $('screen-match').classList.add('hidden');
    showScreen('screen-menu');
    cancelAnimationFrame(rafId);
  };
}
