// listo3d.js — LISTO, la mascota de El Euro Listo, en 3D (Three.js) para escena3d. UN MODELADO POR TIPO DE EDICIÓN.
// import { crearListo } from "../../toolkit/mascota/listo3d.js";
//   const L = crearListo({ estilo, escala });  escena.add(L.root);  L.root.position.set(x, 0, z);   // pies en y = 0
//   en renderAt(t):  L.actualizar(t, { expr, pose, glow, mira:[x,y] });
//   estilo: 'toon'       (por defecto · R2 "Tienes X años": cristal transparente, ojos grandes brillantes, suave)
//           'plastilina' (R5: todo mate y opaco tipo plastilina, € en relieve en el frente, ojos negros ovalados)
//           'lowpoly'    (R7 simulación low-poly: facetas planas, € y ojos de bloques, como persona() de lib3d)
//           'ilustrado'  (R3 v2, 28-dic: lámina ilustrada con tinta; necesita los materiales de escena3d/tinta.js: crearListo({ estilo: 'ilustrado', tinta: { T, ponId } }). Opaco, brazos de línea,
//                         cejas que actúan (ceja: [altura, giro] a mano), boca con lengua, € neón pegado al cristal y brillo de vidrio dibujado)
//   expr: 'normal' | 'feliz' | 'idea' | 'sorpresa' | 'preocupado' | 'habla' | 'guino'
//   anim: 'entrada'|'salto'|'giro'|'baile'|'temblor'|'cohete'|'desinfla'|'rebote'|'asoma' (+ animT = s desde que empieza): mismas animaciones que en 2D
//   acc: ['gafas','monoculo','chistera','corona','cadena','pajarita','billetes','gorroRoto','parche','bufandaRota','bolsillos','mosca','sobre','gorraTaxi','hucha','gorroFiesta','barba','baston','gorroChef','pala'], modo: 'vacilon'|'rico'|'millonario'|'arruinado', accK: { gafas: 0..1 }
//   sobre (26-dic): sobre crema con lacre rojo de corona; va en la mano derecha o donde digas: sobre: { pos:[x,y,z], rot:[x,y,z], k: tamaño, billete: 0..1 (asoma el billete) }
//   gorraTaxi (27-dic): gorra de taxista genérica azul marino con banda de cuadros ámbar y visera; entra cayendo con accK: { gorraTaxi: 0..1 } y se ladea o se quita con gorra: { pos:[dx,dy,dz], rot:[x,y,z] }. Suelta en la escena: crearGorraTaxi()
//   hucha (28-dic): cerdito genérico; va abrazado contra el pecho o donde digas: hucha: { pos:[x,y,z], rot:[x,y,z], k: tamaño, llena: 0..1 (flaco → gordo), cara: 'normal'|'susto'|'feliz' }. Suelta en la escena: crearHucha()
//   gorroFiesta (31-dic): gorrito de cucurucho a rayas con pompón y goma. gorro: { pos:[dx,dy,dz], rot:[x,y,z], k: tamaño }; si sube (pos[1] > 0) la goma se estira y lo sujeta. Entra cayendo con accK: { gorroFiesta: 0..1 }. Suelto: crearGorroFiesta()
//   barba (31-dic): barba, bigote y cejas blancas que CRECEN con accK: { barba: 0..1 } (0 = nada, 1 = hasta los pies); el € se enciende por delante para que siga a la vista. barba: { viento: [x, z] } la vuela
//   baston (31-dic): bastón de madera de puño curvo en la mano derecha. baston: { pos:[x,y,z], rot:[x,y,z] } para clavarlo donde haga falta. Suelto: crearBaston()
//   gorroChef (2-ene): gorro de pastelero alto y mullido. Entra cayendo con accK: { gorroChef: 0..1 }. chef: { pos:[dx,dy,dz], rot:[x,y,z], k: tamaño, sq: aplastado 0..1 }. Suelto: crearGorroChef()
//   pala (2-ene): pala de servir tarta (acero y mango rojo) en la mano derecha. pala: { pos:[x,y,z], rot:[x,y,z], k: tamaño }. Suelta: crearPala()
//   carrillos (2-ene): 0..1, hincha los mofletes para soplar o morder (opts.carrillos); con expr 'sorpresa' y boca pequeña es un soplido
//   poseDe + poseK (0→1): funde los brazos desde otra pose, sin salto (26-dic). Poses nuevas: 'cuelga' | 'escudo' | 'empuja' | 'espalda' | 'abrazaPecho' | 'brazosAbiertos' | 'manosCadera'
//   pose: 'reposo' | 'saludo' | 'senala' | 'senalaIzq' | 'pulgar' | 'celebra' | 'piensa' | 'abrazo' | 'brazosCruzados' | 'telefono' (mira el móvil con una gráfica)
// Mide ~3,1 unidades (pies → punta). El brillo es estable: glow cambia despacio, nunca parpadea.
// Para un look NUEVO: añade aquí (o en listo2d.js) un estilo que siga la estética de ese look sin cambiar la identidad.
import * as THREE from "three";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function texturaHalo() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, "rgba(74,222,128,0.9)"); g.addColorStop(0.35, "rgba(34,197,94,0.35)"); g.addColorStop(1, "rgba(34,197,94,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Animaciones (las mismas que en listo2d.js): devuelven dx, dy (en px de Listo a escala 1 ≈ 320 px de alto), sqx, sqy, rot,
// giroY (vuelta real en 3D) y, si toca, pose y expresión.
const easeA = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
export function animListo(nombre, u) {
  const T = { dx: 0, dy: 0, sqx: 1, sqy: 1, rot: 0, giroY: 0 }; let pose = null, expr = null;
  const sq = (k) => { T.sqy = 1 - k; T.sqx = 1 + k * 0.8; };
  if (nombre === "entrada") { if (u < 0.32) { const k = u / 0.32; T.dy = -900 * (1 - k * k); sq(-0.18 * k); pose = "celebra"; expr = "sorpresa"; }
    else if (u < 0.62) { const k = (u - 0.32) / 0.3; sq(0.28 * Math.sin(k * Math.PI) * (1 - k * 0.5)); T.dy = -40 * Math.max(0, Math.sin((k - 0.45) * Math.PI)); pose = "abrazo"; expr = "feliz"; }
    else { pose = "saludo"; expr = "feliz"; } }
  else if (nombre === "salto") { const p = u % 1.0; if (p < 0.15) sq(0.18 * Math.sin(p / 0.15 * Math.PI / 2)); else if (p < 0.6) { const k = (p - 0.15) / 0.45; T.dy = -260 * Math.sin(k * Math.PI); sq(-0.14 * Math.sin(k * Math.PI)); pose = "celebra"; } else if (p < 0.75) sq(0.2 * Math.sin((p - 0.6) / 0.15 * Math.PI)); expr = "feliz"; }
  else if (nombre === "giro") { const k = easeA(Math.min(1, u / 0.7)); T.giroY = k * Math.PI * 2; T.dy = -90 * Math.sin(k * Math.PI); pose = "abrazo"; expr = "feliz"; }
  else if (nombre === "baile") { T.rot = Math.sin(u * 7) * 0.13; T.dx = Math.sin(u * 3.5) * 40; T.dy = -Math.abs(Math.sin(u * 7)) * 30; sq(0.06 * Math.cos(u * 14)); pose = Math.floor(u * 3.5) % 2 ? "celebra" : "saludo"; expr = "guino"; }
  else if (nombre === "temblor") { T.dx = Math.sin(u * 55) * 5; T.rot = Math.sin(u * 47) * 0.02; sq(0.04); pose = "brazosCruzados"; expr = "preocupado"; }
  else if (nombre === "cohete") { if (u < 0.25) sq(0.22 * Math.sin(u / 0.25 * Math.PI / 2)); else { const k = u - 0.25; T.dy = -1400 * k * k - 200 * k; sq(-0.25); } pose = "celebra"; expr = "sorpresa"; }
  else if (nombre === "desinfla") { const k = easeA(u / 0.8); sq(0.18 * k); T.rot = -0.12 * k; T.dy = 10 * k; pose = "reposo"; expr = "preocupado"; }
  else if (nombre === "rebote") { const p = (u * 2.2) % 1; T.dy = -60 * Math.sin(p * Math.PI); sq(p > 0.88 || p < 0.06 ? 0.08 : -0.03); }
  else if (nombre === "asoma") { const k = easeA(u / 0.5); T.dx = (1 - k) * -420; T.rot = (1 - k) * -0.5; pose = "saludo"; expr = "guino"; }
  return { trans: T, pose, expr };
}

// Sobre de aguinaldo genérico: papel crema, solapa, lacre rojo con corona y un billete genérico («50») que asoma. Frente en +z; ancho 1,3 × alto 0,86.
export function crearSobre({ cifra = "50" } = {}) {
  const g = new THREE.Group(), std = (c, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], padre = g) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const crema = std(0xffedc9), crema2 = std(0xf3d9a4), rojo = std(0xd92c2c, 0.35), oro = std(0xffcf4d, 0.35, 0.35);
  const tri = (pts, d) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(...q))), { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 2 });
  add(new THREE.BoxGeometry(1.3, 0.86, 0.05), crema);
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#e07b1f"; x.fillRect(0, 0, 512, 256); x.fillStyle = "#ffe2ba"; x.fillRect(20, 20, 472, 216); x.fillStyle = "#e07b1f"; x.beginPath(); x.arc(256, 128, 84, 0, 7); x.fill();
  x.font = "800 92px Inter, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff8ec"; x.fillText(cifra, 256, 134); x.fillStyle = "#e07b1f"; x.font = "800 64px Inter, sans-serif"; x.fillText("€", 80, 72); x.fillText("€", 432, 190);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const bil = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.6, 0.012), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75 })); bil.castShadow = true; bil.position.set(0, 0.05, -0.033); g.add(bil);
  add(new THREE.BoxGeometry(1.3, 0.86, 0.012), crema2, [0, 0, -0.052]);
  add(tri([[-0.64, -0.42], [0.64, -0.42], [0, 0.12]], 0.012), std(0xfff4dc), [0, 0, 0.028]);
  add(tri([[-0.64, 0.42], [0.64, 0.42], [0, -0.13]], 0.014), std(0xffe6b8), [0, 0, 0.042]);
  const la = new THREE.Group(); la.position.set(0, -0.09, 0.075); g.add(la);
  add(new THREE.CylinderGeometry(0.19, 0.205, 0.05, 28), rojo, [0, 0, 0], [Math.PI / 2, 0, 0], la); for (let i = 0; i < 9; i++) { const a = i * 0.7; add(new THREE.SphereGeometry(0.045, 10, 8), rojo, [Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0], [0, 0, 0], la); }
  add(tri([[-0.1, -0.075], [0.1, -0.075], [0.12, 0.075], [0.052, 0.005], [0, 0.1], [-0.052, 0.005], [-0.12, 0.075]], 0.016), oro, [0, 0, 0.026], [0, 0, 0], la);
  g.userData.billete = (k) => { bil.position.y = 0.05 + 0.5 * k; };
  return g;
}

