// garra.js — la garra de HACIENDA en 3D (nació en el reel del 26-dic; aquí, suelta y reutilizable). Todo original.
//   import { garra } from "pasteleria/garra.js";  const G = garra(); esc.add(G.root);   // origen en la base del cuerpo; las uñas llegan a y ≈ −2,7; mide 2,6 de ancho de placa
//   G.abrir(0..1).ceja(a).encoger(k)     ceja: + enfado, − pena;   el cable sube 40 u
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { lerp } from "lib3d";
import { M, mesh, rb, cy, lienzo, texto, plano, NEGRA, TAU } from "feria/ciudad.js";
const COL = { rojo: 0xe3342b, rojo2: 0xb3211d, plomo: 0x3a4358 };

function formaPata(c0 = 0) {
  const s = new THREE.Shape();
  s.moveTo(-0.16, 0.16); s.bezierCurveTo(0.62, 0.3, 1.06, -0.28, 1.06, -1.0); s.bezierCurveTo(1.06, -1.72, 0.45, -2.18, -0.6, -2.42);
  s.bezierCurveTo(0.12, -2.02, 0.6, -1.62, 0.6, -1.0); s.bezierCurveTo(0.6, -0.5, 0.34, -0.24, -0.16, -0.2); s.closePath(); return s;
}
export function garra({ rotulo = "HACIENDA" } = {}) {
  const root = new THREE.Group(), cuerpo = new THREE.Group(); root.add(cuerpo);
  const rojo = M(COL.rojo, 0.3, 0.05), rojoO = M(COL.rojo2, 0.42, 0.05), acero = M(0xc3cbd8, 0.3, 0.75), plomo = M(COL.plomo, 0.45, 0.4), goma = M(0x232b45, 0.6);
  const perfil = [[0, 1.62], [0.3, 1.61], [0.62, 1.52], [0.9, 1.3], [1.06, 0.98], [1.1, 0.62], [1.1, 0.2], [1.02, 0.06], [0.6, 0], [0, 0]].map((p) => new THREE.Vector2(...p));
  cuerpo.add(mesh(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(44).reverse(), 56), rojo));
  cuerpo.add(mesh(new THREE.TorusGeometry(1.09, 0.085, 12, 56), acero, [0, 0.12, 0], [Math.PI / 2, 0, 0]));
  cuerpo.add(cy(0.34, 0.44, 0.26, plomo, [0, 1.7, 0])); cuerpo.add(cy(0.24, 0.24, 0.42, acero, [0, 1.98, 0])); cuerpo.add(mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 28), rojoO, [0, 2.2, 0], [Math.PI / 2, 0, 0]));
  const txc = lienzo(64, 256, (g, w, h) => { g.fillStyle = "#8b95a8"; g.fillRect(0, 0, w, h); g.lineWidth = 15; for (let i = -4; i < 14; i++) { g.strokeStyle = "#cfd6e2"; g.beginPath(); g.moveTo(-10, i * 32); g.lineTo(w + 10, i * 32 + 44); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#5b667c"; g.beginPath(); g.moveTo(-10, i * 32 + 14); g.lineTo(w + 10, i * 32 + 58); g.stroke(); g.lineWidth = 15; } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  txc.repeat.set(2, 34);
  const cable = mesh(new THREE.CylinderGeometry(0.115, 0.115, 40, 18), new THREE.MeshStandardMaterial({ map: txc, roughness: 0.45, metalness: 0.3 }), [0, 22.2, 0]); cuerpo.add(cable);
  // placa
  const tp = lienzo(1024, 288, (g, w, h) => { g.fillStyle = "#18224a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff0d2"; g.lineWidth = 12; g.beginPath(); g.roundRect(22, 22, w - 44, h - 44, 34); g.stroke(); texto(g, rotulo, w / 2, h / 2, 170, w - 130, "#fff6e4", NEGRA); });
  for (const s of [1, -1]) {
    const pl = new THREE.Group(); pl.position.set(0, 0.42, s * 1.15); pl.rotation.y = s < 0 ? Math.PI : 0;
    pl.add(rb(2.62, 0.78, 0.14, 0.09, M(0x18224a, 0.5))); const t = plano(2.5, 0.703, tp); t.position.z = 0.074; pl.add(t);
    for (const x of [-1.2, 1.2]) for (const y of [-0.28, 0.28]) pl.add(cy(0.035, 0.035, 0.03, acero, [x, y, 0.075], [Math.PI / 2, 0, 0], 12));
    cuerpo.add(pl);
  }
  // dos tornillos: los «ojos» (la ranura hace de ceja)
  const ojos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.42, 1.24, 1.02); g.rotation.set(-0.16, s * 0.16, 0); g.add(cy(0.25, 0.29, 0.5, rojoO, [0, -0.02, -0.26], [Math.PI / 2, 0, 0]));
    g.add(cy(0.27, 0.27, 0.09, plomo, [0, 0, 0.0], [Math.PI / 2, 0, 0])); g.add(mesh(new THREE.SphereGeometry(0.235, 28, 14, 0, TAU, 0, Math.PI / 2), M(0xe6ebf3, 0.24, 0.55), [0, 0, 0.04], [Math.PI / 2, 0, 0]));
    g.children[2].scale.y = 0.5; const ran = rb(0.42, 0.085, 0.05, 0.02, M(0x141a33, 0.7), [0, 0, 0.145]); const r = new THREE.Group(); r.add(ran); g.add(r); cuerpo.add(g); return { g, r, s };
  });
  // tapa inferior de acero con tornillos y pistón (se ve en los contrapicados)
  cuerpo.add(cy(0.98, 0.98, 0.08, plomo, [0, 0.0, 0])); cuerpo.add(cy(0.5, 0.42, 0.3, acero, [0, -0.1, 0])); cuerpo.add(cy(0.24, 0.2, 0.34, rojoO, [0, -0.28, 0])); for (let i = 0; i < 8; i++) cuerpo.add(cy(0.06, 0.06, 0.06, acero, [Math.cos((i / 8) * TAU) * 0.72, -0.05, Math.sin((i / 8) * TAU) * 0.72], [0, 0, 0], 6));
  // cuatro patas en cruz de aspa: por delante se ve lo que agarra
  let geoP = new THREE.ExtrudeGeometry(formaPata(), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 22 }); geoP.translate(0, 0, -0.15); geoP = toCreasedNormals(geoP, 0.75); // sin facetas en los cantos curvos
  const patas = [0, 1, 2, 3].map((i) => {
    const eje = new THREE.Group(); eje.rotation.y = Math.PI / 4 + (i * Math.PI) / 2; const art = new THREE.Group(); art.position.set(0.82, 0.02, 0); eje.add(art);
    art.add(mesh(geoP, rojo)); art.add(cy(0.2, 0.2, 0.52, acero, [0.02, -0.02, 0], [Math.PI / 2, 0, 0])); art.add(cy(0.1, 0.1, 0.58, plomo, [0.02, -0.02, 0], [Math.PI / 2, 0, 0], 6));
    art.add(cy(0.13, 0.13, 0.46, acero, [0.84, -1.02, 0], [Math.PI / 2, 0, 0]));
    const una = mesh(new THREE.CapsuleGeometry(0.115, 0.34, 6, 16), goma, [-0.34, -2.32, 0], [0, 0, -1.28]); una.scale.z = 1.5; art.add(una);
    cuerpo.add(eje); return art;
  });
  const G = { root, cuerpo, patas, ojos, cable,
    abrir(k) { patas.forEach((p) => (p.rotation.z = lerp(0.0, 0.85, k))); return G; },
    ceja(a) { ojos.forEach((o) => (o.r.rotation.z = -o.s * a)); return G; },          // + enfado \ /   − pena / \   0 indiferencia
    encoger(k) { patas.forEach((p) => { p.position.y = 0.02 + 0.3 * k; }); return G; } };
  return G.abrir(0.2).ceja(0.4);
}

