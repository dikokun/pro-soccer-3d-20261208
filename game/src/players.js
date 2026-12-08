/* Player figures: low-poly kit men built from shaded boxes — legs with a
   run swing, torso in the shirt colour, arms, head — plus the ball. */
'use strict';

function mat4RotateX(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1];
}

function mat4RotateZ(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1];
}

const SKIN_TONES = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HAIR = ['#191410', '#2d1d0e', '#4a2f16', '#0c0c0c', '#6b4a2a'];

/* p: {x, z, face (rad), run (0..1 phase), kit {main, trim, shorts}, skin, hair, keeper} */
function drawPlayer(batch, p) {
  // a diving keeper tips his whole body toward the dive side and
  // lifts off the ground — the slide alone read as not even trying
  const diveAmt = p.keeper ? Math.min(1, (p.diveT || 0) / .3) : 0;
  let base = mat4Translate(p.x, diveAmt * .3, p.z);
  if (diveAmt > 0) base = mat4Multiply(base, mat4RotateX((p.diveLean || 1) * .8 * diveAmt));
  base = mat4Multiply(base, mat4Multiply(mat4RotateY(p.face), mat4Scale(1.35, 1.35, 1.35)));
  const diveSide = (p.diveLean || 1) * (Math.cos(p.face) >= 0 ? 1 : -1);
  const skin = hexColor(p.skin), hair = hexColor(p.hair);
  const main = hexColor(p.keeper ? '#ffd21f' : p.kit.main);
  const trim = hexColor(p.kit.trim), shorts = hexColor(p.keeper ? '#22252a' : p.kit.shorts);
  const sock = hexColor(p.kit.main);

  // ground shadow
  batch.disc(mat4Translate(p.x, 0.015, p.z), .52, 0, hexColor('#14532d'));

  const swing = Math.sin(p.run * Math.PI * 2) * (p.moving ? .55 : .06) * (1 - diveAmt * .7);
  const bob = Math.abs(Math.sin(p.run * Math.PI * 2)) * (p.moving ? .06 : 0) + Math.sin(p.run * Math.PI * 2 + 1) * .008;

  for (const s of [-1, 1]) {
    // legs swing front-to-back: the pivot is the Z axis (the figure runs
    // toward +X), the two legs in opposite phases, knee bending as the
    // leg trails behind
    const legSwing = s * swing;
    const hip = mat4Multiply(base, mat4Multiply(mat4Translate(0, .86 + bob, s * .12), mat4RotateZ(legSwing)));
    batch.box(hip, .13, .34, .15, shorts);                                     // thigh (shorts)
    const shin = mat4Multiply(hip, mat4Multiply(mat4Translate(0, -.3, 0), mat4RotateZ(-Math.max(0, -legSwing) * .8)));
    batch.box(mat4Multiply(shin, mat4Translate(0, -.18, 0)), .11, .4, .12, sock); // sock
    batch.box(mat4Multiply(shin, mat4Translate(.03, -.4, 0)), .2, .07, .11, hexColor('#14161a')); // boot
    // arm swings against the same-side leg — except a diving keeper,
    // whose arms reach up and out toward the ball instead
    let sh = mat4Multiply(base, mat4Translate(0, 1.38 + bob, s * .3));
    if (diveAmt > 0)
      sh = mat4Multiply(sh, mat4RotateX(-s * (s === diveSide ? 2.05 : 1.15) * diveAmt));
    sh = mat4Multiply(sh, mat4RotateZ(-legSwing * .6));
    batch.box(mat4Multiply(sh, mat4Translate(0, -.16, 0)), .09, .3, .1, main);
    batch.box(mat4Multiply(sh, mat4Translate(0, -.42, 0)), .08, .26, .09, skin);
  }
  // torso + trim stripe
  batch.box(mat4Multiply(base, mat4Translate(0, 1.2 + bob, 0)), .34, .58, .46, main);
  batch.box(mat4Multiply(base, mat4Translate(0, 1.06 + bob, 0)), .35, .07, .47, trim);
  // head + hair
  batch.box(mat4Multiply(base, mat4Translate(0, 1.66 + bob, 0)), .21, .26, .21, skin);
  batch.box(mat4Multiply(base, mat4Translate(0, 1.79 + bob, 0)), .22, .06, .22, hair);
}

function drawBall(batch, x, y, z, spin) {
  batch.disc(mat4Translate(x, 0.015, z), .4, 0, hexColor('#14532d'));
  const m = mat4Multiply(mat4Translate(x, .3 + y, z),
    mat4Multiply(mat4RotateY(spin), mat4RotateX(spin * .6)));
  const white = hexColor('#f8fafc'), black = hexColor('#15181d');
  batch.sphere(m, .3, white, (u, v) =>
    ((Math.floor(u * 5) + Math.floor(v * 3)) % 4 === 0) ? black : white, 10, 7);
}

function drawControlRing(batch, x, z, t) {
  const r = .78 + Math.sin(t * 4) * .05;
  batch.disc(mat4Translate(x, 0.013, z), r, 0, hexColor('#25d8ff'));
  batch.disc(mat4Translate(x, 0.014, z), r - .13, 0, hexColor('#2e9e4f'));
}
