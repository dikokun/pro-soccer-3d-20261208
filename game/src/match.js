/* The match engine: 22 agents, one ball, two halves.
   Home side is the player's team; away side is driven by the AI.
   Ratings and tactics bend top speed, press intensity and pass choices. */
'use strict';

const INPUT = { up: 0, down: 0, left: 0, right: 0, sprint: 0,
  pass: false, through: false, lob: false, shootHeld: false, shootReleased: false, switchP: false };

const MATCH = {
  state: 'idle',            // play | kickoff | goal | halftime | fulltime
  stateT: 0,
  clockMin: 0, half: 1,
  lengthSec: 180,           // real seconds for a full 90 minutes
  score: [0, 0],
  scorers: [],
  shots: [0, 0], onTarget: [0, 0], possTicks: [0, 0],
  players: [], bench: { 0: [], 1: [] }, ball: null,
  activeIdx: 9,             // home player under control
  charge: 0, charging: false,
  homeTeam: null, awayTeam: null, formation: '4-4-2', tactic: 'Balanced',
  difficulty: 'pro', diff: DIFFICULTIES.pro,
  htHold: false, htResume: false, drew: false, lastShotAt: -9,
  onGoal: null, onEnd: null, onTick: null, say: null,
  crowdMood: 0,
};

function formationSpots(teamIdx, formation, tactic) {
  const shape = FORMATIONS[formation];
  const push = (TACTICS[tactic].tempo - .5) * 8;
  return shape.map(([fx, fy], i) => {
    let x = fx * PITCH_L - PITCH_L / 2;
    let z = fy * PITCH_W - PITCH_W / 2;
    if (teamIdx === 1) x = -x;
    if (i > 0) x += teamIdx === 0 ? push : -push;
    return { x, z };
  });
}

function makePlayer(teamIdx, teamData, spot, slot, sp) {
  return {
    team: teamIdx, idx: slot, keeper: sp.pos === 'GK',
    name: sp.name, no: sp.no, pos: sp.pos, ovr: sp.ovr,
    homeX: spot.x, homeZ: spot.z,
    x: spot.x, z: spot.z, face: teamIdx === 0 ? 0 : Math.PI,
    run: Math.random() * 6, moving: false,
    speed: (4.2 + sp.ovr * .024) * (sp.pos === 'GK' ? .92 : 1)
      * (teamIdx === 1 ? MATCH.diff.aiSpeed : 1),
    stamina: 1, skin: SKIN_TONES[(slot + teamIdx * 2) % SKIN_TONES.length],
    hair: HAIR[(slot * 2 + teamIdx) % HAIR.length],
    kit: teamData, cool: 0, protect: 0,
  };
}

/* Build the XI + bench for one side from its squad and formation. */
function makeSquad(teamIdx, teamData, formation, tactic, xiBench) {
  const spots = formationSpots(teamIdx, formation, tactic);
  const squad = buildSquad(teamData);
  const { xi, bench } = xiBench || pickXI(teamData, formation);
  return {
    players: xi.map((si, slot) => makePlayer(teamIdx, teamData, spots[slot], slot, squad[si])),
    bench: bench.map(si => {
      const sp = squad[si];
      return { ...makePlayer(teamIdx, teamData, { x: 0, z: 0 }, 0, sp), squadIdx: si };
    }),
  };
}

/* A substitution: the bench man takes the starter's exact slot and spot. */
function makeSub(team, outP, benchP) {
  const arrIdx = MATCH.players.indexOf(outP);
  if (arrIdx < 0) return false;
  benchP.idx = outP.idx; benchP.keeper = outP.keeper;
  benchP.homeX = outP.homeX; benchP.homeZ = outP.homeZ;
  benchP.x = outP.x; benchP.z = outP.z; benchP.face = outP.face;
  benchP.stamina = 1; benchP.cool = 0; benchP.protect = 0;
  MATCH.players[arrIdx] = benchP;
  const bIdx = MATCH.bench[team].indexOf(benchP);
  if (bIdx >= 0) MATCH.bench[team][bIdx] = outP;
  if (MATCH.controlled === outP) { MATCH.controlled = benchP; MATCH.activeIdx = arrIdx; }
  if (MATCH.say) MATCH.say('sub', { in: benchP, out: outP });
  return true;
}

