/* Penalty shootout: five kicks each, sudden death after that.
   The player aims his own kicks and picks the dive for his keeper.
   One goal, one kicker, one keeper — rendered with the match figures. */
'use strict';

const SHOOT = {
  active: false, phase: 'aim', phaseT: 0,
  round: 1, turn: 0,               // turn: 0 = home kicks, 1 = away kicks
  score: [0, 0], results: { 0: [], 1: [] },
  aim: 0, keepAim: 0, shotDir: 0, keepDir: 0, outcome: null,
  homeTeam: null, awayTeam: null, winner: -1,
  kicker: null, keeper: null, ball: null, msg: '',
  kickers: { 0: [], 1: [] }, keepers: { 0: null, 1: null },
};

function shootCast(teamData, teamIdx) {
  const squad = buildSquad(teamData);
  const { xi } = pickXI(teamData, '4-3-3');
  const order = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(i => squad[xi[i]]);
  const gk = squad[xi[0]];
  const mk = (sp, keeper) => ({
    team: teamIdx, name: sp.name, no: sp.no, pos: sp.pos, ovr: sp.ovr,
    keeper: !!keeper, x: 0, z: 0, face: -Math.PI / 2, run: 0, moving: false,
    skin: SKIN_TONES[Math.abs(sp.no) % SKIN_TONES.length], hair: HAIR[Math.abs(sp.no * 2) % HAIR.length],
    kit: teamData, stamina: 1,
  });
  return { order: order.map(sp => mk(sp, false)), keeper: mk(gk, true) };
}

function startShootout(homeTeam, awayTeam) {
  SHOOT.homeTeam = homeTeam; SHOOT.awayTeam = awayTeam;
  const h = shootCast(homeTeam, 0), a = shootCast(awayTeam, 1);
  SHOOT.kickers = { 0: h.order, 1: a.order };
  SHOOT.keepers = { 0: h.keeper, 1: a.keeper };
  SHOOT.score = [0, 0]; SHOOT.results = { 0: [], 1: [] };
  SHOOT.round = 1; SHOOT.turn = 0; SHOOT.winner = -1;
  SHOOT.ball = { x: 41.5, y: 0, z: 0, spin: 0 };
  SHOOT.active = true;
  setupKick();
}

function currentKicker() {
  const list = SHOOT.kickers[SHOOT.turn];
  return list[(SHOOT.round - 1) % list.length];
}

function setupKick() {
  SHOOT.phase = 'aim'; SHOOT.phaseT = 0; SHOOT.aim = 0; SHOOT.keepAim = 0;
  SHOOT.outcome = null;
  SHOOT.kicker = currentKicker();
  SHOOT.keeper = SHOOT.keepers[1 - SHOOT.turn];
  SHOOT.kicker.x = 39.2; SHOOT.kicker.z = 0; SHOOT.kicker.face = 0; SHOOT.kicker.moving = false;
  SHOOT.keeper.x = 52.1; SHOOT.keeper.z = 0; SHOOT.keeper.face = Math.PI; SHOOT.keeper.moving = false;
  SHOOT.ball.x = 41.5; SHOOT.ball.y = 0; SHOOT.ball.z = 0;
  SHOOT.msg = '';
  if (SHOOT.onSetup) SHOOT.onSetup();
}

function shootDecided() {
  const [h, a] = SHOOT.score;
  const hk = SHOOT.results[0].length, ak = SHOOT.results[1].length;
  if (SHOOT.round <= 5) {
    if (h > a + (5 - ak)) return 0;
    if (a > h + (5 - hk)) return 1;
    if (SHOOT.round === 5 && hk === 5 && ak === 5 && h !== a) return h > a ? 0 : 1;
    return -1;
  }
  if (hk === ak && h !== a) return h > a ? 0 : 1;
  return -1;
}

