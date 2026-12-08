/* Menu wiring, keyboard input, HUD and banners. */
'use strict';

const SEL = {
  home: { kind: 'club', idx: 0 },
  away: { kind: 'club', idx: 5 },
  formation: '4-4-2', tactic: 'Balanced', length: 180,
};

const $ = id => document.getElementById(id);

function teamList(kind) { return kind === 'club' ? CLUBS : NATIONS; }
function pickedTeam(side) { const s = SEL[side]; return teamList(s.kind)[s.idx]; }

function renderGrid(side) {
  const grid = $('grid-' + side);
  grid.innerHTML = '';
  teamList(SEL[side].kind).forEach((t, i) => {
    const b = document.createElement('button');
    b.className = 'team-pick' + (i === SEL[side].idx ? ' picked' : '');
    b.innerHTML = `<span class="swatch" style="background:${t.main}"></span>${t.name}<span class="ovr">${Math.round((t.att + t.mid + t.def) / 3)}</span>`;
    b.onclick = () => { SEL[side].idx = i; renderGrid(side); renderCard(side); };
    grid.appendChild(b);
  });
}

function renderCard(side) {
  const t = pickedTeam(side);
  $('shirt-' + side).style.background = `linear-gradient(180deg, ${t.main} 78%, ${t.trim} 78%)`;
  $('name-' + side).textContent = t.name;
  $('stars-' + side).textContent = starString(t.att, t.mid, t.def);
  $('ratings-' + side).innerHTML =
    `ATT <b>${t.att}</b> MID <b>${t.mid}</b> DEF <b>${t.def}</b>`;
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

function initMenu() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.onclick = () => {
      const side = tab.dataset.side;
      SEL[side].kind = tab.dataset.kind; SEL[side].idx = 0;
      document.querySelectorAll(`.tab[data-side="${side}"]`)
        .forEach(t => t.classList.toggle('active', t === tab));
      renderGrid(side); renderCard(side);
    };
  });
  for (const side of ['home', 'away']) { renderGrid(side); renderCard(side); }
  const refreshChips = () => {
    renderChips('formation-row', Object.keys(FORMATIONS), SEL.formation,
      v => { SEL.formation = v; refreshChips(); });
    renderChips('tactic-row', Object.keys(TACTICS), SEL.tactic,
      v => { SEL.tactic = v; refreshChips(); });
    renderChips('length-row', [120, 180, 300], SEL.length,
      v => { SEL.length = v; refreshChips(); }, v => (v / 60) + ' MIN');
  };
  refreshChips();
  $('btn-kickoff').onclick = () => startGameFromMenu();
}

function startGameFromMenu() {
  audioUnlock(); whistle(1);
  const home = pickedTeam('home'), away = pickedTeam('away');
  $('screen-menu').classList.add('hidden');
  $('screen-result').classList.add('hidden');
  $('screen-match').classList.remove('hidden');
  $('sb-home-code').textContent = home.code;
  $('sb-away-code').textContent = away.code;
  $('sb-home-chip').style.background = home.main;
  $('sb-away-chip').style.background = away.main;
  startMatch(home, away, SEL.formation, SEL.tactic, SEL.length);
  MATCH.paused = false;
  beginRender();
}

/* ---------------- input ---------------- */

const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
};
window.addEventListener('keydown', e => {
  if (KEYMAP[e.code]) { INPUT[KEYMAP[e.code]] = 1; e.preventDefault(); }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') INPUT.sprint = 1;
  if (e.code === 'KeyJ' && !e.repeat) INPUT.pass = true;
  if (e.code === 'KeyK' && !e.repeat) INPUT.through = true;
  if (e.code === 'KeyL' && !e.repeat) INPUT.shootHeld = true;
  if (e.code === 'KeyQ' && !e.repeat) INPUT.switchP = true;
  if ((e.code === 'Escape' || e.code === 'KeyP') && !$('screen-match').classList.contains('hidden')) togglePause();
});
window.addEventListener('keyup', e => {
  if (KEYMAP[e.code]) INPUT[KEYMAP[e.code]] = 0;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') INPUT.sprint = 0;
  if (e.code === 'KeyL' && INPUT.shootHeld) { INPUT.shootHeld = false; INPUT.shootReleased = true; }
});

function togglePause() {
  MATCH.paused = !MATCH.paused;
  $('pause-menu').classList.toggle('hidden', !MATCH.paused);
}

/* ---------------- HUD + events ---------------- */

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

function refreshHUD() {
  $('sb-home-score').textContent = MATCH.score[0];
  $('sb-away-score').textContent = MATCH.score[1];
  $('sb-clock').textContent = fmtClock(MATCH.clockMin);
  $('sb-half').textContent = MATCH.half === 1 ? '1ST' : '2ND';
  const p = MATCH.controlled;
  if (p) {
    $('tag-name').textContent = p.name.toUpperCase();
    $('tag-stamina').style.width = Math.round(p.stamina * 100) + '%';
    $('tag-stamina').style.background = p.stamina < .6 ? '#ffb02e' : '#37e08b';
  }
  $('tag-power-wrap').classList.toggle('hidden', !MATCH.charging);
  if (MATCH.charging) $('tag-power').style.width = Math.round(MATCH.charge * 100) + '%';
}

function wireMatchEvents() {
  MATCH.onGoal = (team, scorer) => {
    showBanner(team === 0 ? 'GOAL!' : 'GOAL — AWAY',
      `${scorer ? scorer.name : ''} · ${Math.floor(MATCH.clockMin) + 1}'`, 3200);
  };
  MATCH.onHalf = () => showBanner('HALF TIME',
    `${MATCH.homeTeam.code} ${MATCH.score[0]} - ${MATCH.score[1]} ${MATCH.awayTeam.code}`, 2400);
  MATCH.onEnd = () => showResult();
}

function showResult() {
  const [h, a] = MATCH.score;
  $('screen-match').classList.add('hidden');
  $('screen-result').classList.remove('hidden');
  $('rs-home-chip').style.background = MATCH.homeTeam.main;
  $('rs-away-chip').style.background = MATCH.awayTeam.main;
  $('rs-home-name').textContent = MATCH.homeTeam.name;
  $('rs-away-name').textContent = MATCH.awayTeam.name;
  $('rs-home-score').textContent = h;
  $('rs-away-score').textContent = a;
  $('result-verdict').textContent =
    h > a ? `${MATCH.homeTeam.name.toUpperCase()} WIN THE MATCH` :
    a > h ? `${MATCH.awayTeam.name.toUpperCase()} TAKE THE POINTS` : 'HONOURS EVEN — A DRAW';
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
  $('btn-again').onclick = () => startGameFromMenu();
  $('btn-menu').onclick = () => {
    $('screen-result').classList.add('hidden');
    $('screen-menu').classList.remove('hidden');
  };
}
