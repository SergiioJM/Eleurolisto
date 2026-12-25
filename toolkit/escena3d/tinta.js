// tinta.js — look R3 v2 «ILUSTRACIÓN EN CORTE CON VOLUMEN» para escena3d (28-dic): 3D de verdad con acabado de lámina ilustrada.
//   · color plano por escalones (luz / medio tono con grano / sombra teñida) · contorno de TINTA marrón estable · trama en las sombras · papel fijo · perspectiva atmosférica.
// USO:  const C = crearTinta(1080 * dpr, 1920 * dpr);  document.body.prepend(C.r.domElement);  objetos → C.esc;  cámara → C.cam
//   Materiales (TODO lo que entre en la escena tiene que usar estos, porque pintan color + «mapa de tinta» a la vez):
//     T(color, { map, brillo: 0..1 (reflejo recortado), trama: 0..1, peso: 0..1 (grosor de la tinta), luz: 0..1 (no recibe sombra propia), doble, uni })   → material opaco
//     vidrio(color, { alfa, brillo, filo })  → cristal transparente con su propio contorno y vetas blancas
//   Mallas: malla(geo, material, pos, rot, { id })  → añade el identificador de tinta (dos piezas con distinto id se separan con una línea; mismo id = sin línea entre ellas)
//   En renderAt(t): C.encuadraSombra(centro, tamaño);  C.dibuja({ t, grosor: px, bruma: [cerca, lejos, cantidad], expo, muestras })
//   DESENFOQUE PROPIO (recomendado con contornos de tinta: con --mb 4 las líneas se ven repetidas): C.dibuja({ ..., pon: (k) => recoloca la escena en t + k·obturador, muestras: n }) y render con --mb 1.
//     C.recorrido(antes) mide cuántos píxeles se mueve lo visible entre dos instantes, para elegir n (≈ 1 submuestra cada 3 px). Ejemplo: renderAt de reels/2026-12-28_1900_comisiones_banco/escena.js.
//   Bordes suaves: con --mb N cada submuestra desplaza la cámara menos de un píxel; sin --mb (imágenes fijas, borrador) promedia «muestras» pasadas (3 por defecto).
// Colores en sRGB directo (THREE.ColorManagement apagado): lo que escribes es lo que sale.
import * as THREE from "three";
THREE.ColorManagement.enabled = false;

export const PAL = { papel: 0xf7ead0, crema: 0xfff4dc, crema2: 0xf0dcb4, arena: 0xe6c794, ladrillo: 0xc8694a, ladrillo2: 0xb4553a, teja: 0xd9462f, teja2: 0xb8341f, mostaza: 0xe9b23c, mostaza2: 0xd4932a, ambar: 0xffb52e, oro: 0xf6c445,
  menta: 0x9fd8bd, menta2: 0x74bd9d, menta3: 0x4c9a7c, verde: 0x22c55e, verde2: 0x159447, tinta: 0x38211a, marron: 0x7a4a32, marron2: 0x5d3524, piedra: 0xd8c9ab, piedra2: 0xbfae8e, metal: 0xc9c4b8, metal2: 0x9a958b, cielo: 0xfbe7bd, rosa: 0xf3a08a };

const U = { tGrano: { value: null }, uDpr: { value: 1 }, uSombra: { value: new THREE.Color(0.70, 0.56, 0.60) }, uMedio: { value: new THREE.Color(0.90, 0.82, 0.80) }, uTinta: { value: new THREE.Color(PAL.tinta) } };

