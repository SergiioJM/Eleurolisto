// listo2d.js — LISTO, la mascota de El Euro Listo, en canvas 2D. UN MODELADO POR TIPO DE EDICIÓN (Sergio, 17-nov).
// Uso en cualquier escena HTML/canvas:  <script src="../../toolkit/mascota/listo2d.js"></script>
//   Listo2D.dibujar(ctx, { x, y, s, t, expr, pose, glow, mira, flip, alpha, estilo })
//   x, y   = punto de los PIES (centro, suelo). s = escala (1 ≈ 320 px de alto, de pies a la punta).
//   t      = tiempo en s (parpadeo, balanceo y "temblor" del dibujo a mano, deterministas).
//   expr   = 'normal' | 'feliz' | 'idea' | 'sorpresa' | 'preocupado' | 'guino' | 'habla'
//   pose   = 'reposo' | 'saludo' | 'senala' | 'senalaIzq' | 'pulgar' | 'celebra' | 'piensa' | 'brazosCruzados'
//            | 'manosCadera' (en jarras) | 'brazosAbiertos' | 'moneda' (enseña una moneda de 1 €)
//   estilo = 'vector'   (por defecto: tipografía cinética, interfaz, móviles R4, collage)
//            'plano'    (R1 monigotes: blanco liso, ojos de punto, extremidades gruesas)
//            'ilustrado'(R3 ilustración en plano de corte: colores cálidos apagados, contorno marrón, textura)
//            'boceto'   (dibujado a mano / libreta: trazo de lápiz que tiembla a 8 fps, rotulador verde)
//            'neon'     (terminal de bolsa / datos: solo contornos de neón verde)
//            'tropical' (R8 neón tropical / mundo abierto al atardecer: contorno grueso de cómic, reflejo rosa)
//   estilo += 'comic' (contorno grueso + trama), 'papel' (recortable con sombra), 'plano_tecnico' (líneas de plano), 'vaporwave', 'cianotipo' (30-dic: color sobre plano azul, contorno marino con filo de tiza)
//   pegatina = { color: '#fff', grosor: 10 } añade contorno de pegatina a CUALQUIER estilo (ideal sobre vídeo real)
//   anim   = 'entrada'|'salto'|'giro'|'baile'|'temblor'|'cohete'|'desinfla'|'rebote'|'asoma'|'mirarAtras'|'sellazo' (23-nov)|'brindis' (10-dic)|'asco' (16-dic) con animT = s desde que empieza
//   dx, dy, sqx, sqy, rot = transformación manual (squash & stretch)
//   acc    = ['gafas','monoculo','chistera','corona','cadena','pajarita','billetes','decimo' (22-nov),'bolsa' (23-nov),'gorroRoto','parche','bufandaRota','bolsillos','mosca','gorroLana' (6-dic),'cucurucho' (6-dic),'lingote' (7-dic),'regalo' (9-dic),'cotillon' y 'matasuegras' (30-dic),'uvas' (29-dic),'copa' (10-dic),'palomitas' (11-dic),'mancuerna' (12-dic),'llave' (14-dic),'auriculares' (15-dic),'platano' (16-dic),'pistola' (18-dic),'baston' (19-dic),'bola' (21-dic),'tarjeta' (22-dic)]
//   modo   = 'vacilon' | 'rico' | 'millonario' | 'arruinado' (atajos de acc). accK = { gafas: 0..1 } anima la entrada.
//   Listo2D.pixel(ctx, {…, px}) = versión pixel art (R6). En 3D: toolkit/mascota/listo3d.js (toon, plastilina, lowpoly).
// Identidad (no cambiar en ningún estilo): silueta de bombilla, € verde, ojos grandes, casquillo de rosca, zapatillas verdes.
// El brillo es estable (regla "sin cambios de luz"): glow cambia despacio, nunca parpadea.
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const BASE = {
    halo: '34,197,94', vidrio: 'rgba(210,255,228,0.16)', sombra: null, borde: '#E8FFF1', bordeW: 6, brilloInt: true,
    euro: '#4ADE80', euroCore: '#DCFCE7', euroW: 11, euroGlow: 1, soportes: 'rgba(221,227,234,0.8)',
    ojo: '#FFFFFF', ojoBorde: '#0E1220', pupila: '#0E1220', ojos: 'grandes', boca: '#0E1220', lengua: '#F87171',
    mejilla: 'rgba(248,113,113,0.35)', reflejo: 'rgba(255,255,255,0.75)', alambre: '#DDE3EA', alambreW: 7,
    mano: '#F1F5F9', manoBorde: '#94A3B8', rosca1: '#D3D8DF', rosca2: '#8E97A5', punta: '#2B2F38',
    zapa: '#22C55E', suela: '#F8FAFC', zapaBorde: null, sombraSuelo: null, textura: false, temblor: 0, soloLinea: false, destello: 'rgba(253,224,71,0.95)',
  };
  const ESTILOS = {
    vector: {},
    plano: { halo: null, vidrio: '#F8FAFC', sombra: '#E2E8F0', borde: '#CBD5E1', bordeW: 3, brilloInt: false, euro: '#22C55E', euroCore: null, euroW: 12, euroGlow: 0,
      soportes: null, ojos: 'punto', mejilla: null, reflejo: null, alambre: '#F8FAFC', alambreW: 13, mano: '#F8FAFC', manoBorde: null,
      rosca1: '#CBD5E1', rosca2: '#94A3B8', sombraSuelo: 'rgba(0,0,0,0.28)' },
    ilustrado: { halo: '255,196,120', vidrio: '#D7EEDC', sombra: '#B7D9C0', borde: '#3B2F2A', bordeW: 4.5, brilloInt: false, euro: '#2FAE5F', euroCore: '#E9FFF0', euroGlow: 0.35,
      soportes: '#5B4A42', ojoBorde: '#3B2F2A', pupila: '#2A211D', boca: '#3B2F2A', mejilla: 'rgba(214,110,90,0.35)', reflejo: 'rgba(255,255,255,0.55)',
      alambre: '#5B4A42', alambreW: 6, mano: '#F3E9DC', manoBorde: '#3B2F2A', rosca1: '#C9C1B6', rosca2: '#968C80', punta: '#3B2F2A',
      zapa: '#3FA866', zapaBorde: '#3B2F2A', sombraSuelo: 'rgba(40,25,15,0.35)', textura: true },
    boceto: { halo: null, vidrio: 'rgba(255,255,255,0.0)', borde: '#1F2937', bordeW: 5, brilloInt: false, euro: '#16A34A', euroCore: null, euroW: 9, euroGlow: 0,
      soportes: '#1F2937', ojo: '#FFFFFF', ojoBorde: '#1F2937', mejilla: 'rgba(239,68,68,0.25)', reflejo: null, alambre: '#1F2937', alambreW: 5,
      mano: '#FFFFFF', manoBorde: '#1F2937', rosca1: '#FFFFFF', rosca2: '#E5E7EB', punta: '#1F2937', zapa: '#22C55E', zapaBorde: '#1F2937', temblor: 2.2 },
    neon: { halo: '34,197,94', vidrio: 'rgba(0,0,0,0)', borde: '#4ADE80', bordeW: 5, brilloInt: false, euro: '#4ADE80', euroCore: '#DCFCE7', euroGlow: 1,
      soportes: '#4ADE80', ojo: 'rgba(0,0,0,0)', ojoBorde: '#4ADE80', pupila: '#4ADE80', boca: '#4ADE80', lengua: '#4ADE80', mejilla: null, reflejo: null,
      alambre: '#4ADE80', alambreW: 5, mano: 'rgba(0,0,0,0)', manoBorde: '#4ADE80', rosca1: 'rgba(0,0,0,0)', rosca2: 'rgba(0,0,0,0)', punta: 'rgba(0,0,0,0)',
      zapa: 'rgba(0,0,0,0)', zapaBorde: '#4ADE80', suela: 'rgba(0,0,0,0)', soloLinea: true },
    // NUEVOS (laboratorio de estilos, 18-nov: "no tengas miedo a improvisar estilos nuevos")
    comic: { halo: null, vidrio: '#8be3b2', sombra: '#5fcf92', borde: '#111111', bordeW: 9, brilloInt: false, euro: '#0f7a3c', euroCore: '#d9ffe9', euroW: 12, euroGlow: 0,
      soportes: '#111111', ojoBorde: '#111111', pupila: '#111111', boca: '#111111', mejilla: 'rgba(239,68,68,0.55)', reflejo: 'rgba(255,255,255,0.95)',
      alambre: '#111111', alambreW: 7, mano: '#ffffff', manoBorde: '#111111', rosca1: '#e5e7eb', rosca2: '#9ca3af', punta: '#111111', zapa: '#22C55E', zapaBorde: '#111111', trama: true },
    papel: { halo: null, vidrio: '#cdeedb', sombra: '#b3e2c6', borde: null, bordeW: 0, brilloInt: false, euro: '#1f9d55', euroCore: null, euroW: 13, euroGlow: 0,
      soportes: '#7c8a80', ojoBorde: '#2b2b2b', pupila: '#2b2b2b', boca: '#2b2b2b', mejilla: 'rgba(230,110,110,0.45)', reflejo: 'rgba(255,255,255,0.7)',
      alambre: '#efe6d6', alambreW: 9, mano: '#f6efe2', manoBorde: null, rosca1: '#d8d2c8', rosca2: '#b5ab9c', punta: '#5a5148', zapa: '#2fae5f', textura: true, sombraPapel: true },
    plano_tecnico: { halo: '125,211,252', vidrio: 'rgba(0,0,0,0)', borde: '#e0f2fe', bordeW: 4, brilloInt: false, euro: '#e0f2fe', euroCore: null, euroW: 7, euroGlow: 0,
      soportes: '#e0f2fe', ojo: 'rgba(0,0,0,0)', ojoBorde: '#e0f2fe', pupila: '#e0f2fe', boca: '#e0f2fe', lengua: '#e0f2fe', mejilla: null, reflejo: null,
      alambre: '#e0f2fe', alambreW: 4, mano: 'rgba(0,0,0,0)', manoBorde: '#e0f2fe', rosca1: 'rgba(0,0,0,0)', rosca2: 'rgba(0,0,0,0)', punta: 'rgba(0,0,0,0)',
      zapa: 'rgba(0,0,0,0)', zapaBorde: '#e0f2fe', suela: 'rgba(0,0,0,0)', soloLinea: true, sinNeon: true, cotas: true },
    vaporwave: { halo: '255,113,206', vidrio: 'rgba(255,170,230,0.28)', sombra: null, borde: '#fdf4ff', bordeW: 6, brilloInt: true, euro: '#5ef2ff', euroCore: '#f0feff', euroGlow: 1.2,
      soportes: 'rgba(240,254,255,.8)', mejilla: 'rgba(255,113,206,0.5)', reflejo: 'rgba(255,255,255,0.85)', alambre: '#fdf4ff', mano: '#fdf4ff', manoBorde: '#a855f7',
      rosca1: '#e9d5ff', rosca2: '#a78bfa', zapa: '#22C55E', zapaBorde: '#7e22ce' },
    // R11 v2 «el plano que cobra vida» (30-dic): color de gouache sobre el cianotipo; contorno azul marino con filo de tiza por fuera (cola), sombra rayada a lápiz y brazos de tiza
    cianotipo: { halo: null, vidrio: '#b4f7cf', sombra: '#6fe0a4', borde: '#061433', bordeW: 7, brilloInt: false, euro: '#12b85c', euroCore: '#eafff1', euroW: 15, euroGlow: 0, euroBorde: '#063b2a',
      soportes: 'rgba(6,59,42,.55)', ojoBorde: '#061433', pupila: '#061433', boca: '#061433', mejilla: 'rgba(255,110,120,.5)', reflejo: 'rgba(255,255,255,.92)', alambre: '#eaf5ff', alambreW: 11, mano: '#ffffff', manoBorde: '#061433',
      rosca1: '#e6edf6', rosca2: '#9db2cc', punta: '#061433', zapa: '#22d26b', zapaBorde: '#061433', cola: 5, rayas: true },
    // R8 neón tropical / mundo abierto (ambientación de atardecer en una ciudad costera, estilo arte de videojuego):
    // contorno grueso casi negro tipo cómic, cristal con reflejo rosa del atardecer y luz de borde cálida.
    tropical: { halo: '255,120,190', vidrio: 'rgba(255,196,224,0.24)', sombra: null, borde: '#160a22', bordeW: 8, brilloInt: true, euro: '#4ADE80', euroCore: '#ECFFF3', euroGlow: 1.1,
      soportes: 'rgba(255,236,250,0.85)', ojoBorde: '#160a22', pupila: '#160a22', boca: '#160a22', mejilla: 'rgba(255,92,150,0.45)', reflejo: 'rgba(255,226,196,0.9)',
      alambre: '#FFE9F6', alambreW: 8, mano: '#FFF4FA', manoBorde: '#160a22', rosca1: '#E6DDF0', rosca2: '#9C8FB3', punta: '#160a22',
      zapa: '#22C55E', zapaBorde: '#160a22', sombraSuelo: 'rgba(30,0,40,0.35)' },
  };
  let ST = BASE, TT = 0, ACC = new Set(), ACCK = {};
  // ACCESORIOS (Sergio, 18-nov: "gafas de sol en modo vacileta, algo de lujo si hablas de riqueza o ropa mala si hablas
  // de estar arruinado"). Se ponen ENCIMA del diseño: el € verde, los ojos (salvo con gafas), el casquillo y las
  // zapatillas siguen visibles. Manos siempre redondas, sin dedos.
  const MODOS = {
    vacilon: ['gafas', 'cadena'],
    rico: ['chistera', 'monoculo', 'pajarita'],
    millonario: ['corona', 'gafas', 'cadena', 'billetes'],
    arruinado: ['gorroRoto', 'parche', 'bufandaRota', 'bolsillos', 'mosca'],
  };
  const ACCESORIOS = ['gafas', 'monoculo', 'chistera', 'corona', 'cadena', 'pajarita', 'billetes', 'mando', 'decimo', 'bolsa', 'gorroRoto', 'parche', 'bufandaRota', 'bolsillos', 'mosca', 'gorroLana', 'cucurucho', 'lingote', 'regalo', 'copa', 'uvas', 'cotillon', 'matasuegras', 'palomitas', 'mancuerna', 'llave', 'auriculares', 'platano', 'pistola', 'baston', 'bola', 'tarjeta', 'escudo'];
  const kA = (n) => (ACCK[n] == null ? 1 : Math.max(0, Math.min(1, ACCK[n]))); // progreso de entrada (0..1) de cada accesorio
  const LINEA = () => ST.soloLinea;
  function relleno(c, col) { if (LINEA()) { c.strokeStyle = ST.borde; c.lineWidth = 3; c.stroke(); } else { c.fillStyle = col; c.fill(); } }
  function contorno(c, col = '#1a1410', w = 3) { if (LINEA()) return; c.strokeStyle = ST.temblor ? '#1F2937' : col; c.lineWidth = w; c.stroke(); }
  function accCabeza(c, t) { // se dibuja después de la cara
    if (ACC.has('auriculares')) { // NUEVO 15-dic: auriculares de diadema genéricos (sin marca); caen desde arriba con accK; dos notas suben de las copas (movimiento, no luz)
      const k = kA('auriculares'); c.save(); c.globalAlpha *= k; c.translate(0, -(1 - k) * 80); c.rotate(Math.sin(t * 2.6) * 0.015);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#0f172a';
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-100, -122); c.bezierCurveTo(-110, -318, 110, -318, 100, -122);
      if (LINEA()) { c.strokeStyle = ST.borde; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(-86, -126); c.bezierCurveTo(-94, -298, 94, -298, 86, -126); c.stroke(); }
      else { c.strokeStyle = LC; c.lineWidth = 20; c.stroke(); c.strokeStyle = '#334155'; c.lineWidth = 12; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.stroke(); }
      for (const sx of [-1, 1]) {
        c.beginPath(); c.roundRect(sx * 104 - 26, -170, 52, 92, 22); relleno(c, '#22C55E'); contorno(c, LC, 4);
        c.beginPath(); c.roundRect(sx * 104 - (sx > 0 ? 26 : -12) - 0, -160, 14, 72, 7); relleno(c, '#15803d'); contorno(c, LC, 3);
      }
      c.lineWidth = LINEA() ? 3 : 4; c.strokeStyle = LINEA() ? ST.borde : '#e0f2fe'; c.fillStyle = LINEA() ? ST.borde : '#e0f2fe';
      for (let i = 0; i < 2; i++) { const ph = (t * 0.7 + i * 0.5) % 1, sx = i ? 1 : -1, nx = sx * (138 + ph * 40), ny = -150 - ph * 90;
        c.save(); c.globalAlpha *= Math.sin(ph * Math.PI); c.translate(nx, ny); c.rotate(sx * 0.15);
        c.beginPath(); c.ellipse(-6, 10, 9, 7, -0.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(2, 8); c.lineTo(2, -18); c.lineTo(14, -12); c.stroke(); c.restore(); }
      c.restore(); }
    if (ACC.has('gorroLana')) { // NUEVO 6-dic: gorro de lana con pompón (frío, invierno, puestos de la calle); cae desde arriba con accK
      const k = kA('gorroLana'); c.save(); c.globalAlpha *= k; c.translate(0, -(1 - k) * 70); c.rotate(-0.05 + Math.sin(t * 2.4) * 0.02);
      c.beginPath(); c.moveTo(-76, -160); c.bezierCurveTo(-82, -270, 82, -270, 76, -160); c.closePath(); relleno(c, '#dc2626'); contorno(c, '#450a0a');
      if (!LINEA()) { c.save(); c.clip(); c.fillStyle = '#f8fafc'; c.fillRect(-90, -214, 180, 14); c.fillRect(-90, -244, 180, 9); c.restore(); }
      else { c.strokeStyle = ST.borde; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(-66, -207); c.lineTo(66, -207); c.moveTo(-48, -238); c.lineTo(48, -238); c.stroke(); c.setLineDash([]); }
      c.beginPath(); c.roundRect(-84, -176, 168, 30, 12); relleno(c, '#f8fafc'); contorno(c, '#64748b');
      c.strokeStyle = LINEA() ? ST.borde : '#cbd5e1'; c.lineWidth = 3; for (let x = -70; x <= 70; x += 14) { c.beginPath(); c.moveTo(x, -171); c.lineTo(x, -151); c.stroke(); }
      const px = Math.sin(t * 3.1) * 6; c.beginPath(); c.arc(px, -268, 20, 0, 7); relleno(c, '#f8fafc'); contorno(c, '#64748b');
      c.restore(); }
    if (ACC.has('cotillon')) { // NUEVO 30-dic: gorrito de fiesta de cono con pompón (Nochevieja, cumpleaños); cae desde arriba con accK y se bambolea
      const k = kA('cotillon'); c.save(); c.globalAlpha *= Math.min(1, k * 3); c.translate(16, -176 - (1 - k) * 90); c.rotate(0.17 + Math.sin(t * 3.4) * 0.035);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#061433', cono = () => { c.beginPath(); c.moveTo(-54, 6); c.quadraticCurveTo(-24, -60, 0, -128); c.quadraticCurveTo(24, -60, 54, 6); c.quadraticCurveTo(0, 26, -54, 6); c.closePath(); };
      if (ST.cola) { c.strokeStyle = '#eaf5ff'; c.lineWidth = 6 + ST.cola * 2; c.lineJoin = 'round'; cono(); c.stroke(); c.beginPath(); c.arc(0, -132, 17, 0, 7); c.stroke(); }
      cono(); relleno(c, '#ff4d3d'); if (!LINEA()) { c.save(); cono(); c.clip(); c.fillStyle = '#ffc531'; for (let i = -1; i < 4; i++) { c.beginPath(); c.moveTo(-70, -10 - i * 44); c.quadraticCurveTo(0, 14 - i * 44, 70, -26 - i * 44); c.lineTo(70, -46 - i * 44); c.quadraticCurveTo(0, -8 - i * 44, -70, -30 - i * 44); c.closePath(); c.fill(); } c.fillStyle = 'rgba(60,4,48,.22)'; c.beginPath(); c.moveTo(8, -140); c.lineTo(70, 30); c.lineTo(20, 30); c.closePath(); c.fill(); c.restore(); }
      cono(); contorno(c, LC, 6); c.beginPath(); c.arc(0, -132, 17, 0, 7); relleno(c, '#ffffff'); contorno(c, LC, 5); c.restore(); }
    if (ACC.has('matasuegras')) { // NUEVO 30-dic: matasuegras; accK.matasuegras = cuánto está desenrollado (0 = caracol, 1 = estirado)
      const k = kA('matasuegras'), LC = LINEA() ? (ST.borde || '#4ADE80') : '#061433', L = 150 * k; c.save(); c.translate(6, -92); c.rotate(-0.06 + 0.03 * Math.sin(t * 30) * k); c.lineCap = 'butt';
      c.beginPath(); c.roundRect(0, -7, 26, 14, 4); relleno(c, '#ffffff'); contorno(c, LC, 4); const tubo = () => { c.beginPath(); c.moveTo(24, 0); c.lineTo(24 + L, 0); }; if (L > 2) { c.strokeStyle = LC; c.lineWidth = 27; tubo(); c.stroke(); if (!LINEA()) { c.strokeStyle = '#ffc531'; c.lineWidth = 18; tubo(); c.stroke(); c.strokeStyle = '#ff4d3d'; c.setLineDash([11, 13]); tubo(); c.stroke(); c.setLineDash([]); } }
      const r = 22 * (1 - 0.62 * k); c.beginPath(); c.arc(24 + L, r - 9, r, 0, 7); relleno(c, '#ffc531'); contorno(c, LC, 5); c.beginPath(); c.arc(24 + L, r - 9, r * 0.45, 0, 7); contorno(c, LC, 3); c.restore(); }
    if (ACC.has('gorroRoto')) { const k = kA('gorroRoto'); c.save(); c.globalAlpha *= k; c.translate(0, -(1 - k) * 60);
      c.beginPath(); c.moveTo(-74, -160); c.bezierCurveTo(-80, -262, 80, -262, 74, -160); c.closePath(); relleno(c, '#7a6a58'); contorno(c);
      if (!LINEA()) { c.fillStyle = '#5b4d3f'; c.beginPath(); c.ellipse(-30, -196, 9, 6, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(34, -184, 7, 5, -0.2, 0, 7); c.fill();
        c.fillStyle = '#a08a6a'; c.beginPath(); c.rect(8, -226, 26, 22); c.fill(); c.strokeStyle = '#3d3226'; c.lineWidth = 2; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); }
      c.beginPath(); c.roundRect(-80, -172, 160, 22, 8); relleno(c, '#5f5142'); contorno(c);
      c.strokeStyle = LINEA() ? ST.borde : '#cbbfa8'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; c.beginPath(); c.moveTo(0, -236); c.lineTo(Math.cos(a) * 17, -236 + Math.sin(a) * 17); c.stroke(); }
      c.restore(); }
    if (ACC.has('chistera')) { const k = kA('chistera'); c.save(); c.globalAlpha *= k; c.translate(0, -186 - (1 - k) * 80); c.rotate(-0.12);
      c.beginPath(); c.roundRect(-50, -118, 100, 118, 8); relleno(c, '#16161c'); contorno(c, '#000');
      if (!LINEA()) { c.fillStyle = '#b91c1c'; c.fillRect(-50, -30, 100, 18); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-34, -104); c.lineTo(-34, -40); c.stroke(); }
      c.beginPath(); c.ellipse(0, 0, 84, 14, 0, 0, 7); relleno(c, '#0f0f14'); contorno(c, '#000'); c.restore(); }
    if (ACC.has('corona')) { const k = kA('corona'); c.save(); c.globalAlpha *= k; c.translate(0, -178 - (1 - k) * 80); c.rotate(0.06);
      c.beginPath(); c.moveTo(-62, 0); c.lineTo(-62, -30); c.lineTo(-56, -78); c.lineTo(-34, -40); c.lineTo(-16, -86); c.lineTo(0, -44); c.lineTo(16, -86); c.lineTo(34, -40); c.lineTo(56, -78); c.lineTo(62, -30); c.lineTo(62, 0); c.closePath();
      relleno(c, '#F5B700'); contorno(c, '#92400E');
      if (!LINEA()) { [[-40, -14, '#ef4444'], [0, -14, '#22c55e'], [40, -14, '#3b82f6']].forEach(([x, y, col]) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); });
        c.fillStyle = '#fff6c2'; [[-56, -80], [-16, -88], [16, -88], [56, -80]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }); }
      c.restore(); }
    if (ACC.has('gafas')) { const k = kA('gafas'); c.save(); c.globalAlpha *= k; c.translate(0, -(1 - k) * 90);
      c.strokeStyle = LINEA() ? ST.borde : '#07090d'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-72, -138); c.lineTo(-96, -148); c.moveTo(72, -138); c.lineTo(96, -148); c.moveTo(-8, -136); c.quadraticCurveTo(0, -142, 8, -136); c.stroke();
      for (const sx of [-1, 1]) { c.beginPath(); c.roundRect(sx * 40 - 33, -154, 66, 44, [10, 10, 18, 18]); relleno(c, '#0b0f17'); if (!LINEA()) { c.strokeStyle = '#000'; c.lineWidth = 4; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(sx * 40 - 20, -128); c.lineTo(sx * 40 - 8, -146); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(sx * 40 - 6, -126); c.lineTo(sx * 40 + 2, -138); c.stroke(); } }
      c.restore(); }
    if (ACC.has('monoculo')) { const k = kA('monoculo'); c.save(); c.globalAlpha *= k;
      c.strokeStyle = LINEA() ? ST.borde : '#F59E0B'; c.lineWidth = 6; c.beginPath(); c.arc(36, -132, 31, 0, 7); c.stroke();
      if (!LINEA()) { c.fillStyle = 'rgba(200,230,255,.18)'; c.fill(); } c.lineWidth = 2.5; c.beginPath(); c.moveTo(64, -118); c.quadraticCurveTo(84, -80, 70, -38); c.stroke(); c.restore(); }
    if (ACC.has('parche')) { const k = kA('parche'); c.save(); c.globalAlpha *= k;
      c.save(); c.translate(-64, -86); c.rotate(0.22); c.beginPath(); c.roundRect(-22, -18, 44, 36, 4); relleno(c, '#d6b98c'); contorno(c, '#6b4f2a');
      if (!LINEA()) { c.strokeStyle = '#6b4f2a'; c.lineWidth = 2; c.setLineDash([4, 4]); c.strokeRect(-16, -12, 32, 24); c.setLineDash([]); } c.restore();
      c.strokeStyle = LINEA() ? ST.borde : 'rgba(30,25,20,.75)'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(78, -150); c.lineTo(64, -140); c.lineTo(72, -128); c.lineTo(58, -114); c.moveTo(64, -140); c.lineTo(50, -146); c.stroke();
      c.save(); c.translate(60, -78); c.rotate(-0.5); c.beginPath(); c.roundRect(-28, -9, 56, 18, 9); relleno(c, '#f2c9a0'); contorno(c, '#b07a52', 2);
      if (!LINEA()) { c.fillStyle = '#e0a97c'; c.fillRect(-9, -7, 18, 14); } c.restore(); c.restore(); }
    if (ACC.has('mosca')) { const k = kA('mosca'); c.save(); c.globalAlpha *= k; const mx = 108 + Math.sin(t * 6.3) * 32, my = -222 + Math.sin(t * 9.7) * 20;
      c.strokeStyle = LINEA() ? ST.borde : 'rgba(30,30,30,.35)'; c.lineWidth = 2; c.setLineDash([3, 6]); c.beginPath(); c.arc(108, -222, 30, 0.3, 2.5); c.stroke(); c.setLineDash([]);
      c.translate(mx, my); const ala = 0.35 + 0.65 * Math.abs(Math.sin(t * 38)); c.fillStyle = LINEA() ? 'rgba(0,0,0,0)' : 'rgba(220,235,255,.85)';
      c.beginPath(); c.ellipse(-5, -7, 7, 4 * ala + 1, -0.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(5, -7, 7, 4 * ala + 1, 0.6, 0, 7); c.fill();
      c.beginPath(); c.ellipse(0, 0, 7, 5, 0, 0, 7); relleno(c, '#111'); c.restore(); }
  }
  function accCuello(c, t) { // collar, pajarita, bufanda y bolsillos (encima del casquillo)
    if (ACC.has('bolsillos')) { const k = kA('bolsillos'); c.save(); c.globalAlpha *= k;
      for (const sx of [-1, 1]) { c.save(); c.translate(sx * 44, 58); c.rotate(sx * 0.35 + Math.sin(t * 3 + sx) * 0.06); if (ST.cola) c.scale(1.7, 1.55); c.beginPath(); c.moveTo(-12, 0); c.lineTo(12, 0); c.quadraticCurveTo(14, 30, 0, 36); c.quadraticCurveTo(-14, 30, -12, 0); c.closePath(); relleno(c, '#f8fafc'); contorno(c, '#94a3b8', 2.5); c.restore(); }
      c.restore(); }
    if (ACC.has('bufandaRota')) { const k = kA('bufandaRota'); c.save(); c.globalAlpha *= k;
      c.beginPath(); c.roundRect(-46, 30, 92, 24, 10); relleno(c, '#9f2d2d'); contorno(c, '#4a1414');
      c.beginPath(); c.moveTo(22, 46); c.lineTo(40, 46); c.lineTo(58, 116); c.lineTo(50, 108); c.lineTo(46, 120); c.lineTo(38, 110); c.lineTo(32, 118); c.closePath(); relleno(c, '#8c2626'); contorno(c, '#4a1414');
      if (!LINEA()) { c.fillStyle = '#2a0a0a'; [[-24, 40], [4, 44], [44, 82]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 5, 3.5, 0, 0, 7); c.fill(); }); c.strokeStyle = '#d97b7b'; c.lineWidth = 2; for (let x = -38; x < 40; x += 12) { c.beginPath(); c.moveTo(x, 33); c.lineTo(x + 4, 51); c.stroke(); } }
      c.restore(); }
    if (ACC.has('pajarita')) { const k = kA('pajarita'); c.save(); c.globalAlpha *= k; c.translate(0, 46); c.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, -16); c.lineTo(-34, 16); c.closePath(); c.moveTo(0, 0); c.lineTo(34, -16); c.lineTo(34, 16); c.closePath(); relleno(c, '#dc2626'); contorno(c, '#450a0a');
      c.beginPath(); c.roundRect(-8, -8, 16, 16, 4); relleno(c, '#991b1b'); contorno(c, '#450a0a'); c.restore(); }
    if (ACC.has('cadena')) { const k = kA('cadena'); c.save(); c.globalAlpha *= k;
      c.strokeStyle = LINEA() ? ST.borde : '#F5B700'; c.lineWidth = 3;
      for (let i = 0; i <= 14; i++) { const u = i / 14, x = -40 + 80 * u, y = 44 + Math.sin(u * Math.PI) * 50; c.beginPath(); c.ellipse(x, y, 6, 4, Math.cos(u * Math.PI) * 0.9, 0, 7); c.stroke(); }
      c.translate(0, 108); c.rotate(Math.sin(t * 2.2) * 0.12); c.beginPath(); c.moveTo(0, -16); c.lineTo(15, 0); c.lineTo(0, 18); c.lineTo(-15, 0); c.closePath(); relleno(c, '#bff3ff'); contorno(c, '#0e7490', 2.5);
      if (!LINEA()) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -4); c.lineTo(0, -10); c.stroke(); } c.restore(); }
  }
  function accMano(c, hx, hy, t) { // billetes en abanico detrás de la mano derecha (y el mando de consola)
    if (ACC.has('cucurucho')) { // NUEVO 6-dic: cucurucho de papel con castañas asadas (genérico), la mano redonda lo sujeta; humea con movimiento
      const k = kA('cucurucho'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 8); c.rotate(-0.12 + Math.sin(t * 3.4) * 0.04); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#6b4f2a';
      for (const [cx, cy] of [[-26, -66], [0, -74], [26, -66], [-12, -52], [14, -52]]) { c.beginPath(); c.ellipse(cx, cy, 17, 14, 0, 0, 7); relleno(c, '#7c3f1d'); contorno(c, '#3b1d0b', 2.5);
        if (!LINEA()) { c.fillStyle = '#e7c9a0'; c.beginPath(); c.ellipse(cx + 2, cy - 7, 7, 4, 0.2, 0, 7); c.fill(); } }
      c.beginPath(); c.moveTo(-50, -54); c.lineTo(50, -54); c.lineTo(4, 64); c.lineTo(-4, 64); c.closePath(); relleno(c, '#e8d9b8'); contorno(c, LC, 4);
      if (!LINEA()) { c.strokeStyle = 'rgba(70,60,40,.35)'; c.lineWidth = 2; for (let y = -40; y < 40; y += 10) { const w = 44 * (1 - (y + 54) / 118); c.beginPath(); c.moveTo(-w + 6, y); c.lineTo(w - 6, y); c.stroke(); } }
      c.strokeStyle = LINEA() ? LC : 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 2; i++) { const ph = (t * 0.9 + i * 0.5) % 1; c.save(); c.globalAlpha *= Math.sin(ph * Math.PI) * 0.8; c.beginPath(); const bx = -12 + i * 24, by = -96 - ph * 50;
        c.moveTo(bx, by + 30); c.bezierCurveTo(bx - 14, by + 18, bx + 14, by + 8, bx, by - 6); c.stroke(); c.restore(); }
      c.restore();
    }
    if (ACC.has('lingote')) { // NUEVO 7-dic: lingote de oro genérico (sin sellos de marca), la mano redonda lo sujeta; un reflejo blanco lo recorre (movimiento, no luz)
      const k = kA('lingote'); c.save(); c.globalAlpha *= k; c.translate(hx + 4, hy - 26); c.rotate(-0.16 + Math.sin(t * 3.6) * 0.05); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#7c4a03';
      c.beginPath(); c.moveTo(-74, 22); c.lineTo(74, 22); c.lineTo(52, -30); c.lineTo(-52, -30); c.closePath(); relleno(c, '#f59e0b'); contorno(c, LC, 4);
      c.beginPath(); c.moveTo(-52, -30); c.lineTo(52, -30); c.lineTo(40, -50); c.lineTo(-40, -50); c.closePath(); relleno(c, '#fcd34d'); contorno(c, LC, 4);
      if (!LINEA()) {
        c.save(); c.beginPath(); c.moveTo(-74, 22); c.lineTo(74, 22); c.lineTo(52, -30); c.lineTo(40, -50); c.lineTo(-40, -50); c.lineTo(-52, -30); c.closePath(); c.clip();
        const ph = ((t * 0.6) % 1.6) - 0.3; c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); const bx = -90 + ph * 180; c.moveTo(bx, 30); c.lineTo(bx + 22, 30); c.lineTo(bx + 52, -54); c.lineTo(bx + 30, -54); c.closePath(); c.fill(); c.restore();
        c.fillStyle = '#92400e'; c.font = '800 22px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('999,9', 0, -3);
      }
      c.restore();
    }
    if (ACC.has('regalo')) { // NUEVO 9-dic: caja de regalo genérica (sin marca) con lazo; la mano redonda la sujeta; el lazo se mece (movimiento, no luz)
      const k = kA('regalo'); c.save(); c.globalAlpha *= k; c.translate(hx + 4, hy - 30); c.rotate(-0.1 + Math.sin(t * 3.2) * 0.05); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#7f1d1d';
      c.beginPath(); c.roundRect(-56, -40, 112, 84, 8); relleno(c, '#dc2626'); contorno(c, LC, 4);
      c.beginPath(); c.roundRect(-64, -58, 128, 26, 6); relleno(c, '#ef4444'); contorno(c, LC, 4);
      c.beginPath(); c.rect(-11, -58, 22, 102); relleno(c, '#fcd34d'); contorno(c, LINEA() ? LC : '#b45309', 3);
      const m = Math.sin(t * 3.2) * 0.12;
      for (const sg of [-1, 1]) { c.save(); c.translate(0, -60); c.rotate(sg * (0.5 + m)); c.beginPath(); c.ellipse(sg * 22, -6, 24, 13, 0, 0, 7); relleno(c, '#fcd34d'); contorno(c, LINEA() ? LC : '#b45309', 3); c.restore(); }
      c.beginPath(); c.arc(0, -62, 10, 0, 7); relleno(c, '#f59e0b'); contorno(c, LINEA() ? LC : '#b45309', 3);
      c.restore();
    }
    if (ACC.has('copa')) { // NUEVO 10-dic: copa de cava genérica (sin marca); la mano redonda la sujeta por el tallo; las burbujas suben (movimiento, no luz)
      const k = kA('copa'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 6); c.rotate(-0.06 + Math.sin(t * 3.1) * 0.04); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#475569';
      const caliz = () => { c.beginPath(); c.moveTo(-30, -140); c.lineTo(30, -140); c.lineTo(22, -46); c.quadraticCurveTo(0, -26, -22, -46); c.closePath(); };
      caliz(); relleno(c, 'rgba(224,242,254,0.35)'); contorno(c, LC, 4);
      c.save(); caliz(); c.clip(); c.beginPath(); c.rect(-40, -118, 80, 100); relleno(c, '#fcd34d');
      if (!LINEA()) { c.fillStyle = '#fff7d6'; c.fillRect(-40, -124, 80, 8); }
      c.fillStyle = LINEA() ? LC : 'rgba(255,255,255,.85)';
      for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1, bx = -14 + (i % 3) * 14 + Math.sin(t * 4 + i) * 2, by = -44 - ph * 70; c.beginPath(); c.arc(bx, by, 2.6 + (i % 2), 0, 7); c.fill(); }
      c.restore();
      c.beginPath(); c.moveTo(-3, -32); c.lineTo(3, -32); c.lineTo(3, 34); c.lineTo(-3, 34); c.closePath(); relleno(c, 'rgba(224,242,254,0.6)'); contorno(c, LC, 3);
      c.beginPath(); c.ellipse(0, 38, 26, 7, 0, 0, 7); relleno(c, 'rgba(224,242,254,0.6)'); contorno(c, LC, 3);
      c.restore();
    }
    if (ACC.has('palomitas')) { // NUEVO 11-dic: cubo de palomitas genérico (rayas, sin marca); la mano redonda lo sujeta; las palomitas botan (movimiento, no luz)
      const k = kA('palomitas'); c.save(); c.globalAlpha *= k; c.translate(hx + 4, hy - 22); c.rotate(-0.08 + Math.sin(t * 3.0) * 0.05); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#7f1d1d';
      const cubo = () => { c.beginPath(); c.moveTo(-50, -66); c.lineTo(50, -66); c.lineTo(36, 40); c.lineTo(-36, 40); c.closePath(); };
      // palomitas que asoman por arriba (botan un poco, por turnos)
      for (let i = 0; i < 7; i++) { const bx = -42 + i * 14, bob = Math.max(0, Math.sin(t * 5 + i * 1.7)) * 6, by = -70 - (i % 2 ? 14 : 4) - bob;
        c.beginPath(); c.arc(bx, by, 13, 0, 7); relleno(c, '#fef3c7'); contorno(c, LINEA() ? LC : '#d97706', 3); }
      cubo(); relleno(c, '#fff'); contorno(c, LC, 4);
      c.save(); cubo(); c.clip(); for (let i = -3; i <= 3; i++) { if (i % 2) continue; c.beginPath(); c.moveTo(i * 15 - 8, -70); c.lineTo(i * 15 + 8, -70); c.lineTo(i * 11 + 6, 44); c.lineTo(i * 11 - 6, 44); c.closePath(); relleno(c, '#dc2626'); } c.restore();
      cubo(); contorno(c, LC, 4);
      c.beginPath(); c.moveTo(-53, -66); c.lineTo(53, -66); contorno(c, LC, 5);
      c.restore();
    }
    if (ACC.has('mancuerna')) { // NUEVO 12-dic: mancuerna genérica (barra + discos, sin marca); la mano redonda la agarra por el centro; pesa: se mece despacio (movimiento, no luz)
      const k = kA('mancuerna'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 4); c.rotate(-0.1 + Math.sin(t * 2.2) * 0.06); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#111827';
      c.beginPath(); c.roundRect(-70, -7, 140, 14, 7); relleno(c, '#cbd5e1'); contorno(c, LC, 3.5);
      for (const sg of [-1, 1]) {
        c.beginPath(); c.roundRect(sg * 52 - 13, -40, 26, 80, 9); relleno(c, '#374151'); contorno(c, LC, 4);
        c.beginPath(); c.roundRect(sg * 76 - 10, -30, 20, 60, 8); relleno(c, '#4b5563'); contorno(c, LC, 4);
        if (!LINEA()) { c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(sg * 52 - 8, -34, 6, 66); }
      }
      if (!LINEA()) { c.fillStyle = '#F59E0B'; c.font = '800 20px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', -52, 0); c.fillText('10', 52, 0); }
      c.restore();
    }
    if (ACC.has('platano')) { // NUEVO 16-dic: plátano pocho genérico (sin pegatina de marca) con motas marrones; la mano redonda lo sujeta por el tallo; se mece (movimiento, no luz). Desperdicio de comida, la compra, la nevera
      const k = kA('platano'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 2); c.rotate(-0.35 + Math.sin(t * 2.8) * 0.1); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#5b3a12';
      c.beginPath(); c.roundRect(-7, -30, 14, 26, 4); relleno(c, '#6b4f1d'); contorno(c, LC, 3.5);
      const pl = () => { c.beginPath(); c.moveTo(-6, -6); c.bezierCurveTo(-60, 20, -64, 96, -10, 132); c.bezierCurveTo(-2, 138, 8, 132, 4, 122); c.bezierCurveTo(-30, 92, -26, 30, 10, -2); c.closePath(); };
      pl(); relleno(c, '#facc15'); contorno(c, LC, 4);
      if (!LINEA()) {
        c.save(); pl(); c.clip(); c.fillStyle = 'rgba(180,120,20,.35)'; c.beginPath(); c.ellipse(-36, 70, 10, 60, 0.15, 0, 7); c.fill();
        c.fillStyle = '#7c4a12'; for (const [mx, my, mr] of [[-30, 30, 6], [-40, 62, 8], [-24, 84, 5], [-30, 108, 7], [-14, 50, 4], [-12, 118, 4]]) { c.beginPath(); c.ellipse(mx, my, mr, mr * 0.8, 0.4, 0, 7); c.fill(); }
        c.restore();
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-44, 46, 4, 14, 0.3, 0, 7); c.fill();
      }
      c.beginPath(); c.arc(-6, 128, 5, 0, 7); relleno(c, '#3f2a10');
      c.restore();
    }
    if (ACC.has('pistola')) { // NUEVO 16-dic (reel del 18-dic): pistola de surtidor genérica (sin marca ni logo) con su manguera; la mano redonda la agarra por el mango; una gota ámbar cae de la boquilla (movimiento, no luz). Gasolina, carburantes, coche, viajes
      const k = kA('pistola'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 2); c.rotate(-0.12 + Math.sin(t * 2.6) * 0.05); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#0f172a';
      // manguera: sale por detrás del mango y cae (se balancea despacio)
      c.lineCap = 'round'; c.beginPath(); c.moveTo(22, 6); c.bezierCurveTo(70, 30, 34, 110, 62 + Math.sin(t * 1.8) * 6, 176);
      if (LINEA()) { c.strokeStyle = ST.borde; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(34, -4); c.bezierCurveTo(84, 24, 48, 108, 76 + Math.sin(t * 1.8) * 6, 176); c.stroke(); }
      else { c.strokeStyle = LC; c.lineWidth = 18; c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = 11; c.stroke(); }
      // cuerpo y mango
      c.beginPath(); c.moveTo(-14, -26); c.lineTo(30, -26); c.quadraticCurveTo(42, -26, 40, -12); c.lineTo(32, 26); c.quadraticCurveTo(28, 36, 16, 34); c.lineTo(4, 30); c.lineTo(10, -6); c.lineTo(-14, -6); c.closePath(); relleno(c, '#22C55E'); contorno(c, LC, 4);
      // gatillo y guarda
      c.beginPath(); c.moveTo(-10, -6); c.quadraticCurveTo(-14, 22, 8, 26); contorno(c, LC, 4); if (LINEA()) { c.strokeStyle = ST.borde; c.lineWidth = 3; c.stroke(); }
      c.beginPath(); c.roundRect(-4, -4, 8, 20, 3); relleno(c, '#334155'); contorno(c, LC, 3);
      // boquilla metálica hacia delante y abajo
      c.save(); c.translate(-14, -18); c.rotate(0.38);
      c.beginPath(); c.roundRect(-92, -7, 94, 14, 6); relleno(c, '#cbd5e1'); contorno(c, LC, 3.5);
      if (!LINEA()) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-86, -4, 78, 3); }
      // gota que cae de la punta (por movimiento)
      const ph = (t * 0.9) % 1; c.save(); c.translate(-92, 0); c.rotate(-0.38); c.globalAlpha *= Math.sin(ph * Math.PI);
      c.beginPath(); c.moveTo(0, 6 + ph * 60); c.quadraticCurveTo(8, 18 + ph * 60, 0, 22 + ph * 60); c.quadraticCurveTo(-8, 18 + ph * 60, 0, 6 + ph * 60); relleno(c, '#F59E0B'); contorno(c, LC, 2);
      c.restore(); c.restore();
      c.restore();
    }
    if (ACC.has('baston')) { // NUEVO 17-dic (reel del 19-dic): bastón de madera genérico con empuñadura curva (jubilación, pensiones, plan de pensiones, «tu yo de 65»); la mano redonda lo agarra por la curva; se balancea despacio (movimiento, no luz)
      const k = kA('baston'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 6); c.rotate(0.06 + Math.sin(t * 2.1) * 0.07); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#3b2410';
      const camino = () => { c.beginPath(); c.moveTo(-34, 22); c.arc(-16, 4, 18, Math.PI, 0); c.lineTo(2, 178); };
      c.lineCap = 'round'; c.lineJoin = 'round';
      if (LINEA()) { camino(); c.strokeStyle = LC; c.lineWidth = 6; c.stroke(); }
      else {
        camino(); c.strokeStyle = LC; c.lineWidth = 19; c.stroke();
        camino(); c.strokeStyle = '#a16207'; c.lineWidth = 12; c.stroke();
        c.beginPath(); c.moveTo(-2, 30); c.lineTo(-2, 168); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; c.stroke();
        c.beginPath(); c.moveTo(-6, 70); c.lineTo(8, 74); c.moveTo(-6, 122); c.lineTo(8, 126); c.strokeStyle = 'rgba(59,36,16,.45)'; c.lineWidth = 2; c.stroke();
      }
      c.beginPath(); c.roundRect(-7, 174, 18, 16, 5); relleno(c, LINEA() ? 'rgba(0,0,0,0)' : '#1f2937'); contorno(c, LC, LINEA() ? 4 : 3.5);
      c.restore();
    }
    if (ACC.has('llave')) { // NUEVO 14-dic: llave de casa genérica con llavero de casita (hipoteca, vivienda, alquiler); la mano redonda la sujeta por la anilla; se mece (movimiento, no luz)
      const k = kA('llave'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy - 2); c.rotate(0.12 + Math.sin(t * 3.4) * 0.12); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#78350f';
      c.beginPath(); c.arc(0, 0, 18, 0, 7); c.lineWidth = 5; c.strokeStyle = LINEA() ? LC : '#94a3b8'; c.stroke();
      c.save(); c.translate(-8, 16); c.rotate(0.08);
      c.beginPath(); c.roundRect(-6, 40, 12, 74, 4); relleno(c, '#fbbf24'); contorno(c, LC, 4);
      c.beginPath(); c.moveTo(6, 82); c.lineTo(24, 82); c.lineTo(24, 92); c.lineTo(15, 92); c.lineTo(15, 100); c.lineTo(24, 100); c.lineTo(24, 112); c.lineTo(6, 112); c.closePath(); relleno(c, '#fbbf24'); contorno(c, LC, 4);
      c.beginPath(); c.arc(0, 24, 22, 0, 7); relleno(c, '#fbbf24'); contorno(c, LC, 4);
      c.beginPath(); c.arc(0, 22, 7, 0, 7); relleno(c, '#78350f'); contorno(c, LC, 3);
      if (!LINEA()) { c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-9, 14, 5, 3, -0.6, 0, 7); c.fill(); }
      c.restore();
      c.save(); c.translate(26, 34); c.rotate(-0.22 + Math.sin(t * 3.4 + 0.8) * 0.1);
      c.beginPath(); c.moveTo(-22, -4); c.lineTo(0, -26); c.lineTo(22, -4); c.lineTo(22, 24); c.lineTo(-22, 24); c.closePath(); relleno(c, '#22C55E'); contorno(c, LC, 4);
      c.beginPath(); c.roundRect(-6, 7, 12, 17, 3); relleno(c, '#ffffff'); contorno(c, LC, 3);
      c.restore();
      c.restore();
    }
    if (ACC.has('uvas')) { // NUEVO 29-dic: racimo de uvas de Nochevieja (genérico); la mano redonda lo sujeta por el rabillo; se mece (movimiento, no luz). accK.uvas = cuántas quedan (1 = las doce)
      const k = kA('uvas'); c.save(); c.translate(hx + 2, hy + 4); c.rotate(Math.sin(t * 3.1) * 0.09);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#1d3a12';
      c.lineCap = 'round'; c.strokeStyle = LC; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(4, -4, 0, 20); c.stroke();
      c.beginPath(); c.moveTo(4, 8); c.bezierCurveTo(26, -16, 56, -8, 58, 14); c.bezierCurveTo(44, 12, 40, 28, 24, 26); c.bezierCurveTo(14, 26, 8, 18, 4, 8); c.closePath(); relleno(c, '#22C55E'); contorno(c, LC, 4);
      const U = [[-30, 34], [0, 30], [30, 36], [-40, 58], [-14, 56], [14, 58], [40, 60], [-26, 82], [2, 82], [28, 84], [-10, 106], [14, 108]], n = Math.round(k * 12);
      for (let i = 0; i < n; i++) { const [ux, uy] = U[i]; c.beginPath(); c.ellipse(ux, uy, 16, 17, 0, 0, 7); relleno(c, i % 3 ? '#b7e07a' : '#a3d160'); contorno(c, LC, 4); if (!LINEA()) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(ux - 5, uy - 6, 4, 5, 0.4, 0, 7); c.fill(); } }
      c.restore();
    }
    if (ACC.has('mando')) { // NUEVO 19-nov: mando de consola genérico (sin marca), la mano redonda lo sujeta por delante
      const k = kA('mando'); c.save(); c.globalAlpha *= k; c.translate(hx - 6, hy + 22); c.rotate(-0.18 + Math.sin(t * 5) * 0.04); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      c.beginPath(); c.moveTo(-64, -22); c.quadraticCurveTo(0, -36, 64, -22); c.quadraticCurveTo(92, -16, 96, 22); c.quadraticCurveTo(98, 50, 74, 50);
      c.quadraticCurveTo(56, 50, 44, 26); c.lineTo(-44, 26); c.quadraticCurveTo(-56, 50, -74, 50); c.quadraticCurveTo(-98, 50, -96, 22); c.quadraticCurveTo(-92, -16, -64, -22); c.closePath();
      relleno(c, '#2b2140'); contorno(c, '#0f0a1a', 4);
      if (!LINEA()) {
        c.fillStyle = '#cfd6e6'; c.fillRect(-66, -6, 30, 10); c.fillRect(-56, -16, 10, 30); // cruceta
        [[50, -10, '#ff3d8b'], [66, 4, '#34e5ff'], [34, 4, '#FFC547'], [50, 18, '#4ADE80']].forEach(([bx, by, col]) => { c.fillStyle = col; c.beginPath(); c.arc(bx, by, 7, 0, 7); c.fill(); });
        c.fillStyle = '#4b3d66'; c.beginPath(); c.arc(-16, 14, 9, 0, 7); c.fill(); c.beginPath(); c.arc(16, 14, 9, 0, 7); c.fill();
      }
      c.restore();
    }
    if (ACC.has('tarjeta')) { // NUEVO 22-dic (reel del 25-dic): tarjeta de crédito genérica, sin marca ni logo de red de pago: chip, banda y «A PLAZOS»; la mano redonda la sujeta y se mece despacio (movimiento, no luz). Para deudas, revolving, compras a plazos y bancos
      const k = kA('tarjeta'); c.save(); c.globalAlpha *= k; c.translate(hx + 6, hy - 30); c.rotate(-0.2 + Math.sin(t * 2.2) * 0.07); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#1e1b4b';
      c.beginPath(); c.roundRect(-54, -34, 108, 68, 10); relleno(c, '#7c3aed'); contorno(c, LC, 4);
      if (!LINEA()) {
        c.fillStyle = '#a78bfa'; c.beginPath(); c.moveTo(-54, 14); c.quadraticCurveTo(0, -6, 54, 20); c.lineTo(54, 34); c.lineTo(-54, 34); c.closePath(); c.fill();
        c.beginPath(); c.roundRect(-40, -20, 22, 17, 4); relleno(c, '#fbbf24'); contorno(c, '#92400e', 2);
        c.strokeStyle = '#92400e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-29, -20); c.lineTo(-29, -3); c.moveTo(-40, -11.5); c.lineTo(-18, -11.5); c.stroke();
        c.fillStyle = '#f5f3ff'; c.font = '800 11px Poppins, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('•••• 2026', -40, 9);
        c.fillStyle = '#fde68a'; c.font = '800 10px Poppins, sans-serif'; c.textAlign = 'right'; c.fillText('A PLAZOS', 46, 24);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-24, -26, 22, 5, -0.1, 0, 7); c.fill();
      } else { c.beginPath(); c.roundRect(-40, -20, 22, 17, 4); contorno(c, LC, 3); }
      c.restore();
    }
    if (ACC.has('bola')) { // NUEVO 19-dic (reel del 21-dic): bola de bombo genérica de madera con un número grabado (sorteos, azar, «el Gordo»), sin logos ni palabras; la mano redonda la sujeta y la bola rueda sobre sí misma (el número se desplaza: movimiento, no luz)
      const k = kA('bola'); c.save(); c.globalAlpha *= k; c.translate(hx + 4, hy - 34); c.rotate(Math.sin(t * 2.6) * 0.08); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#5b3410';
      c.beginPath(); c.arc(0, 0, 40, 0, 7); relleno(c, '#e0b06b'); contorno(c, LC, 4);
      if (!LINEA()) {
        c.save(); c.beginPath(); c.arc(0, 0, 38, 0, 7); c.clip();
        c.fillStyle = 'rgba(146,84,30,.28)'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, i * 12, 44, 3, 0, 0, 7); c.fill(); }   // vetas de la madera
        const ph = ((t * 0.35) % 1) * 2 - 1;                                   // el número gira con la bola
        c.fillStyle = '#3b2410'; c.font = '800 21px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.save(); c.translate(ph * 30, 2); c.scale(Math.max(0.35, Math.cos(ph * 1.2)), 1); c.fillText('48271', 0, 0); c.restore();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-13, -16, 10, 6, -0.5, 0, 7); c.fill();
        c.restore();
      }
      c.restore();
    }
    if (ACC.has('decimo')) { // NUEVO 22-nov: décimo de lotería genérico (sin logos ni marcas), la mano redonda lo sujeta por abajo
      const k = kA('decimo'); c.save(); c.globalAlpha *= k; c.translate(hx + 4, hy - 30); c.rotate(-0.22 + Math.sin(t * 4) * 0.05); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      c.beginPath(); c.roundRect(-70, -92, 140, 96, 8); relleno(c, '#fdf3d0'); contorno(c, LINEA() ? (ST.borde || '#4ADE80') : '#7c5a10', 4);
      if (!LINEA()) {
        c.strokeStyle = '#d9b44a'; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(38, -88); c.lineTo(38, 0); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#b45309'; c.font = '800 15px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOTERÍA', -16, -74);
        c.fillStyle = '#1f2937'; c.font = '800 27px Poppins, sans-serif'; c.fillText('00000', -16, -44);
        c.fillStyle = '#16a34a'; c.font = '800 17px Poppins, sans-serif'; c.fillText('20 €', -16, -16);
        c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(56, -46, 10, 0, 7); c.fill();
      }
      c.restore();
    }
    if (ACC.has('bolsa')) { // NUEVO 23-nov (Black Friday, compras): bolsa de la compra genérica de papel (sin logos ni marcas) colgando de la mano redonda
      const k = kA('bolsa'); c.save(); c.globalAlpha *= k; c.translate(hx + 2, hy + 6); c.rotate(Math.sin(t * 3.2) * 0.07); c.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
      const LC = LINEA() ? (ST.borde || '#4ADE80') : '#7f1d1d';
      c.lineWidth = 6; c.strokeStyle = LC; c.beginPath(); c.moveTo(-26, 52); c.quadraticCurveTo(-24, -6, 0, -8); c.quadraticCurveTo(24, -6, 26, 52); c.stroke();
      c.beginPath(); c.moveTo(-62, 46); c.lineTo(62, 46); c.lineTo(74, 168); c.lineTo(-74, 168); c.closePath(); relleno(c, '#ef4444'); contorno(c, LC, 4);
      if (!LINEA()) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.moveTo(-62, 46); c.lineTo(62, 46); c.lineTo(63, 58); c.lineTo(-63, 58); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.font = '800 54px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('%', 0, 112); }
      c.restore();
    }
    if (!ACC.has('billetes')) return; const k = kA('billetes'); c.save(); c.globalAlpha *= k; c.translate(hx, hy);
    for (let i = 0; i < 4; i++) { c.save(); c.rotate(-0.7 + i * 0.32 + Math.sin(t * 3) * 0.03); c.beginPath(); c.roundRect(-14, -78, 30, 64, 4); relleno(c, i % 2 ? '#22c55e' : '#16a34a'); contorno(c, '#14532d', 2.5);
      if (!LINEA()) { c.fillStyle = '#dcfce7'; c.font = '800 20px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 1, -46); } c.restore(); }
    c.restore();
  }
  // temblor de dibujo a mano: cambia 8 veces por segundo (como la animación tradicional), siempre igual para el mismo t
  const jit = (i) => { if (!ST.temblor) return 0; const k = Math.floor(TT * 8) * 13.37 + i * 7.13; const v = Math.sin(k) * 43758.5453; return (v - Math.floor(v) - 0.5) * 2 * ST.temblor; };
  function trazar(c, fn) { // en boceto, dos pasadas ligeramente desplazadas
    if (!ST.temblor) { fn(0); return; }
    c.save(); c.translate(jit(1), jit(2)); fn(1); c.restore();
    c.save(); c.globalAlpha *= 0.55; c.translate(jit(3), jit(4)); fn(2); c.restore();
  }
  function neonGlow(c, on) { if (ST.soloLinea && !ST.sinNeon && on) { c.shadowColor = 'rgba(74,222,128,0.9)'; c.shadowBlur = 16; } else c.shadowBlur = 0; }

  function bulbPath(c) {
    c.beginPath();
    c.moveTo(-36, 40);
    c.bezierCurveTo(-40, 10, -96, -10, -98, -88);
    c.bezierCurveTo(-100, -150, -52, -190, 0, -190);
    c.bezierCurveTo(52, -190, 100, -150, 98, -88);
    c.bezierCurveTo(96, -10, 40, 10, 36, 40);
    c.closePath();
  }
  function euro(c, glow) {
    c.save(); c.translate(4, -34); c.scale(0.9, 0.9);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const trazo = () => { c.beginPath(); c.arc(4, 0, 32, Math.PI * 0.27, Math.PI * 1.73); c.moveTo(-42, -9); c.lineTo(12, -9); c.moveTo(-42, 9); c.lineTo(8, 9); c.stroke(); };
    if (ST.euroGlow) { c.shadowColor = `rgba(34,197,94,${0.9 * clamp(glow * ST.euroGlow, 0, 1.5)})`; c.shadowBlur = 26 * glow * ST.euroGlow; }
    if (ST.euroBorde) { c.strokeStyle = ST.euroBorde; c.lineWidth = ST.euroW + 8; trazo(); }
    c.strokeStyle = ST.euro; c.lineWidth = ST.euroW; trazar(c, trazo);
    c.shadowBlur = 0;
    if (ST.euroCore) { c.strokeStyle = ST.euroCore; c.lineWidth = 4; trazo(); }
    if (ST.soportes) {
      c.strokeStyle = ST.soportes; c.lineWidth = 3; neonGlow(c, true);
      c.beginPath(); c.moveTo(-6, 30); c.lineTo(-14, 82); c.moveTo(14, 26); c.lineTo(14, 82); c.stroke(); c.shadowBlur = 0;
    }
    c.restore();
  }
  function ojos(c, expr, t, mira) {
    const parp = (() => { const ph = (t + 0.7) % 3.4; return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; })();
    const mx = (mira ? mira[0] : 0) * 7, my = (mira ? mira[1] : 0) * 6;
    neonGlow(c, true);
    for (const sx of [-1, 1]) {
      const x = sx * 36, y = -132;
      c.save(); c.translate(x, y);
      const arco = (expr === 'feliz') || (expr === 'guino' && sx === 1);
      c.lineCap = 'round';
      if (arco) {
        c.strokeStyle = ST.pupila; c.lineWidth = 8;
        trazar(c, () => { c.beginPath(); c.arc(0, 8, 17, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); });
      } else if (ST.ojos === 'punto') {
        const h = Math.max(2, 12 * (1 - 0.9 * parp)) * (expr === 'sorpresa' ? 1.3 : 1);
        c.fillStyle = ST.pupila; c.beginPath(); c.ellipse(mx * 0.6, my * 0.6, 9, h, 0, 0, 7); c.fill();
      } else {
        const ry = (expr === 'sorpresa' ? 29 : 25) * (1 - 0.9 * parp), rx = expr === 'sorpresa' ? 23 : 21;
        c.fillStyle = ST.ojo; c.strokeStyle = ST.ojoBorde; c.lineWidth = 4;
        trazar(c, () => { c.beginPath(); c.ellipse(0, 0, rx, Math.max(2, ry), 0, 0, 7); c.fill(); c.stroke(); });
        if (ry > 6) {
          const pr = expr === 'sorpresa' ? 8 : 11;
          c.fillStyle = ST.pupila; c.beginPath(); c.arc(mx, my + 2, pr, 0, 7); c.fill();
          if (!ST.soloLinea) { c.fillStyle = '#fff'; c.beginPath(); c.arc(mx + 4, my - 3, 3.6, 0, 7); c.fill(); }
        }
      }
      c.strokeStyle = ST.pupila; c.lineWidth = 6;
      if (expr === 'preocupado') { c.beginPath(); c.moveTo(-16 * sx, -34); c.lineTo(14 * sx, -40); c.stroke(); }
      if (expr === 'idea' || expr === 'sorpresa') { c.beginPath(); c.arc(0, -10, 24, Math.PI * 1.3, Math.PI * 1.7); c.stroke(); }
      c.restore();
    }
    c.shadowBlur = 0;
    if (ST.mejilla) { c.fillStyle = ST.mejilla; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 62, -102, 13, 8, 0, 0, 7); c.fill(); } }
  }
  function boca(c, expr, t) {
    c.save(); c.translate(0, -100); c.scale(0.9, 0.9); c.strokeStyle = ST.boca; c.fillStyle = ST.boca; c.lineWidth = 6; c.lineCap = 'round';
    neonGlow(c, true);
    const relleno = !ST.soloLinea;
    if (expr === 'feliz' || expr === 'idea' || expr === 'guino') {
      c.beginPath(); c.moveTo(-18, -2); c.quadraticCurveTo(0, 26, 18, -2); c.closePath(); relleno ? c.fill() : c.stroke();
      if (relleno) { c.fillStyle = ST.lengua; c.beginPath(); c.ellipse(0, 8, 7, 4, 0, 0, 7); c.fill(); }
    } else if (expr === 'sorpresa') {
      c.beginPath(); c.ellipse(0, 4, 8, 11, 0, 0, 7); relleno ? c.fill() : c.stroke();
    } else if (expr === 'preocupado') {
      c.beginPath(); c.moveTo(-14, 8); c.quadraticCurveTo(0, -4, 14, 8); c.stroke();
    } else if (expr === 'habla') {
      const a = 4 + 8 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
      c.beginPath(); c.ellipse(0, 4, 12, a, 0, 0, 7); relleno ? c.fill() : c.stroke();
    } else {
      c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, 12, 13, 0); c.stroke();
    }
    c.shadowBlur = 0; c.restore();
  }
  const POSES = {
    reposo: [[-104, -20], [104, -20]], saludo: [[-104, -20], [150, -205]], senala: [[-104, -20], [205, -95]],
    senalaIzq: [[-205, -95], [104, -20]], pulgar: [[-104, -20], [150, -120]], celebra: [[-150, -215], [150, -215]],
    piensa: [[-104, -20], [32, -70]], brazosCruzados: [[55, -20], [-55, -14]],
    manosCadera: [[-74, -12], [74, -12]], brazosAbiertos: [[-215, -75], [215, -75]], moneda: [[-104, -20], [165, -165]],
  };
  function brazo(c, sx, hombro, mano, t, pose, lado) {
    let [hx, hy] = mano;
    if (pose === 'saludo' && lado === 1) { hx += Math.sin(t * 9) * 22; hy += Math.cos(t * 9) * 6; }
    if (pose === 'celebra') hy += Math.sin(t * 7 + lado) * 8;
    if (pose === 'reposo') hy += Math.sin(t * 2.2 + lado) * 3;
    const [ax, ay] = hombro;
    const jarras = pose === 'manosCadera';
    const mx = (ax + hx) / 2 + sx * (jarras ? 78 : 18), my = (ay + hy) / 2 + (jarras ? -4 : 22);
    neonGlow(c, true);
    if (ST.alambreW > 10 && ST.borde) { // contorno suave para que el brazo blanco se lea sobre fondos claros
      c.strokeStyle = ST.borde; c.lineWidth = ST.alambreW + 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, hx, hy); c.stroke();
    }
    c.strokeStyle = ST.alambre; c.lineWidth = ST.alambreW; c.lineCap = 'round';
    trazar(c, () => { c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, hx, hy); c.stroke(); });
    c.fillStyle = ST.mano; c.strokeStyle = ST.manoBorde || ST.mano; c.lineWidth = 3;
    const r = ST.alambreW > 10 ? 17 : 15;
    // MANOS SIEMPRE REDONDAS, SIN DEDOS (Sergio, 18-nov: "evita los dedos en el vídeo, solo con las manos en forma de
    // círculo queda bien"). La pose 'pulgar' es ahora la mano redonda en alto junto a la cara (firma) y 'senala' es el
    // brazo estirado: nunca se dibuja un dedo (ni pulgar ni índice).
    if (lado === 1) accMano(c, hx, hy, TT);
    const rr = pose === 'pulgar' && lado === 1 ? r * 1.15 : r;
    c.beginPath(); c.arc(hx, hy, rr, 0, 7); c.fill(); if (ST.manoBorde) c.stroke();
    if (pose === 'moneda' && lado === 1) { // enseña una moneda de 1 € grande en la mano
      c.save(); c.translate(hx + 6, hy - 46); c.shadowBlur = 0;
      c.fillStyle = '#B45309'; c.beginPath(); c.arc(0, 5, 44, 0, 7); c.fill();
      c.fillStyle = '#F59E0B'; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill();
      c.strokeStyle = '#FCD34D'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 33, 0, 7); c.stroke();
      if (ST.manoBorde || ST.borde) { c.strokeStyle = ST.manoBorde || ST.borde; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.stroke(); }
      c.fillStyle = '#92400E'; c.font = '800 46px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 0, 3);
      c.restore();
    }
    c.shadowBlur = 0;
  }
  function textura(c) { // motas deterministas dentro del cristal (estilo ilustrado)
    c.save(); c.globalAlpha = 0.18; c.fillStyle = '#5B4A42';
    for (let i = 0; i < 140; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678;
      const x = ((a - Math.floor(a)) - 0.5) * 200, y = -190 + (b - Math.floor(b)) * 230; c.beginPath(); c.arc(x, y, 1.6 + (i % 3), 0, 7); c.fill(); }
    c.restore();
  }

  function dibujarBase(c, o = {}) {
    const { x = 540, y = 1400, s = 1, t = 0, expr = 'normal', pose = 'reposo', mira = [0, 0], flip = false, alpha = 1, sinPiernas = false, sinHalo = false, opaco = false } = o;
    ST = Object.assign({}, BASE, ESTILOS[o.estilo || 'vector'] || {}); TT = t;
    ACC = new Set([...(o.modo ? MODOS[o.modo] || [] : []), ...(o.acc || [])]); ACCK = o.accK || {};
    if (opaco) { ST.vidrio = '#163A31'; ST.brilloInt = false; }
    const glow = o.glow == null ? (expr === 'idea' ? 1.3 : expr === 'preocupado' ? 0.6 : 1) : o.glow;
    const bob = Math.sin(t * 2.4) * 4;
    const { dx = 0, dy = 0, sqx = 1, sqy = 1, rot = 0 } = o;
    c.save(); c.globalAlpha = alpha; c.translate(x + dx * s, y + dy * s); if (rot) c.rotate(rot); c.scale(s * (flip ? -1 : 1) * sqx, s * sqy);
    if (ST.halo && !sinHalo) {
      const g = c.createRadialGradient(0, -210, 10, 0, -210, 230);
      g.addColorStop(0, `rgba(${ST.halo},${0.32 * glow})`); g.addColorStop(1, `rgba(${ST.halo},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(0, -210, 230, 0, 7); c.fill();
    }
    if (ST.cola) { c.save(); c.strokeStyle = '#eaf5ff'; c.lineJoin = 'round'; c.lineWidth = ST.bordeW + ST.cola * 2; c.translate(0, -126 + bob); bulbPath(c); c.stroke(); c.lineWidth = 4 + ST.cola * 2; c.beginPath(); c.roundRect(-36, 40, 72, 46, 6); c.stroke();
      c.translate(0, 126 - bob); if (!sinPiernas) for (const sx of [-1, 1]) { const q = o.pies && o.pies[sx < 0 ? 0 : 1], [fx, fy, fr] = q ? [q[0], q[1], q[2] || 0] : [sx * 22, 0, 0]; c.save(); c.translate(fx, fy); c.rotate(fr); c.beginPath(); c.roundRect(-22 + sx * 6, -22, 44, 21, 10); c.stroke(); c.restore(); } c.restore(); }
    if (ST.sombraSuelo) { c.fillStyle = ST.sombraSuelo; c.beginPath(); c.ellipse(0, -2, 70, 12, 0, 0, 7); c.fill(); }
    if (!sinPiernas) {
      for (const sx of [-1, 1]) {
        c.strokeStyle = ST.alambre; c.lineWidth = Math.max(8, ST.alambreW); c.lineCap = 'round'; neonGlow(c, true);
        if (ST.alambreW > 10 && ST.borde) { c.strokeStyle = ST.borde; c.lineWidth = ST.alambreW + 3; c.beginPath(); c.moveTo(sx * 15, -50 + bob * 0.5); c.lineTo(sx * 22, -16); c.stroke(); c.strokeStyle = ST.alambre; c.lineWidth = ST.alambreW; }
        const PI = o.pies && o.pies[sx < 0 ? 0 : 1]; // pies: [[x,y,giro],[x,y,giro]] libres (29-dic): colgarse, correr, sentarse
        if (PI) { const [fx, fy, fr = 0] = PI; trazar(c, () => { c.beginPath(); c.moveTo(sx * 15, -50 + bob * 0.5); c.quadraticCurveTo((sx * 15 + fx) / 2 + sx * 6, (-50 + fy) / 2 + 4, fx, fy - 8); c.stroke(); });
          c.save(); c.translate(fx, fy); c.rotate(fr); c.fillStyle = ST.zapa; c.beginPath(); c.roundRect(-22 + sx * 6, -22, 44, 20, 10); c.fill(); if (ST.zapaBorde) { c.strokeStyle = ST.zapaBorde; c.lineWidth = 3; c.stroke(); } c.fillStyle = ST.suela; c.fillRect(-20 + sx * 6, -6, 40, 5); c.restore(); c.shadowBlur = 0; continue; }
        trazar(c, () => { c.beginPath(); c.moveTo(sx * 15, -50 + bob * 0.5); c.lineTo(sx * 22, -16); c.stroke(); });
        c.fillStyle = ST.zapa; c.beginPath(); c.roundRect(sx * 22 - 22 + sx * 6, -22, 44, 20, 10); c.fill();
        if (ST.zapaBorde) { c.strokeStyle = ST.zapaBorde; c.lineWidth = 3; c.stroke(); }
        c.fillStyle = ST.suela; c.fillRect(sx * 22 - 20 + sx * 6, -6, 40, 5);
        c.shadowBlur = 0;
      }
    }
    c.translate(0, -78 + bob);
    const rosca = [[-36, 0, 72, 12], [-34, 12, 68, 11], [-36, 23, 72, 11], [-32, 34, 64, 10]];
    neonGlow(c, true);
    rosca.forEach(([rx, ry, rw, rh], i) => {
      c.fillStyle = i % 2 ? ST.rosca2 : ST.rosca1; c.beginPath(); c.roundRect(rx, ry - 8, rw, rh, 5); c.fill();
      if (ST.soloLinea || ST.temblor || ST.zapaBorde) { c.strokeStyle = ST.soloLinea ? ST.borde : (ST.zapaBorde || ST.borde); c.lineWidth = 2.5; trazar(c, () => { c.beginPath(); c.roundRect(rx, ry - 8, rw, rh, 5); c.stroke(); }); }
    });
    c.fillStyle = ST.punta; c.beginPath(); c.roundRect(-16, 34, 32, 14, 7); c.fill();
    if (ST.soloLinea) { c.strokeStyle = ST.borde; c.lineWidth = 2.5; c.stroke(); }
    c.shadowBlur = 0;
    c.translate(0, -48);
    const P = o.manos || POSES[pose] || POSES.reposo; // manos: [[x,y],[x,y]] libres (29-dic), en unidades de Listo desde el centro del cristal
    brazo(c, -1, [-90, -50], P[0], t, pose, -1);
    // cristal
    bulbPath(c); c.fillStyle = ST.vidrio; c.fill();
    c.save(); bulbPath(c); c.clip();
    if (ST.sombra) { c.fillStyle = ST.sombra; c.beginPath(); c.ellipse(70, -60, 80, 160, 0, 0, 7); c.fill(); }
    if (ST.brilloInt) {
      const gi = c.createRadialGradient(0, -60, 10, 0, -60, 150);
      gi.addColorStop(0, `rgba(34,197,94,${0.30 * glow})`); gi.addColorStop(1, 'rgba(34,197,94,0.04)');
      c.fillStyle = gi; c.fillRect(-120, -200, 240, 260);
    }
    if (ST.textura) textura(c);
    if (ST.rayas) { c.save(); c.strokeStyle = 'rgba(6,90,62,.42)'; c.lineCap = 'round'; for (let i = 0; i < 15; i++) { const q = -176 + i * 15, L = 26 + 16 * Math.abs(Math.sin(i * 2.3)); c.lineWidth = 3 + (i % 3) * 0.8; c.beginPath(); c.moveTo(98, q); c.lineTo(98 - L, q + L * 0.86); c.stroke(); } c.restore(); }
    if (ST.trama) { c.save(); c.fillStyle = 'rgba(17,17,17,0.16)'; for (let yy = -190; yy < 50; yy += 12) for (let xx = -100 + ((yy / 12) % 2) * 6; xx < 100; xx += 12) { const r = 1.2 + 2.2 * Math.max(0, (xx + yy * 0.3) / 140); c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); } c.restore(); }
    euro(c, glow);
    c.restore();
    if (ST.borde) { c.lineWidth = ST.bordeW; c.strokeStyle = ST.borde; neonGlow(c, true); trazar(c, () => { bulbPath(c); c.stroke(); }); c.shadowBlur = 0; }
    if (ST.cotas) { c.save(); c.strokeStyle = 'rgba(224,242,254,.65)'; c.fillStyle = 'rgba(224,242,254,.85)'; c.lineWidth = 2; c.setLineDash([8, 6]);
      c.beginPath(); c.moveTo(-130, -190); c.lineTo(130, -190); c.moveTo(-130, 40); c.lineTo(130, 40); c.moveTo(0, -230); c.lineTo(0, 60); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(140, -190); c.lineTo(140, 40); c.moveTo(132, -190); c.lineTo(148, -190); c.moveTo(132, 40); c.lineTo(148, 40); c.stroke();
      c.font = '600 18px DejaVu Sans Mono, monospace'; c.textAlign = 'left'; c.fillText('h=1€', 150, -70); c.restore(); }
    if (ST.reflejo) { c.strokeStyle = ST.reflejo; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(0, -96, 72, Math.PI * 1.12, Math.PI * 1.38); c.stroke(); }
    ojos(c, expr, t, mira);
    if (o.carrillos) { // carrillos: 0..1 (29-dic) mofletes llenos (uvas, comer deprisa); mastica con t
      const k = o.carrillos, m = 1 + 0.08 * Math.sin(t * 22); c.save(); c.translate(0, -92);
      for (const sx of [-1, 1]) { c.fillStyle = ST.vidrio; c.beginPath(); c.ellipse(sx * 44 * (0.7 + 0.3 * k), 2, 34 * k * (sx > 0 ? m : 2 - m), 28 * k * m, 0, 0, 7); c.fill(); if (ST.mejilla) { c.fillStyle = ST.mejilla; c.beginPath(); c.ellipse(sx * 52, -2, 18 * k, 12 * k, 0, 0, 7); c.fill(); }
        c.strokeStyle = ST.ojoBorde; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.ellipse(sx * 44 * (0.7 + 0.3 * k), 2, 34 * k * (sx > 0 ? m : 2 - m), 28 * k * m, 0, sx > 0 ? -1.2 : 1.6, sx > 0 ? 1.5 : 4.3); c.stroke(); }
      c.beginPath(); c.moveTo(-9, 2 + 2 * Math.sin(t * 22)); c.quadraticCurveTo(0, -4, 9, 2 - 2 * Math.sin(t * 22)); c.lineWidth = 6; c.strokeStyle = ST.boca; c.stroke(); c.restore(); }
    else boca(c, expr, t);
    accCuello(c, t);
    accCabeza(c, t);
    brazo(c, 1, [90, -50], P[1], t, pose, 1);
    if (expr === 'idea') {
      c.save(); c.translate(0, -120); c.strokeStyle = ST.soloLinea ? ST.borde : ST.destello; c.lineWidth = 7; c.lineCap = 'round'; neonGlow(c, true);
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(t * 1.5) * 0.03; c.beginPath(); c.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); c.lineTo(Math.cos(a) * 140, Math.sin(a) * 140); c.stroke(); }
      c.restore();
    }
    c.restore();
  }
  // Versión pixel art (R6): dibuja a baja resolución y escala sin suavizado.
  // Envoltorio: añade contorno de PEGATINA (o.pegatina) y la sombra del estilo 'papel', y aplica animaciones (o.anim).
  const _off = [document.createElement('canvas'), document.createElement('canvas')];
  function dibujar(c, o = {}) {
    if (o.anim) { const a = anim(o.anim, o.animT == null ? (o.t || 0) : o.animT); o = Object.assign({}, o, a.trans, a.pose && !o.fijarPose ? { pose: a.pose } : {}, a.expr && !o.fijarExpr ? { expr: a.expr } : {}); }
    const est = Object.assign({}, BASE, ESTILOS[o.estilo || 'vector'] || {});
    const peg = o.pegatina, papel = est.sombraPapel;
    if (!peg && !papel) return dibujarBase(c, o);
    const s = o.s || 1, W = Math.ceil(760 * s), H = Math.ceil(820 * s), fx = W / 2, fy = H - 110 * s;
    const [A, B] = _off; A.width = B.width = W; A.height = B.height = H;
    const a = A.getContext('2d'), b = B.getContext('2d');
    const odx = (o.dx || 0) * s, ody = (o.dy || 0) * s; // el desplazamiento se aplica fuera del lienzo auxiliar (no recorta saltos)
    dibujarBase(a, Object.assign({}, o, { x: fx, y: fy, alpha: 1, sinHalo: true, dx: 0, dy: 0 }));
    if (est.halo && !o.sinHalo) dibujarHalo(c, Object.assign({}, o, { x: o.x + odx, y: o.y + ody }), est);
    const tinte = (col, g) => { b.clearRect(0, 0, W, H); const n = 16; for (let i = 0; i < n; i++) { const ang = i / n * 6.283; b.drawImage(A, Math.cos(ang) * g, Math.sin(ang) * g); } b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'source-over'; };
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    if (papel || peg) { tinte('rgba(0,0,0,0.35)', peg ? (peg.grosor || 10) * s * 0.6 : 2 * s); c.drawImage(B, o.x - fx + odx + 9 * s, o.y - fy + ody + 11 * s); }
    if (peg) { tinte(peg.color || '#ffffff', (peg.grosor || 10) * s); c.drawImage(B, o.x - fx + odx, o.y - fy + ody); }
    c.drawImage(A, o.x - fx + odx, o.y - fy + ody); c.restore();
  }
  function dibujarHalo(c, o, est) { const s = o.s || 1, g = c.createRadialGradient(o.x, o.y - 336 * s, 10, o.x, o.y - 336 * s, 230 * s); g.addColorStop(0, `rgba(${est.halo},0.3)`); g.addColorStop(1, `rgba(${est.halo},0)`); c.fillStyle = g; c.beginPath(); c.arc(o.x, o.y - 336 * s, 230 * s, 0, 7); c.fill(); }

  // ANIMACIONES de Listo (dinamismo con movimiento, nunca con luz): devuelven desplazamiento (en px a escala 1),
  // squash & stretch (sqx, sqy), giro (rot) y, si toca, pose y expresión. u = segundos desde que empieza la animación.
  const ease = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  function anim(nombre, u) {
    const T = { dx: 0, dy: 0, sqx: 1, sqy: 1, rot: 0 }; let pose = null, expr = null;
    const sq = (k) => { T.sqy = 1 - k; T.sqx = 1 + k * 0.8; }; // aplastar (k>0) o estirar (k<0)
    if (nombre === 'entrada') { // cae del cielo y rebota al aterrizar
      if (u < 0.32) { const k = u / 0.32; T.dy = -900 * (1 - k * k); sq(-0.18 * k); pose = 'celebra'; expr = 'sorpresa'; }
      else if (u < 0.62) { const k = (u - 0.32) / 0.3; sq(0.28 * Math.sin(k * Math.PI) * (1 - k * 0.5)); T.dy = -40 * Math.max(0, Math.sin((k - 0.45) * Math.PI)); pose = 'brazosAbiertos'; expr = 'feliz'; }
      else { pose = 'saludo'; expr = 'feliz'; } }
    else if (nombre === 'salto') { const p = u % 1.0; // salto con anticipación (en bucle de 1 s)
      if (p < 0.15) sq(0.18 * Math.sin(p / 0.15 * Math.PI / 2));
      else if (p < 0.6) { const k = (p - 0.15) / 0.45; T.dy = -260 * Math.sin(k * Math.PI); sq(-0.14 * Math.sin(k * Math.PI)); pose = 'celebra'; }
      else if (p < 0.75) sq(0.2 * Math.sin((p - 0.6) / 0.15 * Math.PI)); expr = 'feliz'; }
    else if (nombre === 'giro') { const k = ease(Math.min(1, u / 0.7)); T.sqx = Math.cos(k * Math.PI * 2); if (Math.abs(T.sqx) < 0.08) T.sqx = 0.08 * Math.sign(T.sqx || 1); T.dy = -90 * Math.sin(k * Math.PI); pose = 'brazosAbiertos'; expr = 'feliz'; }
    else if (nombre === 'baile') { T.rot = Math.sin(u * 7) * 0.13; T.dx = Math.sin(u * 3.5) * 40; T.dy = -Math.abs(Math.sin(u * 7)) * 30; sq(0.06 * Math.cos(u * 14)); pose = Math.floor(u * 3.5) % 2 ? 'celebra' : 'manosCadera'; expr = 'guino'; }
    else if (nombre === 'temblor') { T.dx = Math.sin(u * 55) * 5; T.rot = Math.sin(u * 47) * 0.02; sq(0.04); pose = 'brazosCruzados'; expr = 'preocupado'; }
    else if (nombre === 'cohete') { // despega hacia arriba (la bolsa sube)
      if (u < 0.25) sq(0.22 * Math.sin(u / 0.25 * Math.PI / 2)); else { const k = u - 0.25; T.dy = -1400 * k * k - 200 * k; sq(-0.25); } pose = 'celebra'; expr = 'sorpresa'; }
    else if (nombre === 'desinfla') { const k = ease(u / 0.8); sq(0.18 * k); T.rot = -0.12 * k; T.dy = 10 * k; pose = 'reposo'; expr = 'preocupado'; }
    else if (nombre === 'rebote') { const p = (u * 2.2) % 1; T.dy = -60 * Math.sin(p * Math.PI); sq(p > 0.88 || p < 0.06 ? 0.08 : -0.03); }
    else if (nombre === 'mirarAtras') { // NUEVO 19-nov: gira la cabeza hacia atrás ("a toro pasado") y vuelve
      const ida = ease(u / 0.35), vuelta = ease((u - 1.3) / 0.4), k = ida * (1 - vuelta);
      T.rot = -0.2 * k; T.dx = -30 * k; T.sqx = 1 - 0.1 * k; T.dy = -12 * Math.sin(Math.min(1, u / 0.35) * Math.PI);
      pose = 'piensa'; expr = u < 1.3 ? 'sorpresa' : 'idea'; }
    else if (nombre === 'sellazo') { // NUEVO 23-nov: salta y cae como un sello de goma (¡PUM!), se aplasta y rebota (para los sellos «FALSO», «MISMO PRECIO»…)
      if (u < 0.18) { const k = u / 0.18; sq(0.16 * Math.sin(k * Math.PI / 2)); pose = 'brazosCruzados'; }
      else if (u < 0.46) { const k = (u - 0.18) / 0.28; T.dy = -220 * Math.sin(k * Math.PI / 2); sq(-0.16 * k); pose = 'celebra'; }
      else if (u < 0.56) { const k = (u - 0.46) / 0.1; T.dy = -220 * (1 - k * k); sq(-0.16 * (1 - k)); pose = 'celebra'; }
      else if (u < 0.9) { const k = (u - 0.56) / 0.34; sq(0.34 * Math.exp(-4 * k) * Math.cos(k * 9)); T.dy = 0; pose = 'manosCadera'; }
      else pose = 'manosCadera';
      expr = u < 0.56 ? 'sorpresa' : 'guino'; }
    else if (nombre === 'brindis') { // NUEVO 10-dic: alza la copa hacia delante, «chin-chin» (vaivén que se apaga) y vuelve (cenas de empresa, celebraciones)
      if (u < 0.2) { const k = u / 0.2; sq(0.12 * Math.sin(k * Math.PI / 2)); pose = 'reposo'; }
      else if (u < 0.5) { const k = ease((u - 0.2) / 0.3); T.rot = 0.14 * k; T.dx = 26 * k; T.dy = -70 * Math.sin(k * Math.PI / 2); sq(-0.1 * k); pose = 'pulgar'; }
      else if (u < 1.1) { const k = (u - 0.5) / 0.6; T.rot = 0.14 * (1 - ease(k)) + Math.sin(k * 26) * 0.05 * Math.exp(-3 * k); T.dx = 26 * (1 - ease(k)); T.dy = -70 * (1 - ease(k)); pose = 'pulgar'; }
      else pose = 'pulgar';
      expr = u < 0.5 ? 'feliz' : 'guino'; }
    else if (nombre === 'asco') { // NUEVO 16-dic: se echa hacia atrás con un escalofrío (algo pocho, caducado o que huele mal) y vuelve; el brazo estirado aleja lo que sujeta
      if (u < 0.14) { const k = u / 0.14; sq(0.1 * Math.sin(k * Math.PI / 2)); pose = 'reposo'; expr = 'sorpresa'; }
      else if (u < 0.95) { const k = ease((u - 0.14) / 0.3), d = Math.exp(-3.5 * (u - 0.14)); T.rot = -0.17 * k; T.dx = -46 * k + Math.sin(u * 62) * 6 * d; T.sqx = 1 - 0.08 * k; T.sqy = 1 + 0.05 * k; pose = 'senala'; expr = 'preocupado'; }
      else if (u < 1.35) { const k = ease((u - 0.95) / 0.4); T.rot = -0.17 * (1 - k); T.dx = -46 * (1 - k); T.sqx = 1 - 0.08 * (1 - k); T.sqy = 1 + 0.05 * (1 - k); pose = 'senala'; expr = 'preocupado'; }
      else { pose = 'senala'; expr = 'preocupado'; } }
    else if (nombre === 'asoma') { const k = ease(u / 0.5); T.dx = (1 - k) * -420; T.rot = (1 - k) * -0.5; pose = 'saludo'; expr = 'guino'; }
    return { trans: T, pose, expr };
  }

  function pixel(c, o = {}) {
    // Las animaciones también valen en pixel art: el desplazamiento se aplica fuera del lienzo pequeño (no se recorta).
    if (o.anim) { const a = anim(o.anim, o.animT == null ? (o.t || 0) : o.animT); o = Object.assign({}, o, a.trans, a.pose && !o.fijarPose ? { pose: a.pose } : {}, a.expr && !o.fijarExpr ? { expr: a.expr } : {}, { anim: null }); }
    const { x = 540, y = 1400, s = 1, px = 6, dx = 0, dy = 0 } = o;
    const W = Math.ceil(560 * s / px), H = Math.ceil(520 * s / px);
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const oc = off.getContext('2d'); oc.imageSmoothingEnabled = false;
    dibujar(oc, Object.assign({}, o, { x: W / 2, y: H - 2 - Math.ceil(60 * s / px), s: s / px, glow: 0.35, sinHalo: true, opaco: true, estilo: 'vector', pegatina: null, dx: 0, dy: 0 }));
    const im = oc.getImageData(0, 0, W, H); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 90 ? 255 : 0; oc.putImageData(im, 0, 0);
    const ox = Math.round(dx * s / px) * px, oy = Math.round(dy * s / px) * px; // se mueve en saltos de píxel
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(off, x - W * px / 2 + ox, y - (H - Math.ceil(60 * s / px)) * px + oy, W * px, H * px); c.restore();
  }


  // ==================== PÍXEL DE 16 BITS (R6 v2 «tu nómina es un videojuego», 1-ene-2027) ====================
  // Modelado nuevo, luminoso: cristal verde claro con 5 tonos y luz fija arriba a la izquierda, contorno berenjena, brazos claros y manos redondas SIN DEDOS.
  // Se rasteriza a su tamaño (el píxel mide siempre k), así que vale igual en un general que en un primer plano. Necesita toolkit/escena2d/pixel16_nucleo.js (window.P16).
  //   Listo2D.pixel16(ctx, { x, y, s, k: 4, …lo mismo que dibujar(): expr, pose, manos, pies, mira, rot, sqx, sqy, dx, dy, flip, anim, acc })
  //   x, y en píxeles de salida (pies); s = 1 ≈ 320 px de salida de alto; pivote: 'pies' | 'centro' (para girar en el aire)
  //   expr nuevas: 'duro' (cejas de «ven aquí») y 'esfuerzo' (dientes apretados, ojos cerrados)
  //   espalda: true (de espaldas: sin cara y con el € del revés) · gota: 0…1 (sudor)
  //   acc: ['escudo'] con escudo: { k: tamaño (1 = le tapa el cuerpo; 0,3 = una chapa), x, y (unidades de Listo desde el centro del cristal), rot, cinta: Lz con el rótulo, detras: bool }
  const N16 = '#1c1436', R16 = { vidrio: ['#0f7d55', '#2cbd72', '#6ae597', '#aaf5c0', '#e2ffe6'], mano: ['#8c9bd0', '#c9d6f0', '#ffffff', '#ffffff'], acero: ['#4a4f80', '#8390ba', '#bfcbe4', '#f2f6fd'], zapa: ['#0c6a4c', '#1fa65f', '#3fd47f', '#9df2b6'], azul: ['#1b2768', '#2a47ae', '#3f7fe6', '#6fb0fa', '#b5dcff'], oro: ['#7a3a14', '#b9621a', '#ec971c', '#ffc62f', '#ffe873'], cinta: ['#c08a4e', '#e6c88e', '#fdf4d9', '#fffdf2'] };
  /** el escudo «DEDUCCIÓN» suelto, dibujado en un Lz con su transformación actual (alto ≈ 230 unidades a k = 1) */
  function escudo16(g, o = {}) {
    const P = window.P16, z = o.k == null ? 1 : o.k; g.push(); g.mueve(o.x || 0, o.y || 0); if (o.rot) g.gira(o.rot); g.escala(z * (o.sx || 1), z);
    const F = 'M0,-118 C30,-100 62,-94 98,-96 C104,-20 84,66 0,120 C-84,66 -104,-20 -98,-96 C-62,-94 -30,-100 0,-118 Z', I = 'M0,-92 C26,-78 52,-73 78,-74 C82,-14 64,52 0,94 C-64,52 -82,-14 -78,-74 C-52,-73 -26,-78 0,-92 Z', u = Math.hypot(g.m[0], g.m[1]);
    g.f(F, { c: R16.oro, b: Math.max(2, 13 * u), bd: N16, bw: u > 0.3 ? 2 : 1, dit: 0.2 });
    if (o.dorso) { // visto desde dentro: tablas y correa
      g.f(I, { c: ['#4a2340', '#7a3a45', '#a9553f', '#d07f45', '#eda95c'], b: Math.max(2, 20 * u), v: -0.04, bd: '#7a3a14', dit: 0.3, fn: (X, Y, v) => v - (((X - Math.round(g.m[4])) % Math.max(6, Math.round(30 * u)) + 400) % Math.max(6, Math.round(30 * u)) < 1 ? 0.3 : 0) }); for (const q of [-52, 26]) { g.f(P.tira(P.curva([-70, q], [0, q + 22], [70, q], 8), 9), { c: R16.azul.slice(0, 4), b: Math.max(2, 9 * u), bd: N16 }); for (const w of [-66, 66]) g.f(P.el(w, q, 9), { c: R16.oro.slice(1), esf: true, bd: N16 }); } g.pop(); return; }
    g.f(I, { c: R16.azul, b: Math.max(2, 26 * u), v: -0.06, gan: 0.8, bd: '#7a3a14', dit: 0.4 });
    if (u > 0.1) { g.f('M0,-92 C26,-78 52,-73 78,-74 C82,-14 64,52 0,94 Z', { c: R16.azul.slice(0, 4), b: Math.max(2, 22 * u), v: -0.2, dit: 0.4 }); }
    if (u > 0.16) for (const [a, b] of [[0, -104], [-86, -84], [86, -84], [-84, 6], [84, 6], [-50, 74], [50, 74], [0, 106]]) g.f(P.el(a, b, 7, 7), { c: R16.oro.slice(1), esf: true, bd: u > 0.3 ? '#7a3a14' : null });
    if (!o.cinta && u > 0.05) g.f('M-34,0 L-8,28 L40,-30 L24,-46 L-8,-6 L-20,-18 Z', { c: '#ffffff', bd: '#1b2768' }); // visto bueno
    g.pop();
    if (o.cinta) { const c = o.cinta, q = g.pt((o.x || 0), (o.y || 0) - 6 * z), w = c.w / 2 + 5, h = Math.max(6, (c.tam || 10) * 0.5 + 5), t = g.m; g.m = [1, 0, 0, 1, q[0], q[1]]; const d = o.dobla == null ? 4 : o.dobla; // cinta con el nombre: siempre legible y sin girar
      for (const sx of [-1, 1]) g.f([[sx * (w - 3), -h + d, sx * (w + 11), -h + d + 1, sx * (w + 5), d + 1, sx * (w + 11), h + d + 1, sx * (w - 3), h + d]], { c: R16.cinta.slice(0, 2), b: 2, bd: N16 });
      g.f(P.re(-w, -h, w * 2, h * 2, 2), { c: R16.cinta, b: 2, v: 0.12, bd: N16 }); g.m = t; g.pega(c, q[0] - (c.ax || c.w / 2), q[1] - (c.ay || c.h / 2)); }
  }
  let _l16 = null;
  /** Listo en un Lz nuevo o en el que se le pase (g, con (gx, gy) = pies en píxeles de arte) */
  function pinta16(g, o = {}) {
    const P = window.P16, { el, re, tira, curva } = P, s = (o.s == null ? 1 : o.s) / (o.k || 4), t = o.t || 0, { expr = 'normal', pose = 'reposo', mira = [0, 0], flip = false, dx = 0, dy = 0, sqx = 1, sqy = 1, rot = 0 } = o, bob = o.quieto ? 0 : Math.sin(t * 2.4) * 4, acc = new Set([...(o.modo ? MODOS[o.modo] || [] : []), ...(o.acc || [])]), es = o.escudo || {};
    g.push(); g.mueve(o.gx + dx * s, o.gy + dy * s); if (o.pivote === 'centro') { g.mueve(0, -190 * s); g.gira(rot); g.escala(s * sqx * (flip ? -1 : 1), s * sqy); g.mueve(0, 190); } else { g.gira(rot); g.escala(s * sqx * (flip ? -1 : 1), s * sqy); }
    const fino = Math.max(5.2, 1.05 / s), CY = -126 + bob, BR = ['#aebbe0', '#f4f8ff'], brazoL = (a, b, sx) => { const j = pose === 'manosCadera' && !o.manos, m = [(a[0] + b[0]) / 2 + sx * (j ? 78 : 18), (a[1] + b[1]) / 2 + (j ? -4 : 22)]; g.f(tira(curva(a, m, b, 9), fino), { c: BR, b: 2, bd: N16 }); g.f(el(b[0], b[1], 21, 21), { c: R16.mano, esf: true, bd: N16, dit: 0.1 }); };
    if (!o.sinPiernas) for (const sx of [-1, 1]) { const q = (o.pies && o.pies[sx < 0 ? 0 : 1]) || [sx * 24, 0, 0], [fx, fy, fr = 0] = q, h = [sx * 15, -50 + bob * 0.5]; g.f(tira(curva(h, [(h[0] + fx) / 2 + sx * 6, (h[1] + fy) / 2 + 2], [fx, fy - 10], 6), fino), { c: BR, b: 2, bd: N16 });
      g.push(); g.mueve(fx, fy); g.gira(fr); g.f(re(-24 + sx * 6 * (o.pies ? 1 : 1), -25, 50, 25, 12), { c: R16.zapa, b: Math.max(2, 9 * s), bd: N16, dit: 0.1 }); g.f(re(-23 + sx * 6, -7, 48, 7, 3), { c: '#ffffff' }); g.pop(); }
    const M = o.manos || POSES[pose] || POSES.reposo; let [m0, m1] = [M[0].slice(), M[1].slice()]; if (!o.manos) { if (pose === 'saludo') { m1[0] += Math.sin(t * 9) * 22; m1[1] += Math.cos(t * 9) * 6; } if (pose === 'celebra') { m0[1] += Math.sin(t * 7 - 1) * 8; m1[1] += Math.sin(t * 7 + 1) * 8; } }
    g.push(); g.mueve(0, -78 + bob); // casquillo
    g.f(re(-15, 32, 30, 17, 7), { c: ['#2e2358', '#4a4f80'], b: 2, bd: N16 }); [[-36, -8, 72, 13], [-34, 4, 68, 12], [-36, 15, 72, 12], [-31, 26, 62, 11]].forEach(([a, b, c, d], i) => g.f(re(a, b, c, d, 5), { c: i % 2 ? R16.acero.slice(0, 3) : R16.acero, bd: i ? null : N16, fn: (X, Y, v) => { const u = (X + 0.5 - g.m[4]) / (36 * s) * (Math.abs(rot) > 1.2 ? 0 : 1); return 0.62 - u * 0.5 - (u > 0.7 ? -0.25 : 0) + (i % 2 ? -0.12 : 0.08); } })); g.f(re(-36, -8, 72, 45, 6), { c: 'x', bd: N16, fn: () => null, ...{ c: ['#000000'] } }); g.pop();
    g.push(); g.mueve(0, CY); if (acc.has('escudo') && es.detras) escudo16(g, es); brazoL([-86, -50], m0, -1);
    const B = 'M-36,40 C-40,10 -96,-10 -98,-88 C-100,-150 -52,-190 0,-190 C52,-190 100,-150 98,-88 C96,-10 40,10 36,40 Z', cx = g.pt(0, -88);
    g.f(B, { c: R16.vidrio, esf: [0, -84, 106, 112], v: 0.05, gan: 0.92, bd: N16, bw: s > 0.42 ? 2 : 1, dit: 0.45, fn: (X, Y, v) => { const u = (X - cx[0]) / (100 * s), w = (Y - cx[1]) / (100 * s), r = Math.hypot(u, w); return v + (r > 0.8 && u * 0.7 + w * 0.5 > 0.45 && w < 0.7 ? 0.17 : 0) + (w > 0.55 ? 0.13 : 0) + 0.2 * Math.exp(-((u - 0.06) ** 2 + (w - 0.54) ** 2) * 7); } }); // rebote de luz en el borde de abajo a la derecha
    // filamento: el € verde
    if (o.espalda) { g.push(); g.escala(-1, 1); } const E = (r, c, bd, d = 0) => { const a = [], R = 33; for (let i = 0; i <= 18; i++) { const q = Math.PI * (0.25 + 1.5 * i / 18); a.push([8 + d + Math.cos(q) * R, -34 + d + Math.sin(q) * R]); } const e = Math.max(0.46 / s, r * 0.8), h = Math.max(1.6 / s, 8.5); g.f([...tira(a, r), ...tira([[-40 + d, -34 + d - h], [12 + d, -34 + d - h]], e), ...tira([[-40 + d, -34 + d + h], [6 + d, -34 + d + h]], e)], { c, bd }); };
    for (const q of [[[0, -4], [-8, 36]], [[20, -6], [16, 36]]]) g.f(tira(q, Math.max(1.6, 0.45 / s)), { c: '#1f9d63' });
    if (s < 0.27) E(Math.max(6, 1.02 / s), '#00703c', null); else { E(8, '#0fae5c', '#064a35'); E(2.6, '#e2ffe6', null); }
    if (o.espalda) g.pop();
    g.f(tira(curva([-74, -92], [-74, -142], [-40, -164], 7), Math.max(5, 0.9 / s)), { c: '#ffffff' }); g.f(el(-77, -70, Math.max(5, 0.8 / s)), { c: '#ffffff' }); // brillo de cristal
    if (!o.espalda) {
    // ojos
    const ph = (t + 0.7) % 3.4, parp = ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0, mx = mira[0] * 8, my = mira[1] * 8;
    for (const sx of [-1, 1]) { const X0 = sx * 37, Y0 = -131, arco = expr === 'feliz' || (expr === 'guino' && sx === 1), w = Math.max(4.4, 0.85 / s);
      if (arco) g.f(tira(curva([X0 - 19, Y0 + 7], [X0, Y0 - 24], [X0 + 19, Y0 + 7], 8), w), { c: N16 }); else if (expr === 'esfuerzo') { g.f(tira([[X0 - sx * 16, Y0 - 13], [X0 + sx * 12, Y0], [X0 - sx * 16, Y0 + 12]], w), { c: N16 }); }
      else { const so = expr === 'sorpresa', ry = (so ? 33 : 28) * (1 - 0.88 * parp), rx = so ? 26 : 24; g.f(el(X0, Y0, rx, Math.max(3, ry)), { c: '#ffffff', bd: N16, bw: s > 0.42 ? 2 : 1 }); if (ry > 8) { const pr = so ? 9 : 13; g.f(el(X0 + mx, Y0 + my + 2, pr, pr + 1), { c: N16 }); if (s > 0.4) g.f(el(X0 + mx, Y0 + my + 6, pr * 0.62, pr * 0.5), { c: '#463a7c' }); g.f(el(X0 + mx + 4.5, Y0 + my - 4, Math.max(3.8, 0.62 / s)), { c: '#ffffff' }); }
        if (expr === 'duro') g.f([[X0 - 26, Y0 - (sx < 0 ? 40 : 22), X0 + 26, Y0 - (sx < 0 ? 22 : 40), X0 + 26, Y0 - (sx < 0 ? 12 : 31), X0 - 26, Y0 - (sx < 0 ? 31 : 12)]], { c: N16 }); if (expr === 'preocupado') g.f(tira([[X0 - sx * 18, Y0 - 44], [X0 + sx * 18, Y0 - 36]], w), { c: N16 }); if (so || expr === 'idea') g.f(tira(curva([X0 - 17, Y0 - 39], [X0, Y0 - 50], [X0 + 17, Y0 - 39], 6), w * 0.9), { c: N16 }); } }
    for (const sx of [-1, 1]) g.f(el(sx * 64, -100, 14, 8), { c: '#ff8fa3' });
    // boca
    const by = -96, bw = Math.max(3.6, 0.72 / s);
    if (expr === 'feliz' || expr === 'idea' || expr === 'guino') { g.f(`M-19,${by - 6} Q0,${by + 2} 19,${by - 6} C18,${by + 18} -18,${by + 18} -19,${by - 6} Z`, { c: '#5c1038', bd: N16 }); g.f(el(1, by + 7, 9, 4.6), { c: '#ff6f7d' }); }
    else if (expr === 'sorpresa') g.f(el(0, by + 4, 8.5, 12), { c: '#5c1038', bd: N16 }); else if (expr === 'habla') { const a = 5 + 9 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)); g.f(el(0, by + 3, 12, a), { c: '#5c1038', bd: N16 }); }
    else if (expr === 'esfuerzo') { g.f(re(-19, by - 6, 38, 17, 5), { c: '#ffffff', bd: N16 }); for (const q of [-9, 1, 10]) g.f(tira([[q, by - 5], [q, by + 10]], 0.4 / s), { c: '#8c9bd0' }); }
    else if (expr === 'preocupado') g.f(tira(curva([-14, by + 8], [0, by - 8], [14, by + 8], 7), bw), { c: N16 }); else if (expr === 'duro') g.f(tira([[-13, by + 3], [14, by - 2]], bw), { c: N16 }); else g.f(tira(curva([-14, by], [0, by + 14], [14, by], 7), bw), { c: N16 });
    }
    if (o.gota) for (const [a, b] of [[-104, -170], [106, -150]]) g.f(`M${a},${b - 16 + 10 * o.gota} C${a + 12},${b + 4 + 10 * o.gota} ${a + 8},${b + 14 + 10 * o.gota} ${a},${b + 14 + 10 * o.gota} C${a - 8},${b + 14 + 10 * o.gota} ${a - 12},${b + 4 + 10 * o.gota} ${a},${b - 16 + 10 * o.gota} Z`, { c: '#7fd0fb', bd: N16 });
    const esc = acc.has('escudo') && !es.detras ? { ...es, x: es.x == null ? m1[0] : es.x, y: es.y == null ? m1[1] : es.y } : null, grande = esc && (esc.k == null ? 1 : esc.k) > 0.5; // grande: la mano va por detrás, en la correa; pequeño: se ve la mano que lo sujeta
    if (esc && grande) { brazoL([86, -50], m1, 1); escudo16(g, esc); } else { brazoL([86, -50], m1, 1); if (esc) escudo16(g, { ...esc, y: esc.y - 26 }); }
    g.pop(); g.pop(); return g;
  }
  function pixel16(c, o = {}) {
    if (!window.P16) throw new Error('Listo2D.pixel16 necesita toolkit/escena2d/pixel16_nucleo.js'); if (o.anim) { const a = anim(o.anim, o.animT == null ? (o.t || 0) : o.animT); o = Object.assign({}, o, a.trans, a.pose && !o.fijarPose ? { pose: a.pose } : {}, a.expr && !o.fijarExpr ? { expr: a.expr } : {}, { anim: null }); }
    const k = o.k || 4, s = (o.s == null ? 1 : o.s) / k, W = Math.ceil(820 * s) + 8, H = Math.ceil(760 * s) + 8, mg = o.margen || 1; const w = Math.ceil(W * mg), h = Math.ceil(H * mg); if (!_l16 || _l16.w !== w || _l16.h !== h) _l16 = new window.P16.Lz(w, h); const g = _l16.limpia(), gx = Math.round(w / 2), gy = Math.round(h * 0.66);
    pinta16(g, { ...o, dx: 0, dy: 0, gx, gy }); c.imageSmoothingEnabled = false; if (o.alpha != null) c.globalAlpha = o.alpha; c.drawImage(g.lienzo(), Math.round(o.x + (o.dx || 0) * s * k - gx * k), Math.round(o.y + (o.dy || 0) * s * k - gy * k), w * k, h * k); if (o.alpha != null) c.globalAlpha = 1;
  }

  window.Listo2D = { dibujar, pixel, pixel16, pinta16, escudo16, anim, POSES, ESTILOS: Object.keys(ESTILOS).concat(['pixel', 'pixel16']), MODOS, ACCESORIOS, ANIMACIONES: ['entrada', 'salto', 'giro', 'baile', 'temblor', 'cohete', 'desinfla', 'rebote', 'asoma', 'mirarAtras', 'sellazo', 'brindis', 'asco'] };
})();
