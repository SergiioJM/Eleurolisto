// globo.js — globo aerostático 2D con volumen que GIRA (gajos en meridianos), se infla, se deja pellizcar y se le pueden arrancar trozos de área EXACTA.
//   const g = new Globo({ R: 290, gajos: 16 });
//   g.dibuja(ctx, { x, y, s, giro: rad, sq, viento, tira: { p:[x,y], q:[x,y], r }, quita: [g.trozo("pellizco", 0.0908), …], textos: [{ c: lienzoTexto(...), ang, v, alto }] })
//   g.trozo(nombre, fraccion, { ang, forma }) → contorno (en reposo) cuya área es esa fracción del globo dibujado (bisección contando píxeles)
//   g.pedazo(ctx, trozo, { x, y, rot, s }) dibuja la tela arrancada (con su color, su sombra y el borde rasgado)
import * as T from "./tinta2d.js";
const { PLUMA, clamp, lerp, azar, patronTrama, TRAMA, TINTA } = T;
const RJ = ["#f0432f", "#e23327"], OR = ["#ffc63a", "#f9b023"], GRANA = "#8d1024";

/** texto rotulado en un lienzo aparte, para enrollarlo en el globo. L = [{ s, px, y, c, sep }] en un lienzo de w × h (unidades de mundo × k) */
export function lienzoTexto(w, h, k, fn) { const c = document.createElement("canvas"); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext("2d"); g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); fn(g); c.k = k; return c; }

