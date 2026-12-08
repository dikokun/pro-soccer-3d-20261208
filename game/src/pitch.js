/* The stadium: striped pitch, painted markings, goals with nets, ad
   boards, tiered stands and floodlights — one static batch, rebuilt per
   stadium + weather choice. */
'use strict';

const PITCH_L = 105, PITCH_W = 68;

function shade(hex, f) {
  const c = hexColor(hex);
  return [Math.min(1, c[0] * f), Math.min(1, c[1] * f), Math.min(1, c[2] * f)];
}

function buildPitch(batch, stadiumIdx = 0, weatherKey = 'night') {
  const stadium = STADIUMS[stadiumIdx] || STADIUMS[0];
  const wth = WEATHERS[weatherKey] || WEATHERS.night;
  const grassA = hexColor(wth.grassA), grassB = hexColor(wth.grassB);
  const apron = shade(wth.grassB, .72), lineC = hexColor('#f4f7f2');

  // mowing stripes along the length — at the track stadium they must
  // stop at the track's inner edge: running them past it left green
  // slab ends lying over the red track all around the pitch
  const isTrack = stadium.kind === 'track';
  const extL = isTrack ? (PITCH_L / 2 + 5.45) * 2 : PITCH_L + 16;
  const extW = isTrack ? (PITCH_W / 2 + 5.45) * 2 : PITCH_W + 16;
  const bands = 14, bandW = extL / bands;
  for (let i = 0; i < bands; i++) {
    const x = -(extL / 2) + bandW * (i + .5);
    batch.box(mat4Translate(x, -0.08, 0), bandW + .02, 0.12, extW, i % 2 ? grassA : grassB);
  }
  // apron frame beyond the stripes
  batch.box(mat4Translate(0, -0.09, (PITCH_W + 16) / 2 + 3), PITCH_L + 40, 0.1, 6, apron);
  batch.box(mat4Translate(0, -0.09, -((PITCH_W + 16) / 2 + 3)), PITCH_L + 40, 0.1, 6, apron);

  if (stadium.kind === 'track') buildTrack(batch);

  const paint = (x, z, w, d) => batch.box(mat4Translate(x, 0.012, z), w, 0.025, d, lineC);
  const hl = PITCH_L / 2, hw = PITCH_W / 2;
  paint(0, -hw, PITCH_L, .3); paint(0, hw, PITCH_L, .3);          // touchlines
  paint(-hl, 0, .3, PITCH_W); paint(hl, 0, .3, PITCH_W);          // goal lines
  paint(0, 0, .3, PITCH_W);                                       // halfway
  // centre circle as 28 short chords
  for (let i = 0; i < 28; i++) {
    const a0 = (i / 28) * Math.PI * 2, a1 = ((i + 1) / 28) * Math.PI * 2;
    const mx = Math.cos((a0 + a1) / 2) * 9.15, mz = Math.sin((a0 + a1) / 2) * 9.15;
    const len = 2 * 9.15 * Math.sin(Math.PI / 28) + .1;
    const m = mat4Multiply(mat4Translate(mx, 0.012, mz), mat4RotateY(-(a0 + a1) / 2));
    batch.box(m, .28, 0.025, len, lineC);
  }
  paint(0, 0, .5, .5);                                            // centre spot
  for (const s of [-1, 1]) {
    const gx = s * hl, inward = -s;
    const paintBox = (depth, halfW) => {
      paint(gx + inward * depth, 0, .3, halfW * 2 + .3);
      paint(gx + inward * depth / 2, -halfW, depth, .3);
      paint(gx + inward * depth / 2, halfW, depth, .3);
    };
    paintBox(16.5, 20.16);   // penalty box
    paintBox(5.5, 9.16);     // six-yard box
    paint(gx + inward * 11, 0, .45, .45);
    buildGoal(batch, gx, s);
  }

  buildSurround(batch, stadium, wth);
}