/* Re-shape one side to a new formation, same players, new home spots. */
function applyFormation(team, formation) {
  const spots = formationSpots(team, formation, MATCH.tactic);
  const mine = MATCH.players.filter(p => p.team === team);
  mine.forEach((p, i) => { if (spots[i]) { p.homeX = spots[i].x; p.homeZ = spots[i].z; } });
  if (team === 0) MATCH.formation = formation;
}

function resetPositions(kickTeam) {
  for (const p of MATCH.players) {
    p.x = p.homeX; p.z = p.homeZ;
    p.face = p.team === 0 ? 0 : Math.PI;
    p.moving = false;
  }
  MATCH.ball.x = 0; MATCH.ball.z = 0; MATCH.ball.y = 0;
  MATCH.ball.vx = 0; MATCH.ball.vz = 0; MATCH.ball.vy = 0;
  MATCH.ball.owner = null;
  // give the kickoff to a midfielder of the kicking team
  const taker = MATCH.players.find(p => p.team === kickTeam && p.idx === 8)
    || MATCH.players.find(p => p.team === kickTeam && p.idx === 9);
  taker.x = kickTeam === 0 ? -1 : 1; taker.z = 0;
  MATCH.ball.owner = taker; taker.protect = 1.5;
  MATCH.activeIdx = MATCH.players.indexOf(
    MATCH.players.filter(p => p.team === 0).sort((a, b) =>
      Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]);
}

function startMatch(homeTeam, awayTeam, opts) {
  const o = opts || {};
  MATCH.homeTeam = homeTeam; MATCH.awayTeam = awayTeam;
  MATCH.formation = o.formation || '4-4-2'; MATCH.tactic = o.tactic || 'Balanced';
  MATCH.lengthSec = o.lengthSec || 360;
  MATCH.difficulty = o.difficulty || 'pro';
  MATCH.diff = DIFFICULTIES[MATCH.difficulty] || DIFFICULTIES.pro;
  MATCH.clockMin = 0; MATCH.half = 1;
  MATCH.score = [0, 0]; MATCH.scorers = [];
  MATCH.shots = [0, 0]; MATCH.onTarget = [0, 0]; MATCH.possTicks = [0, 0];
  MATCH.drew = false; MATCH.lastShotAt = -9; MATCH.htResume = false;
  const homeSide = makeSquad(0, homeTeam, MATCH.formation, MATCH.tactic, o.homeXI || null);
  const awaySide = makeSquad(1, awayTeam, MATCH.formation, TACTIC_AI_PICK(), null);
  MATCH.players = [...homeSide.players, ...awaySide.players];
  MATCH.bench = { 0: homeSide.bench, 1: awaySide.bench };
  MATCH.ball = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, owner: null, spin: 0 };
  MATCH.state = 'kickoff'; MATCH.stateT = 1.2;
  resetPositions(0);
  if (MATCH.say) MATCH.say('kickoff', {});
}

function TACTIC_AI_PICK() {
  const names = Object.keys(TACTICS);
  return names[Math.floor(Math.random() * names.length)];
}

function matchMinutesPerSecond() { return 90 / MATCH.lengthSec; }

function nearestMate(p, mates) {
  let best = null, bd = 1e9;
  for (const m of mates) {
    if (m === p) continue;
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    if (d < bd) { bd = d; best = m; }
  }
  return best;
}