// Gorra de taxista genérica (27-dic): plato azul marino con vivo ámbar, banda de cuadros, visera de charol y un botón dorado liso. Sin escudos ni letras. Origen en la base de la banda; visera hacia +z.
export function crearGorraTaxi() {
  const g = new THREE.Group(), std = (c, r = 0.75, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const marino = std(0x31418f, 0.8), oro = std(0xffb52e, 0.4, 0.15), charol = std(0x161b3d, 0.16);
  const c = document.createElement("canvas"); c.width = 1024; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#ffc547"; x.fillRect(0, 0, 1024, 64); x.fillStyle = "#1a2148"; for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) x.fillRect(i * 32, j * 32, 32, 32);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.anisotropy = 8;
  add(new THREE.CylinderGeometry(0.7, 0.735, 0.17, 56, 1, true), std(0xffffff, 0.7, 0, { map: tx, side: THREE.DoubleSide }), [0, 0.085, 0]);
  const perfil = [[0.69, 0.16], [0.8, 0.2], [0.93, 0.29], [0.955, 0.36], [0.9, 0.41], [0.7, 0.455], [0.35, 0.485], [0.001, 0.49]].map((q) => new THREE.Vector2(...q));
  add(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(36), 64), marino, [0, 0, -0.03], [-0.1, 0, 0]); add(new THREE.TorusGeometry(0.95, 0.018, 10, 72), oro, [0, 0.352, 0.005], [Math.PI / 2 - 0.1, 0, 0]);
  add(new THREE.SphereGeometry(0.05, 16, 12), marino, [0, 0.49, -0.08]); add(new THREE.SphereGeometry(0.062, 20, 14), oro, [0, 0.1, 0.735], [0, 0, 0], [1, 1, 0.5]);
  { const N = 40, K = 10, pos = [], idx = []; for (let cara = 0; cara < 2; cara++) for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * 2.15, k = j / K, sal = 0.44 * Math.pow(Math.cos((a / 2.15) * Math.PI), 0.62), r = 0.72 + sal * k; pos.push(Math.sin(a) * r, 0.03 - 0.17 * k * k * (0.6 + 0.4 * Math.cos(a)) - 0.05 * Math.sin(a) ** 2 * k - cara * 0.03 * (1 - 0.5 * k), Math.cos(a) * r); }
    const W = N + 1, B = W * (K + 1); for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) { const a = j * W + i; idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); const b = B + a; idx.push(b, b + 1, b + W, b + 1, b + W + 1, b + W); } for (let i = 0; i < N; i++) { const a = K * W + i, b = B + a; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); charol.side = THREE.DoubleSide; add(q, charol); }
  return g;
}

// Hucha de cerdito genérica (28-dic): cuerpo de loza con ranura, hocico, orejas, patas y rabo en espiral. Frente (hocico) hacia +x; centro en el origen; largo ≈ 1,5. userData.llena(k) la engorda y userData.cara('susto') le cambia la expresión.
export function crearHucha({ color = 0xf0937c, color2 = 0xf7b5a0 } = {}) {
  const g = new THREE.Group(), std = (c, r = 0.45) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const rosa = std(color), claro = std(color2), osc = std(0x4a2519), bl = std(0xffffff);
  const cu = new THREE.Group(); g.add(cu); const add = (geo, m, p, r = [0, 0, 0], s = [1, 1, 1], pa = cu) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; pa.add(o); return o; };
  const panza = add(new THREE.SphereGeometry(0.5, 48, 32), rosa, [0, 0, 0], [0, 0, 0], [1.2, 1, 1]);
  const cab = new THREE.Group(); cab.position.set(0.46, 0.08, 0); g.add(cab);
  add(new THREE.SphereGeometry(0.34, 40, 28), rosa, [0, 0, 0], [0, 0, 0], [0.95, 1, 1.02], cab); add(new THREE.CylinderGeometry(0.155, 0.175, 0.16, 32), claro, [0.35, -0.05, 0], [0, 0, -Math.PI / 2], [1, 1, 1.15], cab);
  for (const z of [-0.06, 0.06]) add(new THREE.SphereGeometry(0.032, 14, 10), osc, [0.43, -0.04, z], [0, 0, 0], [0.5, 1.2, 1], cab);
  for (const z of [-1, 1]) add(new THREE.ConeGeometry(0.13, 0.24, 4), claro, [-0.02, 0.34, z * 0.2], [z * 0.45, 0.6, 0.35], [1, 1, 0.55], cab);
  const ojos = [-1, 1].map((z) => { const o = new THREE.Group(); o.position.set(0.255, 0.1, z * 0.185); o.rotation.y = -z * 0.75 + Math.PI / 2; cab.add(o); const b = add(new THREE.SphereGeometry(0.085, 20, 14), bl, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.45], o), p = add(new THREE.SphereGeometry(0.045, 16, 12), osc, [0, 0, 0.032], [0, 0, 0], [1, 1, 0.5], o), a = add(new THREE.TorusGeometry(0.06, 0.017, 8, 18, Math.PI), osc, [0, -0.01, 0.03], [0, 0, 0], [1, 1, 1], o); a.visible = false; return { o, b, p, a }; });
  for (const [x, z] of [[-0.3, -0.2], [-0.3, 0.2], [0.27, -0.2], [0.27, 0.2]]) add(new THREE.CylinderGeometry(0.09, 0.075, 0.2, 20), claro, [x, -0.47, z], [0, 0, 0], [1, 1, 1], g);
  const pts = []; for (let i = 0; i <= 30; i++) { const a = i * 0.36; pts.push(new THREE.Vector3(-0.6 - i * 0.006, 0.08 + 0.06 * Math.sin(a), 0.06 * Math.cos(a) - 0.06)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 8), claro, [0, 0, 0], [0, 0, 0], [1, 1, 1], g);
  const ranura = add(new THREE.BoxGeometry(0.34, 0.03, 0.07), osc, [-0.02, 0.495, 0], [0, 0, 0], [1, 1, 1], g);
  g.userData.llena = (k) => { const s = 0.8 + 0.42 * k; cu.scale.set(0.94 + 0.12 * k, s, s); ranura.position.y = 0.5 * s - 0.004; };
  g.userData.cara = (c) => ojos.forEach((o) => { const f = c === "feliz"; o.a.visible = f; o.b.visible = o.p.visible = !f; o.o.scale.setScalar(c === "susto" ? 1.28 : 1); o.p.scale.set(c === "susto" ? 0.62 : 1, c === "susto" ? 0.62 : 1, 0.5); });
  g.userData.llena(0.5); g.userData.cab = cab; return g;
}