export class Globo {
  constructor(o = {}) {
    this.R = o.R || 290; this.n = o.gajos || 16; const R = this.R, P = [], D = (this.D = 3), N = 15 * D, M = 11 * D; this.incl = o.incl ?? 0.1; // incl: se ve un poco desde abajo
    const a1 = 0.52; for (let i = 0; i <= N; i++) { const a = lerp(-Math.PI / 2, a1, i / N); P.push([R * Math.cos(a), R * Math.sin(a)]); }
    const b = P[N], ta = [-Math.sin(a1), Math.cos(a1)], fin = [R * 0.17, R * 1.4]; for (let i = 1; i <= M; i++) { const t = i / M, u = 1 - t, c1 = [b[0] + ta[0] * R * 0.36, b[1] + ta[1] * R * 0.36], c2 = [fin[0] + R * 0.12, fin[1] - R * 0.3]; P.push([0, 1].map((q) => u * u * u * b[q] + 3 * u * u * t * c1[q] + 3 * u * t * t * c2[q] + t * t * t * fin[q])); }
    this.P = P; this.boca = fin; this.trozos = {};
  }
  /** punto de la tela: v = índice (con decimales) en el perfil, a = ángulo (0 = de frente) */
  en(v, a) { const P = this.P, q = v * this.D, i = Math.min(P.length - 2, Math.floor(q)), f = q - i, r = lerp(P[i][0], P[i + 1][0], f), y = lerp(P[i][1], P[i + 1][1], f); return [r * Math.sin(a), y + this.incl * r * (Math.cos(a) - 0.0) * (y < 0 ? 1 : 1)]; }
  contorno() { const n = this.P.length, r = []; for (let i = 0; i < n; i++) r.push(this.en(i / this.D, Math.PI / 2)); for (let i = n - 1; i >= 0; i--) r.push(this.en(i / this.D, -Math.PI / 2)); return r; }
  _area(fn) { const k = 0.6, R = this.R, c = (this._c ||= document.createElement("canvas")); c.width = Math.ceil(R * 2.6 * k); c.height = Math.ceil(R * 3 * k); const g = c.getContext("2d", { willReadFrequently: true }); g.setTransform(k, 0, 0, k, c.width / 2, R * 1.2 * k); g.fillStyle = "#fff"; this._poli(g, this.contorno()); g.fill(); if (fn) { g.globalCompositeOperation = "destination-in"; this._poli(g, fn); g.fill(); } const d = g.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return s / 255 / k / k; }
  _poli(g, P) { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }
  /** forma: "mordisco" (dentellada redonda) o "pellizco" (jirón) */
  trozo(nombre, frac, o = {}) {
    if (this.trozos[nombre]) return this.trozos[nombre]; const { ang = 0.2, forma = "mordisco", dist = 1.06 } = o, R = this.R, cx = Math.cos(ang) * R * dist, cy = Math.sin(ang) * R * dist, total = this._area();
    const haz = (r) => { const P = [], n = forma === "mordisco" ? 264 : 44; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; let q = r; if (forma === "mordisco") q *= 0.93 + 0.12 * Math.abs(Math.sin(a * 5.5 + 0.4)); else q *= (i % 2 ? 0.84 : 1.08) * (0.94 + 0.16 * azar(i * 3.3)); P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * (forma === "mordisco" ? 1 : 1.18)]); } return P; };
    let a = 5, b = R * 1.6; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (this._area(haz(m)) / total < frac) a = m; else b = m; } const P = haz((a + b) / 2);
    return (this.trozos[nombre] = { P, c: [cx, cy], r: (a + b) / 2, frac: this._area(P) / total, ang, forma });
  }
  _piel(X, giro, W, color = true) { // gajos, bandas, sombra propia y costuras (en coordenadas de reposo pasadas por W)
    const n = this.n, m = Math.round((this.P.length - 1) / this.D) + 1, e = 1 / this.D, da = 2 * Math.PI / n, i0 = Math.ceil((-Math.PI / 2 - giro) / da - 1), V = [];
    const tira = (a0, a1, v0, v1, c) => { X.beginPath(); for (let v = v0; v < v1 - 1e-6; v += e) { const p = W(this.en(v, a0)); v === v0 ? X.moveTo(p[0], p[1]) : X.lineTo(p[0], p[1]); } let p = W(this.en(v1, a0)); X.lineTo(p[0], p[1]); for (let q = 1; q <= 3; q++) { p = W(this.en(v1, lerp(a0, a1, q / 3))); X.lineTo(p[0], p[1]); } for (let v = v1 - e; v >= v0 - 1e-6; v -= e) { p = W(this.en(Math.max(v0, v), a1)); X.lineTo(p[0], p[1]); } if (v0 > 0) for (let q = 2; q >= 1; q--) { p = W(this.en(v0, lerp(a0, a1, q / 3))); X.lineTo(p[0], p[1]); } X.closePath(); X.fillStyle = c; X.fill(); X.strokeStyle = c; X.lineWidth = 1.4; X.stroke(); };
    for (let i = i0; i < i0 + n; i++) { const a0 = Math.max(-Math.PI / 2, i * da + giro), a1 = Math.min(Math.PI / 2, (i + 1) * da + giro); if (a1 <= a0) continue; const q = ((i % 2) + 2) % 2; V.push([a0, a1, q]);
      tira(a0, a1, 0, 5, q ? OR[0] : RJ[1]); tira(a0, a1, 5, 16, RJ[q]); tira(a0, a1, 16, m - 1, q ? RJ[1] : OR[1]); }
    for (const [v0, v1] of [[4.7, 5.35], [15.7, 16.35]]) tira(-Math.PI / 2, Math.PI / 2, v0, v0 + 0.001, OR[0]), this._banda(X, W, v0, v1, OR[0]);
    X.strokeStyle = GRANA; X.lineWidth = 3 * PLUMA.k; X.globalAlpha = 0.75; X.beginPath(); for (const [a0] of V) { if (a0 <= -Math.PI / 2 + 0.01) continue; for (let v = 0; v <= m - 1 + 1e-6; v += e) { const p = W(this.en(v, a0)); v ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]); } } X.stroke(); X.globalAlpha = 1;
  }
  _banda(X, W, v0, v1, c) { X.beginPath(); const N = 18; for (let i = 0; i <= N; i++) { const p = W(this.en(v0, lerp(-Math.PI / 2, Math.PI / 2, i / N))); i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]); } for (let i = N; i >= 0; i--) { const p = W(this.en(v1, lerp(-Math.PI / 2, Math.PI / 2, i / N))); X.lineTo(p[0], p[1]); } X.closePath(); X.fillStyle = c; X.fill(); X.strokeStyle = GRANA; X.lineWidth = 2.4 * PLUMA.k; X.stroke(); }
  _texto(X, t, giro, W) { // enrolla el lienzo por columnas: x = r(v)·sen(a)
    const { c, ang = 0, v = 10, k = c.k } = t, w = c.width / k, h = c.height / k, r = this.en(v, Math.PI / 2)[0] * (t.rk || 1), n = Math.max(12, Math.min(150, Math.round(w / 6))), a0 = ang + giro - w / r / 2, da = w / r / n;
    for (let q = 0; q < n; q++) { const a = a0 + da * (q + 0.5); if (Math.abs(a) > 1.5) continue; const A = W([r * Math.sin(a - da / 2), 0]), B = W([r * Math.sin(a + da / 2), 0]), y = this.en(v, a)[1], p = W([r * Math.sin(a), y]), an = B[0] - A[0]; if (an <= 0.2) continue; const kz = 1 - 0.12 * (1 - Math.cos(a)); X.drawImage(c, q * c.width / n, 0, c.width / n + 0.6, c.height, p[0] - an / 2 - 0.35, p[1] - h * kz / 2, an + 0.9, h * kz); }
  }
  _luz(X, bb) { // volumen: brillo arriba a la izquierda, sombra granate con rayado de tiza y contraluz azul de la noche por la derecha
    const R = this.R; let g = X.createRadialGradient(-R * 0.36, -R * 0.42, R * 0.1, -R * 0.1, -R * 0.02, R * 1.42); g.addColorStop(0, "rgba(255,236,190,.42)"); g.addColorStop(0.26, "rgba(255,226,170,.12)"); g.addColorStop(0.5, "rgba(120,8,40,0)"); g.addColorStop(0.8, "rgba(96,4,44,.34)"); g.addColorStop(1, "rgba(52,4,48,.62)"); X.fillStyle = g; X.fillRect(...bb);
    X.save(); X.beginPath(); X.rect(...bb); X.arc(-R * 0.3, -R * 0.3, R * 1.18, 0, 7); X.clip("evenodd"); X.globalAlpha = 0.34; X.fillStyle = patronTrama(X, 2, "#4a0a34"); X.fillRect(...bb); X.restore();
    X.save(); X.globalAlpha = 0.5; X.strokeStyle = "#fff3d8"; X.lineCap = "round"; X.lineWidth = R * 0.034; X.beginPath(); X.arc(0, 0, R * 0.86, Math.PI * 1.12, Math.PI * 1.34); X.stroke(); X.lineWidth = R * 0.026; X.beginPath(); X.arc(0, 0, R * 0.86, Math.PI * 1.39, Math.PI * 1.43); X.stroke(); X.restore();
  }
  dibuja(X, o = {}) {
    const { x = 0, y = 0, s = 1, rot = 0, giro = 0, sq = 0, viento = 0, fase = 0, tira = null, quita = [], textos = [], cola = 9, boca = true } = o, R = this.R;
    const W = (p) => { let a = p[0] * (1 + sq * 0.8), b = p[1] * (1 - sq); a += viento * R * 0.02 * Math.sin(b / R * 2.4 + fase); if (tira) { const dx = tira.p[0] - a, dy = tira.p[1] - b, d = Math.exp(-(dx * dx + dy * dy) / (tira.r * tira.r)), e = d * d; a += tira.q[0] * e; b += tira.q[1] * e; } return [a, b]; }; this.W = W;
    X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); const C = this.contorno().map(W), bb = [-R * 1.9, -R * 1.7, R * 3.8, R * 3.6];
    if (boca) { const m = W([0, this.boca[1]]); X.fillStyle = "#4a0a2a"; X.beginPath(); X.ellipse(m[0], m[1] + 2, this.boca[0] * (1 + sq), R * 0.045, 0, 0, 7); X.fill(); X.strokeStyle = PLUMA.c || TINTA; X.lineWidth = 6 * PLUMA.k; X.stroke(); }
    const hoyos = quita.map((q) => q.P.map(W)); X.save(); for (const h of hoyos) { const p = new Path2D(); p.rect(...bb); h.forEach((a, i) => (i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1]))); p.closePath(); X.clip(p, "evenodd"); }
    if (cola) { this._poli(X, C); X.strokeStyle = "#eaf5ff"; X.lineWidth = cola + 12 * PLUMA.k; X.lineJoin = "round"; X.stroke(); }
    X.save(); this._poli(X, C); X.clip(); this._piel(X, giro, W); for (const t of textos) this._texto(X, t, giro, W); X.save(); X.scale(1 + sq * 0.8, 1 - sq); this._luz(X, bb); X.restore();
    X.save(); X.translate(-R * 0.075, -R * 0.05); this._poli(X, C); X.restore(); X.strokeStyle = "rgba(140,205,255,.55)"; X.lineWidth = 0; X.restore();
    this._poli(X, C); X.strokeStyle = PLUMA.c || TINTA; X.lineWidth = 9 * PLUMA.k; X.lineJoin = "round"; X.stroke(); X.restore();
    // borde rasgado: tela clara por el canto y tinta
    if (hoyos.length) { X.save(); this._poli(X, C); X.clip(); for (const h of hoyos) { this._poli(X, h); X.strokeStyle = PLUMA.c || TINTA; X.lineWidth = 30 * PLUMA.k; X.stroke(); X.strokeStyle = "#ffe3b0"; X.lineWidth = 17 * PLUMA.k; X.stroke(); } X.restore(); X.save(); for (const h of hoyos) { this._poli(X, C); X.clip(); this._poli(X, h); X.globalCompositeOperation = "source-over"; } X.restore(); }
    X.restore(); return W;
  }
  /** el trozo arrancado, con el dibujo que tenía en el globo; origen en su centro */
  pedazo(X, tr, o = {}) {
    const { x = 0, y = 0, s = 1, rot = 0, giro = 0, sx = 1, onda = 0, fase = 0, cola = 9, lienzo = false } = o, [cx, cy] = tr.c, W = (p) => { const a = p[0] - cx, b = p[1] - cy; return [cx + a * sx + onda * 9 * Math.sin(b / 26 + fase), cy + b + onda * 7 * Math.sin(a / 30 + fase * 1.3)]; }, C = this.contorno().map(W), h = tr.P.map(W), bb = [-this.R * 1.9, -this.R * 1.7, this.R * 3.8, this.R * 3.6];
    X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); X.translate(-(o.ancla ? o.ancla[0] : cx), -(o.ancla ? o.ancla[1] : cy)); // silueta = globo ∩ trozo
    X.save(); this._poli(X, h); X.clip(); if (cola) { this._poli(X, C); X.strokeStyle = "#eaf5ff"; X.lineWidth = cola + 12 * PLUMA.k; X.stroke(); } this._poli(X, C); X.strokeStyle = PLUMA.c || TINTA; X.lineWidth = 9 * PLUMA.k; X.stroke(); X.save(); this._poli(X, C); X.clip(); this._piel(X, giro, W); this._luz(X, bb); X.restore(); X.restore();
    X.save(); this._poli(X, C); X.clip(); this._poli(X, h); X.lineJoin = "round"; X.strokeStyle = PLUMA.c || TINTA; X.lineWidth = 16 * PLUMA.k; X.stroke(); X.strokeStyle = "#ffe3b0"; X.lineWidth = 7 * PLUMA.k; X.stroke(); X.restore(); X.restore();
  }
}
