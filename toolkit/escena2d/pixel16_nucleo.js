// pixel16_nucleo.js — rasterizador de PÍXEL de 16 bits sin antialias, en un búfer propio (nada de lienzos difuminados). Look R6 v2 «tu nómina es un videojuego».
// Deja window.P16; lo usan pixel16.js (mundo, letras, partículas), garra16.js (la jefa) y Listo2D.pixel16 (la mascota).
//   const g = new P16.Lz(120, 90);                      lienzo de 120×90 píxeles de arte
//   g.push(); g.mueve(60, 80); g.gira(.1); g.escala(.2); g.f("M0,0 C…Z", { c: RAMPA, b: 6, bd: NOCHE }); g.pop();
//   pinta la figura con volumen: bisel de b píxeles con la luz fija arriba a la izquierda, repartida en los tonos de la rampa (oscuro → claro), contorno bd de 1 px.
//   g.lienzo() → <canvas> listo para drawImage con imageSmoothingEnabled = false
(function () {
  const col = (h) => { if (typeof h === "number") return h; if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LX = -0.47, LY = -0.66, LZ = 0.585; // la luz: arriba a la izquierda, siempre
  // ---------- trazados → contornos ----------
  const CACHE = new Map();
  function trazado(d) { // SVG con M L H V C Q Z absolutos → [[x,y,x,y…]…]
    if (Array.isArray(d)) return d; let r = CACHE.get(d); if (r) return r; r = []; let c = null, x = 0, y = 0, x0 = 0, y0 = 0;
    for (const m of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) { const o = m[1], a = (m[2].match(/-?[\d.]+/g) || []).map(Number);
      if (o === "M") { c = [a[0], a[1]]; r.push(c); x = x0 = a[0]; y = y0 = a[1]; for (let i = 2; i < a.length; i += 2) { x = a[i]; y = a[i + 1]; c.push(x, y); } }
      else if (o === "L") for (let i = 0; i < a.length; i += 2) { x = a[i]; y = a[i + 1]; c.push(x, y); }
      else if (o === "H") for (const v of a) { x = v; c.push(x, y); } else if (o === "V") for (const v of a) { y = v; c.push(x, y); }
      else if (o === "C") for (let i = 0; i < a.length; i += 6) { for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t; c.push(u * u * u * x + 3 * u * u * t * a[i] + 3 * u * t * t * a[i + 2] + t * t * t * a[i + 4], u * u * u * y + 3 * u * u * t * a[i + 1] + 3 * u * t * t * a[i + 3] + t * t * t * a[i + 5]); } x = a[i + 4]; y = a[i + 5]; }
      else if (o === "Q") for (let i = 0; i < a.length; i += 4) { for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; c.push(u * u * x + 2 * u * t * a[i] + t * t * a[i + 2], u * u * y + 2 * u * t * a[i + 1] + t * t * a[i + 3]); } x = a[i + 2]; y = a[i + 3]; }
      else { x = x0; y = y0; } }
    CACHE.set(d, r); return r;
  }
  const el = (cx, cy, rx, ry = rx, rot = 0, n = 0) => { const c = [], N = n || Math.max(14, Math.min(72, Math.ceil((rx + ry) * 0.9))), C = Math.cos(rot), S = Math.sin(rot); for (let i = 0; i < N; i++) { const a = i / N * 6.28319, x = Math.cos(a) * rx, y = Math.sin(a) * ry; c.push(cx + x * C - y * S, cy + x * S + y * C); } return [c]; };
  const re = (x, y, w, h, r = 0) => { if (!r) return [[x, y, x + w, y, x + w, y + h, x, y + h]]; r = Math.min(r, w / 2, h / 2); const c = []; for (const [cx, cy, a0] of [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.14159]]) for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * 1.5708; c.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } return [c]; };
  const cap = (x0, y0, x1, y1, r0, r1 = r0) => { const a = Math.atan2(y1 - y0, x1 - x0), c = []; for (let i = 0; i <= 8; i++) { const q = a + 1.5708 + i / 8 * 3.14159; c.push(x0 + Math.cos(q) * r0, y0 + Math.sin(q) * r0); } for (let i = 0; i <= 8; i++) { const q = a - 1.5708 + i / 8 * 3.14159; c.push(x1 + Math.cos(q) * r1, y1 + Math.sin(q) * r1); } return [c]; };
  const tira = (p, r) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const R = Array.isArray(r) ? r : [r, r], k0 = i / (p.length - 1), k1 = (i + 1) / (p.length - 1); o.push(cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], R[0] + (R[1] - R[0]) * k0, R[0] + (R[1] - R[0]) * k1)[0]); } return o; };
  const curva = (a, b, c, n = 8) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } return o; };

  // ---------- lienzo ----------
  const TMP = { n: 0 }; const reserva = (n) => { if (TMP.n < n) { TMP.n = n; TMP.m = new Uint8Array(n); TMP.d = new Float32Array(n); TMP.h = new Float32Array(n); TMP.q = new Float32Array(n); } return TMP; };
  class Lz {
    constructor(w, h) { this.w = w |= 0; this.h = h |= 0; this.d = new Uint32Array(w * h); this.m = [1, 0, 0, 1, 0, 0]; this.pila = []; this.cv = null; this.sucio = true; }
    limpia() { this.d.fill(0); this.sucio = true; this.m = [1, 0, 0, 1, 0, 0]; this.pila.length = 0; return this; }
    push() { this.pila.push(this.m.slice()); return this; } pop() { this.m = this.pila.pop(); return this; }
    mueve(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; return this; }
    gira(r) { if (!r) return this; const m = this.m, C = Math.cos(r), S = Math.sin(r); this.m = [m[0] * C + m[2] * S, m[1] * C + m[3] * S, m[2] * C - m[0] * S, m[3] * C - m[1] * S, m[4], m[5]]; return this; }
    escala(x, y = x) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; return this; }
    pt(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
    p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.d[y * this.w + x] = c; this.sucio = true; } }
    r(x, y, w, h, c) { c = col(c); const x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.w, Math.round(x + w)), y1 = Math.min(this.h, Math.round(y + h)); for (let j = Math.max(0, Math.round(y)); j < y1; j++) this.d.fill(c, j * this.w + x0, Math.max(j * this.w + x0, j * this.w + x1)); this.sucio = true; return this; }
    /** máscara de una figura (regla no-cero, muestra en el centro del píxel). Devuelve {x0,y0,w,h,m} con margen */
    mascara(fig, mar = 2) {
      const cs = trazado(fig), M = this.m; let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9; const P = [];
      for (const c of cs) { const q = new Float32Array(c.length); for (let i = 0; i < c.length; i += 2) { const x = M[0] * c[i] + M[2] * c[i + 1] + M[4], y = M[1] * c[i] + M[3] * c[i + 1] + M[5]; q[i] = x; q[i + 1] = y; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; } let A = 0; for (let i = 0, n = q.length; i < n; i += 2) { const j = (i + 2) % n; A += q[i] * q[j + 1] - q[j] * q[i + 1]; } if (A < 0 && cs.length > 1 && !fig.hueco) { const z = new Float32Array(q.length); for (let i = 0; i < q.length; i += 2) { z[i] = q[q.length - 2 - i]; z[i + 1] = q[q.length - 1 - i]; } P.push(z); } else P.push(q); }
      const x0 = Math.max(-mar, Math.floor(ax) - mar), y0 = Math.max(-mar, Math.floor(ay) - mar), x1 = Math.min(this.w + mar, Math.ceil(bx) + mar), y1 = Math.min(this.h + mar, Math.ceil(by) + mar), w = x1 - x0, h = y1 - y0;
      if (w <= 0 || h <= 0) return null; const T = reserva(w * h), m = T.m; m.fill(0, 0, w * h);
      const X = [], D = [];
      for (let j = 0; j < h; j++) { const yy = y0 + j + 0.5; X.length = 0; D.length = 0;
        for (const q of P) for (let i = 0, n = q.length; i < n; i += 2) { const k = i + 2 === n ? 0 : i + 2, ya = q[i + 1], yb = q[k + 1]; if ((ya <= yy) === (yb <= yy)) continue; const xx = q[i] + (yy - ya) / (yb - ya) * (q[k] - q[i]), s = ya < yb ? 1 : -1; let z = X.length; while (z > 0 && X[z - 1] > xx) { X[z] = X[z - 1]; D[z] = D[z - 1]; z--; } X[z] = xx; D[z] = s; }
        let wn = 0; for (let i = 0; i < X.length - 1; i++) { wn += D[i]; if (!wn) continue; const a = Math.max(0, Math.ceil(X[i] - 0.5) - x0), b = Math.min(w, Math.ceil(X[i + 1] - 0.5) - x0); if (b > a) m.fill(1, j * w + a, j * w + b); } }
      return { x0, y0, w, h, m };
    }
    /** pinta una figura. o: { c: rampa|color, b: bisel (px), v: desplaza el tono, gan: contraste, dit: tramado 0…1, bd: contorno, bw: 1|2, esf: true (volumen de bola), rec: Lz que recorta, solo: true (solo donde ya hay dibujo), fn(x, y, v, d) → v } */
    f(fig, o) {
      const b = o.b || 0, M = this.mascara(fig, Math.ceil(Math.max(2, Math.min(b, 14) + 1))); if (!M) return this; const { x0, y0, w, h, m } = M, D = this.d, W = this.w, H = this.h; this.sucio = true;
      const solo = o.solo;
      if (o.bd != null) { const c = col(o.bd), bw = o.bw || 1; for (let j = 0; j < h; j++) { const Y = y0 + j; if (Y < 0 || Y >= H) continue; for (let i = 0; i < w; i++) { const X = x0 + i; if (X < 0 || X >= W) continue; const q = j * w + i; if (m[q]) continue;
        let on = (i > 0 && m[q - 1]) || (i < w - 1 && m[q + 1]) || (j > 0 && m[q - w]) || (j < h - 1 && m[q + w]); if (!on && bw > 1) on = (i > 1 && m[q - 2]) || (i < w - 2 && m[q + 2]) || (j > 1 && m[q - 2 * w]) || (j < h - 2 && m[q + 2 * w]) || (i > 0 && j > 0 && m[q - w - 1]) || (i < w - 1 && j > 0 && m[q - w + 1]) || (i > 0 && j < h - 1 && m[q + w - 1]) || (i < w - 1 && j < h - 1 && m[q + w + 1]);
        if (on && (!solo || D[Y * W + X])) D[Y * W + X] = c; } } }
      const R = Array.isArray(o.c) ? o.c.map(col) : null, n = R ? R.length : 0, c1 = R ? 0 : col(o.c || "#000000");
      if (!R) { for (let j = 0; j < h; j++) { const Y = y0 + j; if (Y < 0 || Y >= H) continue; for (let i = 0; i < w; i++) { const X = x0 + i; if (X < 0 || X >= W || !m[j * w + i]) continue; if (!solo || D[Y * W + X]) D[Y * W + X] = c1; } } return this; }
      const T = TMP, d = T.d, z = T.h, q2 = T.q, N = w * h;
      if (b > 0 && !o.esf) { // distancia al borde (chaflán 3-4), altura de cúpula y normal
        for (let i = 0; i < N; i++) d[i] = m[i] ? 1e4 : 0;
        for (let j = 1; j < h; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; if (!m[q]) continue; let v = d[q]; const a = d[q - 1] + 1, e = d[q - w] + 1, f = d[q - w - 1] + 1.4, g = d[q - w + 1] + 1.4; if (a < v) v = a; if (e < v) v = e; if (f < v) v = f; if (g < v) v = g; d[q] = v; }
        for (let j = h - 2; j >= 0; j--) for (let i = w - 2; i > 0; i--) { const q = j * w + i; if (!m[q]) continue; let v = d[q]; const a = d[q + 1] + 1, e = d[q + w] + 1, f = d[q + w + 1] + 1.4, g = d[q + w - 1] + 1.4; if (a < v) v = a; if (e < v) v = e; if (f < v) v = f; if (g < v) v = g; d[q] = v; }
        for (let i = 0; i < N; i++) { const k = 1 - Math.min(1, d[i] / b); z[i] = m[i] ? b * Math.sqrt(1 - k * k) : 0; }
        for (let s = 0; s < (b > 5 ? 2 : 1); s++) { for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; q2[q] = m[q] ? (z[q] * 4 + 2 * (z[q - 1] + z[q + 1] + z[q - w] + z[q + w]) + z[q - w - 1] + z[q - w + 1] + z[q + w - 1] + z[q + w + 1]) / 16 : 0; } for (let i = 0; i < N; i++) z[i] = q2[i]; }
      }
      const gan = o.gan == null ? 1 : o.gan, bas = o.v || 0, dit = o.dit == null ? 0.35 : o.dit, fn = o.fn; let ex, ey, erx, ery;
      if (o.esf) { if (Array.isArray(o.esf)) { const [a, c] = this.pt(o.esf[0], o.esf[1]), k = Math.hypot(this.m[0], this.m[1]), kk = Math.hypot(this.m[2], this.m[3]); ex = a; ey = c; erx = o.esf[2] * k; ery = (o.esf[3] || o.esf[2]) * kk; } else { ex = x0 + w / 2; ey = y0 + h / 2; const mm = Math.ceil(Math.max(2, Math.min(b, 14) + 1)); erx = Math.max(1, w / 2 - mm + 0.5); ery = Math.max(1, h / 2 - mm + 0.5); } }
      for (let j = 0; j < h; j++) { const Y = y0 + j; if (Y < 0 || Y >= H) continue; for (let i = 0; i < w; i++) { const X = x0 + i, q = j * w + i; if (X < 0 || X >= W || !m[q]) continue; if (solo && !D[Y * W + X]) continue; let v;
        if (o.esf) { let nx = (X + 0.5 - ex) / erx, ny = (Y + 0.5 - ey) / ery, r2 = nx * nx + ny * ny; if (r2 > 1) { const k = 1 / Math.sqrt(r2); nx *= k; ny *= k; r2 = 1; } v = nx * LX + ny * LY + Math.sqrt(1 - r2) * LZ; }
        else if (b > 0) { const gx = (z[q + 1] - z[q - 1]) * 0.5, gy = (j > 0 && j < h - 1 ? z[q + w] - z[q - w] : 0) * 0.5; v = (-gx * LX - gy * LY + LZ) / Math.sqrt(gx * gx + gy * gy + 1); } else v = LZ;
        v = (v - LZ) * gan + LZ + bas; if (fn) { v = fn(X, Y, v, b > 0 && !o.esf ? d[q] : 0, i, j); if (v === null) continue; }
        let k = Math.floor((v + 0.12) / 1.12 * n + (BAYER[(Y & 3) * 4 + (X & 3)] - 0.5) * dit * 1.6); if (k < 0) k = 0; else if (k >= n) k = n - 1; D[Y * W + X] = R[k]; } }
      return this;
    }
    /** contorno exterior de 1 px alrededor de todo lo dibujado */
    contorno(c, diag = false) { c = col(c); const { w, h, d } = this, o = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w + x; if (o[q]) continue; if ((x && o[q - 1]) || (x < w - 1 && o[q + 1]) || (y && o[q - w]) || (y < h - 1 && o[q + w]) || (diag && ((x && y && o[q - w - 1]) || (x < w - 1 && y && o[q - w + 1]) || (x && y < h - 1 && o[q + w - 1]) || (x < w - 1 && y < h - 1 && o[q + w + 1])))) d[q] = c; } this.sucio = true; return this; }
    /** pega otro lienzo (ceros = transparente); fl: espejo */
    pega(o, x = 0, y = 0, fl = false, tinte = null) { x = Math.round(x); y = Math.round(y); const { w, h, d } = o; for (let j = Math.max(0, -y); j < h && y + j < this.h; j++) for (let i = 0; i < w; i++) { const X = x + i; if (X < 0 || X >= this.w) continue; const c = d[j * w + (fl ? w - 1 - i : i)]; if (c) this.d[(y + j) * this.w + X] = tinte || c; } this.sucio = true; return this; }
    lienzo() { if (!this.cv) { this.cv = document.createElement("canvas"); this.cv.width = this.w; this.cv.height = this.h; this.cx = this.cv.getContext("2d", { willReadFrequently: true }); this.im = new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h); } if (this.sucio) { this.cx.putImageData(this.im, 0, 0); this.sucio = false; } return this.cv; }
  }
  window.P16 = { Lz, col, trazado, el, re, cap, tira, curva, BAYER, LUZ: [LX, LY, LZ] };
})();