function movePlayer(p, tx, tz, dt, effort) {
  const dx = tx - p.x, dz = tz - p.z;
  const dist = Math.hypot(dx, dz);
  const drain = effort > .85 ? .028 : .008;
  p.stamina = Math.max(.45, p.stamina - drain * dt * (dist > .4 ? 1 : 0));
  const top = p.speed * effort * (0.55 + 0.45 * p.stamina)
    * (MATCH.ball && MATCH.ball.owner === p ? 1.12 : 1);
  if (dist > .25) {
    const step = Math.min(dist, top * dt);
    p.x += (dx / dist) * step; p.z += (dz / dist) * step;
    p.face = Math.atan2(-dz, dx);
    p.run += dt * (0.6 + top * .43); p.moving = true;   // ~2.8 strides/s at full pace
  } else p.moving = false;
  p.x = Math.max(-PITCH_L / 2 - 2, Math.min(PITCH_L / 2 + 2, p.x));
  p.z = Math.max(-PITCH_W / 2 - 1, Math.min(PITCH_W / 2 + 1, p.z));
}

/* ---------------- ball + actions ---------------- */

function looseBall(dt) {
  const b = MATCH.ball;
  b.x += b.vx * dt; b.z += b.vz * dt;
  const fr = (Math.abs(b.vx) + Math.abs(b.vz) > 15) ? .55 : .35;   // struck balls hold their pace
  b.vx *= Math.pow(fr, dt); b.vz *= Math.pow(fr, dt);
  if (b.y > 0 || b.vy > 0) {
    b.vy -= 13 * dt; b.y += b.vy * dt;
    if (b.y <= 0) { b.y = 0; b.vy = Math.abs(b.vy) > 2 ? -b.vy * .45 : 0; }
  }
  b.spin += dt * (Math.abs(b.vx) + Math.abs(b.vz)) * .8;
  // trapping and blocking: a ball that reaches a player's body does
  // NOT pass through him. Passes and clearances are trapped at any
  // pace (the intended receiver gets the biggest touch); a rocket
  // (speed >= 26) is too hot to trap for an outfielder — he blocks
  // it and the ball deflects loose. Only keepers catch rockets.
  const spd = Math.abs(b.vx) + Math.abs(b.vz);
  for (const p of MATCH.players) {
    if (p.cool > 0 || p.keeper) continue;
    const d = Math.hypot(p.x - b.x, p.z - b.z);
    // the intended receiver traps at any pace — a firm pass to feet sticks
    if (b.intended === p && d < 1.3 && b.y < 1.6) {
      b.owner = p;
      p.protect = 1.4;
      b.intended = null;
      b.vx = b.vz = 0; break;
    }
    if (spd >= 26) {
      if (d < .7 && b.y < 1.8) {
        const ang = Math.atan2(b.vz, b.vx) + (Math.random() - .5) * 1.5;
        const ns = spd * (.3 + Math.random() * .15);
        b.vx = Math.cos(ang) * ns; b.vz = Math.sin(ang) * ns;
        b.vy = Math.abs(b.vy) * .4 + 1;
        b.intended = null;
        if (MATCH.say && Math.random() < .4) MATCH.say('chance', { p });
        break;
      }
      continue;
    }
    if (d < .95 && b.y < 1.6) {
      b.owner = p;
      p.protect = (b.lastTouch && b.lastTouch.team === p.team) ? 1.6 : 1.2;
      b.intended = null;
      b.vx = b.vz = 0; break;
    }
  }
}

function dribbleSpot(p) {
  const b = MATCH.ball;
  const fx = Math.cos(p.face), fz = -Math.sin(p.face);
  b.x = p.x + fx * .62; b.z = p.z + fz * .62; b.y = 0;
}

function kickBall(from, tx, tz, power, lift) {
  const b = MATCH.ball;
  const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1;
  b.vx = (dx / d) * power; b.vz = (dz / d) * power;
  b.vy = lift || 0;
  b.owner = null;
  from.cool = .35;
  kickSound();
}

function passTo(from, mate, lead) {
  const tx = mate.x + (mate.moving ? Math.cos(mate.face) * lead : 0);
  const tz = mate.z + (mate.moving ? -Math.sin(mate.face) * lead : 0);
  const d = Math.hypot(tx - from.x, tz - from.z);
  kickBall(from, tx, tz, Math.min(32, 9 + d * 1.05), 0);
  MATCH.lastPasser = from;
  MATCH.ball.intended = mate;
  from.afterPass = 2;
}

