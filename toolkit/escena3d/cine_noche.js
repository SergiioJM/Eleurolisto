// cine_noche.js — revelado de noche CLARA para escena3d (27-dic): luces FIJAS (principal cálida con sombra + relleno azul + contraluz), suelo mojado con
// reflejo real (plano y = 0), bombillas con halo suave (bloom estable), oclusión, profundidad de campo con bokeh y antialias por submuestra.
// USO: const C = crearCineNoche(1080 * dpr, 1920 * dpr); document.body.prepend(C.r.domElement); añade objetos a C.esc y mueve C.cam.
//   C.mojado(material, { fuerza, rugoso })  → ese material (un suelo plano en y = 0) refleja la escena;  marca con obj.userData.sinReflejo = true lo que no deba reflejarse
//   En renderAt(t): C.encuadraSombra(centro, tamaño);  C.dibuja({ foco, zona, apert, maxR, radio, expo, bloom, reflejo: bool, t })
//   t (opcional): con --mb N desplaza la cámara menos de un píxel en cada submuestra → bordes finísimos sin coste.
// Lo brillante (bombillas, ventanas) = MeshBasicMaterial con color > 1 (toneMapped false): color.setRGB(3, 2, 1).
import * as THREE from "three";

function entorno(r) { // cielo azul + tiras cálidas (guirnaldas) + ventanal frío: lo que se refleja en la chapa
  const e = new THREE.Scene(), B = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide });
  const g = new THREE.SphereGeometry(20, 32, 16), col = [], p = g.attributes.position, a = new THREE.Color(0x24357f), b = new THREE.Color(0x7f9dff), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20; c.copy(a).lerp(b, Math.max(0, Math.min(1, 0.5 + y * 0.75))); if (y < -0.15) c.multiplyScalar(0.65); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); e.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const caja = (w, h, x, y, z, m) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); };
  caja(9, 5, -8, 13, 7, B(0xdfe8ff, 7)); for (let i = 0; i < 9; i++) caja(1.1, 0.7, -10 + i * 2.5, 9 - Math.abs(i - 4) * 0.5, -10, B(0xffc06a, 9)); for (let i = 0; i < 9; i++) caja(1.0, 0.7, -10 + i * 2.5, 8, 11, B(0xffb860, 8));
  for (let i = 0; i < 5; i++) { caja(1.4, 3.4, 14, 2.5, -9 + i * 4.5, B(0xffb45c, 4)); caja(1.4, 3.4, -14, 2.5, -9 + i * 4.5, B(0xffb45c, 4)); }
  const pm = new THREE.PMREMGenerator(r), t = pm.fromScene(e, 0.02).texture; pm.dispose(); return t;
}

export function crearCineNoche(W, H, { luz = 1 } = {}) {
  const MB = window.MB || 1; // motor.mjs --mb N: con 4 submuestras (cámara desplazada menos de un píxel en cada una) sobra el MSAA y bastan menos toques por pasada
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 400); esc.environment = entorno(r); esc.environmentIntensity = 0.62;
  const hemi = new THREE.HemisphereLight(0xb4c5ff, 0x5a4f9c, 1.15 * luz); esc.add(hemi);
  const DIR = new THREE.Vector3(-0.5, 1, 0.72).normalize();
  const sol = new THREE.DirectionalLight(0xffe2ba, 2.5 * luz); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4; esc.add(sol, sol.target);
  const contra = new THREE.DirectionalLight(0x86a6ff, 1.9 * luz); contra.position.set(5, 5, -9); esc.add(contra);
  const relleno = new THREE.DirectionalLight(0xff9fc0, 0.55 * luz); relleno.position.set(8, 2.5, 6); esc.add(relleno);
  const encuadraSombra = (c, tam, prof = 70) => { const s = sol.shadow.camera; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(DIR, prof / 2); if (s.right !== tam || s.far !== prof) { Object.assign(s, { left: -tam, right: tam, top: tam, bottom: -tam, near: 1, far: prof }); s.updateProjectionMatrix(); } };

  // ----- reflejo del suelo -----
  const HF = THREE.HalfFloatType, wr = Math.round(W * 0.5), hr = Math.round(H * 0.5), rtR = new THREE.WebGLRenderTarget(wr, hr, { type: HF }), camR = new THREE.PerspectiveCamera(), MR = new THREE.Matrix4(), uR = { tRef: { value: rtR.texture }, uRefM: { value: MR }, uRefK: { value: 1 }, uRefPx: { value: new THREE.Vector2(1 / wr, 1 / hr) }, uGiro: { value: 0 } }, suelos = [];
  const mojado = (m, { fuerza = 0.5, rugoso = 1.4 } = {}) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uR); s.uniforms.uF = { value: fuerza }; s.uniforms.uRg = { value: rugoso };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uRefM; varying vec4 vRef;").replace("#include <project_vertex>", "#include <project_vertex>\nvRef = uRefM * modelMatrix * vec4(transformed, 1.);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