function texGrano(n = 512) { // grano de papel: ruido fino + manchas suaves + fibras (rgb), determinista
  const d = new Uint8Array(n * n * 4); let s = 12345; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const fino = new Float32Array(n * n), base = new Float32Array(n * n); for (let i = 0; i < n * n; i++) { fino[i] = rnd(); base[i] = rnd(); }
  const blur = (a, r) => { let b = new Float32Array(n * n), c = new Float32Array(n * n); for (let y = 0; y < n; y++) { let q = 0; for (let x = -r; x <= r; x++) q += a[y * n + ((x + n) % n)]; for (let x = 0; x < n; x++) { b[y * n + x] = q / (2 * r + 1); q += a[y * n + ((x + r + 1) % n)] - a[y * n + ((x - r + n) % n)]; } } for (let x = 0; x < n; x++) { let q = 0; for (let y = -r; y <= r; y++) q += b[((y + n) % n) * n + x]; for (let y = 0; y < n; y++) { c[y * n + x] = q / (2 * r + 1); q += b[((y + r + 1) % n) * n + x] - b[((y - r + n) % n) * n + x]; } } return c; };
  const norm = (a) => { let lo = 1e9, hi = -1e9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return a.map((v) => (v - lo) / (hi - lo)); };
  const medio = norm(blur(base, 2)), man = norm(blur(blur(fino, 18), 18)), fib = new Float32Array(n * n); for (let k = 0; k < 260; k++) { let x = rnd() * n, y = rnd() * n, a = rnd() * 6.28; for (let i = 0; i < 26; i++) { a += (rnd() - 0.5) * 0.35; x += Math.cos(a); y += Math.sin(a); fib[((Math.floor(y) % n + n) % n) * n + ((Math.floor(x) % n + n) % n)] = 1; } }
  for (let i = 0; i < n * n; i++) { d[i * 4] = 255 * fino[i]; d[i * 4 + 1] = 255 * (0.55 * medio[i] + 0.45 * fino[i]); d[i * 4 + 2] = 255 * man[i]; d[i * 4 + 3] = 255 * fib[i]; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// ---------- materiales ----------
const PARS_V = "attribute float aId; varying float vId; varying vec3 vMun, vLoc;\n#include <common>";
const ID_V = `#ifdef USE_INSTANCING
  vId = floor(aId) + floor(fract(float(gl_InstanceID) * .6180339) * 97.);
#else
  vId = aId;
#endif
vMun = (modelMatrix * vec4(transformed, 1.)).xyz; vLoc = position;
#include <project_vertex>`;
const PARS_F = `layout(location = 1) out highp vec4 gTinta; varying float vId; varying vec3 vMun, vLoc; uniform sampler2D tGrano; uniform float uDpr, uBrillo, uTrama, uPeso, uLuzP; uniform vec3 uSombra, uMedio;
#include <common>`;
const FIN = `{
  float k = reflectedLight.directDiffuse.r * PI; k = mix(k, max(k, .75), uLuzP);
  vec2 fc = gl_FragCoord.xy / uDpr; float g = texture2D(tGrano, fc / 512.).r; float g2 = texture2D(tGrano, fc / 512.).g;
  vec3 V = normalize(vViewPosition); float ndv = clamp(dot(normal, V), 0., 1.);
  float s1 = smoothstep(.07, .13, k), s2 = smoothstep(.30, .72, k + (g - .5) * .34);
  vec3 cS = alb * uSombra, cM = alb * uMedio, cL = alb;
  float tr = uTrama * (1. - s1); if (tr > .01) { float h = abs(fract((fc.x + fc.y) / 11.) - .5) * 2.; cS *= 1. - .16 * tr * smoothstep(.45, .62, h + (g2 - .5) * .35); }
  vec3 col = mix(cS, mix(cM, cL, s2), s1);
  // luz de borde (rebote cálido) en la zona de sombra y filo claro en la de luz: da volumen sin degradados
  float f = 1. - ndv; col += alb * vec3(.17, .10, .07) * smoothstep(.62, .70, f + (g - .5) * .06) * (1. - s1) ;
  if (uBrillo > 0.) { vec3 L = normalize((viewMatrix * vec4(-.55, 1., .85, 0.)).xyz), H = normalize(L + V); float sp = pow(clamp(dot(normal, H), 0., 1.), 60.); col = mix(col, mix(col, vec3(1., .985, .94), .82), uBrillo * smoothstep(.42, .55, sp) * s1); }
  gl_FragColor = vec4(col, 1.);
  gTinta = vec4(normal.xy, floor(vId + .5) + clamp(uPeso, 0., .96), vViewPosition.z);
}`;
const cacheM = new Map();
export function T(color, o = {}) {
  const key = o.map ? null : `${color}|${JSON.stringify(o)}`; if (key && cacheM.has(key)) return cacheM.get(key);
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(color), map: o.map || null, side: o.doble ? THREE.DoubleSide : THREE.FrontSide, vertexColors: !!o.vc, alphaTest: o.recorte || 0 });
  m.userData.tinta = true;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uBrillo: { value: o.brillo || 0 }, uTrama: { value: o.trama ?? 1 }, uPeso: { value: o.peso ?? 0.9 }, uLuzP: { value: o.luz || 0 } }, o.uni || {});
    s.vertexShader = s.vertexShader.replace("#include <common>", PARS_V).replace("#include <project_vertex>", ID_V);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", PARS_F + "\n" + (o.pars || "")).replace("#include <specularmap_fragment>", "vec3 alb = diffuseColor.rgb; diffuseColor.rgb = vec3(1.);\n#include <specularmap_fragment>").replace("#include <emissivemap_fragment>", (o.pinta || "")).replace("#include <opaque_fragment>", FIN)
      .replace("#include <tonemapping_fragment>", "").replace("#include <colorspace_fragment>", "").replace("#include <fog_fragment>", "");
    if (o.vert) s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + o.vert).replace("void main() {", (o.vpars || "") + "\nvoid main() {");
  };
  m.customProgramCacheKey = () => "tinta" + (o.map ? "m" : "") + (o.pinta || "") + (o.vert || "") + (o.pars || "");
  if (key) cacheM.set(key, m); return m;
}
// fondo plano (cielo, papel): sin luz ni tinta
export function fondo(color, o = {}) {
  return new THREE.ShaderMaterial({ side: o.doble ? THREE.DoubleSide : THREE.FrontSide, depthWrite: o.depthWrite ?? true, uniforms: { c: { value: new THREE.Color(color) }, c2: { value: new THREE.Color(o.abajo ?? color) }, map: { value: o.map || null }, y: { value: new THREE.Vector2(...(o.y || [0, 1])) }, peso: { value: o.peso || 0 }, ...U },
    vertexShader: "varying vec2 vU; varying float vY, vZ; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vY=w.y; vec4 q=viewMatrix*w; vZ=-q.z; gl_Position=projectionMatrix*q; }",
    fragmentShader: `layout(location = 1) out highp vec4 gTinta; varying vec2 vU; varying float vY, vZ; uniform vec3 c,c2; uniform vec2 y; uniform sampler2D map, tGrano; uniform float uDpr, peso; void main(){ float k=clamp((vY-y.x)/(y.y-y.x),0.,1.); float g=texture2D(tGrano, gl_FragCoord.xy/uDpr/512.).r; k=clamp(k+(g-.5)*.10,0.,1.); vec3 q=mix(c2,c,k); ${o.map ? "vec4 m=texture2D(map,vU); if(m.a<.5) discard; q=m.rgb;" : ""} gl_FragColor=vec4(q,1.); gTinta=vec4(0.,0.,peso,vZ); }` , glslVersion: THREE.GLSL3 === undefined ? null : null });
}
// cristal: tinte suave, filo de tinta en la silueta y dos vetas blancas recortadas. No borra la tinta de lo que hay detrás.
export function vidrio(color = 0xd9f2e4, o = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: o.lado ?? THREE.FrontSide, uniforms: { c: { value: new THREE.Color(color) }, a: { value: o.alfa ?? 0.2 }, br: { value: o.brillo ?? 0.8 }, filo: { value: o.filo ?? 2.4 }, uVe: { value: new THREE.Vector4(...(o.vetas || [-0.52, 0.09, -0.36, 0.03])) }, ...U },
    vertexShader: `varying vec3 vN, vP; void main(){ vec4 q = modelViewMatrix * vec4(position,1.); vP = q.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * q; }`,
    fragmentShader: `layout(location = 1) out highp vec4 gTinta; varying vec3 vN, vP; uniform vec3 c, uTinta; uniform float a, br, filo, uDpr; uniform vec4 uVe; uniform sampler2D tGrano;
    void main(){ vec3 N = normalize(vN), V = normalize(-vP); float n = abs(dot(N,V)); float w = length(vec2(dFdx(n), dFdy(n))) * uDpr + 1e-5; float d = n / w;
      float lin = 1. - smoothstep(filo - 1., filo + .6, d); vec3 R = normalize(cross(vec3(0.,1.,0.), V)); float x = dot(N, R) ; if (abs(N.x) < .0) x = 0.;
      float ve = max(1. - smoothstep(uVe.y - .02, uVe.y, abs(x - uVe.x)), 1. - smoothstep(uVe.w - .012, uVe.w, abs(x - uVe.z)));
      float al = mix(a, a * 2.2, smoothstep(.55, .15, n)); vec3 q = c; al = mix(al, .78 * br, ve * step(.0, br) * br); q = mix(q, vec3(1., .995, .97), ve * br);
      q = mix(q, uTinta, lin); al = mix(al, .92, lin); gl_FragColor = vec4(q, al); gTinta = vec4(0.); }` });
  m.userData.vidrio = true; return m;
}