function lobTo(from, mate) {
  const d = Math.hypot(mate.x - from.x, mate.z - from.z);
  kickBall(from, mate.x, mate.z, Math.min(30, 12 + d * .75), 8);
  MATCH.lastPasser = from;
  MATCH.ball.intended = mate;
  from.afterPass = 2;
}

function shootAt(from, team) {
  const gx = (team === 0 ? 1 : -1) * (PITCH_L / 2);
  // finishers aim for the far corner, away from the keeper's side
  const keeper = MATCH.players.find(p => p.keeper && p.team !== team);
  const side = keeper && keeper.z >= MATCH.ball.z ? -1 : 1;
  const gz = side * (2.3 + Math.random() * 1.1);
  const distGoal = Math.hypot(gx - from.x, from.z);
  const power = 24 + Math.random() * 8 + (MATCH.charging ? MATCH.charge * 9 : 0)
    + Math.max(0, 24 - distGoal) * .45;   // close-range finishes bite harder
  // lift is solved ballistics, not a guess: pick the height the ball
  // should have when it reaches the line, then derive vy from the
  // flight time (gravity 13, friction-adjusted average pace)
  const tFly = distGoal / (power * .78);
  const targetY = 1.1 + Math.random() * .8;
  const lift = Math.min(13, (targetY + 6.5 * tFly * tFly) / tFly);
  kickBall(from, gx, gz, power, lift);
  MATCH.shots[team]++; MATCH.onTarget[team]++;
  MATCH.lastShotTeam = team; MATCH.lastShotAt = MATCH.clockMin;
  MATCH.ball.shotId = (MATCH.ball.shotId || 0) + 1;
  MATCH.ball.shotPower = power;
  if (MATCH.say && Math.random() < .5) MATCH.say('chance', { p: from });
}

function goalScored(team) {
  MATCH.score[team]++;
  const scorer = MATCH.ball.lastTouch || MATCH.players.find(p => p.team === team && p.idx === 9);
  MATCH.scorers.push({ team, name: scorer ? scorer.name : '—', min: Math.floor(MATCH.clockMin) + 1 });
  MATCH.state = 'goal'; MATCH.stateT = 3.4; MATCH.crowdMood = 1;
  crowdSwell(); whistle(2);
  if (MATCH.say) MATCH.say('goal', { p: scorer, team });
  if (MATCH.onGoal) MATCH.onGoal(team, scorer);
}

function checkBallEvents() {
  const b = MATCH.ball, hl = PITCH_L / 2, hw = PITCH_W / 2;
  if (Math.abs(b.x) > hl && Math.abs(b.z) < 3.66 && b.y < 2.44) {
    goalScored(b.x > 0 ? 0 : 1);
    return;
  }
  if (Math.abs(b.x) > hl + 1.5 || Math.abs(b.z) > hw + 1.5) {
    // restart: throw / goal kick from the nearest sensible spot
    b.x = Math.max(-hl + 6, Math.min(hl - 6, b.x * .6));
    b.z = Math.max(-hw + 4, Math.min(hw - 4, b.z * .6));
    b.vx = b.vz = b.vy = 0; b.y = 0; b.owner = null;
    let best = null, bd = 1e9;
    for (const p of MATCH.players) {
      const d = Math.hypot(p.x - b.x, p.z - b.z);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) { best.x = b.x; best.z = b.z; b.owner = best; }
  }
  // keeper catch (a keeper never re-catches his own clearance)
  for (const p of MATCH.players) {
    if (!p.keeper || b.owner || p.noCatch > 0) continue;
    const kd = Math.hypot(p.x - b.x, p.z - b.z);
    if (kd < (Math.abs(b.vx) > 14 ? 1.25 : 1.6) && b.y < 2.2 && (Math.abs(b.vx) + Math.abs(b.vz) > 3 || kd < .8)) {
      b.owner = p; b.vx = b.vz = b.vy = 0;
      p.diveT = Math.max(p.diveT || 0, .55);   // he lands holding the ball
      p.clearAt = MATCH.clockMin + .04;
      if (MATCH.say && MATCH.clockMin - MATCH.lastShotAt < .12 && MATCH.lastShotTeam !== p.team)
        MATCH.say('save', { p });
    }
  }
}