/* Gelora Nusantara: a brick-red athletics track rings the pitch. */
function buildTrack(batch) {
  const track = hexColor('#9c3a2e'), lane = hexColor('#c8beb4');
  const innerL = PITCH_L / 2 + 5.5, innerW = PITCH_W / 2 + 5.5;
  const ringW = 7;
  for (const s of [-1, 1]) {
    batch.box(mat4Translate(0, -0.03, s * (innerW + ringW / 2)), (innerL + ringW) * 2, 0.06, ringW, track);
    batch.box(mat4Translate(s * (innerL + ringW / 2), -0.03, 0), ringW, 0.06, innerW * 2, track);
    batch.box(mat4Translate(0, 0.005, s * (innerW + 1.2)), (innerL + ringW) * 2, 0.02, .18, lane);
    batch.box(mat4Translate(0, 0.005, s * (innerW + ringW - 1.2)), (innerL + ringW) * 2, 0.02, .18, lane);
  }
}

function buildGoal(batch, gx, s) {
  const post = hexColor('#eef1f4'), net = hexColor('#cfd8de');
  const W = 7.32, H = 2.44, D = 2.2;
  const m = (x, y, z) => mat4Translate(gx + x, y, z);
  batch.box(m(0, H / 2, -W / 2), .14, H, .14, post);
  batch.box(m(0, H / 2, W / 2), .14, H, .14, post);
  batch.box(m(0, H, 0), .14, .14, W + .14, post);
  // net: back panel + roof + sides as pale thin boxes behind the line
  batch.box(m(s * D, H / 2, 0), .05, H, W, net);
  batch.box(m(s * D / 2, H, 0), D, .05, W, net);
  batch.box(m(s * D / 2, H / 2, -W / 2), D, H, .05, net);
  batch.box(m(s * D / 2, H / 2, W / 2), D, H, .05, net);
  batch.box(m(s * D, .02, 0), .05, .04, W, net);
}

const STAND_COLORS = {
  track: ['#6d1d22', '#83302f'],
  steep: ['#17335e', '#22467c'],
  canopy: ['#1d2f38', '#2a4350'],
  arch: ['#202836', '#2c3646'],
};

function buildSurround(batch, stadium, wth) {
  const far = stadium.kind === 'track' ? 8 : 0;
  const tiers = stadium.kind === 'steep' ? 8 : 6;
  const boardCols = ['#0b6fe0', '#e8ecf2', '#101d33', '#ffc233', '#0b6fe0', '#e8ecf2', '#c8102e', '#101d33'];
  const dist = PITCH_W / 2 + 9 + far, lenD = PITCH_L / 2 + 9 + far;
  let bi = 0;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const x = -PITCH_L / 2 + (i + .5) * (PITCH_L / 8);
      batch.box(mat4Translate(x, .55, s * dist), PITCH_L / 8 - .15, 1.1, .3, shade(boardCols[bi++ % boardCols.length], wth.dim));
    }
    for (let i = 0; i < 5; i++) {
      const z = -PITCH_W / 2 + (i + .5) * (PITCH_W / 5);
      batch.box(mat4Translate(s * lenD, .55, z), .3, 1.1, PITCH_W / 5 - .15, shade(boardCols[bi++ % boardCols.length], wth.dim));
    }
  }
  // tiered stands: stepped banks, palette per stadium
  const [sA, sB] = STAND_COLORS[stadium.kind] || STAND_COLORS.arch;
  const standA = shade(sA, wth.dim), standB = shade(sB, wth.dim);
  for (const s of [-1, 1]) {
    for (let r = 0; r < tiers; r++) {
      batch.box(mat4Translate(0, 1.6 + r * 1.5, s * (dist + 3 + r * 2.2)),
        PITCH_L + 34 + far * 2, 1.5, 2.6, r % 2 ? standA : standB);
      batch.box(mat4Translate(s * (lenD + 3 + r * 2.2), 1.6 + r * 1.5, 0),
        2.6, 1.5, PITCH_W + 30 + far * 2, r % 2 ? standB : standA);
    }
    // roof line
    batch.box(mat4Translate(0, 1.6 + tiers * 1.5 + .6, s * (dist + 3 + tiers * 2.2)), PITCH_L + 40 + far * 2, .5, 7, shade('#0a1424', wth.dim));
  }
  buildCrowd(batch, stadium, wth, dist, lenD, tiers, far);
  if (stadium.kind === 'canopy') {
    // a curved canopy ring floating over both long stands
    const can = shade('#3d5a68', wth.dim);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const x = -PITCH_L / 2 + (i + .5) * (PITCH_L / 9);
        const lift = Math.sin((i + .5) / 9 * Math.PI) * 1.6;
        batch.box(mat4Translate(x, 13.4 + lift, s * (dist + 8)), PITCH_L / 9 + .4, .35, 13, can);
      }
    }
  }
  if (stadium.kind === 'arch') buildArch(batch, wth);
  // floodlight pylons
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (PITCH_L / 2 + 13 + far), z = sz * (PITCH_W / 2 + 15 + far);
    batch.box(mat4Translate(x, 8, z), .5, 16, .5, shade('#26314a', wth.dim));
    batch.box(mat4Translate(x, 16.4, z), 3.4, 1.8, .3, hexColor('#fdfdf4'));
  }
}