// Gorrito de fiesta genérico (31-dic): cucurucho a rayas con pompón de papel. Origen en el centro de la base; punta hacia +y.
export function crearGorroFiesta({ colores = ["#e23d8f", "#ffc547", "#38c6ff"], r = 0.44, alto = 1.0 } = {}) {
  const g = new THREE.Group(), std = (c, q = 0.55, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: q, ...o }), c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = colores[0]; x.fillRect(0, 0, 512, 256); x.lineWidth = 30; for (let i = -3; i < 14; i++) { x.strokeStyle = colores[1 + (((i % 2) + 2) % 2)]; x.beginPath(); x.moveTo(i * 64 - 30, 276); x.lineTo(i * 64 + 130, -20); x.stroke(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.anisotropy = 8;
  const add = (o) => { o.castShadow = o.receiveShadow = true; g.add(o); return o; }, co = add(new THREE.Mesh(new THREE.ConeGeometry(r, alto, 48, 1, true), std(0xffffff, 0.5, { map: tx, side: THREE.DoubleSide }))); co.position.y = alto / 2; const to = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 10, 48), std(0xffc547, 0.35))); to.rotation.x = Math.PI / 2; to.position.y = 0.01;
  const po = new THREE.Group(); po.position.y = alto; g.add(po); for (let i = 0; i < 34; i++) { const a = i * 2.39996, b = Math.acos(1 - (2 * (i + 0.5)) / 34), q = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 5), std([0xffffff, 0xffc547, 0x7fe3ff][i % 3], 0.6)); q.castShadow = true; const d = new THREE.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); q.position.copy(d).multiplyScalar(0.1); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); po.add(q); }
  return g;
}
// Barba blanca de mechones (31-dic): nace en las mejillas, rodea la boca y cae por delante. userData.crece(k, viento). Coordenadas del cuerpo de Listo.
export function crearBarba() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 1, emissive: 0xb9c2e8, emissiveIntensity: 0.16 }), geo = new THREE.SphereGeometry(1, 14, 10), Q = [], az = (s) => { const x = Math.sin(s * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
  const radio = (y) => (y > 1.0 ? 0.985 : y > 0.62 ? 0.985 - (1.0 - y) * 0.42 : y > 0.3 ? 0.825 - (0.62 - y) * 0.7 : 0.6); // perfil del cristal
  for (let f = 0; f < 12; f++) { const v = f / 11, y = 1.1 - 1.95 * v, n = Math.round(9 - 5 * v), ab = 0.72 * (1 - 0.55 * v * v); for (let i = 0; i < n; i++) { const a = n > 1 ? -ab + (2 * ab * i) / (n - 1) : 0, borde = Math.abs(a) / ab; Q.push({ v: Math.min(0.94, v * (0.88 + 0.12 * az(i + f * 3))), y: y + borde * borde * (0.2 + 0.32 * v) + (az(f * 17 + i) - 0.5) * 0.07, a: a + (az(f + i * 7) - 0.5) * 0.09, s: [0.125 - 0.035 * v, 0.27 + 0.06 * az(i), 0.085], rz: -a * 0.5 + (az(i * 3 + f) - 0.5) * 0.28 }); } }
  const im = new THREE.InstancedMesh(geo, m, Q.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im);
  const pelo = (p, s, rz) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...s); o.rotation.z = rz; o.castShadow = true; o.userData.s = s; g.add(o); return o; };
  const big = [-1, 1].flatMap((s) => [pelo([s * 0.17, 1.33, 1.03], [0.19, 0.075, 0.08], -s * 0.32), pelo([s * 0.36, 1.27, 0.98], [0.12, 0.055, 0.06], -s * 0.05)]), cej = [-1, 1].flatMap((s) => [pelo([s * 0.3, 1.77, 0.86], [0.17, 0.06, 0.07], s * 0.2), pelo([s * 0.43, 1.75, 0.8], [0.1, 0.05, 0.06], -s * 0.25)]);
  const o = new THREE.Object3D(); g.userData.crece = (k, vi = [0, 0]) => { const e = Math.max(0, Math.min(1, k)); Q.forEach((q, i) => { const c = Math.max(0, Math.min(1, (e * 1.12 - q.v) / 0.16)), s = c * c * (3 - 2 * c), cae = q.v * q.v, R = radio(q.y) + 0.05 + 0.02 * (i % 3); o.position.set(Math.sin(q.a) * R + vi[0] * cae, q.y + (1 - s) * 0.18, Math.cos(q.a) * R + vi[1] * cae); o.rotation.set(-0.12 - vi[1] * 0.3 * q.v, q.a, q.rz + vi[0] * 0.5 * q.v); o.scale.set(q.s[0] * Math.max(1e-3, s), q.s[1] * Math.max(1e-3, s), q.s[2] * Math.max(1e-3, s)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; const b = Math.max(1e-3, Math.min(1, e * 4)); for (const p of [...big, ...cej]) p.scale.set(p.userData.s[0] * b, p.userData.s[1] * b, p.userData.s[2] * b); };
  g.userData.crece(1); return g;
}
// Bastón de madera genérico (31-dic): caña con contera de goma y puño curvo. Origen en el puño; la caña baja por -y (largo ≈ 1,55).
export function crearBaston() {
  const g = new THREE.Group(), ma = new THREE.MeshStandardMaterial({ color: 0xb06a32, roughness: 0.45 }), add = (geo, m, p) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, p = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.08 - 1.08 * (i / 16)); p.push(new THREE.Vector3(0.19 + Math.cos(a) * 0.19 - 0.38, Math.sin(a) * 0.2, 0)); } p.push(new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0, -1.45, 0));
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 70, 0.052, 12), ma, [0, 0, 0]); add(new THREE.SphereGeometry(0.056, 14, 10), ma, [-0.38, -0.05, 0]); add(new THREE.CylinderGeometry(0.075, 0.08, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0x2b2f4a, roughness: 0.6 }), [0, -1.48, 0]); add(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 16), new THREE.MeshStandardMaterial({ color: 0xffc547, roughness: 0.35, metalness: 0.3 }), [0, -0.36, 0]); return g;
}

