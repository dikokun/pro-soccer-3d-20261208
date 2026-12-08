/* Boot: renderer, broadcast camera, the frame loop, and the ?shot=
   states the screenshots are taken from (start / play / end, seeded). */
'use strict';

const params = new URLSearchParams(location.search);
if (params.has('seed')) {
  let s = (parseInt(params.get('seed'), 10) || 1) >>> 0;
  Math.random = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let renderer = null, pitchBatch = null, frameBatch = null, rafId = null, lastTs = 0;

function cameraMVP(aspect) {
  const b = MATCH.ball || { x: 0, z: 0 };
  const bx = Math.max(-34, Math.min(34, b.x)), bz = Math.max(-16, Math.min(16, b.z));
  const proj = mat4Perspective(0.62, aspect, 0.5, 500);
  const view = mat4LookAt([bx * .5, 27, 41], [bx * .8, 0, bz * .3], [0, 1, 0]);
  return mat4Multiply(proj, view);
}

function drawScene() {
  const aspect = renderer.resize();
  frameBatch.clear();
  if (MATCH.ball) {
    if (MATCH.controlled && MATCH.state === 'play')
      drawControlRing(frameBatch, MATCH.controlled.x, MATCH.controlled.z, performance.now() / 1000);
    for (const p of MATCH.players) drawPlayer(frameBatch, p);
    drawBall(frameBatch, MATCH.ball.x, MATCH.ball.y, MATCH.ball.z, MATCH.ball.spin);
  }
  renderer.frame(cameraMVP(aspect), [pitchBatch, frameBatch]);
}

function demoDrive() {
  /* Screenshot/demo mode: steer the home carrier down the real input path. */
  const b = MATCH.ball;
  INPUT.up = INPUT.down = INPUT.left = INPUT.right = 0; INPUT.sprint = 1;
  if (!b) return;
  if (b.owner && b.owner.team === 0) {
    const p = b.owner;
    // find the nearest presser: lay it off only when he is right on top of
    // the carrier; otherwise run at goal, veering away from him
    let pd = 1e9, presser = null;
    for (const o of MATCH.players) if (o.team === 1) {
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (d < pd) { pd = d; presser = o; }
    }
    if (pd < 1.5 && p.x < 26) { INPUT.pass = true; return; }
    if (p.x < 30) INPUT.right = 1; else {
      INPUT.shootHeld = true;
      if (MATCH.charge > .55) { INPUT.shootHeld = false; INPUT.shootReleased = true; }
    }
    if (presser && pd < 6) { if (p.z >= presser.z) INPUT.down = 1; else INPUT.up = 1; }
    else if (p.z > 3) INPUT.up = 1; else if (p.z < -3) INPUT.down = 1;
  } else if (b.owner && b.owner.team === 1) {
    INPUT.pass = Math.random() < .02; // tackle attempts from the nearest man
  }
}

function loop(ts) {
  rafId = requestAnimationFrame(loop);
  const dt = Math.min(.05, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  if (!MATCH.paused) {
    if (DEMO) demoDrive();
    updateMatch(dt);
  }
  drawScene();
  refreshHUD();
}

function beginRender() {
  if (!renderer) {
    const canvas = document.createElement('canvas');
    $('gl-wrap').appendChild(canvas);
    renderer = new Renderer(canvas);
    pitchBatch = new Batch(); buildPitch(pitchBatch);
    frameBatch = new Batch();
  }
  cancelAnimationFrame(rafId);
  lastTs = 0;
  rafId = requestAnimationFrame(loop);
}

const DEMO = params.get('shot') === 'play' || params.get('shot') === 'sim';

function boot() {
  initMenu();
  wireMatchEvents();
  $('btn-pause').onclick = togglePause;
  $('btn-resume').onclick = togglePause;
  $('btn-quit').onclick = () => {
    togglePause();
    $('screen-match').classList.add('hidden');
    $('screen-menu').classList.remove('hidden');
    cancelAnimationFrame(rafId);
  };
  const shot = params.get('shot');
  if (shot === 'sim') {
    startGameFromMenu();
    MATCH.lengthSec = parseInt(params.get('len') || '24', 10);   // real seconds for a full 90 minutes
    MATCH.paused = true;    // the rAF loop only draws; we step by hand
    let simSteps = 0;
    const stepper = setInterval(() => {
      demoDrive(); updateMatch(1 / 30);
      simSteps++;
      if (MATCH.state === 'fulltime') clearInterval(stepper);
    }, 0);
    const wd = setInterval(() => {
      if (MATCH.state === 'fulltime') {
        document.title = `SIM-DONE ${MATCH.score[0]}-${MATCH.score[1]} shots ${MATCH.shots[0]}-${MATCH.shots[1]} scorers ${MATCH.scorers.length}`;
        clearInterval(wd);
      }
    }, 250);
    return;
  }
  if (shot === 'play' || shot === 'end') {
    startGameFromMenu();
    if (shot === 'play') {
      // run the demo six seconds in, then freeze a live moment for the shot
      let steps = 0;
      const warm = setInterval(() => {
        demoDrive(); updateMatch(1 / 30);
        if (++steps >= 200) {
          clearInterval(warm);
          // stage a live attacking moment for the shot: home striker on the
          // ball in the final third, a defender closing, clock in the 2nd half
          MATCH.clockMin = 63.4; MATCH.half = 2; MATCH.score = [1, 0];
          MATCH.scorers = [{ team: 0, name: MATCH.players[9].name, min: 31 }];
          const carrier = MATCH.players[9];
          carrier.x = 24; carrier.z = -6; carrier.face = 0; carrier.moving = true;
          MATCH.ball.owner = carrier; MATCH.ball.x = 24.7; MATCH.ball.z = -6;
          const def = MATCH.players[15]; def.x = 30.5; def.z = -2.5;
          const sup = MATCH.players[10]; sup.x = 17; sup.z = 7; sup.moving = true;
          MATCH.activeIdx = 9; MATCH.controlled = carrier;
          MATCH.paused = true; drawScene(); refreshHUD();
        }
      }, 0);
    } else {
      MATCH.score = [2, 1];
      MATCH.scorers = [
        { team: 0, name: MATCH.players[9].name, min: 23 },
        { team: 1, name: MATCH.players[20].name, min: 57 },
        { team: 0, name: MATCH.players[10].name, min: 84 },
      ];
      MATCH.clockMin = 90; MATCH.state = 'fulltime';
      MATCH.possTicks = [330, 270]; MATCH.shots = [7, 4]; MATCH.onTarget = [4, 2];
      showResult();
    }
  }
}

document.addEventListener('DOMContentLoaded', boot);