/* The crowd: thousands of small seated figures speckled over every
   tier — two rows on the long stands, one behind each goal. Seeded
   LCG placement, so the crowd is identical on every load. */
const CROWD_PALETTE = ['#e8e8e8', '#c8102e', '#2456a6', '#f2c230', '#2e8b57',
  '#151a24', '#e8703a', '#7ab5e8', '#8e44ad', '#d8d3c8', '#b03050', '#3a6ea8'];
function buildCrowd(batch, stadium, wth, dist, lenD, tiers, far) {
  let seed = 1234567;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cols = CROWD_PALETTE.map(c => shade(c, Math.max(.35, wth.dim)));
  const fan = (x, y, z) => {
    if (rnd() < .12) return;   // a few empty seats
    const c = cols[(rnd() * cols.length) | 0];
    batch.box(mat4Translate(x, y + .39 + rnd() * .05, z), .52, .78, .34, c);
  };
  for (const s of [-1, 1]) {
    for (let r = 0; r < tiers; r++) {
      const topY = 1.6 + r * 1.5 + .75;
      // long stands: two rows per tier
      const frontZ = s * (dist + 3 + r * 2.2) - s * 1.3;
      const spanL = (PITCH_L + 30 + far * 2) / 2;
      for (const off of [.45, 1.5]) {
        const z = frontZ + s * off;
        for (let x = -spanL; x < spanL; x += .95) fan(x + (rnd() - .5) * .3, topY, z);
      }
      // end stands: one row per tier
      const frontX = s * (lenD + 3 + r * 2.2) - s * 1.3;
      const spanW = (PITCH_W + 26 + far * 2) / 2;
      const x = frontX + s * .6;
      for (let z = -spanW; z < spanW; z += .95) fan(x, topY, z + (rnd() - .5) * .3);
    }
  }
}

/* Wembley: one great steel arc over the north end, built from segments. */
function buildArch(batch, wth) {
  const steel = shade('#aeb9c6', Math.max(.55, wth.dim));
  const cx = -(PITCH_L / 2 + 20), R = 37, segs = 16;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
    const am = (a0 + a1) / 2;
    const y = Math.sin(am) * R, z = Math.cos(am) * R;
    const len = 2 * R * Math.sin(Math.PI / segs / 2) + .6;
    const m = mat4Multiply(mat4Translate(cx, y, z), mat4RotateX(-am));
    batch.box(m, 1.1, len, 1.1, steel);
  }
  for (const s of [-1, 1])
    batch.box(mat4Translate(cx, 2, s * (R + 1)), 3.2, 4, 3.2, shade('#39424f', wth.dim));
}