/* ---------------- per-frame update ---------------- */

function updateMatch(dt) {
  if (!MATCH.ball) return;
  const b = MATCH.ball;
  for (const p of MATCH.players) {
    p.cool = Math.max(0, p.cool - dt);
    p.protect = Math.max(0, (p.protect || 0) - dt);
    p.afterPass = Math.max(0, (p.afterPass || 0) - dt);
    p.noCatch = Math.max(0, (p.noCatch || 0) - dt);
  }
  MATCH.crowdMood = Math.max(0, MATCH.crowdMood - dt * .3);

  if (MATCH.state === 'goal' || MATCH.state === 'halftime') {
    if (MATCH.state === 'halftime' && MATCH.htHold && !MATCH.htResume) return;
    MATCH.htResume = false;
    MATCH.stateT -= dt;
    if (MATCH.stateT <= 0) {
      if (MATCH.state === 'goal') {
        MATCH.state = 'kickoff'; MATCH.stateT = 1;
        resetPositions(1 - lastGoalTeam());   // the side that conceded kicks off
      } else {
        MATCH.state = 'kickoff'; MATCH.stateT = 1;
        resetPositions(1);
      }
    }
    return;
  }
  if (MATCH.state === 'kickoff') {
    MATCH.stateT -= dt;
    if (MATCH.stateT <= 0) MATCH.state = 'play';
  }
  if (MATCH.state === 'fulltime') return;

  MATCH.clockMin += dt * matchMinutesPerSecond();
  if (MATCH.half === 1 && MATCH.clockMin >= 45) {
    MATCH.half = 2; MATCH.state = 'halftime'; MATCH.stateT = 2.6;
    whistle(2);
    if (MATCH.onHalf) MATCH.onHalf();
    return;
  }
  if (MATCH.clockMin >= 90) {
    MATCH.clockMin = 90; MATCH.state = 'fulltime';
    MATCH.drew = MATCH.score[0] === MATCH.score[1];
    whistle(3);
    if (MATCH.onEnd) MATCH.onEnd();
    return;
  }

  const owner = b.owner;
  if (owner) { MATCH.possTicks[owner.team] += dt; b.lastTouch = owner; dribbleSpot(owner); }
  else looseBall(dt);
  checkBallEvents();
  if (MATCH.state !== 'play' && MATCH.state !== 'kickoff') return;

  controlHome(dt);
  driveTeam(dt, 1);
  if (b.owner && b.owner.team === 0) driveTeamMates(dt, 0);
  else driveTeam(dt, 0, true);
  keepers(dt);
  if (MATCH.onTick) MATCH.onTick();
}

function lastGoalTeam() { return MATCH.scorers.length ? MATCH.scorers[MATCH.scorers.length - 1].team : 0; }

/* ---------------- the player's side ---------------- */

function homePlayers() { return MATCH.players.filter(p => p.team === 0); }

