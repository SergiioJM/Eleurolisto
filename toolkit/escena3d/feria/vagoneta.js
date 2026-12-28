// vagoneta.js — vagoneta de juguete para la vía de via3d.js, con TU dinero en un marcador mecánico (delante, detrás y en el salpicadero). Genérica, sin marcas.
//   const VG = crearVagoneta({ rotulo: "TU DINERO" });  esc.add(VG.root);   frente en +z; origen en el raíl; Listo: VG.asiento (Vector3 local) con escala ≈ 0,62
//   VG.pon(euros, tono)   tono: -1 rojo · 0 ámbar · 1 verde (admite intermedios);   VG.ver({ frente, detras, cabina })
//   VG.barra.rotation.x abre la barra de seguridad; VG.ruedas(giro)
//   marcador({ w, rotulo }) suelto: g.userData.pon(euros, tono). Cinco tambores con punto de millares: el primero se queda en blanco por debajo de 10.000.
import * as THREE from "three";
import { clamp, lerp } from "lib3d";
import { M, luzM, mesh, rb, cy, es, lienzo, texto, plano, cifra, TAU } from "./ciudad.js";

export const SLABF = "400 %px 'Alfa Slab One'", NEGRAF = "400 %px 'Archivo Black'";
const tira = (vacio) => lienzo(160, 2560, (g, w) => { g.fillStyle = "#20264c"; g.fillRect(0, 0, w, 2560); for (let i = 0; i < 10; i++) { const d = g.createLinearGradient(0, i * 256, 0, i * 256 + 256); d.addColorStop(0, "rgba(0,0,0,.35)"); d.addColorStop(0.22, "rgba(0,0,0,0)"); d.addColorStop(0.78, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(0,0,0,.35)"); if (!(vacio && i === 0)) texto(g, String(i), w / 2, 128 + i * 256, 236, 152, "#ffffff", NEGRAF); g.fillStyle = d; g.fillRect(0, i * 256, w, 256); } }, { wrapT: THREE.RepeatWrapping });
let _t0 = null, _t1 = null;
const TONOS = [new THREE.Color(0xff5548), new THREE.Color(0xffbe3d), new THREE.Color(0x46e287)];

export function marcador({ w = 1.95, rotulo = "TU DINERO", marco = 0xffc547, luz = 0.62 } = {}) {
  _t0 ||= tira(true); _t1 ||= tira(false);
  const g = new THREE.Group(), k = w / 1.95, G = new THREE.Group(); G.scale.setScalar(k); g.add(G); const H = rotulo ? 0.98 : 0.68, yV = rotulo ? -0.15 : 0;
  G.add(rb(1.95, H, 0.16, 0.07, M(marco, 0.36, 0.15))); G.add(rb(1.85, H - 0.1, 0.17, 0.05, M(0x1d275f, 0.45), [0, 0, 0.01])); G.add(rb(1.78, 0.56, 0.17, 0.04, M(0x0f1330, 0.5), [0, yV, 0.018]));
  const mats = [_t0, _t1].map((t) => new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: luz, roughness: 0.5 }));
  const cel = 0.285, xs = [-0.755, -0.47, -0.105, 0.18, 0.465], R = 0.62, al = 0.48, dig = xs.map((x, i) => { const ge = new THREE.CylinderGeometry(R, R, cel - 0.02, 14, 1, true, -al / 2 / R, al / R); ge.rotateZ(Math.PI / 2); // porción de tambor con el eje en x, mirando a +z
    const q = new THREE.Mesh(ge, mats[i ? 1 : 0]); q.position.set(x, yV, 0.115 - R + 0.012); G.add(q); return q; });
  dig.forEach((q) => { const p = q.geometry.attributes.position, uv = q.geometry.attributes.uv, a = []; for (let j = 0; j < p.count; j++) { const ang = Math.atan2(p.getY(j), p.getZ(j)); a.push(ang * R / al); uv.setX(j, p.getX(j) / (cel - 0.02) + 0.5); } q.userData.a = a; q.geometry.computeVertexNormals(); const nn = q.geometry.attributes.normal; for (let j = 0; j < p.count; j++) nn.setXYZ(j, 0, p.getY(j) / R, p.getZ(j) / R); q.material.side = THREE.DoubleSide; });
  const pone = (q, v) => { const uv = q.geometry.attributes.uv, a = q.userData.a; for (let j = 0; j < a.length; j++) uv.setY(j, 1 - (v + 0.5 - a[j] * 0.94) / 10); uv.needsUpdate = true; };
  const mS = new THREE.MeshStandardMaterial({ color: 0xffbe3d, roughness: 0.4, emissive: 0xffbe3d, emissiveIntensity: luz * 0.8 }); const pt = es(0.034, mS, [-0.288, yV - 0.15, 0.115]); G.add(pt); { const e = cifra("€", { alto: 0.3, fondo: 0.12, seg: 7 }); e.userData.letras[0].userData.me.material = [mS, mS]; e.position.set(0.755, yV - 0.15, 0.105); G.add(e); }
  if (rotulo) { const t = lienzo(1024, 170, (c, a, b) => { c.fillStyle = "#1d275f"; c.fillRect(0, 0, a, b); texto(c, rotulo, a / 2, b / 2 + 4, 150, a - 40, "#fff1d6", SLABF); }), p = plano(1.6, 1.6 * 170 / 1024, t, { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.4 }); p.position.set(0, 0.29, 0.0975); G.add(p); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) G.add(es(0.026, M(0xfff1d6, 0.3, 0.4), [x * 0.925, y * (H / 2 - 0.05), 0.085]));
  g.userData.pon = (v, tono = 0) => { const c = tono < 0 ? TONOS[1].clone().lerp(TONOS[0], clamp(-tono)) : TONOS[1].clone().lerp(TONOS[2], clamp(tono)); for (const m of mats) { m.color.copy(c); m.emissive.copy(c); } mS.color.copy(c); mS.emissive.copy(c);
    const s = (f, d) => clamp((f - 1 + d) / d), u = v % 10, /* cada tambor arrastra al siguiente solo al pasar del 9 al 0 */ a = (v / 10) % 10, b = (v / 100) % 10, d = (v / 1000) % 10, e = v / 10000; pone(dig[4], u); pone(dig[3], Math.floor(a) + s(a % 1, 0.1)); pone(dig[2], Math.floor(b) + s(b % 1, 0.05)); pone(dig[1], Math.floor(d) + s(d % 1, 0.02)); pone(dig[0], Math.floor(e) + s(e % 1, 0.006)); };
  g.userData.pon(10000, 0); return g;
}

export function crearVagoneta({ color = 0xe8323c, color2 = 0xfff1d6, rotulo = "TU DINERO" } = {}) {
  const root = new THREE.Group(), c = new THREE.Group(); root.add(c); const oro = M(0xffc547, 0.3, 0.35), rojo = M(color, 0.3, 0.05), crema = M(color2, 0.5), osc = M(0x27306b, 0.5), goma = M(0x2a3164, 0.6), W = 1.62;
  const perfil = [[-1.12, 0.34], [-1.22, 0.62], [-1.24, 1.02], [-1.16, 1.36], [-0.98, 1.47], [-0.8, 1.4], [-0.66, 1.08], [-0.2, 0.93], [0.3, 0.95], [0.62, 1.12], [0.92, 1.1], [1.16, 0.9], [1.24, 0.6], [1.14, 0.34]].map((q) => new THREE.Vector2(...q)); // costado: respaldo alto, bañera y morro
  const sh = new THREE.Shape(new THREE.SplineCurve(perfil).getPoints(70)); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: W - 0.24, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 6, steps: 1 }); ge.translate(0, 0, -(W - 0.24) / 2); ge.rotateY(-Math.PI / 2); // (z, y) de la forma → mundo
  c.add(mesh(ge, rojo)); // interior acolchado (tapa oscura de la bañera) y banda crema
  c.add(rb(1.26, 0.1, 1.0, 0.05, M(0x7a1622, 0.7), [0, 1.06, -0.18], [0.02, 0, 0])); c.add(rb(1.3, 0.62, 0.16, 0.08, M(0xffd9b0, 0.7), [0, 1.3, -0.74], [-0.16, 0, 0]));
  const curv = (x, d = 0) => { const p = new THREE.SplineCurve(perfil).getPoints(60).slice(6, 53).map((q) => new THREE.Vector3(x, q.y + d, q.x)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 80, 0.045, 8); }; for (const x of [-W / 2 - 0.0, W / 2 + 0.0]) { const o = mesh(curv(x), oro); c.add(o); }
  for (const s of [-1, 1]) { c.add(rb(0.05, 0.14, 2.1, 0.02, crema, [s * (W / 2 + 0.0), 0.52, 0.0])); const m = new THREE.Group(); m.add(cy(0.27, 0.27, 0.07, oro, [0, 0, 0], [0, 0, Math.PI / 2], 36)); const e = cifra("€", { alto: 0.3, fondo: 0.12, color: 0x15924a, lado: 0x15924a }); e.rotation.y = s * Math.PI / 2; e.position.set(s * 0.045, -0.15, 0); m.add(e); m.position.set(s * (W / 2 + 0.03), 0.78, 0.1); c.add(m); for (const z of [-0.72, 0.78]) c.add(es(0.055, luzM(0xffc873, 2.0), [s * (W / 2 + 0.03), 0.78, z])); }
  // bastidor y ruedas que abrazan el raíl
  c.add(rb(1.0, 0.16, 1.95, 0.06, osc, [0, 0.27, 0])); const rued = []; for (const x of [-0.56, 0.56]) for (const z of [-0.68, 0.68]) { const r = new THREE.Group(); r.position.set(x, 0.225, z); r.add(cy(0.15, 0.15, 0.15, goma, [0, 0, 0], [0, 0, Math.PI / 2], 26)); r.add(cy(0.085, 0.085, 0.17, oro, [0, 0, 0], [0, 0, Math.PI / 2], 6)); c.add(r); rued.push(r); c.add(cy(0.08, 0.08, 0.1, goma, [x + Math.sign(x) * 0.15, 0.0, z], [0, 0, 0], 18)); c.add(rb(0.09, 0.34, 0.24, 0.03, osc, [x + Math.sign(x) * 0.16, 0.16, z])); }
  // barra de seguridad
  const barra = new THREE.Group(); barra.position.set(0, 1.0, -0.12); { const p = [[-0.66, 0, 0], [-0.67, 0.26, 0.2], [-0.6, 0.38, 0.52], [-0.3, 0.39, 0.58], [0, 0.39, 0.59], [0.3, 0.39, 0.58], [0.6, 0.38, 0.52], [0.67, 0.26, 0.2], [0.66, 0, 0]].map((q) => new THREE.Vector3(...q)); barra.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 80, 0.052, 12), oro)); for (const x of [-0.32, 0.32]) barra.add(cy(0.075, 0.075, 0.3, M(0x27306b, 0.7), [x, 0.39, 0.585], [0, 0, Math.PI / 2], 18)); } c.add(barra);
  const mF = marcador({ rotulo }), mB = marcador({ rotulo }), mC = marcador({ w: 1.12, rotulo: null }); mF.position.set(0, 0.66, 1.34); mF.rotation.x = -0.1; mB.position.set(0, 0.82, -1.4); mB.rotation.set(0, Math.PI, 0); mB.rotation.x = 0.06; mC.position.set(0, 1.56, 0.86); mC.rotation.set(-0.5, Math.PI, 0, "YXZ"); c.add(mF, mB, mC); c.add(rb(1.5, 0.5, 0.2, 0.08, osc, [0, 0.62, 1.2])); c.add(rb(1.5, 0.6, 0.2, 0.08, osc, [0, 0.8, -1.26])); mC.visible = false;
  root.rotation.order = "XYZ";
  return { root, c, barra, asiento: new THREE.Vector3(0, 0.36, -0.2), frente: mF, detras: mB, cabina: mC, pon: (v, t) => { for (const m of [mF, mB, mC]) if (m.visible) m.userData.pon(v, t); }, ver: ({ frente = true, detras = true, cabina = false } = {}) => { mF.visible = frente; mB.visible = detras; mC.visible = cabina; }, ruedas: (a) => rued.forEach((r) => (r.rotation.x = a)) };
}