// Gorro de pastelero (2-ene): banda alta y copa mullida con pliegues. Origen en la base de la banda. userData.aplasta(k) lo chafa.
export function crearGorroChef() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, emissive: 0xffe9d6, emissiveIntensity: 0.16 }), nu = 144, rej = (fn, nv) => { const p = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) p.push(...fn((i / nu) * Math.PI * 2, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + ((i + 1) % nu); ix.push(a, b, a + nu, b, b + nu, a + nu); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); const o = new THREE.Mesh(q, m); o.castShadow = o.receiveShadow = true; return o; };
  const banda = rej((a, v) => { const r = 0.62 + 0.035 * v + 0.012 * Math.cos(a * 18); return [Math.sin(a) * r, 0.5 * v, Math.cos(a) * r]; }, 6), copa = rej((a, v) => { const k = v * Math.PI, pl = Math.cos(a * 9), r = v < 0.02 ? 0.64 : (0.62 + 0.44 * Math.sin(Math.min(1, k / 1.7) * Math.PI * 0.5)) * Math.pow(Math.max(0, Math.cos(Math.max(0, k - 1.7) / (Math.PI - 1.7) * Math.PI * 0.5)), 0.55) * (1 + 0.055 * pl * Math.sin(k)), y = 0.42 + 0.98 * (1 - Math.cos(k)) * 0.5 + 0.06 * pl * Math.sin(k); return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 30);
  const co = new THREE.Group(); co.add(copa); g.add(banda, co); const vi = new THREE.Mesh(new THREE.TorusGeometry(0.632, 0.035, 10, 64), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })); vi.rotation.x = Math.PI / 2; vi.position.y = 0.05; g.add(vi); g.userData.aplasta = (k) => { co.scale.set(1 + 0.22 * k, 1 - 0.5 * k, 1 + 0.22 * k); co.position.y = 0.21 * k; }; return g;
}
// Pala de servir tarta (2-ene): hoja triangular de acero hacia +y y mango rojo. Origen en el mango (donde va la mano).
export function crearPala() {
  const g = new THREE.Group(), ac = new THREE.MeshStandardMaterial({ color: 0xe3e8ef, roughness: 0.2, metalness: 0.75 }), ro = new THREE.MeshStandardMaterial({ color: 0xe62f3c, roughness: 0.4 }), add = (geo, m, p, r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.075, 0.62, 8, 18), ro, [0, -0.02, 0]); add(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 14), ac, [0, 0.48, 0]); const s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(-0.34, 0.24); s.quadraticCurveTo(-0.36, 0.34, -0.3, 0.44); s.lineTo(-0.05, 1.16); s.quadraticCurveTo(0, 1.24, 0.05, 1.16); s.lineTo(0.3, 0.44); s.quadraticCurveTo(0.36, 0.34, 0.34, 0.24); s.lineTo(0.1, 0); s.closePath(); add(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }), ac, [0, 0.62, -0.015]); return g;
}

