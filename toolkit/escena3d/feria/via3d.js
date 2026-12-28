// via3d.js — montaña rusa de juguete cuya ALTURA es un dato (31-dic, reel «¿Vendes o aguantas?»). Una vía plana en x = 0 que corre hacia +z.
//   const V = crearVia({ vertices: [[z, y], …], radio: 1.3, color: (z, pend) => hex });   esc.add(V.g)
//     vertices: picos, valles y puntos intermedios. Las esquinas se redondean (radio ≈ u de arco) y se corrige la altura para que cada pico y cada valle
//     quede EXACTAMENTE a la altura pedida (la curva es la gráfica).
//   V.en(s) → { p: Vector3, t: Vector3 (tangente), pitch }     s = u de arco;   V.sDeZ(z) y V.zDeS(s) convierten;   V.alto(z) = altura en z;   V.L = largo
//   V.coloca(objeto, s, { base: 1.4 }) → apoya un coche en la vía (posición e inclinación con las dos ruedas)
//   Por defecto la vía es roja donde baja y verde donde sube. Pilares, traviesas y bombillas fijas incluidos.
//   cadena(V, z0, z1) → eslabones que suben; en cada fotograma: ca.userData.act(s0)   (s0 crece con el tiempo)
import * as THREE from "three";
import { clamp, lerp } from "lib3d";
import { M, luzM } from "./ciudad.js";

const ROJO = 0xef3b3b, VERDE = 0x22c55e, CREMA = 0xfff1d6;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

function curva(vert, radio) { // polilínea → muestreo por arco → gaussiana → corrección de alturas
  const N = 1400, v = vert.map((q) => [...q]); let P;
  const traza = () => {
    const L = [0]; for (let i = 1; i < v.length; i++) L.push(L[i - 1] + Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]));
    const T = L[L.length - 1], ds = T / N, q = []; let j = 0;
    for (let i = 0; i <= N; i++) { const s = i * ds; while (j < v.length - 2 && s > L[j + 1]) j++; const k = (s - L[j]) / (L[j + 1] - L[j]); q.push([lerp(v[j][0], v[j + 1][0], k), lerp(v[j][1], v[j + 1][1], k)]); }
    const R = Math.max(1, Math.round((radio * 2.2) / ds)), w = []; let sw = 0; for (let k = -R; k <= R; k++) { const e = Math.exp(-((k * ds) ** 2) / (2 * (radio * 0.72) ** 2)); w.push(e); sw += e; }
    const ex = (i) => (i < 0 ? [2 * q[0][0] - q[-i][0], 2 * q[0][1] - q[-i][1]] : i > N ? [2 * q[N][0] - q[2 * N - i][0], 2 * q[N][1] - q[2 * N - i][1]] : q[i]);
    P = q.map((_, i) => { let a = 0, b = 0; for (let k = -R; k <= R; k++) { const o = ex(i + k), e = w[k + R]; a += o[0] * e; b += o[1] * e; } return [a / sw, b / sw]; });
    return L.map((s) => Math.round(s / ds));
  };
  for (let it = 0; it < 14; it++) {
    const ix = traza();
    for (let i = 1; i < v.length - 1; i++) { const a = Math.sign(vert[i][1] - vert[i - 1][1]), b = Math.sign(vert[i][1] - vert[i + 1][1]); let y = P[ix[i]][1]; if (a === b && a) { const u = Math.round((ix[i] - ix[i - 1]) * 0.45), d = Math.round((ix[i + 1] - ix[i]) * 0.45); for (let k = ix[i] - u; k <= ix[i] + d; k++) y = a > 0 ? Math.max(y, P[k][1]) : Math.min(y, P[k][1]); } v[i][1] += (vert[i][1] - y) * 0.9; }
  }
  traza(); return P;
}

