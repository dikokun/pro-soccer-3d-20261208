/* The match engine: 22 agents, one ball, two halves.
   Home side is the player's team; away side is driven by the AI.
   Ratings and tactics bend top speed, press intensity and pass choices. */
'use strict';

const INPUT = { up: 0, down: 0, left: 0, right: 0, sprint: 0,
  pass: false, through: false, shootHeld: false, shootReleased: false, switchP: false };

const MATCH = {
  state: 'idle',            // play | kickoff | goal | halftime | fulltime
  stateT: 0,
  clockMin: 0, half: 1,
  lengthSec: 180,           // real seconds for a full 90 minutes
  score: [0, 0],
  scorers: [],
  shots: [0, 0], onTarget: [0, 0], possTicks: [0, 0],
  players: [], ball: null,
  activeIdx: 9,             // home player under control
  charge: 0, charging: false,
  homeTeam: null, awayTeam: null, formation: '4-4-2', tactic: 'Balanced',
  onGoal: null, onEnd: null, onTick: null,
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

function makeSquad(teamIdx, teamData, formation, tactic) {
  const spots = formationSpots(teamIdx, formation, tactic);
  const squad = [];
  for (let i = 0; i < 11; i++) {
    const roleBand = i === 0 ? 'def' : i <= 4 ? 'def' : i <= 7 ? 'mid' : 'att';
    const rating = teamData[roleBand] || teamData.mid;
    squad.push({
      team: teamIdx, idx: i, keeper: i === 0,
      name: PLAYER_NAMES[(teamIdx * 13 + i * 3) % PLAYER_NAMES.length] + ' ' + (i + 1),
      homeX: spots[i].x, homeZ: spots[i].z,
      x: spots[i].x, z: spots[i].z, face: teamIdx === 0 ? 0 : Math.PI,
      run: Math.random() * 6, moving: false,
      speed: (4.6 + rating / 55 + Math.random() * .5) * (i === 0 ? .92 : 1),
      stamina: 1, skin: SKIN_TONES[(i + teamIdx * 2) % SKIN_TONES.length],
      hair: HAIR[(i * 2 + teamIdx) % HAIR.length],
      kit: teamData, cool: 0, protect: 0,
    });
  }
  return squad;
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

function startMatch(homeTeam, awayTeam, formation, tactic, lengthSec) {
  MATCH.homeTeam = homeTeam; MATCH.awayTeam = awayTeam;
  MATCH.formation = formation; MATCH.tactic = tactic;
  MATCH.lengthSec = lengthSec;
  MATCH.clockMin = 0; MATCH.half = 1;
  MATCH.score = [0, 0]; MATCH.scorers = [];
  MATCH.shots = [0, 0]; MATCH.onTarget = [0, 0]; MATCH.possTicks = [0, 0];
  MATCH.players = [
    ...makeSquad(0, homeTeam, formation, tactic),
    ...makeSquad(1, awayTeam, formation, TACTIC_AI_PICK()),
  ];
  MATCH.ball = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, owner: null, spin: 0 };
  MATCH.state = 'kickoff'; MATCH.stateT = 1.2;
  resetPositions(0);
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
  b.vx *= Math.pow(.35, dt); b.vz *= Math.pow(.35, dt);
  if (b.y > 0 || b.vy > 0) {
    b.vy -= 22 * dt; b.y += b.vy * dt;
    if (b.y <= 0) { b.y = 0; b.vy = Math.abs(b.vy) > 2 ? -b.vy * .45 : 0; }
  }
  b.spin += dt * (Math.abs(b.vx) + Math.abs(b.vz)) * .8;
  // pickup: first player to touch a slow loose ball owns it
  if (Math.abs(b.vx) + Math.abs(b.vz) < 9) {
    for (const p of MATCH.players) {
      if (p.cool > 0) continue;
      if (Math.hypot(p.x - b.x, p.z - b.z) < 1.15 && b.y < 1) {
        b.owner = p;
        p.protect = (b.lastTouch && b.lastTouch.team === p.team) ? 1.6 : 1.2;
        b.intended = null;
        b.vx = b.vz = 0; break;
      }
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

function shootAt(from, team) {
  const gx = (team === 0 ? 1 : -1) * (PITCH_L / 2);
  // finishers aim for the far corner, away from the keeper's side
  const keeper = MATCH.players.find(p => p.keeper && p.team !== team);
  const side = keeper && keeper.z >= MATCH.ball.z ? -1 : 1;
  const gz = side * (2.3 + Math.random() * 1.1);
  const power = 24 + Math.random() * 8 + (MATCH.charging ? MATCH.charge * 9 : 0);
  kickBall(from, gx, gz, power, 1 + Math.random() * 2 + (MATCH.charging ? MATCH.charge * 2 : 0));
  MATCH.shots[team]++; MATCH.onTarget[team]++;
  MATCH.lastShotTeam = team;
}

function goalScored(team) {
  MATCH.score[team]++;
  const scorer = MATCH.ball.lastTouch || MATCH.players.find(p => p.team === team && p.idx === 9);
  MATCH.scorers.push({ team, name: scorer ? scorer.name : '—', min: Math.floor(MATCH.clockMin) + 1 });
  MATCH.state = 'goal'; MATCH.stateT = 3.4; MATCH.crowdMood = 1;
  crowdSwell(); whistle(2);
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
    if (Math.hypot(p.x - b.x, p.z - b.z) < 1.6 && b.y < 2.2 && Math.abs(b.vx) + Math.abs(b.vz) > 3) {
      b.owner = p; b.vx = b.vz = b.vy = 0;
      p.clearAt = MATCH.clockMin + .04;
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
      // press: two nearest chase, the rest hold a shifted shape
      const sorted = mates.filter(m => !m.keeper).slice().sort((a, c) =>
        Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z));
      const rank = sorted.indexOf(p);
      if (rank === 0 || (rank === 1 && tac.press > .65)) {
        // pressing comes in waves: after ~3.5 s of chasing he checks his run
        p.pressT = (p.pressT || 0) + dt;
        if (p.pressT > 3.5) { p.pressT = -2; }
        if (p.pressT >= 0) movePlayer(p, b.owner.x, b.owner.z, dt, .95);
        else movePlayer(p, p.homeX, p.homeZ, dt, .6);
        if (Math.hypot(p.x - b.owner.x, p.z - b.owner.z) < 1.3 && p.cool <= 0 && !(b.owner.protect > 0)) {
          p.cool = .3;
          if (Math.random() < .32) { b.owner.cool = .9; b.owner = null;
            b.vx = (p.team === 0 ? 1 : -1) * (2 + Math.random() * 2); b.vz = (Math.random() - .5) * 3; }
          else p.cool = 1.6;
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
  if (distGoal < 26 && Math.random() < .8) { shootAt(p, team); return; }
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
    const tz = Math.max(-6.5, Math.min(6.5, b.z * .45));
    const incoming = Math.abs(b.x - gx) < 16 && Math.abs(b.vx) > 6;
    if (incoming && Math.abs(b.vx) > 18) p.reactT = Math.max(p.reactT || 0, .22);
    p.reactT = Math.max(0, (p.reactT || 0) - dt);
    if (p.reactT <= 0) movePlayer(p, gx + (p.team === 0 ? 1.2 : -1.2), tz, dt, incoming ? 1 : .7);
  }
}