function controlHome(dt) {
  const b = MATCH.ball;
  let mine = homePlayers();
  // auto-pick the closest man to the ball when defending, carrier when attacking
  if (INPUT.switchP) {
    const sorted = mine.slice().sort((a, c) =>
      Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z));
    const cur = MATCH.players[MATCH.activeIdx];
    MATCH.activeIdx = MATCH.players.indexOf(sorted.find(p => p !== cur) || sorted[0]);
    INPUT.switchP = false;
  }
  if (!b.owner || b.owner.team !== 0) {
    const sorted = mine.slice().sort((a, c) =>
      Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z));
    if (!mine.includes(MATCH.players[MATCH.activeIdx]) || b.owner)
      MATCH.activeIdx = MATCH.players.indexOf(sorted[0]);
  } else {
    MATCH.activeIdx = MATCH.players.indexOf(b.owner);
  }
  const p = MATCH.players[MATCH.activeIdx];
  if (!p) return;
  MATCH.controlled = p;

  const mx = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
  const mz = (INPUT.down ? 1 : 0) - (INPUT.up ? 1 : 0);
  if (mx || mz) {
    const effort = INPUT.sprint ? 1 : .72;
    const tx = p.x + mx * 4, tz = p.z + mz * 4;
    movePlayer(p, tx, tz, dt, effort);
    if (b.owner === p) { p.face = Math.atan2(-mz, mx); dribbleSpot(p); }
  } else if (!b.owner || b.owner.team !== 0) {
    // no direction held: the selected man closes down but contains —
    // he stops a couple of units off the ball instead of diving in
    const d = Math.hypot(b.x - p.x, b.z - p.z) || 1;
    const hold = Math.max(0, d - 2.2) / d;
    movePlayer(p, p.x + (b.x - p.x) * hold, p.z + (b.z - p.z) * hold, dt, .8);
  } else p.moving = false;

  if (b.owner === p) {
    if (INPUT.pass) { INPUT.pass = false;
      const mate = bestPassTarget(p, false); if (mate) passTo(p, mate, 1.2); }
    else if (INPUT.through) { INPUT.through = false;
      const mate = bestPassTarget(p, true); if (mate) passTo(p, mate, 4.5); }
    else if (INPUT.lob) { INPUT.lob = false;
      const mate = bestPassTarget(p, false); if (mate) lobTo(p, mate); }
    if (INPUT.shootHeld) { MATCH.charging = true; MATCH.charge = Math.min(1, MATCH.charge + dt * 1.6); }
    if (INPUT.shootReleased) {
      INPUT.shootReleased = false;
      shootAt(p, 0); MATCH.charging = false; MATCH.charge = 0;
    }
  } else if (b.owner && b.owner.team === 1 && INPUT.pass) {
    INPUT.pass = false; // tackle attempt
    if (Math.hypot(p.x - b.owner.x, p.z - b.owner.z) < 1.6 && !(b.owner.protect > 0) && Math.random() < .72) {
      b.owner.cool = .5; b.owner = p; p.cool = .2; p.protect = .8;
    }
  }
  MATCH.chargeDecay = 0;
}

function bestPassTarget(p, through) {
  const mates = homePlayers().filter(m => m !== p);
  let best = null, bs = -1e9;
  for (const m of mates) {
    const forward = (m.x - p.x) * (through ? 1.6 : 1);
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    let marked = 0;
    for (const o of MATCH.players) if (o.team === 1 && Math.hypot(o.x - m.x, o.z - m.z) < 2.2) marked = 6;
    const score = forward - Math.abs(m.z - p.z) * .35 - (d < 3 ? 8 : 0) + (m.keeper ? -30 : 0) - marked;
    if (score > bs) { bs = score; best = m; }
  }
  return best;
}

/* ---------------- AI ---------------- */

function driveTeamMates(dt, team) {
  const b = MATCH.ball;
  for (const p of MATCH.players) {
    if (p.team !== team || p === MATCH.controlled || p.keeper) continue;
    if (!b.owner && b.intended === p) { movePlayer(p, b.x, b.z, dt, .95); continue; }
    const dir = team === 0 ? 1 : -1;
    const phase = b.owner ? (b.owner.team === team ? 12 : -8) : 0;
    const shiftX = (b.x - p.homeX) * .18, shiftZ = (b.z - p.homeZ) * .3;
    let tx = p.homeX + phase * dir + shiftX, tz = p.homeZ + shiftZ;
    if (p.afterPass > 0) tx += dir * 14;
    if (b.owner && b.owner.team === team && p.idx >= 8) { tx += dir * 7; }
    movePlayer(p, tx, tz, dt, p.afterPass > 0 ? .9 : .55);
  }
}