// tubo con sección en el plano (x, normal) y color por vértice
function tubo(pts, nor, x, sube, r, cols, seg = 10) {
  const pos = [], nr = [], co = [], idx = [], n = pts.length;
  for (let i = 0; i < n; i++) for (let k = 0; k <= seg; k++) { const a = (k / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(x + c * r, pts[i][1] + nor[i][1] * (sube + s * r), pts[i][0] + nor[i][0] * (sube + s * r)); nr.push(c, nor[i][1] * s, nor[i][0] * s); const q = cols[i]; co.push(q.r, q.g, q.b); }
  const W = seg + 1; for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * W + k, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); return g;
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4();
export function barras(lista, mt, seg = 8) { // [[a, b, radio], …] → un solo InstancedMesh de cilindros
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, seg), mt, lista.length); lista.forEach(([a, b, r], i) => { _a.set(...a); _b.set(...b); _d.copy(_b).sub(_a); const L = _d.length(); _q.setFromUnitVectors(_Y, _d.normalize()); _a.add(_b).multiplyScalar(0.5); im.setMatrixAt(i, _m.compose(_a, _q, _s.set(r, L, r))); }); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; return im;
}

export function crearVia({ vertices, radio = 1.3, color = null, neutro = null, trocha = 0.56, soportes = 2.3, desde = -1e9, hasta = 1e9, bombillas = true, patas = 0.085, colorPata = 0xaebbf6 } = {}) {
  const P = curva(vertices, radio), n = P.length, S = [0], T = [], N = [];
  for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; T.push([(b[0] - a[0]) / d, (b[1] - a[1]) / d]); N.push([-T[i][1], T[i][0]]); }
  const L = S[n - 1], g = new THREE.Group();
  const busca = (arr, x, get) => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (get(arr[m]) <= x) a = m; else b = m; } const u = get(arr[a]), w = get(arr[b]); return [a, clamp((x - u) / (w - u || 1))]; };
  const en = (s) => { const [i, k] = busca(S, clamp(s, 0, L), (q) => q); const y = lerp(P[i][1], P[i + 1][1], k), z = lerp(P[i][0], P[i + 1][0], k), tz = lerp(T[i][0], T[i + 1][0], k), ty = lerp(T[i][1], T[i + 1][1], k); return { p: new THREE.Vector3(0, y, z), t: new THREE.Vector3(0, ty, tz).normalize(), pitch: Math.atan2(ty, tz) }; };
  const sDeZ = (z) => { const [i, k] = busca(P, z, (q) => q[0]); return lerp(S[i], S[i + 1], k); }, zDeS = (s) => en(s).p.z, alto = (z) => { const [i, k] = busca(P, z, (q) => q[0]); return lerp(P[i][1], P[i + 1][1], k); };
  const cR = new THREE.Color(ROJO), cV = new THREE.Color(VERDE), cC = new THREE.Color(CREMA), cN = new THREE.Color(neutro ?? CREMA);
  const col = (z, pend) => { if (color) { const c = color(z, pend); if (c !== null && c !== undefined) return new THREE.Color(c); } return cC.clone().lerp(cR, smooth(0.1, 0.34, -pend)).lerp(cV, smooth(0.1, 0.34, pend)); };
  const dentro = P.map((q) => q[0] >= desde && q[0] <= hasta), i0 = dentro.indexOf(true), i1 = dentro.lastIndexOf(true), paso = 4, id = []; for (let i = i0; i <= i1; i += paso) id.push(i); if (id[id.length - 1] !== i1) id.push(i1);
  const pts = id.map((i) => P[i]), nor = id.map((i) => N[i]), cols = id.map((i) => col(P[i][0], T[i][1])), bl = id.map(() => new THREE.Color(0xf4f7ff));
  const mR = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25 }), mE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 });
  for (const s of [-1, 1]) { const o = new THREE.Mesh(tubo(pts, nor, s * trocha, 0, 0.075, bl), mR); o.castShadow = o.receiveShadow = true; g.add(o); const o2 = new THREE.Mesh(tubo(pts, nor, s * trocha, -0.13, 0.085, cols), mE); o2.castShadow = true; o2.receiveShadow = true; g.add(o2); }
  { const o = new THREE.Mesh(tubo(pts, nor, 0, -0.42, 0.17, cols, 14), mE); o.castShadow = o.receiveShadow = true; g.add(o); }
  // traviesas en «V» que unen raíles y espina
  const tr = [], lz = [], sI = S[i0], sF = S[i1]; for (let s = sI + 0.2; s < sF; s += 0.62) { const e = en(s), nn = [0, e.t.z, -e.t.y], f = (x, u) => [x, e.p.y + nn[1] * u, e.p.z + nn[2] * u]; tr.push([f(-trocha, -0.09), f(0, -0.42), 0.055, s], [f(trocha, -0.09), f(0, -0.42), 0.055, s], [f(-trocha, -0.1), f(trocha, -0.1), 0.05, s]); if (bombillas && Math.round((s - sI) / 0.62) % 2) for (const x of [-1, 1]) lz.push(f(x * (trocha + 0.13), -0.13)); }
  const mT = new THREE.MeshStandardMaterial({ roughness: 0.45 }), im = barras(tr, mT, 7); tr.forEach((q, i) => { const z = zDeS(q[3]), e = en(q[3]); im.setColorAt(i, col(z, e.t.y)); }); g.add(im);
  if (lz.length) { const b = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 10, 8), luzM(0xffc873, 2.2), lz.length); lz.forEach((p, i) => b.setMatrixAt(i, _m.makeTranslation(...p))); b.frustumCulled = false; g.add(b); }
  // pilares en «A» con travesaños y cruces
  const ba = []; if (soportes) for (let z = P[i0][0] + 0.5; z < P[i1][0]; z += soportes) { const h = alto(z) - 0.55; if (h < 0.6) continue; const ab = 0.42 + 0.085 * h, w = (y) => lerp(ab, 0.26, y / h); for (const s of [-1, 1]) ba.push([[s * ab, 0, z], [s * 0.26, h, z], patas]); const nT = Math.max(1, Math.round(h / 2.6)); for (let i = 1; i <= nT; i++) { const y = (h * i) / (nT + 0.35), y0 = (h * (i - 1)) / (nT + 0.35); ba.push([[-w(y), y, z], [w(y), y, z], patas * 0.62]); ba.push([[(i % 2 ? -1 : 1) * w(y0), y0, z], [(i % 2 ? 1 : -1) * w(y), y, z], patas * 0.5]); } }
  if (ba.length) { const o = barras(ba, M(colorPata, 0.5, 0.1), 8); g.add(o); g.userData.patas = o; }
  const coloca = (o, s, { base = 1.35 } = {}) => { const a = en(s - base / 2).p, b = en(s + base / 2).p, d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(0.5); const pitch = Math.atan2(d.y, d.z); o.rotation.set(-pitch, 0, 0); return pitch; };
  return { g, en, sDeZ, zDeS, alto, coloca, L, trocha };
}

export function cadena(V, z0, z1, paso = 0.24) { // cadena de subida entre raíles: eslabones alternos que avanzan con s0
  const a = V.sDeZ(z0), L = V.sDeZ(z1) - a, n = Math.floor(L / paso), im = new THREE.InstancedMesh(new THREE.TorusGeometry(0.075, 0.026, 6, 12), M(0x3a4170, 0.35, 0.6), n), o = new THREE.Object3D(); im.castShadow = true; im.frustumCulled = false;
  im.userData.act = (s0) => { const f = (((s0 % (paso * 2)) + paso * 2) % (paso * 2)); for (let i = 0; i < n; i++) { const e = V.en(a + (i - 1) * paso + f); o.position.set(0, e.p.y + e.t.z * -0.04, e.p.z - e.t.y * -0.04); o.rotation.set(-e.pitch, 0, 0); o.scale.set(1, 1, 1.45); o.updateMatrix(); const m = o.matrix; _m.makeRotationX(Math.PI / 2); if (i % 2) _m.premultiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)); im.setMatrixAt(i, m.multiply(_m)); } im.instanceMatrix.needsUpdate = true; };
  im.userData.act(0); return im;
}