export function crearListo({ estilo = "toon", escala = 1, luz = true, tinta = null } = {}) {
  const IL = estilo === "ilustrado"; if (IL && !tinta) throw new Error("Listo 'ilustrado' necesita { tinta: { T, ponId } } de escena3d/tinta.js");
  const LP = estilo === "lowpoly", CL = estilo === "plastilina" || IL;
  const std = IL ? (color, o = {}) => tinta.T(color, { brillo: (o.roughness ?? 1) < 0.45 ? 0.8 : 0, doble: o.side === THREE.DoubleSide, trama: 0.6 }) : (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: CL ? 0.95 : 0.5, metalness: 0, flatShading: LP, ...o });
  const root = new THREE.Group();
  const cuerpo = new THREE.Group(); cuerpo.position.y = 1.05; root.add(cuerpo);
  root.scale.setScalar(escala);
  const M = {
    vidrio: CL ? std(0xbfeccb) : new THREE.MeshStandardMaterial({ color: 0xd2ffe3, transparent: true, opacity: LP ? 0.2 : 0.11, roughness: 0.05, metalness: 0.1,
      emissive: 0x22c55e, emissiveIntensity: LP ? 0.15 : 0.06, depthWrite: false, side: THREE.DoubleSide, flatShading: LP }),
    borde: new THREE.MeshBasicMaterial({ color: 0xe8fff1, transparent: true, opacity: 0.4, side: THREE.BackSide, depthWrite: false }),
    neon: CL ? std(0x16a34a) : new THREE.MeshBasicMaterial({ color: 0x5dff98, toneMapped: false }),
    rosca1: CL ? std(0xc9ced6) : std(0xd3d8df, { metalness: LP ? 0.1 : 0.35, roughness: 0.4 }),
    rosca2: CL ? std(0x9aa3b0) : std(0x8e97a5, { metalness: LP ? 0.1 : 0.35, roughness: 0.45 }),
    punta: std(0x2b2f38), alambre: CL ? std(0xe5e7eb) : std(0xdde3ea, { metalness: LP ? 0 : 0.4, roughness: 0.35 }),
    mano: std(0xf1f5f9), zapa: std(0x22c55e), suela: std(0xf8fafc),
    blanco: std(0xffffff, { roughness: 0.3 }), negro: std(0x0e1220, { roughness: CL ? 0.25 : 0.3 }),
    mejilla: new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: CL ? 0.5 : 0.35, depthWrite: false }),
  };
  const uGlow = { value: 1 };
  if (IL) Object.assign(M, { vidrio: tinta.T(0xbfe9cf, { trama: 0.8, uni: { uGlow }, pars: "uniform float uGlow;\n", // cristal dibujado: anillo de grosor, brillo de ventana y halo verde alrededor del €
      pinta: `{ float rr = length(normal.xy); float an = atan(normal.y, normal.x); float gq = texture2D(tGrano, gl_FragCoord.xy / uDpr / 512.).r - .5; float dE = length(vLoc - vec3(0., .84, .8)); alb = mix(alb, vec3(.80, .98, .84), uGlow * .85 * smoothstep(.78, .30, dE + gq * .16));
        alb = mix(alb, vec3(.55, .80, .67), smoothstep(.885, .90, rr)); alb = mix(alb, vec3(.93, 1., .95), smoothstep(.845, .855, rr) * (1. - smoothstep(.875, .885, rr)));
        float bri = smoothstep(.60, .615, rr) * (1. - smoothstep(.735, .75, rr)) * smoothstep(1.95, 1.98, an) * (1. - smoothstep(2.62, 2.65, an)) + smoothstep(.60, .615, rr) * (1. - smoothstep(.735, .75, rr)) * smoothstep(2.76, 2.79, an) * (1. - smoothstep(2.93, 2.96, an)); alb = mix(alb, vec3(1., 1., .97), clamp(bri, 0., 1.)); }` }),
    neon: tinta.T(0x1fc15a, { luz: 1, trama: 0, peso: 0.7 }), rosca1: tinta.T(0xd9cfc4, { brillo: 0.6 }), rosca2: tinta.T(0xa79a93), punta: tinta.T(0x4a3a36), alambre: tinta.T(0x4b2d22, { peso: 0.35, trama: 0, luz: 0.6 }), mano: tinta.T(0xfff6e4, { trama: 0.5 }), zapa: tinta.T(0x22c55e, { brillo: 0.5 }), suela: tinta.T(0xfff9ee), blanco: tinta.T(0xffffff, { luz: 0.75, trama: 0 }), negro: tinta.T(0x2a1812, { luz: 1, trama: 0, peso: 0.02 }), mejilla: tinta.T(0xf59c8d, { luz: 0.7, trama: 0, peso: 0.02 }) });
  // --- cuerpo de bombilla (torno) ---
  const perfil = [[0.36, 0], [0.37, 0.12], [0.5, 0.32], [0.78, 0.62], [0.95, 0.98], [0.98, 1.3], [0.9, 1.6], [0.68, 1.84], [0.36, 1.97], [0.001, 2.0]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  // toon (26-dic): mismo perfil pasado por una curva, para que el cristal no enseñe facetas en primer plano
  const geoV = new THREE.LatheGeometry(LP || (CL && !IL) ? perfil : new THREE.SplineCurve(perfil).getPoints(48), LP ? 8 : IL ? 72 : CL ? 40 : 64);
  if (CL && !IL) { // pequeñas irregularidades "hechas a mano"
    const p = geoV.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.012 * Math.sin(x * 9 + y * 7) * Math.cos(z * 8 - y * 5); p.setXYZ(i, x * n, y, z * n); }
    geoV.computeVertexNormals();
  }
  const vidrio = new THREE.Mesh(geoV, M.vidrio); vidrio.renderOrder = 2; cuerpo.add(vidrio);
  if (!CL) { const borde = new THREE.Mesh(geoV, M.borde); borde.scale.set(1.025, 1.012, 1.025); borde.renderOrder = 1; cuerpo.add(borde); }
  // --- € ---
  const fil = new THREE.Group(); cuerpo.add(fil);
  if (LP) { // € de bloques
    fil.position.set(0.03, 0.98, 0);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.32 + 1.36 * i / 6);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.09), M.neon); b.position.set(Math.cos(a) * 0.3 + 0.03, Math.sin(a) * 0.3, 0); b.rotation.z = a; fil.add(b); }
    for (const y of [-0.085, 0.085]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.07), M.neon); b.position.set(-0.14, y, 0); fil.add(b); }
  } else if (IL) { // € pegado a la superficie del cristal: cada punto sale del perfil del torno
    const cur = new THREE.SplineCurve(perfil).getPoints(160), rad = (y) => { for (let i = 0; i < cur.length - 1; i++) if (y <= cur[i + 1].y) return cur[i].x + (cur[i + 1].x - cur[i].x) * clamp((y - cur[i].y) / Math.max(1e-5, cur[i + 1].y - cur[i].y)); return 0; };
    const en = (x, y) => { const R = rad(y); return new THREE.Vector3(x, y, Math.sqrt(Math.max(0.01, R * R - x * x)) + 0.012); }, cy0 = 0.82, R0 = 0.235, tubo = (pts, g = 0.047) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, g, 10), M.neon); fil.add(o); for (const p of [pts[0], pts[pts.length - 1]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(g, 12, 10), M.neon); b.position.copy(p); fil.add(b); } };
    const pts = []; for (let i = 0; i <= 36; i++) { const a = Math.PI * (0.27 + 1.46 * i / 36); pts.push(en(Math.cos(a) * R0 + 0.05, cy0 + Math.sin(a) * R0)); } tubo(pts);
    for (const [y, a, b] of [[-0.062, -0.31, 0.10], [0.062, -0.31, 0.13]]) tubo(Array.from({ length: 9 }, (_, i) => en(a + (b - a) * i / 8 + 0.02, cy0 + y)), 0.036);
  } else {
    fil.position.set(CL ? 0.02 : 0.03, CL ? 0.7 : 0.98, CL ? 0.86 : 0);
    if (CL) { fil.scale.setScalar(0.72); fil.rotation.x = -0.25; }
    const pts = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (0.27 + 1.46 * i / 40); pts.push(new THREE.Vector3(Math.cos(a) * 0.3 + 0.03, Math.sin(a) * 0.3, 0)); }
    const rT = CL ? 0.05 : 0.035;
    fil.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, rT, 8), M.neon));
    for (const [y, w] of [[-0.085, 0.48], [0.085, 0.44]]) {
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(rT, w, 4, 8), M.neon); b.rotation.z = Math.PI / 2; b.position.set(-0.12 - (0.48 - w) / 2, y, 0); fil.add(b);
    }
  }
  if (!CL) for (const x of [-0.06, 0.12]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, LP ? 4 : 6), M.alambre); s.position.set(x, -0.6, 0); fil.add(s); }
  let halo = null, luzP = null;
  if (!CL) { halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(LP ? 3 : 3.6, LP ? 3 : 3.6, 1); halo.position.set(0, 1.15, 0); cuerpo.add(halo); }
  if (luz && !CL) { luzP = new THREE.PointLight(0x4ade80, 2.2, 7, 1.6); luzP.position.set(0, 1.05, 0.2); cuerpo.add(luzP); }
  // --- casquillo ---
  const seg = LP ? 8 : 32;
  [[0.37, M.rosca1], [0.34, M.rosca2], [0.37, M.rosca1], [0.33, M.rosca2]].forEach(([r, m], i) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, seg), m); c.position.y = -0.06 - i * 0.12; cuerpo.add(c);
  });
  const punta = new THREE.Mesh(LP ? new THREE.CylinderGeometry(0.17, 0.08, 0.14, 8) : new THREE.SphereGeometry(0.17, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.punta);
  punta.position.y = LP ? -0.53 : -0.48; cuerpo.add(punta);
  // --- cara ---
  const cara = new THREE.Group(); cuerpo.add(cara);
  const ojos = [-1, 1].map((sx) => {
    const g = new THREE.Group(); g.position.set(sx * 0.33, 1.47, 0.93); g.rotation.y = sx * 0.36;
    let blanco, pupila, brillo;
    if (LP) { blanco = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.29, 0.06), M.blanco); blanco.position.z = 0.03; pupila = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.04), M.negro); pupila.position.z = 0.08; brillo = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), M.blanco); brillo.position.set(0.025, 0.03, 0.07); }
    else if (CL && !IL) { blanco = new THREE.Mesh(new THREE.SphereGeometry(0.01, 4, 4), M.blanco); blanco.visible = false; pupila = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.12, 6, 12), M.negro); pupila.scale.z = 0.5; pupila.position.z = 0.02; brillo = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), M.blanco); brillo.position.set(0.025, 0.07, 0.06); }
    else { blanco = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), M.blanco); blanco.scale.set(1, 1.18, 0.45); pupila = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 12), M.negro); pupila.position.z = 0.07; brillo = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), M.blanco); brillo.position.set(0.035, 0.04, 0.13); }
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.026, LP ? 3 : 8, LP ? 5 : 20, Math.PI * 0.8), M.negro); arco.rotation.z = Math.PI * 0.1; arco.position.z = 0.06;
    if (IL) { blanco.geometry = new THREE.SphereGeometry(0.17, 48, 32); pupila.geometry = new THREE.SphereGeometry(0.085, 40, 24); blanco.scale.set(1.24, 1.42, 0.4); pupila.scale.set(1.18, 1.18, 0.7); pupila.position.z = 0.055; brillo.geometry = new THREE.SphereGeometry(0.036, 12, 10); brillo.position.set(0.04, 0.05, 0.125); arco.geometry = new THREE.TorusGeometry(0.13, 0.034, 10, 24, Math.PI * 0.86); arco.rotation.z = Math.PI * 0.07; }
    g.add(blanco, pupila, brillo, arco); cara.add(g);
    const mej = new THREE.Mesh(LP ? new THREE.PlaneGeometry(0.2, 0.1) : new THREE.CircleGeometry(0.09, 20), M.mejilla); if (!LP) mej.scale.set(1.3, 0.75, 1);
    mej.position.set(sx * 0.6, 1.24, 0.8); mej.rotation.y = sx * 0.62; cara.add(mej);
    return { g, blanco, pupila, brillo, arco };
  });
  const sonrisa = new THREE.Mesh(new THREE.TorusGeometry(0.12, LP ? 0.035 : 0.028, LP ? 3 : 8, LP ? 5 : 24, Math.PI), M.negro);
  sonrisa.position.set(0, 1.25, 1.0); sonrisa.rotation.z = Math.PI; cara.add(sonrisa);
  const bocaO = new THREE.Mesh(LP ? new THREE.BoxGeometry(0.13, 0.13, 0.05) : new THREE.SphereGeometry(0.075, IL ? 36 : 16, IL ? 24 : 12), M.negro);
  bocaO.position.set(0, 1.23, 0.99); cara.add(bocaO);
  let risa = null, lengua = null, cejas = null;
  if (IL) { // boca abierta de media luna con lengua y cejas de tinta: actúan con la expresión
    sonrisa.geometry = new THREE.TorusGeometry(0.13, 0.03, 8, 24, Math.PI); const sh = new THREE.Shape(); sh.moveTo(-0.19, 0.05); sh.quadraticCurveTo(0, 0.0, 0.19, 0.05); sh.bezierCurveTo(0.19, -0.2, -0.19, -0.2, -0.19, 0.05); risa = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 20 }), M.negro); risa.position.set(0, 1.24, 0.985); cara.add(risa);
    lengua = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), tinta.T(0xf0705c, { luz: 1, trama: 0, peso: 0.02 })); lengua.scale.set(1.15, 0.62, 0.3); lengua.position.set(0.0, -0.09, 0.02); risa.add(lengua);
    cejas = [-1, 1].map((sx) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.19, 6, 12), M.negro); c.rotation.order = "YXZ"; cara.add(c); return c; }); }
  const destellos = new THREE.Group(); cuerpo.add(destellos);
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(LP ? new THREE.BoxGeometry(0.06, 0.28, 0.06) : new THREE.CylinderGeometry(0.03, 0.03, 0.28, 6), IL ? tinta.T(0xffc02e, { luz: 1, trama: 0 }) : new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    const a = Math.PI / 2 + (i - 2) * 0.42; r.position.set(Math.cos(a) * 1.35, 1.1 + Math.sin(a) * 1.35, 0); r.rotation.z = a - Math.PI / 2; destellos.add(r);
  }
  // --- piernas y zapatillas ---
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(LP ? new THREE.BoxGeometry(0.09, 0.5, 0.09) : new THREE.CylinderGeometry(CL ? 0.06 : 0.045, CL ? 0.06 : 0.045, 0.5, 8), M.alambre); p.position.set(sx * 0.16, -0.75, 0); cuerpo.add(p);
    const z = LP ? new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.42), M.zapa) : new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.22, 10, 28), M.zapa);
    if (!LP) z.rotation.x = Math.PI / 2; z.position.set(sx * 0.18, -1.0, 0.08); cuerpo.add(z);
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.44), M.suela); s.position.set(sx * 0.18, -1.1, 0.08); cuerpo.add(s);
  }
  // --- ACCESORIOS (Sergio, 18-nov): gafas, lujo o ropa de ruina, encima del diseño (el €, el casquillo y las zapatillas se ven) ---
  const MODOS = { vacilon: ["gafas", "cadena"], rico: ["chistera", "monoculo", "pajarita"], millonario: ["corona", "gafas", "cadena", "billetes"], arruinado: ["gorroRoto", "parche", "bufandaRota", "bolsillos", "mosca"] };
  const oro = std(0xf5b700, { metalness: CL ? 0 : 0.7, roughness: CL ? 0.9 : 0.3 }), negroM = std(0x0b0f17, { roughness: 0.25, metalness: 0.2 });
  const A = {};
  const mk = (n) => { const g = new THREE.Group(); g.visible = false; cuerpo.add(g); A[n] = g; return g; };
  { const g = mk("gafas"); // gafas de sol
    for (const sx of [-1, 1]) { const l = new THREE.Mesh(LP ? new THREE.BoxGeometry(0.42, 0.3, 0.06) : new THREE.CapsuleGeometry(0.15, 0.17, 6, 16), negroM); if (!LP) { l.rotation.z = Math.PI / 2; l.scale.set(1.0, 1, 0.3); }
      l.position.set(sx * 0.34, 1.49, 1.04); l.rotation.y = sx * 0.36; g.add(l);
      const pat = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 6), negroM); pat.rotation.z = Math.PI / 2; pat.rotation.y = sx * 1.1; pat.position.set(sx * 0.68, 1.52, 0.62); g.add(pat);
      const br = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.14), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); br.position.set(sx * 0.34 - 0.09, 1.53, 1.1); br.rotation.set(0, sx * 0.36, 0.6); g.add(br); }
    const puente = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 6), negroM); puente.rotation.z = Math.PI / 2; puente.position.set(0, 1.53, 1.1); g.add(puente); }
  { const g = mk("monoculo"); const r = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 28), oro); r.position.set(0.33, 1.47, 1.02); r.rotation.y = 0.36; g.add(r);
    const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.5, 1.4, 0.98), new THREE.Vector3(0.7, 1.0, 0.95), new THREE.Vector3(0.55, 0.6, 0.85)), 12, 0.01, 5), oro); g.add(c); }
  { const g = mk("chistera"); g.position.set(0, 1.97, 0); g.rotation.z = -0.12;
    const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, LP ? 8 : 40), negroM); g.add(ala);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.75, LP ? 8 : 40), negroM); copa.position.y = 0.4; g.add(copa);
    const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.445, 0.14, LP ? 8 : 40), std(0xb91c1c)); cinta.position.y = 0.12; g.add(cinta); }
  { const g = mk("corona"); g.position.set(0, 1.9, 0); g.rotation.z = 0.06;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, LP ? 8 : 40, 1, true), oro); base.position.y = 0.1; base.material.side = THREE.DoubleSide; g.add(base);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const p = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, LP ? 4 : 10), oro); p.position.set(Math.cos(a) * 0.48, 0.34, Math.sin(a) * 0.48); g.add(p);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), std([0xef4444, 0x22c55e, 0x3b82f6][i % 3])); gem.position.set(Math.cos(a) * 0.51, 0.1, Math.sin(a) * 0.51); g.add(gem); } }
  { const g = mk("cadena"); const t = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 40), oro); t.position.set(0, -0.12, 0.08); t.rotation.x = 1.15; g.add(t);
    const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), std(0xbff3ff, { metalness: 0.3, roughness: 0.05 })); d.position.set(0, -0.36, 0.5); g.add(d); }
  { const g = mk("pajarita"); g.position.set(0, 0.04, 0.4);
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, LP ? 4 : 12), std(0xdc2626)); c.rotation.z = sx * Math.PI / 2; c.position.x = sx * 0.13; g.add(c); }
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), std(0x991b1b)); g.add(n); }
  { const g = mk("billetes"); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.01), std(i % 2 ? 0x22c55e : 0x16a34a)); b.position.set(0, 0.2, -0.02 * i); b.rotation.z = -0.6 + i * 0.32; b.geometry.translate(0, 0.0, 0); g.add(b); } }
  { const g = mk("gorroRoto"); g.position.set(0, 1.62, 0);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.82, LP ? 8 : 32, LP ? 5 : 16, 0, Math.PI * 2, 0, Math.PI / 2), std(0x7a6a58, { roughness: 1 })); d.scale.set(1, 0.72, 1); g.add(d);
    const banda = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 40), std(0x5f5142, { roughness: 1 })); banda.rotation.x = Math.PI / 2; g.add(banda);
    const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), std(0xcbbfa8, { roughness: 1, flatShading: true })); pom.position.y = 0.62; g.add(pom);
    for (const [x, y, z] of [[-0.35, 0.35, 0.62], [0.42, 0.25, 0.6]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), std(0x2a2118)); h.position.set(x, y, z); h.lookAt(x * 3, y * 3, z * 3); g.add(h); } }
  { const g = mk("parche"); const pa = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24), std(0xd6b98c, { side: THREE.DoubleSide })); pa.position.set(-0.62, 1.05, 0.74); pa.lookAt(-1.5, 1.2, 1.8); g.add(pa);
    const ti = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.1), std(0xf2c9a0, { side: THREE.DoubleSide })); ti.position.set(0.58, 1.12, 0.8); ti.lookAt(1.4, 1.3, 2); ti.rotateZ(-0.5); g.add(ti); }
  { const g = mk("bufandaRota"); const t = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 8, 32), std(0x9f2d2d, { roughness: 1 })); t.position.y = 0.05; t.rotation.x = Math.PI / 2; g.add(t);
    const cola = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.05), std(0x8c2626, { roughness: 1 })); cola.position.set(0.28, -0.2, 0.38); cola.rotation.z = 0.25; g.add(cola); }
  { const g = mk("bolsillos"); for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.04), std(0xf8fafc)); b.position.set(sx * 0.42, -0.28, 0.12); b.rotation.z = sx * 0.4; g.add(b); } }
  { const g = mk("mosca"); const cu = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), std(0x111111)); g.add(cu);
    for (const sx of [-1, 1]) { const ala = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), new THREE.MeshBasicMaterial({ color: 0xdcebff, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); ala.position.set(sx * 0.05, 0.05, 0); ala.name = "ala"; g.add(ala); } }
  A.sobre = crearSobre(); A.sobre.visible = false; cuerpo.add(A.sobre); // sobre con lacre (26-dic)
  A.gorraTaxi = crearGorraTaxi(); A.gorraTaxi.visible = false; cuerpo.add(A.gorraTaxi); // gorra de taxista (27-dic)
  A.hucha = crearHucha(); A.hucha.visible = false; cuerpo.add(A.hucha); // cerdito (28-dic)
  { const g = mk("gorroFiesta"), h = crearGorroFiesta(); g.add(h); const go = [-1, 1].map(() => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 6), std(0xffffff)); g.add(o); return o; }); g.userData.h = h; g.userData.go = go; } // gorrito de fiesta con goma (31-dic)
  A.barba = crearBarba(); A.barba.visible = false; cuerpo.add(A.barba); // barba blanca (31-dic)
  const filD = CL ? null : fil.clone(); if (filD) { filD.visible = false; filD.position.set(0.03, 0.93, 1.1); filD.scale.setScalar(0.82); filD.children.filter((o) => o.geometry.type === "CylinderGeometry").forEach((o) => filD.remove(o)); cuerpo.add(filD); }
  A.gorroChef = crearGorroChef(); A.gorroChef.visible = false; cuerpo.add(A.gorroChef); // gorro de pastelero (2-ene)
  A.pala = crearPala(); A.pala.visible = false; cuerpo.add(A.pala); // pala de tarta (2-ene)
  const mofletes = CL || LP ? null : [-1, 1].map((sx) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 20), new THREE.MeshStandardMaterial({ color: 0xa9ecc6, roughness: 0.25, emissive: 0x22c55e, emissiveIntensity: 0.06 })); o.position.set(sx * 0.42, 1.2, 0.8); o.visible = false; o.castShadow = true; cuerpo.add(o); const r = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff8f97, roughness: 0.5 })); r.position.set(sx * 0.06, 0.03, 0.17); r.scale.z = 0.7; o.add(r); return o; }); // mofletes de soplar (2-ene)
  A.baston = crearBaston(); A.baston.visible = false; cuerpo.add(A.baston); // bastón (31-dic)
  // --- brazos (se regeneran cada fotograma) ---
  const POSES = {
    reposo: [[-1.1, 0.25, 0.2], [1.1, 0.25, 0.2]], saludo: [[-1.1, 0.25, 0.2], [1.45, 2.05, 0.3]],
    senala: [[-1.1, 0.25, 0.2], [2.0, 1.15, 0.5]], senalaIzq: [[-2.0, 1.15, 0.5], [1.1, 0.25, 0.2]],
    pulgar: [[-1.1, 0.25, 0.2], [1.3, 0.9, 0.6]], celebra: [[-1.5, 2.2, 0.2], [1.5, 2.2, 0.2]], piensa: [[-1.1, 0.25, 0.2], [0.35, 1.05, 1.0]],
    abrazo: [[-2.0, 1.05, 0.35], [2.0, 1.05, 0.35]], brazosCruzados: [[0.5, 0.45, 1.2], [-0.5, 0.52, 1.25]], telefono: [[-1.1, 0.25, 0.2], [0.95, 1.12, 1.15]],
    // 26-dic: colgado de las dos manos, aguantando algo encima, empujando, manos a la espalda y abrazando algo contra el pecho
    cuelga: [[-0.42, 2.75, 0.25], [0.42, 2.75, 0.25]], escudo: [[-0.95, 2.35, 0.45], [0.95, 2.35, 0.45]], empuja: [[-0.62, 1.05, 1.75], [0.62, 1.05, 1.75]], espalda: [[-0.42, 0.55, -1.15], [0.42, 0.55, -1.15]], abrazaPecho: [[-0.52, 0.42, 1.2], [0.52, 0.42, 1.2]],
    brazosAbiertos: [[-1.75, 1.45, 0.55], [1.75, 1.45, 0.55]], manosCadera: [[-0.6, 0.3, 0.42], [0.6, 0.3, 0.42]],
  };
  // teléfono (pose 'telefono': Listo hablando por el móvil)
  const movil = new THREE.Group(); cuerpo.add(movil); movil.visible = false;
  { const caja = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.07), std(0x111827)); movil.add(caja);
    const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.6), new THREE.MeshBasicMaterial({ color: 0x4ade80 })); pant.position.z = 0.037; movil.add(pant);
    const barra = (w, y) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.06), new THREE.MeshBasicMaterial({ color: 0x14532d })); b.position.set(-0.1 + w / 2, y, 0.039); movil.add(b); };
    barra(0.12, -0.15); barra(0.2, -0.02); barra(0.26, 0.12); } // gráfica de barras que sube en la pantalla
  const brazos = [-1, 1].map(() => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), M.alambre); cuerpo.add(m);
    const h = new THREE.Mesh(LP ? new THREE.BoxGeometry(0.19, 0.19, 0.19) : new THREE.SphereGeometry(CL ? 0.13 : 0.11, 16, 12), M.mano); cuerpo.add(h);
    if (IL) h.geometry = new THREE.SphereGeometry(0.15, 24, 18);
    return { m, h };
  });
  if (IL) root.traverse((o) => { if (!o.isMesh) return; if (!o.material.userData.tinta) { const c = o.material; o.material = tinta.T(c.color.getHex(), { map: c.map || undefined, luz: c.isMeshBasicMaterial ? 1 : 0, doble: c.side === THREE.DoubleSide, brillo: c.roughness < 0.5 ? 0.7 : 0 }); } o.geometry = o.geometry.clone(); if (o.geometry.attributes.position) tinta.ponId(o.geometry); o.castShadow = o.receiveShadow = true; });
  if (IL) { const n = brazos[0].h.geometry.attributes.aId.array[0]; for (const o of fil.children) tinta.ponId(o.geometry, n + 200); for (const o of ojos) { o.pupila.castShadow = o.blanco.castShadow = o.brillo.castShadow = false; } brazos.forEach((b, i) => { b.id = n + 210 + i; }); }
  function actualizar(t, opts = {}) {
    let { expr = "normal", pose = "reposo", glow, mira = [0, 0], acc = [], modo = null, accK = {}, anim = null, animT = null } = opts;
    let TR = { dx: 0, dy: 0, sqx: 1, sqy: 1, rot: 0, giroY: 0 };
    if (anim) { const a = animListo(anim, animT == null ? t : animT); TR = a.trans; if (a.pose && !opts.fijarPose) pose = a.pose; if (a.expr && !opts.fijarExpr) expr = a.expr; }
    const ACC = new Set([...(modo ? MODOS[modo] || [] : []), ...acc]);
    for (const n in A) { A[n].visible = ACC.has(n); const k = accK[n] == null ? 1 : Math.max(0, Math.min(1, accK[n])); A[n].userData.k = k; }
    if (A.mosca.visible) { A.mosca.position.set(1.15 + Math.sin(t * 6.3) * 0.3, 2.35 + Math.sin(t * 9.7) * 0.18, 0.4); A.mosca.children.forEach((c) => { if (c.name === "ala") c.scale.y = 0.3 + 0.7 * Math.abs(Math.sin(t * 38)); }); }
    for (const n of ["gafas", "chistera", "corona", "gorroRoto"]) if (A[n].visible) A[n].position.y = (n === "gafas" ? 0 : n === "chistera" ? 1.97 : n === "corona" ? 1.9 : 1.62) + (1 - A[n].userData.k) * 0.8;
    if (A.gorraTaxi.visible) { const o = opts.gorra || {}, d = o.pos || [0, 0, 0], q = o.rot || [0, 0, 0]; A.gorraTaxi.position.set(d[0], 1.7 + (1 - A.gorraTaxi.userData.k) * 0.8 + d[1], -0.05 + d[2]); A.gorraTaxi.rotation.set(-0.13 + q[0], q[1], -0.09 + q[2]); }
    if (A.gorroFiesta.visible) { const o = opts.gorro || {}, d = o.pos || [0, 0, 0], q = o.rot || [0, 0, 0], ki = A.gorroFiesta.userData.k, h = A.gorroFiesta.userData.h; h.position.set(0.1 + d[0], 1.86 + (1 - ki) * 1.4 + d[1], 0.02 + d[2]); h.rotation.set(q[0], q[1], -0.13 + q[2]); h.scale.setScalar(o.k || 1); h.updateMatrix();
      A.gorroFiesta.userData.go.forEach((g, i) => { const s = i ? 1 : -1, a = new THREE.Vector3(s * 0.43, 0.02, 0).applyMatrix4(h.matrix), b = new THREE.Vector3(s * 0.93, 1.02, 0.36), v = b.clone().sub(a), L = v.length(); g.visible = ki > 0.95; g.position.copy(a).add(b).multiplyScalar(0.5); g.scale.set(1, L, 1); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); }); }
    if (A.gorroChef.visible) { const o = opts.chef || {}, d = o.pos || [0, 0, 0], q = o.rot || [0, 0, 0], ki = A.gorroChef.userData.k; A.gorroChef.position.set(0.05 + d[0], 1.66 + (1 - ki) * 2.6 + d[1], -0.06 + d[2]); A.gorroChef.rotation.set(-0.1 + q[0], q[1], -0.1 + q[2]); A.gorroChef.scale.setScalar(o.k || 1); A.gorroChef.userData.aplasta(o.sq || 0); }
    if (mofletes) { const k = clamp(opts.carrillos || 0); mofletes.forEach((o, i) => { const sx = i ? 1 : -1; o.visible = k > 0.02; o.scale.set(0.5 + 0.62 * k, 0.5 + 0.55 * k, 0.5 + 0.45 * k); o.position.set(sx * (0.36 + 0.1 * k), 1.17, 0.74 + 0.08 * k); }); }
    if (A.barba.visible) A.barba.userData.crece(A.barba.userData.k, (opts.barba || {}).viento); if (filD) filD.visible = A.barba.visible && A.barba.userData.k > 0.28;
    const gl = glow == null ? (expr === "idea" ? 1.35 : expr === "preocupado" ? 0.6 : 1) : glow;
    // animación: px de Listo 2D → unidades 3D (≈ 3,1 u / 320 px); squash con el pivote en los pies
    const KP = 3.1 / 320;
    cuerpo.scale.set(TR.sqx, TR.sqy, TR.sqx);
    cuerpo.position.set(TR.dx * KP, 1.1 * TR.sqy - 0.05 + Math.sin(t * 2.4) * 0.03 - TR.dy * KP, 0);
    cuerpo.rotation.set(0, TR.giroY, -TR.rot);
    if (IL) { uGlow.value = gl; M.neon.color.setHex(gl > 1.1 ? 0x35dd74 : gl < 0.75 ? 0x4aa873 : 0x1fc15a); }
    else if (!CL) { M.vidrio.emissiveIntensity = (LP ? 0.15 : 0.06) * gl; halo.material.opacity = clamp(0.55 * gl, 0, 1); M.neon.color.setHex(gl > 1.1 ? 0xb9ffd2 : 0x5dff98); }
    else M.neon.color.setHex(gl > 1.1 ? 0x22c55e : 0x16a34a);
    if (luzP) luzP.intensity = 2.2 * gl;
    destellos.visible = expr === "idea"; destellos.rotation.z = Math.sin(t * 1.5) * 0.03;
    const ph = (t + 0.7) % 3.4, parp = ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0;
    ojos.forEach((o, i) => {
      const cerrado = expr === "feliz" || (expr === "guino" && i === 1);
      const sy = (expr === "sorpresa" ? 1.2 : 1) * (1 - 0.9 * parp);
      o.blanco.visible = !cerrado && (!CL || IL); o.arco.visible = cerrado; o.pupila.visible = o.brillo.visible = !cerrado && sy > 0.3;
      o.g.scale.set(1, cerrado ? 1 : Math.max(0.08, sy), 1);
      o.pupila.position.x = mira[0] * 0.05; o.pupila.position.y = mira[1] * 0.05; if (LP) o.pupila.position.z = 0.08;
      o.pupila.scale.setScalar(expr === "sorpresa" && (!CL || IL) ? 0.75 : 1); if (CL) o.pupila.scale.z = 0.5; if (IL) { const cx = mira[0] * 0.085 - (i ? 1 : -1) * 0.036; o.pupila.position.set(cx, mira[1] * 0.085, 0.055); o.brillo.position.set(cx + 0.04, mira[1] * 0.085 + 0.05, 0.125); if (expr === "sorpresa") o.pupila.scale.set(0.78, 0.78, 0.5); else o.pupila.scale.set(1.18, 1.18, 0.7); }
    });
    const abierta = expr === "sorpresa" || expr === "habla";
    sonrisa.visible = !abierta; bocaO.visible = abierta;
    sonrisa.rotation.z = expr === "preocupado" ? 0 : Math.PI;
    sonrisa.position.y = expr === "preocupado" ? 1.17 : 1.25;
    sonrisa.scale.setScalar(expr === "feliz" || expr === "idea" ? 1.35 : 1);
    if (expr === "habla") bocaO.scale.set(1, 0.5 + 1.1 * Math.abs(Math.sin(t * 13)), LP ? 1 : 0.4); else bocaO.scale.set(1, LP ? 1 : 1.3, LP ? 1 : 0.4);
    if (IL) { const rie = expr === "feliz" || expr === "idea" || expr === "guino"; risa.visible = rie; if (rie) sonrisa.visible = false; risa.scale.setScalar(expr === "guino" ? 0.8 : 1.12); if (expr === "sorpresa") bocaO.scale.set(1.35, 1.7, 0.4);
      const C = opts.ceja || { normal: [0, 0.05], feliz: [0.03, 0.12], idea: [0.1, 0.16], sorpresa: [0.13, 0.2], preocupado: [0.02, 0.42], guino: [0.04, 0.1], habla: [0.03, 0.08], enfado: [-0.05, -0.42] }[opts.cejas || expr] || [0, 0.05];
      cejas.forEach((c, i) => { const sx = i ? 1 : -1, y = 1.765 + C[0] - 0.02 * parp; c.position.set(sx * 0.31, y, 0.80 - (y - 1.765) * 0.95); c.rotation.set(-0.7, sx * 0.36, Math.PI / 2 - sx * (C[1])); }); }
    let P = POSES[pose] || POSES.reposo;
    if (opts.poseDe && POSES[opts.poseDe] && opts.poseK != null && opts.poseK < 1) { const Q = POSES[opts.poseDe], k = clamp(opts.poseK); P = P.map((h, i) => h.map((v, j) => Q[i][j] + (v - Q[i][j]) * k)); }
    movil.visible = pose === "telefono"; if (movil.visible) { movil.position.set(0.95, 1.45, 1.15); movil.rotation.set(-0.15, -0.35, 0.12); }
    brazos.forEach((b, i) => {
      const sx = i === 0 ? -1 : 1;
      const a = new THREE.Vector3(sx * 0.9, 0.95, 0), h = new THREE.Vector3(...P[i]);
      if (pose === "saludo" && sx === 1) { h.x += Math.sin(t * 9) * 0.22; h.y += Math.cos(t * 9) * 0.05; }
      if (pose === "celebra") h.y += Math.sin(t * 7 + i) * 0.08;
      if (pose === "reposo") h.y += Math.sin(t * 2.2 + i) * 0.03;
      const mid = a.clone().add(h).multiplyScalar(0.5).add(new THREE.Vector3(sx * (pose === "brazosCruzados" ? 0.35 : pose === "manosCadera" ? 0.85 : 0.18), -0.2, pose === "brazosCruzados" ? 0.75 : 0.1));
      b.m.geometry.dispose();
      b.m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, h), LP ? 3 : 16, LP ? 0.05 : CL ? 0.05 : 0.035, LP ? 4 : 8); if (IL) tinta.ponId(b.m.geometry, b.id);
      b.h.position.copy(h);
      if (sx === 1 && A.hucha.visible) { const o = opts.hucha || {}; A.hucha.position.set(...(o.pos || [0.05, 0.42, 1.2])); A.hucha.rotation.set(...(o.rot || [0, -0.5, Math.sin(t * 2.6) * 0.03])); A.hucha.scale.setScalar(o.k || 0.85); A.hucha.userData.llena(o.llena ?? 0.5); A.hucha.userData.cara(o.cara || "normal"); }
      if (sx === 1 && A.baston.visible) { const o = opts.baston || {}; A.baston.position.set(...(o.pos || [h.x + 0.1, h.y + 0.08, h.z + 0.02])); A.baston.rotation.set(...(o.rot || [0.05, 0.5, 0.06])); }
      if (sx === 1 && A.pala.visible) { const o = opts.pala || {}; A.pala.position.set(...(o.pos || [h.x, h.y, h.z])); A.pala.rotation.set(...(o.rot || [0.15, 0, -0.35])); A.pala.scale.setScalar(o.k || 1.15); }
      if (sx === 1 && A.billetes.visible) A.billetes.position.copy(h);
      if (sx === 1 && A.sobre.visible) { const o = opts.sobre || {}; if (o.pos) A.sobre.position.set(...o.pos); else A.sobre.position.set(h.x, h.y + 0.3, h.z + 0.12); A.sobre.rotation.set(...(o.rot || [0, 0, 0.06 + Math.sin(t * 2.6) * 0.05])); A.sobre.scale.setScalar(o.k || 1); A.sobre.userData.billete(o.billete || 0); }
    });
  }
  actualizar(0);
  return { root, cuerpo, cara, vidrio, actualizar, POSES, estilo, MODOS, accesorios: Object.keys(A), ANIMACIONES: ["entrada", "salto", "giro", "baile", "temblor", "cohete", "desinfla", "rebote", "asoma"] };
}