function driveTeam(dt, team, defendingOnly) {
  const b = MATCH.ball;
  const mates = MATCH.players.filter(p => p.team === team);
  const tac = TACTICS[team === 0 ? MATCH.tactic : 'Balanced'];
  for (const p of mates) {
    if (p.keeper) continue;
    if (team === 0 && p === MATCH.controlled) continue;
    if (b.owner === p) { aiCarry(p, dt); continue; }
    if (b.owner && b.owner.team !== team) {
      // press: the two nearest chase the carrier (a third joins when
      // the tactic is aggressive), the rest hold a shifted shape
      const sorted = mates.filter(m => !m.keeper).slice().sort((a, c) =>
        Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z));
      const rank = sorted.indexOf(p);
      if (rank === 0 || rank === 1 || (rank === 2 && tac.press > .65)) {
        // pressing waves are long now: 6 s of chase, 1 s to reset —
        // and the chaser bursts the last few metres instead of
        // jogging alongside at the carrier's own speed
        p.pressT = (p.pressT || 0) + dt;
        if (p.pressT > 6) { p.pressT = -1; }
        const dCarrier = Math.hypot(p.x - b.owner.x, p.z - b.owner.z);
        if (p.pressT >= 0) movePlayer(p, b.owner.x, b.owner.z, dt, dCarrier < 5 ? 1.12 : .98);
        else movePlayer(p, p.homeX, p.homeZ, dt, .6);
        if (dCarrier < 1.45 && p.cool <= 0 && !(b.owner.protect > 0)) {
          p.cool = .35;
          if (Math.random() < (team === 1 ? MATCH.diff.tackle + .15 : .42)) { b.owner.cool = .9; b.owner = null;
            b.vx = (p.team === 0 ? 1 : -1) * (2 + Math.random() * 2); b.vz = (Math.random() - .5) * 3; }
          else p.cool = .7;
        }
      } else {
        movePlayer(p, p.homeX + (b.x - p.homeX) * .12 - (team === 0 ? 5 : -5), p.homeZ + (b.z - p.homeZ) * .32, dt, .6);
      }
    } else if (b.owner && b.owner.team === team) {
      const dir = team === 0 ? 1 : -1;
      let tx = p.homeX + 12 * dir + (b.x - p.homeX) * .1;
      if (p.afterPass > 0) tx += dir * 14;
      movePlayer(p, tx, p.homeZ + (b.z - p.homeZ) * .25, dt, p.afterPass > 0 ? .9 : .55);
    } else {
      // loose ball: the intended receiver meets it, the nearest other goes too
      const sorted = mates.filter(m => !m.keeper).slice().sort((a, c) =>
        Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z));
      if (b.intended === p) movePlayer(p, b.x, b.z, dt, .95);
      else if (sorted[0] === p) movePlayer(p, b.x, b.z, dt, .9);
      else movePlayer(p, p.homeX, p.homeZ, dt, .5);
    }
  }
}

function aiCarry(p, dt) {
  const team = p.team, gx = (team === 0 ? 1 : -1) * (PITCH_L / 2);
  const distGoal = Math.hypot(gx - p.x, p.z);
  // pressure check
  let presser = null, pd = 1e9;
  for (const o of MATCH.players) {
    if (o.team === team) continue;
    const d = Math.hypot(o.x - p.x, o.z - p.z);
    if (d < pd) { pd = d; presser = o; }
  }
  if (distGoal < MATCH.diff.shootRange && Math.random() < .8) { shootAt(p, team); return; }
  if (pd < 2.6 || Math.random() < .006) {
    const mates = MATCH.players.filter(m => m.team === team && m !== p && !m.keeper);
    mates.sort((a, c) => ((c.x - p.x) * (team === 0 ? 1 : -1)) - ((a.x - p.x) * (team === 0 ? 1 : -1)));
    const target = mates[0] || mates[0];
    if (target) { passTo(p, target, 3.5); return; }
  }
  // dribble toward goal, veering away from the presser
  let tx = gx, tz = p.z * .35;
  if (presser && pd < 5) tz += (p.z - presser.z) * 1.4;
  movePlayer(p, tx, tz, dt, .95);
  dribbleSpot(p);
}

