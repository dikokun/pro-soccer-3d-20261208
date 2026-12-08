/* The stadium: striped pitch, painted markings, goals with nets, ad
   boards, tiered stands and floodlights — one static batch. */
'use strict';

const PITCH_L = 105, PITCH_W = 68;

function buildPitch(batch) {
  const grassA = hexColor('#2e9e4f'), grassB = hexColor('#279146');
  const apron = hexColor('#1d7038'), lineC = hexColor('#f4f7f2');

  // mowing stripes along the length
  const bands = 14, bandW = (PITCH_L + 16) / bands;
  for (let i = 0; i < bands; i++) {
    const x = -((PITCH_L + 16) / 2) + bandW * (i + .5);
    batch.box(mat4Translate(x, -0.06, 0), bandW + .02, 0.12, PITCH_W + 16, i % 2 ? grassA : grassB);
  }
  // apron frame beyond the stripes
  batch.box(mat4Translate(0, -0.09, (PITCH_W + 16) / 2 + 3), PITCH_L + 40, 0.1, 6, apron);
  batch.box(mat4Translate(0, -0.09, -((PITCH_W + 16) / 2 + 3)), PITCH_L + 40, 0.1, 6, apron);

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

  buildSurround(batch);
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

function buildSurround(batch) {
  const boardCols = ['#0b6fe0', '#e8ecf2', '#101d33', '#ffc233', '#0b6fe0', '#e8ecf2', '#c8102e', '#101d33'];
  const dist = PITCH_W / 2 + 9, lenD = PITCH_L / 2 + 9;
  let bi = 0;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const x = -PITCH_L / 2 + (i + .5) * (PITCH_L / 8);
      batch.box(mat4Translate(x, .55, s * dist), PITCH_L / 8 - .15, 1.1, .3, hexColor(boardCols[bi++ % boardCols.length]));
    }
    for (let i = 0; i < 5; i++) {
      const z = -PITCH_W / 2 + (i + .5) * (PITCH_W / 5);
      batch.box(mat4Translate(s * lenD, .55, z), .3, 1.1, PITCH_W / 5 - .15, hexColor(boardCols[bi++ % boardCols.length]));
    }
  }
  // tiered stands: stepped dark banks with a coloured seat row rhythm
  const standA = hexColor('#131f36'), standB = hexColor('#182a4a');
  for (const s of [-1, 1]) {
    for (let r = 0; r < 6; r++) {
      batch.box(mat4Translate(0, 1.6 + r * 1.5, s * (dist + 3 + r * 2.2)),
        PITCH_L + 34, 1.5, 2.6, r % 2 ? standA : standB);
      batch.box(mat4Translate(s * (lenD + 3 + r * 2.2), 1.6 + r * 1.5, 0),
        2.6, 1.5, PITCH_W + 30, r % 2 ? standB : standA);
    }
    // roof line
    batch.box(mat4Translate(0, 11.6, s * (dist + 15)), PITCH_L + 40, .5, 7, hexColor('#0a1424'));
  }
  // floodlight pylons
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (PITCH_L / 2 + 13), z = sz * (PITCH_W / 2 + 15);
    batch.box(mat4Translate(x, 8, z), .5, 16, .5, hexColor('#26314a'));
    batch.box(mat4Translate(x, 16.4, z), 3.4, 1.8, .3, hexColor('#fdfdf4'));
  }
}
