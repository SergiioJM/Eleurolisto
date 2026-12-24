// cine.js — luces FIJAS de maqueta y revelado: oclusión ambiental suave + profundidad de campo de miniatura + viñeta leve.
// USO (vertical 9:16): const C = crearCine(1080 * dpr, 1920 * dpr); document.body.prepend(C.r.domElement);  canvas a 1080x1920 por CSS. Añade los objetos a C.esc y mueve C.cam.
//   En renderAt(t): C.encuadraSombra(centro, tamaño);  C.dibuja({ foco, zona, apert, radio, expo })  → foco = distancia nítida, zona = margen nítido, expo = ganancia de tabla.py.
//   Necesita en el importmap "three" y "three/addons/" (…/three/examples/jsm/). Ejemplo: reels/2026-12-26_1900_dinero_a_tu_hijo/escena.js.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function crearCine(W, H) {
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 160);
  const pm = new THREE.PMREMGenerator(r); esc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; esc.environmentIntensity = 0.42;
  // ----- luces fijas: principal cálida con sombra, relleno azulado, contraluz frío -----
  const hemi = new THREE.HemisphereLight(0xdce8ff, 0x3f4a80, 1.0); esc.add(hemi);
  const DIR = new THREE.Vector3(-0.52, 1, 0.62).normalize();
  const sol = new THREE.DirectionalLight(0xfff0d8, 2.55); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4.5; esc.add(sol, sol.target);
  const contra = new THREE.DirectionalLight(0x9dc0ff, 1.5); contra.position.set(6, 5, -9); esc.add(contra);
  const relleno = new THREE.DirectionalLight(0xffe2c4, 0.55); relleno.position.set(6, 3, 8); esc.add(relleno);
  const encuadraSombra = (c, tam, prof = 60) => { const s = sol.shadow.camera; sol.target.position.copy(c); sol.position.copy(c).addScaledVector(DIR, prof / 2); if (s.right !== tam) { Object.assign(s, { left: -tam, right: tam, top: tam, bottom: -tam, near: 1, far: prof }); s.updateProjectionMatrix(); } };

  // ----- revelado -----
  const HF = THREE.HalfFloatType, w2 = Math.round(W / 2), h2 = Math.round(H / 2);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: HF, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
  const ra = new THREE.WebGLRenderTarget(w2, h2, { type: HF }), rb = new THREE.WebGLRenderTarget(w2, h2, { type: HF }), rd = new THREE.WebGLRenderTarget(w2, h2, { type: HF });
  const cq = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sq = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sq.add(quad);
  const vs = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }";
  const com = `varying vec2 v; uniform sampler2D tD; uniform float n,f,tanV,asp; float lin(vec2 u){ float d=texture2D(tD,u).x; return n*f/(f-d*(f-n)); } vec3 pos(vec2 u){ float z=lin(u); return vec3((u*2.-1.)*vec2(asp,1.)*tanV*z,-z); }`;
  const U = { tD: { value: rt.depthTexture }, tC: { value: rt.texture }, tA: { value: null }, tB: { value: null }, n: { value: 0.1 }, f: { value: 160 }, tanV: { value: 1 }, asp: { value: 1080 / 1920 }, px: { value: new THREE.Vector2(1 / w2, 1 / h2) },
    radio: { value: 0.6 }, foco: { value: 10 }, zona: { value: 2 }, apert: { value: 1 }, maxR: { value: (7 * W) / 1080 }, expo: { value: 1 }, ao: { value: 1 } };
  const mk = (fs) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: com + fs, depthTest: false, depthWrite: false });
  const mAO = mk(`uniform float radio; uniform vec2 px; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 p=pos(v); if(-p.z>f*.9){ gl_FragColor=vec4(1.); return; } vec3 a=pos(v+vec2(px.x,0.))-p, a2=p-pos(v-vec2(px.x,0.)), b=pos(v+vec2(0.,px.y))-p, b2=p-pos(v-vec2(0.,px.y)); vec3 dx=abs(a.z)<abs(a2.z)?a:a2, dy=abs(b.z)<abs(b2.z)?b:b2; vec3 N=normalize(cross(dx,dy));
      vec2 g=mod(gl_FragCoord.xy,4.); float rot=(g.x*4.+g.y)/16.*6.2831, o=0.; float R=radio/(tanV*-p.z*2.);
      for(int i=0;i<12;i++){ float k=(float(i)+.5)/12.; float an=rot+float(i)*2.39996; vec2 u=v+vec2(cos(an)/asp,sin(an))*R*sqrt(k)*.9; vec3 q=pos(u)-p; float d=length(q); o+=max(0.,dot(N,q)/max(d,1e-4)-.12)*smoothstep(radio*1.6,radio*.2,d); }
      gl_FragColor=vec4(clamp(1.-o/12.*1.9,0.,1.)); }`);
  const mAB = mk(`uniform sampler2D tA; uniform vec2 px; void main(){ float z=lin(v),s=0.,w=0.; for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec2 u=v+(vec2(float(i),float(j))-1.5)*px; float k=max(0.02,1.-abs(lin(u)-z)/(.04*z)); s+=texture2D(tA,u).x*k; w+=k; } gl_FragColor=vec4(s/w); }`);
  const coc = `uniform float foco,zona,apert,maxR; float coc(float z){ float d=z-foco; float e=max(0.,abs(d)-zona); return clamp(apert*e/z*sign(d)*10.,-1.,1.)*maxR; }`;
  const mDF = mk(coc + `uniform sampler2D tC; uniform vec2 px; void main(){ float cz=lin(v), cs=abs(coc(cz)); vec3 col=min(texture2D(tC,v).rgb,vec3(3.)); float tot=1., an=0.; float r=.9; for(int i=0;i<30;i++){ an+=2.39996; r+=.55/r; vec2 u=v+vec2(cos(an),sin(an))*px*r*(maxR/7.); vec3 s=min(texture2D(tC,u).rgb,vec3(3.)); float z=lin(u), ss=abs(coc(z)); if(z>cz) ss=clamp(ss,0.,cs*2.); float m=smoothstep(r*maxR/7.-.6,r*maxR/7.+.6,ss); col+=mix(col/tot,s,m); tot+=1.; cs=max(cs,m*.0+cs); } gl_FragColor=vec4(col/tot,cs/maxR); }`);
  const mFin = mk(coc + `uniform sampler2D tC,tA,tB; uniform float expo,ao; uniform vec2 px;
    vec3 neutral(vec3 c){ const float s=.8-.04, d=.15; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float D=1.-s; float np=1.-D*D/(p+D-s); c*=np/p; float g=1.-1./(d*(p-np)+1.); return mix(c,np*vec3(1.),g); }
    void main(){ float z=lin(v); vec3 c=texture2D(tC,v).rgb; vec4 d=texture2D(tA,v); float a=texture2D(tB,v).x; float m=abs(coc(z))/maxR; float vec=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<1.?-1.:1.)*px*maxR*.6; vec=max(vec,texture2D(tA,v+o).a*step(lin(v+o),z)); } m=smoothstep(.08,.45,max(m,vec*.9)); c=mix(c,d.rgb,m);
      c*=mix(vec3(1.),mix(vec3(.13,.13,.24),vec3(1.),a),ao); vec2 q=v-.5; c*=1.-dot(q,q)*.42; c=neutral(c*expo); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.97); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }`);
  const pase = (m, dest) => { quad.material = m; r.setRenderTarget(dest); r.render(sq, cq); };
  function dibuja({ foco = 10, zona = 2, apert = 1, radio = 0.5, expo = 1, ao = 1 } = {}) {
    Object.assign(U.foco, { value: foco }); U.zona.value = zona; U.apert.value = apert; U.radio.value = radio; U.expo.value = expo; U.ao.value = ao; U.n.value = cam.near; U.f.value = cam.far; U.tanV.value = Math.tan((cam.fov * Math.PI) / 360); U.asp.value = cam.aspect;
    r.setRenderTarget(rt); r.render(esc, cam); pase(mAO, ra); U.tA.value = ra.texture; pase(mAB, rb); pase(mDF, rd); U.tA.value = rd.texture; U.tB.value = rb.texture; pase(mFin, null);
  }
  return { r, esc, cam, sol, hemi, contra, relleno, encuadraSombra, dibuja };
}