function strike() {
  if (SHOOT.phase !== 'aim') return;
  const userKicking = SHOOT.turn === 0;
  SHOOT.shotDir = userKicking ? SHOOT.aim : [0, -1, 1, -1, 1, 0][Math.floor(Math.random() * 6)];
  SHOOT.keepDir = userKicking ? [0, -1, 1, -1, 1][Math.floor(Math.random() * 5)] : SHOOT.keepAim;
  const same = SHOOT.shotDir === SHOOT.keepDir;
  const saveP = same ? (SHOOT.shotDir === 0 ? .85 : .68) : 0;
  const missP = !same && SHOOT.shotDir !== 0 ? .1 : 0;
  const r = Math.random();
  SHOOT.outcome = same && r < saveP ? 'saved' : (!same && r < missP ? 'missed' : 'goal');
  SHOOT.ballTY = SHOOT.shotDir === 0 ? .9 : (Math.random() < .5 ? .5 : 1.7);
  if (SHOOT.outcome === 'missed') SHOOT.ballTY = 2.2;
  SHOOT.phase = 'runup'; SHOOT.phaseT = 0;
  kickSound();
}

function updateShoot(dt) {
  if (!SHOOT.active) return;
  const k = SHOOT.kicker, g = SHOOT.keeper, b = SHOOT.ball;
  SHOOT.phaseT += dt;
  if (SHOOT.phase === 'aim') {
    k.run += dt * .8;                                   // idle sway
    g.z = Math.sin(SHOOT.phaseT * 2.2) * .35;           // keeper bounces on his line
    return;
  }
  if (SHOOT.phase === 'runup') {
    k.moving = true; k.run += dt * 6;
    k.x = Math.min(40.9, k.x + dt * 4.4);
    if (k.x >= 40.9) { SHOOT.phase = 'flight'; SHOOT.phaseT = 0; kickSound(); }
    return;
  }
  if (SHOOT.phase === 'flight') {
    const t = Math.min(1, SHOOT.phaseT / .38);
    b.x = 41.5 + (52.4 - 41.5) * t;
    b.z = SHOOT.shotDir * 2.55 * t * (SHOOT.outcome === 'missed' ? 1.35 : 1);
    b.y = SHOOT.ballTY * Math.sin(t * Math.PI * .62) * (SHOOT.outcome === 'missed' ? 1.2 : 1);
    b.spin += dt * 14;
    g.moving = true; g.run += dt * 5;
    g.z += (SHOOT.keepDir * 2.3 - g.z) * Math.min(1, dt * 9);
    if (t >= 1) {
      SHOOT.phase = 'show'; SHOOT.phaseT = 0;
      const scored = SHOOT.outcome === 'goal';
      SHOOT.results[SHOOT.turn].push(scored);
      if (scored) { SHOOT.score[SHOOT.turn]++; crowdSwell(); }
      SHOOT.msg = SHOOT.outcome;
      if (SHOOT.onResult) SHOOT.onResult();
    }
    return;
  }
  if (SHOOT.phase === 'show') {
    k.moving = false; g.moving = false;
    if (SHOOT.phaseT > 1.9) {
      const w = shootDecided();
      if (w >= 0) {
        SHOOT.winner = w; SHOOT.phase = 'done';
        whistle(3);
        if (SHOOT.onDone) SHOOT.onDone();
        return;
      }
      if (SHOOT.turn === 1) SHOOT.round++;
      SHOOT.turn = 1 - SHOOT.turn;
      setupKick();
    }
  }
}

function drawShootScene(batch) {
  if (SHOOT.kicker) drawPlayer(batch, SHOOT.kicker);
  if (SHOOT.keeper) drawPlayer(batch, SHOOT.keeper);
  // the rest of both squads watch from the halfway line
  if (SHOOT.ball) drawBall(batch, SHOOT.ball.x, SHOOT.ball.y, SHOOT.ball.z, SHOOT.ball.spin);
}

function shootCameraMVP(aspect) {
  const proj = mat4Perspective(0.62, aspect, 0.5, 500);
  const view = mat4LookAt([29, 6.2, 6.5], [50.5, 1, 0], [0, 1, 0]);
  return mat4Multiply(proj, view);
}
