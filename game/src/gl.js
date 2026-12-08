/* Minimal WebGL1 helper: one flat-shaded colour program, CPU-side matrix
   math, and a geometry batcher that bakes world transforms + face shading
   into a single vertex buffer per draw. */
'use strict';

function mat4Identity() {
  return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
}
function mat4Multiply(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function mat4Perspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2), nf = 1 / (near - far);
  return [f / aspect,0,0,0, 0,f,0,0, 0,0,(far + near) * nf,-1, 0,0,2 * far * near * nf,0];
}
function mat4LookAt(eye, center, up) {
  let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
  let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1];
}
function mat4Translate(x, y, z) {
  const m = mat4Identity(); m[12] = x; m[13] = y; m[14] = z; return m;
}
function mat4RotateY(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1];
}
function mat4Scale(x, y, z) {
  const m = mat4Identity(); m[0] = x; m[5] = y; m[10] = z; return m;
}
function mat4Apply(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function hexColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const LIGHT_DIR = (() => { const v = [0.35, 0.85, 0.4], l = Math.hypot(...v); return v.map(x => x / l); })();

class Batch {
  constructor() { this.data = []; }
  clear() { this.data.length = 0; }
  tri(a, b, c, color, normal) {
    let shade = 0.55 + 0.45 * Math.max(0,
      normal[0] * LIGHT_DIR[0] + normal[1] * LIGHT_DIR[1] + normal[2] * LIGHT_DIR[2]);
    const r = color[0] * shade, g = color[1] * shade, bl = color[2] * shade;
    for (const p of [a, b, c]) this.data.push(p[0], p[1], p[2], r, g, bl);
  }
  quad(a, b, c, d, color, normal) { this.tri(a, b, c, color, normal); this.tri(a, c, d, color, normal); }
  /* Axis box centred at origin with size s, transformed by model matrix m. */
  box(m, sx, sy, sz, color) {
    const x = sx / 2, y = sy / 2, z = sz / 2;
    const P = (px, py, pz) => mat4Apply(m, px, py, pz);
    const N = (nx, ny, nz) => { const p = mat4Apply(m, nx, ny, nz), o = mat4Apply(m, 0, 0, 0);
      const v = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], l = Math.hypot(...v) || 1; return v.map(q => q / l); };
    this.quad(P(-x,y,-z), P(x,y,-z), P(x,y,z), P(-x,y,z), color, N(0,1,0));       // top
    this.quad(P(-x,-y,z), P(x,-y,z), P(x,-y,-z), P(-x,-y,-z), color, N(0,-1,0)); // bottom
    this.quad(P(-x,-y,z), P(-x,y,z), P(x,y,z), P(x,-y,z), color, N(0,0,1));      // front
    this.quad(P(x,-y,-z), P(x,y,-z), P(-x,y,-z), P(-x,-y,-z), color, N(0,0,-1)); // back
    this.quad(P(x,-y,z), P(x,y,z), P(x,y,-z), P(x,-y,-z), color, N(1,0,0));      // right
    this.quad(P(-x,-y,-z), P(-x,y,-z), P(-x,y,z), P(-x,-y,z), color, N(-1,0,0)); // left
  }
  /* Flat disc (cylinder cap fan) lying on XZ at height y. */
  disc(m, radius, y, color, seg = 14) {
    const up = [0, 1, 0];
    const c = mat4Apply(m, 0, y, 0);
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      this.tri(c, mat4Apply(m, Math.cos(a0) * radius, y, Math.sin(a0) * radius),
                 mat4Apply(m, Math.cos(a1) * radius, y, Math.sin(a1) * radius), color, up);
    }
  }
  /* Low-segment sphere; patchFn(u,v) may override colour per face (ball). */
  sphere(m, radius, color, patchFn, seg = 10, rings = 7) {
    for (let j = 0; j < rings; j++) {
      const p0 = (j / rings) * Math.PI, p1 = ((j + 1) / rings) * Math.PI;
      for (let i = 0; i < seg; i++) {
        const t0 = (i / seg) * Math.PI * 2, t1 = ((i + 1) / seg) * Math.PI * 2;
        const pt = (p, t) => mat4Apply(m, radius * Math.sin(p) * Math.cos(t), radius * Math.cos(p), radius * Math.sin(p) * Math.sin(t));
        const col = patchFn ? patchFn((i + .5) / seg, (j + .5) / rings) : color;
        const n = [Math.sin((p0 + p1) / 2) * Math.cos((t0 + t1) / 2), Math.cos((p0 + p1) / 2), Math.sin((p0 + p1) / 2) * Math.sin((t0 + t1) / 2)];
        this.quad(pt(p0, t0), pt(p0, t1), pt(p1, t1), pt(p1, t0), col, n);
      }
    }
  }
}

class Renderer {
  constructor(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, powerPreference: 'high-performance' })
      || canvas.getContext('experimental-webgl');
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl; this.canvas = canvas;
    const vs = `attribute vec3 aPos; attribute vec3 aCol; varying vec3 vCol;
      uniform mat4 uMVP; void main(){ vCol = aCol; gl_Position = uMVP * vec4(aPos, 1.0); }`;
    const fs = `precision mediump float; varying vec3 vCol;
      void main(){ gl_FragColor = vec4(vCol, 1.0); }`;
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    this.aPos = gl.getAttribLocation(prog, 'aPos');
    this.aCol = gl.getAttribLocation(prog, 'aCol');
    this.uMVP = gl.getUniformLocation(prog, 'uMVP');
    this.buffer = gl.createBuffer();
    this.sky = [0.02, 0.05, 0.03];
    gl.enable(gl.DEPTH_TEST);
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w; this.canvas.height = h;
    }
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    return this.canvas.width / Math.max(1, this.canvas.height);
  }
  frame(mvp, batches) {
    const gl = this.gl;
    gl.clearColor(this.sky[0], this.sky[1], this.sky[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(this.uMVP, false, mvp);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(this.aPos);
    gl.enableVertexAttribArray(this.aCol);
    gl.vertexAttribPointer(this.aPos, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(this.aCol, 3, gl.FLOAT, false, 24, 12);
    for (const b of batches) {
      const arr = new Float32Array(b.data);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, arr.length / 6);
    }
  }
}