#define NT ${MB > 1 ? 4 : 9}
uniform sampler2D tRef; uniform float uGiro, uRefK,uF,uRg; uniform vec2 uRefPx; varying vec4 vRef;`)
        .replace("#include <opaque_fragment>", `{ vec2 u = vRef.xy / vRef.w; vec3 q = vec3(0.); float an = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283 + uGiro; float re = 1.0 - roughnessFactor * .55;
          for (int i = 0; i < NT; i++) { float a = an + float(i) * 2.39996, k = sqrt((float(i) + .5) / float(NT)); q += min(texture2D(tRef, u + vec2(cos(a) * .7, sin(a) * 1.9) * k * uRefPx * uRg * 3.2).rgb, vec3(2.2)); }
          float f = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.2); outgoingLight = mix(outgoingLight, q / float(NT), clamp(uF * (.34 + .9 * f) * re, 0., .92) * uRefK); }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => "mojado" + fuerza + rugoso; return m; };
  const suelo = (o) => { suelos.push(o); return o; };
  const vN = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), rot = new THREE.Matrix4();
  function pintaReflejo() {
    cam.updateMatrixWorld(); v1.setFromMatrixPosition(cam.matrixWorld); rot.extractRotation(cam.matrixWorld); v2.set(0, 0, -1).applyMatrix4(rot).add(v1); v2.y *= -1; v3.set(0, 1, 0).applyMatrix4(rot); v3.y *= -1; v3.multiplyScalar(1);
    camR.position.set(v1.x, -v1.y, v1.z); camR.up.copy(v3).multiplyScalar(-1); camR.up.set(0, 1, 0).applyMatrix4(rot).reflect(vN); camR.lookAt(v2); camR.near = cam.near; camR.far = cam.far; camR.updateMatrixWorld(); camR.projectionMatrix.copy(cam.projectionMatrix); camR.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    MR.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse);
    const vis = suelos.map((o) => o.visible); suelos.forEach((o) => (o.visible = false)); const sm = r.shadowMap.autoUpdate; r.setRenderTarget(rtR); r.render(esc, camR); r.shadowMap.autoUpdate = false; suelos.forEach((o, i) => (o.visible = vis[i])); return sm;
  }

  // ----- revelado -----
  const w2 = Math.round(W / 2), h2 = Math.round(H / 2), w4 = Math.round(W / 4), h4 = Math.round(H / 4), w8 = Math.round(W / 8), h8 = Math.round(H / 8), T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: HF, ...o });
  const rt = T(W, H, { samples: MB >= 4 ? 0 : 4 }); rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
  const ra = T(w2, h2), rb = T(w2, h2), rd = T(w2, h2), rv = T(w2, h2), b1 = T(w4, h4), b2 = T(w4, h4), c1 = T(w8, h8), c2 = T(w8, h8);
  const cq = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sq = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sq.add(quad);
  const vs = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }";
  const com = `varying vec2 v; uniform sampler2D tD; uniform float n,f,tanV,asp; float lin(vec2 u){ float d=texture2D(tD,u).x; return n*f/(f-d*(f-n)); } vec3 pos(vec2 u){ float z=lin(u); return vec3((u*2.-1.)*vec2(asp,1.)*tanV*z,-z); }`;
  const U = { tD: { value: rt.depthTexture }, tC: { value: rt.texture }, tA: { value: null }, tB: { value: null }, tV: { value: rv.texture }, giro: { value: 0 }, tG: { value: b1.texture }, tH: { value: c1.texture }, n: { value: 0.1 }, f: { value: 160 }, tanV: { value: 1 }, asp: { value: W / H }, px: { value: new THREE.Vector2(1 / w2, 1 / h2) }, dirB: { value: new THREE.Vector2() },
    radio: { value: 0.6 }, foco: { value: 10 }, zona: { value: 2 }, apert: { value: 1 }, maxR: { value: 7 }, expo: { value: 1 }, ao: { value: 1 }, blo: { value: 1 } };
  const mk = (fs) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: com + fs, depthTest: false, depthWrite: false });
  const mAO = mk(`uniform float radio; uniform vec2 px; void main(){ vec3 p=pos(v); if(-p.z>90.){ gl_FragColor=vec4(1.); return; } vec3 a=pos(v+vec2(px.x,0.))-p, a2=p-pos(v-vec2(px.x,0.)), b=pos(v+vec2(0.,px.y))-p, b2=p-pos(v-vec2(0.,px.y)); vec3 dx=abs(a.z)<abs(a2.z)?a:a2, dy=abs(b.z)<abs(b2.z)?b:b2; vec3 N=normalize(cross(dx,dy));
      vec2 g=mod(gl_FragCoord.xy,4.); float rot=(g.x*4.+g.y)/16.*6.2831, o=0.; float R=radio/(tanV*-p.z*2.);
      for(int i=0;i<12;i++){ float k=(float(i)+.5)/12.; float an=rot+float(i)*2.39996; vec2 u=v+vec2(cos(an)/asp,sin(an))*R*sqrt(k)*.9; vec3 q=pos(u)-p; float d=length(q); o+=max(0.,dot(N,q)/max(d,1e-4)-.12)*smoothstep(radio*1.6,radio*.2,d); }
      gl_FragColor=vec4(clamp(1.-o/12.*1.9,0.,1.)); }`);
  const mAB = mk(`uniform sampler2D tA; uniform vec2 px; void main(){ float z=lin(v),s=0.,w=0.; for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec2 u=v+(vec2(float(i),float(j))-1.5)*px; float k=max(0.02,1.-abs(lin(u)-z)/(.04*z)); s+=texture2D(tA,u).x*k; w+=k; } gl_FragColor=vec4(s/w); }`);
  const coc = `uniform float foco,zona,apert,maxR; float coc(float z){ float d=z-foco; float e=max(0.,abs(d)-zona); return clamp(apert*e/z*sign(d)*10.,-1.,1.)*maxR; }`;
  const mDF = mk(coc + `uniform sampler2D tC; uniform vec2 px; uniform float giro; const int NM=${MB > 1 ? 22 : 44}; const float PA=${MB > 1 ? ".92" : ".46"}, RM=${MB > 1 ? "6.45" : "6.45"}; void main(){ float cz=lin(v), cs=abs(coc(cz)); vec3 col=min(texture2D(tC,v).rgb,vec3(5.)); float tot=1., an=0.; float r=.9; float q0=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.9+giro; for(int i=0;i<NM;i++){ an+=2.39996; r+=PA/r; vec2 u=v+vec2(cos(an+q0),sin(an+q0))*px*r*(maxR/6.45); vec3 s=min(texture2D(tC,u).rgb,vec3(5.)); float z=lin(u), ss=abs(coc(z)); if(z>cz) ss=clamp(ss,0.,cs*2.); float rr=r*maxR/6.45; float m=smoothstep(rr-.7,rr+.7,ss); col+=mix(col/tot,s,m); tot+=1.; } gl_FragColor=vec4(col/tot,cs/maxR); }`);
  const mVe = mk(coc + `uniform sampler2D tA; uniform vec2 px; void main(){ float z=lin(v), vec=0.; for(int i=0;i<8;i++){ float an=float(i)*.785; vec2 o=vec2(cos(an),sin(an))*px*maxR*(i%2==0?.95:.5); vec=max(vec,texture2D(tA,v+o).a*step(lin(v+o),z)); } gl_FragColor=vec4(smoothstep(.05,.3,max(abs(coc(z))/maxR,vec*.9))); }`);
  const mBr = mk(`uniform sampler2D tC; uniform vec2 dirB; void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec3 c=texture2D(tC,v+(vec2(float(i),float(j))-1.5)*dirB).rgb; c=min(c,vec3(6.)); float l=max(c.r,max(c.g,c.b)); s+=c*smoothstep(1.0,2.0,l); } gl_FragColor=vec4(s/16.,1.); }`);
  const mGa = mk(`uniform sampler2D tA; uniform vec2 dirB; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/18.); s+=texture2D(tA,v+dirB*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`);
  const mCo = mk(`uniform sampler2D tA; void main(){ gl_FragColor=texture2D(tA,v); }`);
  const mFin = mk(coc + `uniform sampler2D tC,tA,tB,tG,tH,tV; uniform float expo,ao,blo; uniform vec2 px;
    vec3 neutral(vec3 c){ const float s=.8-.04, d=.15; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float D=1.-s; float np=1.-D*D/(p+D-s); c*=np/p; float g=1.-1./(d*(p-np)+1.); return mix(c,np*vec3(1.),g); }
    void main(){ float z=lin(v); vec3 c=texture2D(tC,v).rgb; vec4 d=texture2D(tA,v); float a=texture2D(tB,v).x; float m=max(smoothstep(.05,.3,abs(coc(z))/maxR),texture2D(tV,v).x); c=mix(c,d.rgb,m);
      c*=mix(vec3(1.),mix(vec3(.16,.15,.34),vec3(1.),a),ao); c+=blo*(texture2D(tG,v).rgb*.20+texture2D(tH,v).rgb*.26); vec2 q=v-.5; c*=1.-dot(q,q)*.34; c=neutral(c*expo); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.06); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }`);
  const pase = (m, dest, x, y) => { if (x !== undefined) U.dirB.value.set(x, y); quad.material = m; r.setRenderTarget(dest); r.render(sq, cq); };
  function dibuja({ foco = 10, zona = 2, apert = 1, maxR = 8, radio = 0.5, expo = 1, ao = 1, bloom = 1, reflejo = true, t = null } = {}) {
    U.foco.value = foco; U.zona.value = zona; U.apert.value = apert; U.maxR.value = (maxR * W) / 1080; U.radio.value = radio; U.expo.value = expo; U.ao.value = ao; U.blo.value = bloom; U.n.value = cam.near; U.f.value = cam.far; U.tanV.value = Math.tan((cam.fov * Math.PI) / 360); U.asp.value = cam.aspect;
    if (t !== null) { const k = Math.round((t * 30 - Math.floor(t * 30 + 1e-3)) * 8) % 4; uR.uGiro.value = U.giro.value = MB > 1 ? k * 1.5708 / 2 + 0.39 * k : 0; cam.setViewOffset(W, H, [0.125, -0.375, 0.375, -0.125][k], [0.375, 0.125, -0.125, -0.375][k], W, H); }
    r.shadowMap.autoUpdate = true; uR.uRefK.value = reflejo ? 1 : 0; if (reflejo) pintaReflejo(); r.setRenderTarget(rt); r.render(esc, cam); r.shadowMap.autoUpdate = true;
    pase(mAO, ra); U.tA.value = ra.texture; pase(mAB, rb); pase(mDF, rd); U.tA.value = rd.texture; pase(mVe, rv); pase(mBr, b1, 1 / W, 1 / H); U.tA.value = b1.texture; pase(mGa, b2, 1.3 / w4, 0); U.tA.value = b2.texture; pase(mGa, b1, 0, 1.3 / h4); U.tA.value = b1.texture; pase(mCo, c1); U.tA.value = c1.texture; pase(mGa, c2, 2.0 / w8, 0); U.tA.value = c2.texture; pase(mGa, c1, 0, 2.0 / h8);
    U.tA.value = rd.texture; U.tB.value = rb.texture; pase(mFin, null);
  }
  return { r, esc, cam, sol, hemi, contra, relleno, encuadraSombra, mojado, suelo, dibuja };
}