// ---------- mallas ----------
let nId = 1; export const nuevoId = () => ((nId = (nId % 900) + 1), nId);
export function ponId(geo, id = nuevoId()) { if (geo.attributes.aId && geo.userData.fijo) return geo; const n = geo.attributes.position.count; geo.setAttribute("aId", new THREE.BufferAttribute(new Float32Array(n).fill(id), 1)); return geo; }
export function malla(geo, mat, p = [0, 0, 0], r = [0, 0, 0], o = {}) {
  if (!geo.attributes.aId || o.id !== undefined) { if (geo.attributes.aId) geo = geo.clone(); ponId(geo, o.id ?? nuevoId()); }
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); if (o.s) (Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s)); m.castShadow = o.sombra ?? !mat.userData.vidrio; m.receiveShadow = true; return m;
}

// ---------- motor ----------
export function crearTinta(W, H, { mapa = 2048 } = {}) {
  const MB = window.MB || 1, dpr = W / 1080;
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 300); esc.background = null;
  U.tGrano.value = texGrano(); U.uDpr.value = dpr;
  const DIR = new THREE.Vector3(-0.55, 1, 0.85).normalize(), sol = new THREE.DirectionalLight(0xffffff, Math.PI);
  sol.castShadow = true; sol.shadow.mapSize.set(mapa, mapa); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; sol.shadow.radius = 1.6; esc.add(sol, sol.target);
  const encuadraSombra = (c, tam, prof = 60) => { const s = sol.shadow.camera; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(DIR, prof / 2); if (s.right !== tam || s.far !== prof) { Object.assign(s, { left: -tam, right: tam, top: tam, bottom: -tam, near: 0.5, far: prof }); s.updateProjectionMatrix(); } sol.shadow.normalBias = 0.012 + tam * 0.0022; };
  const luzA = (x, y, z) => { DIR.set(x, y, z).normalize(); };

  const rt = new THREE.WebGLRenderTarget(W, H, { count: 2, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); rt.textures[1].type = THREE.HalfFloatType; rt.textures[1].minFilter = rt.textures[1].magFilter = THREE.NearestFilter;
  const acu = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });
  const cq = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sq = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sq.add(quad);
  const vs = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }";
  const Q = { tC: { value: rt.textures[0] }, tG: { value: rt.textures[1] }, tS: { value: acu.texture }, tGrano: U.tGrano, px: { value: new THREE.Vector2(1 / W, 1 / H) }, dpr: { value: dpr }, gros: { value: 3 }, giro: { value: 0 }, bruma: { value: new THREE.Vector4(1e3, 2e3, 0, 0) }, cBru: { value: new THREE.Color(PAL.cielo) }, tinta: U.uTinta, foco: { value: 10 }, ao: { value: 1 }, expo: { value: 1 }, peso: { value: 1 }, vin: { value: 1 }, lens: { value: 1 } };
  // tinta: anillo de tomas alrededor del píxel; si cruza a otra pieza (id), a otra profundidad o a otra cara (normal), hay línea. El grosor baja con la distancia.
  const mTin = new THREE.ShaderMaterial({ uniforms: Q, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 v; uniform sampler2D tC, tG, tGrano; uniform vec2 px; uniform float dpr, gros, giro, foco, ao, peso, lens; uniform vec4 bruma; uniform vec3 cBru, tinta;
    vec3 nor(vec4 g){ return vec3(g.xy, sqrt(max(0., 1. - dot(g.xy, g.xy)))); }
    void main(){ vec4 g0 = texture2D(tG, v); vec3 c = texture2D(tC, v).rgb; float z0 = g0.w, id0 = floor(g0.z), p0 = fract(g0.z); vec3 n0 = nor(g0);
      vec2 fc = gl_FragCoord.xy / dpr; float man = texture2D(tGrano, fc / 1400.).b;
      float zm = z0; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + .785; float z = texture2D(tG, v + vec2(cos(a), sin(a)) * px * dpr * gros).w; zm = min(zm, z); }
      float R = gros * clamp(pow(foco / max(zm, .05), .62), .34, 1.5) * (.80 + .42 * man) * lens; float e = 0., pm = p0; float oc = 0.;
      for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996 + giro, q = i < 8 ? 1. : .55; vec4 g = texture2D(tG, v + vec2(cos(a), sin(a)) * px * dpr * R * q); float id = floor(g.z), p = fract(g.z); pm = max(pm, p);
        float dif = step(.5, abs(id - id0)) * step(.01, max(p, p0)); float dz = abs(g.w - z0); float nz = min(n0.z, nor(g).z);
        dif = max(dif, step(.045 * zm + .10 * dz * step(nz, .25) + .05, dz) * step(.2, nz) * step(.01, min(p, p0)));
        dif = max(dif, .75 * smoothstep(.62, .40, dot(n0, nor(g))) * step(.01, min(p, p0)));
        e += dif * (i < 8 ? .105 : .16); }
      float lejos = smoothstep(bruma.x, bruma.y, zm);
      // sombra de contacto: lo que tiene algo delante, cerca, se oscurece un poco (recorta las capas como papel)
      if (ao > 0.) { float Ra = 26. * clamp(foco / max(z0, .05), .3, 2.2); for (int i = 0; i < 8; i++) { float a = float(i) * 2.39996 + giro * 2. + .4, q = sqrt((float(i) + .5) / 8.); vec4 g = texture2D(tG, v + (vec2(cos(a), sin(a)) * q * Ra + vec2(-3., 6.)) * px * dpr); float d = z0 - g.w; oc += smoothstep(.03, .12, d) * smoothstep(2.2, .5, d) * step(.01, p0) * step(.01, fract(g.z)); } oc = oc / 8.; c *= mix(vec3(1.), vec3(.66, .50, .50), ao * .62 * smoothstep(.05, .9, oc)); }
      c = mix(c, cBru, bruma.z * smoothstep(bruma.x, bruma.y, z0) * step(.01, p0));
      float al = smoothstep(.10, .42, e) * smoothstep(0., .5, pm) * peso; vec3 ti = mix(tinta, mix(c, tinta, .42), lejos * .85); c = mix(c, ti, al * mix(1., .72, lejos));
      gl_FragColor = vec4(c, 1.); }` });
  const mFin = new THREE.ShaderMaterial({ uniforms: Q, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 v; uniform sampler2D tS, tGrano; uniform float dpr, expo, vin; void main(){ vec3 c = clamp(texture2D(tS, v).rgb, 0., 1.); vec2 fc = gl_FragCoord.xy / dpr; vec4 g = texture2D(tGrano, fc / 512.); vec4 h = texture2D(tGrano, fc / 1170. + .37);
      float e = expo; c = e >= 1. ? 1. - pow(1. - c, vec3(e)) : c * sqrt(e); // iguala el brillo sin quemar los claros (la raíz hace que tabla.py converja)
      float pap = (g.g - .5) * .085 + (h.b - .5) * .055 - h.a * .018 * g.r; float l = dot(c, vec3(.3, .59, .11)); c += pap * mix(.55, 1., l); vec2 q = v - .5; c *= 1. - vin * dot(q, q) * .16; c = clamp(c, 0., 1.); gl_FragColor = vec4(c, 1.); }` });
  const mSum = new THREE.ShaderMaterial({ uniforms: Q, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: mTin.fragmentShader, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendAlpha: 1 });
  const pase = (m, dest) => { quad.material = m; r.setRenderTarget(dest); r.render(sq, cq); };
  const JIT = [[0.125, -0.375], [-0.375, -0.125], [0.375, 0.125], [-0.125, 0.375], [0.0, 0.0], [-0.3, 0.3], [0.3, -0.3], [0.45, 0.45]];
  r.autoClear = false;
  function dibuja({ t = 0, grosor = 3.2, foco = 10, bruma = [40, 120, 0.5], colorBruma = null, expo = 1, ao = 1, peso = 1, vineta = 1, muestras = null, pon = null } = {}) {
    const n = pon ? muestras : MB > 1 ? 1 : (muestras ?? (window.MUESTRAS || (dpr < 0.7 ? 2 : 3))), k0 = MB > 1 ? Math.round((t * 30 - Math.floor(t * 30 + 1e-3)) * 2 * MB) % MB : 0;
    Q.gros.value = grosor; Q.foco.value = foco; Q.bruma.value.set(...bruma, 0); if (colorBruma !== null) Q.cBru.value.set(colorBruma); Q.ao.value = ao; Q.expo.value = expo; Q.peso.value = peso; Q.vin.value = vineta;
    for (let i = 0; i < n; i++) { if (pon && i) pon(i / n); const j = JIT[(MB > 1 ? k0 : i) % 8]; cam.setViewOffset(W, H, j[0], j[1], W, H); Q.giro.value = (MB > 1 ? k0 : i) * 0.196;
      r.shadowMap.autoUpdate = i === 0 || !!pon; r.setRenderTarget(rt); r.setClearColor(0xffffff, 1); r.clear(true, true, true); r.render(esc, cam);
      if (i === 0) pase(mTin, acu); else { mSum.blendAlpha = 1 / (i + 1); pase(mSum, acu); } }
    r.shadowMap.autoUpdate = true; pase(mFin, null);
  }
  // recorrido(): sin argumento, guarda dónde cae en pantalla cada malla visible (centro y borde); con lo guardado, devuelve el desplazamiento máximo en píxeles (1080 de ancho)
  const _p = new THREE.Vector3(), _m = new THREE.Matrix4();
  function recorrido(antes) {
    const M = new Map(), W1 = 1080, H1 = 1920; esc.updateMatrixWorld(); cam.updateMatrixWorld(); let max = 0;
    const punto = (k, m, x, y, z) => { _p.set(x, y, z).applyMatrix4(m).applyMatrix4(cam.matrixWorldInverse); if (_p.z > -0.3) return; const zz = -_p.z; _p.applyMatrix4(cam.projectionMatrix); const a = (_p.x + 1) * W1 / 2, b = (1 - _p.y) * H1 / 2; if (antes) { const q = antes.get(k); if (q && ((a > -60 && a < W1 + 60 && b > -60 && b < H1 + 60) || (q[0] > -60 && q[0] < W1 + 60 && q[1] > -60 && q[1] < H1 + 60))) max = Math.max(max, Math.hypot(a - q[0], b - q[1])); } else M.set(k, [a, b, zz]); };
    const ve = (o) => { if (!o.visible) return; if (o.isMesh && o.geometry.attributes.position) { if (o.isInstancedMesh) { const n = o.count, paso = Math.max(1, Math.floor(n / 24)); for (let i = 0; i < n; i += paso) { o.getMatrixAt(i, _m); if (Math.abs(_m.elements[0]) + Math.abs(_m.elements[1]) + Math.abs(_m.elements[2]) < 1e-3) continue; _m.premultiply(o.matrixWorld); punto(o.id + "i" + i, _m, 0, 0, 0); } } else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, c = s.center, q = Math.min(s.radius, 3); punto(o.id + "c", o.matrixWorld, c.x, c.y, c.z); punto(o.id + "x", o.matrixWorld, c.x + q * 0.7, c.y + q * 0.7, c.z); } } for (const h of o.children) ve(h); };
    ve(esc); return antes ? max : M;
  }
  return { r, esc, cam, sol, encuadraSombra, luzA, dibuja, recorrido, U, Q };
}