function keepers(dt) {
  const b = MATCH.ball;
  for (const p of MATCH.players) {
    if (!p.keeper) continue;
    p.diveT = Math.max(0, (p.diveT || 0) - dt);
    if (b.owner === p) {
      // hold, then launch upfield
      if (p.clearAt && MATCH.clockMin >= p.clearAt) {
        p.clearAt = 0;
        p.noCatch = 1.2;
        const dir = p.team === 0 ? 1 : -1;
        kickBall(p, p.x + dir * 34, (Math.random() - .5) * 30, 30, 6);
      }
      continue;
    }
    const gx = (p.team === 0 ? -1 : 1) * (PITCH_L / 2);
    let tz = Math.max(-6.5, Math.min(6.5, b.z * .45));
    let effort = .7;
    // angle cutting: when the carrier closes in, the keeper steps off
    // his line toward him and shades his side harder
    let stepOut = 1.2;
    if (b.owner && b.owner.team !== p.team) {
      const distOwner = Math.abs(b.owner.x - gx);
      if (distOwner < 15) {
        stepOut = 1.2 + (15 - distOwner) * .3;
        tz = Math.max(-6.5, Math.min(6.5, b.z * .7));
        effort = 1;
      }
    }
    // claim a slow loose ball in his area when he is closest to it —
    // a keeper who watches a loose ball roll past him is not a keeper
    let claim = false;
    if (!b.owner && Math.abs(b.vx) + Math.abs(b.vz) < 9 && Math.abs(b.x - gx) < 12 && Math.abs(b.z) < 13) {
      claim = true;
      for (const q of MATCH.players) {
        if (q !== p && Math.hypot(q.x - b.x, q.z - b.z) < Math.hypot(p.x - b.x, p.z - b.z)) { claim = false; break; }
      }
    }
    const incoming = Math.abs(b.x - gx) < 16 && Math.abs(b.vx) > 6;
    // shot tracking: a loose ball flying at this goal is read live —
    // every frame the keeper projects where it crosses the line and
    // dives for that spot. The reaction beat and the read error are
    // rolled ONCE per shot (never re-armed mid-flight, or he would
    // stand frozen for the whole approach); the error decays as the
    // ball closes in, so he visibly homes onto its true path.
    const toward = !b.owner && ((gx > 0 && b.vx > 6) || (gx < 0 && b.vx < -6));
    if (!claim && toward) {
      const tLine = (gx - b.x) / b.vx;
      if (tLine > 0 && tLine < 0.85) {
        if (p.diveFor !== b.shotId) {
          p.diveFor = b.shotId;
          if (Math.abs(b.vx) > 18)
            p.reactT = Math.max(p.reactT || 0, p.team === 1 ? MATCH.diff.keeperReact : .22);
          const errSpread = 2.2 + Math.max(0, (b.shotPower || 28) - 30) * .12;
          p.diveErr = (Math.random() - .5) * errSpread;
        }
        const zAt = b.z + b.vz * tLine;
        tz = Math.max(-3.3, Math.min(3.3, zAt + (p.diveErr || 0)));
        p.diveT = .5; p.diveLean = tz >= p.z ? 1 : -1;   // the body follows the dive (players.js)
        effort = Math.min(1.12, 3.9 / p.speed);   // a dive covers ~3.9 units/s, whoever the keeper is
      }
    } else if (!claim && incoming) effort = 1;
    p.reactT = Math.max(0, (p.reactT || 0) - dt);
    if (p.reactT <= 0) {
      if (claim) movePlayer(p, b.x, b.z, dt, 1.05);
      else movePlayer(p, gx + (p.team === 0 ? stepOut : -stepOut), tz, dt, effort);
    }
  }
}
