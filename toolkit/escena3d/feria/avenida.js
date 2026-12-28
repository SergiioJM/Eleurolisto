// avenida.js — avenida de feria en Nochevieja (31-dic): dos hileras de fachadas a lo largo de z, campanario al fondo (z negativa), farolas, casetas, carpas, globos y guirnaldas.
//   const AV = avenida({ z0: -46, z1: 118, x: 13.5 });   en userData: { reloj, torre }.   Deja libre el centro (|x| < 7) para una atracción larga.
import * as THREE from "three";
import { lerp } from "lib3d";
import { edificio, campanario, farola, arbolito, fusiona, instancias, mesh, grupo, bx, M, confetiSuelo, azar } from "./ciudad.js";
import { caseta, carpa, globos } from "./feria.js";

export function avenida({ z0 = -46, z1 = 118, x = 13.5, alza = 1.18 } = {}) {
  const g = new THREE.Group(), est = new THREE.Group(), w = 7.6; let i = 0;
  for (const s of [-1, 1]) { let z = z0; while (z < z1) { const e = edificio(i, w, 3 + Math.floor(azar(i + 5) * 3.4), 4); e.scale.setScalar(alza); e.position.set(s * x, 0, z + (w * alza) / 2); e.rotation.y = -s * Math.PI / 2; est.add(e); z += w * alza + 0.05; i++; } // segunda hilera, más alta
    for (let q = z0 + 4; q < z1; q += 10.4) { const e = edificio(i + 3, 9.6, 5 + Math.floor(azar(i + 31) * 3), 4); e.scale.setScalar(alza); e.position.set(s * (x + 11), 0, q); e.rotation.y = -s * Math.PI / 2; e.traverse((o) => (o.castShadow = false)); est.add(e); i++; }
    for (let q = z0 + 6, n = 0; q < z1; q += 8.2, n++) { const f = farola(); f.scale.setScalar(1.15); f.position.set(s * 6.9, 0, q); f.rotation.y = Math.PI / 2; est.add(f); if (n % 3 === 2) { const c = carpa(n + (s > 0 ? 2 : 0), 2.5, 5.6); c.position.set(s * 9.6, 0, q + 4.1); est.add(c); } else { const c = caseta(n + (s > 0 ? 1 : 3), 3.3); c.position.set(s * 9.9, 0, q + 4.1); c.rotation.y = -s * Math.PI / 2; est.add(c); } if (n % 4 === 1) { const b = globos(8, 1, n); b.position.set(s * 7.6, 0.2, q + 1.4); est.add(b); } }
    const ac = bx(6.6, 0.16, z1 - z0, M(0x9aa8f4, 0.75), [s * (x - 3.2), 0.08, (z0 + z1) / 2]); ac.castShadow = false; est.add(ac); }
  g.add(fusiona(est)); const ca = campanario(); ca.scale.setScalar(1.75); const rel = ca.userData.reloj; ca.position.set(0, 0, z0 - 4); const caf = fusiona(ca); caf.position.copy(ca.position); caf.scale.copy(ca.scale); g.add(caf);
  const lu = [], cab = [], cu = (A, B, f, n) => { const pts = []; for (let k = 0; k <= n; k++) { const u = k / n, p = [lerp(A[0], B[0], u), lerp(A[1], B[1], u) - f * 4 * u * (1 - u), lerp(A[2], B[2], u)]; pts.push(new THREE.Vector3(...p)); if (k && k < n) lu.push({ p: [p[0], p[1] - 0.15, p[2]], s: 0.14, c: [0xffc566, 0xffc566, 0xff7b93, 0xffc566, 0x8fe6ff, 0xffc566, 0x9dffb0][lu.length % 7], k: 2.4 }); } cab.push(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.024, 5), M(0x2b3678, 0.6))); };
  for (const s of [-1, 1]) for (let q = z0 + 6; q + 8.2 < z1; q += 8.2) { cu([s * 6.9, 5.2, q], [s * 6.9, 5.2, q + 8.2], 1.0, 11); cu([s * 6.9, 5.2, q], [s * (x - 0.3), 11.2, q + 4], 1.2, 11); }
  g.add(fusiona(grupo(...cab))); g.add(instancias(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), lu));
  const cf = []; for (let q = z0 + 8; q < z1; q += 14) { const c = confetiSuelo(150, 7.4); c.position.z = q; cf.push(c); g.add(c); } g.userData = { reloj: rel, torre: caf }; return g;
}
