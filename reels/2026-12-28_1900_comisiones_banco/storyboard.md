# Storyboard · «¿X o la bolsa?» #8 · Las comisiones de tu banco

**Idea madre: LA TUBERÍA.** Un banco visto en corte, como una casa de muñecas: ventanilla arriba, sala de tubos en medio, cámara acorazada abajo y, al lado, el silo de la serie hundido en la tierra. El banco es un PERSONAJE: dos ventanas redondas son los ojos y la persiana de la ventanilla es la boca. Se traga el fajo de Listo… y a Listo con él. Viajamos dentro del tubo, el dinero se queda abajo, Listo gira la válvula y el tubo cambia de destino. A mitad de vídeo se descubre que el silo está hecho de bancos, y al final la máquina se da la vuelta: las monedas caen hacia ti.
**Se entiende sin sonido:** boca que muerde = te cobran · monedas que bajan de Listo al banco = PAGAS · la máquina gira 180° y bajan del banco a Listo = COBRAS (responde a la pregunta del fotograma 0).
**Look: R3 v2 «ilustración en corte con volumen».** 3D real con acabado de lámina antigua: color plano por escalones con grano, contorno de tinta marrón, trama en las sombras, papel fijo y bruma crema en lo lejano (`toolkit/escena3d/tinta.js`, NUEVO). De día: crema, ladrillo, mostaza, menta y tinta; dinero en ámbar, malo en teja, bueno en verde #22C55E. Letra de los rótulos: Alfa Slab One (cartel de banco antiguo).
**Dos relojes:** en el estallido la escena va a media velocidad durante 20 fotogramas mientras la voz calla (`aTau` en `escena.js`, `real` en `sonido.py`).
**Listo:** modelado NUEVO 3D `ilustrado` (tinta, cejas que actúan, brazos de línea) y accesorio NUEVO `hucha` (cerdito genérico, engorda y pone caras).
**Luz:** una sola luz fija, arriba a la izquierda. Nada parpadea; brillo igualado por fotograma (`revelado.js`).
**Subtítulos:** etiqueta de papel crema con filo de tinta y sombra maciza (y ≈ 1330–1450), 2–4 palabras, activa en teja; callan cuando el texto ya está en el decorado; en el plano 19 van arriba para no pisar «PAGO / NO PAGO».

| # | s | Encuadre | Qué se mueve | Qué hace Listo | Transición (salida) | Sonido |
|---|---|---|---|---|---|---|
| 1 | 0,00–1,43 | **Medio frontal** de la ventanilla-cara (gancho encima: etiqueta #8, «TU BANCO TE COBRA HASTA 240 € AL AÑO»; en el mostrador, «¿PAGAS… O COBRAS?») | La persiana acaba de morder el fajo; muerde dos veces más y la cámara da un paso adelante en cada mordisco; a la cuarta se lo traga entero | Tira del fajo con los pies clavados en el mostrador, cada vez más cerca… y entra detrás, de cabeza | La boca se cierra y sonríe: caída siguiendo el tubo | mordisco metálico ×3, papel, persiana, «glup» |
| 2 | 1,43–2,90 | **Grúa que cae: general en corte** (ventanilla → «TU BANCO» → sala de tubos → cámara acorazada) | Se descubre la casa de muñecas entera; las cápsulas «20 €» bajan por el tubo de cristal | Va encerrado en una cápsula | La cámara entra en el tubo horizontal | succión, viento, traqueteo |
| 3 | 2,90–4,20 | **Macro con seguimiento lateral** de la cápsula | A cada placa le cae un tampón: «NÓMINA ✗ · RECIBOS ✗ · TARJETA ✗» | Tumbado dentro de la cápsula, manos en el cristal; mira cada sellazo y se encoge | La cápsula cae por el codo | tres sellazos |
| 4 | 4,20–5,00 | **Medio en contrapicado** | El tubo escupe la cápsula y monedas | Sale dando vueltas y se abraza a UNA moneda («TU dinero») | Corte con la lluvia | «plop», monedas |
| 5 | 5,00–6,07 | **General de la cámara acorazada** | Llueven monedas; los tambores pasan AÑO 1 → 10 | Nada entre monedas, cada vez más arriba | Zoom de choque | lluvia de monedas, tambores |
| 6 | 6,07–7,47 | **Macro del marcador** | Se clava en 2.400 € | Asoma en primerísimo plano, manos a la cabeza | Corte en el golpe de la puerta | hueco de música, golpe, campana |
| 7 | 7,47–8,27 | **Frontal de la puerta redonda** | Portazo; la rueda gira sola; cae «NO VUELVEN» | Corre a por su dinero, se come el portazo y sale rebotado hacia la cámara | Corte | portazo, cerrojo |
| 8 | 8,27–9,00 | **Medio de la válvula** | La flecha pasa de «TU BANCO» a «LA BOLSA» | Se cuelga de la rueda y da la vuelta entera con ella | El tubo sale disparado | chirrido, «clac» |
| 9 | 9,00–9,87 | **Travelling con la cabeza del tubo** (tarjeta `line-carry-transition`) | El tubo se construye solo por la tierra y por la calle, a la velocidad de la cámara, y se enchufa en el silo «ÍNDICE ESPAÑOL · 35 EMPRESAS» | Va montado de pie en la cabeza del tubo, como en una tabla | La cámara baja al silo | barrido, aros que encajan |
| 10 | 9,87–10,50 | **Seguimiento vertical dentro del silo**, abriéndose | 2017…2022: el nivel real sube con cada aportación y baja en 2018, 2020 y 2022 (cartel rojo); arriba espera la marca de lo que pusiste | Surfea sobre una moneda; se tambalea en cada bajada | El estirón | monedas, muelle en las bajadas |
| 11 | 10,50–12,40 | **Cohete hasta la calle → general del silo entero** | En 2023 el nivel rebasa el aro rojo «PUSISTE 2.400 €», clavado a su altura real; 2024 y 2025 lo sacan de la tierra; «≈ 5.400 €» («2016–2025 · CON DIVIDENDOS · CÁLCULO APROXIMADO») quieta 1,37 s, con la marca debajo | Despegue y celebración encima del dinero | Corte | timbre al rebasar la marca, hueco de música, golpe |
| 12 | 12,40–12,90 | **Primer plano** | «≈ 5.400 €» cuelga del aro con cadenas; el cristal cruje: la grieta baja y se ramifica | Agarrado al borde del silo; mira la grieta, mira a cámara | La grieta revienta | crujidos |
| 13 ★ | 12,90–17,13 | **PLANO ESTRELLA. Plano secuencia en órbita** (tarjeta `popup-book-rise`): general del estallido a cámara lenta → medio de los 4 pisos de arriba → contrapicado de los 10 → silencio → los bancos | El cristal revienta y queda flotando; el dinero se separa en DIEZ pisos con su cartel «1 €» («CASI 4 DE CADA 10 €»), que giran a contrapelo como las ruedas de una caja fuerte; 4 suben; silencio… y con «¡son bancos!» los 4 se despliegan como un recortable: fachada que se levanta, columnas de monedas, frontón, puerta-boca y ojos de ventana que acaban mirándote | Sale por los aires, flota a cámara lenta, cae girando y rebota en el tejado del primer banco | Corte en el rebote | cristal en 4 capas, casi silencio, cuatro golpes de cartón |
| 14 | 17,13–18,90 | **La máquina que gira 180°** (la cámara baja con ella) | Arriba Listo y su hucha, abajo el banco: las monedas caen al banco, «PAGAS». Media vuelta en un gesto: el banco arriba, «COBRAS» | Arriba pierde (hucha flaca, del susto); abajo cobra: gafas de sol y hucha gorda | Corte al ojo | monedas, engranaje, golpe |
| 15 | 18,90–19,53 | **Macro de un ojo** («Ojo:») | En la pupila, una flecha roja que cae | La pupila se dilata | La cámara entra en la pupila | «pop» |
| 16 | 19,53–20,90 | **Cenital en caída** por dentro del silo | El suelo de monedas se hunde; «2020: −12,7 %» | Cae de espaldas, brazos arriba | Golpe abajo | silbido que baja, monedas |
| 17 | 20,90–22,40 | **Contrapicado desde el fondo** | Baja con cadenas «NADA GARANTIZADO» | Aterriza, mira arriba, se tapa; coscorrón | Se abre una ventana | cadenas, golpe seco |
| 18 | 22,40–23,93 | **General corto, dolly de entrada**: la ventanilla amable (ojos que sonríen) | Se abren los postigos; «CUENTAS A» cae en el toldo y debajo salta «0 €», con los ojos enteros por encima; placa «CUENTA DE PAGO BÁSICA: MÁX. 3 €/MES» | Entra patinando con la hucha y saluda | Barrido | muelle, timbre |
| 19 | 23,93–24,90 | **Travelling lateral** pegado al mostrador | Dos timbres gigantes: «1 · PAGO» y «2 · NO PAGO» | Asoma detrás del 1 (preocupado) y luego del 2 (contento) | Corte hacia atrás | latigazo |
| 20 | 24,90–26,03 y 26,03–27,20 | **General frontal** y, en el salto, **contrapicado** junto al 2 | Los timbres se hunden y vibran; «COMENTA 1 O 2» | Salta al 1 con «uno» y, con voltereta, al 2 con «dos» | Corte | ¡ding! ¡ding! |
| 21 | 27,20–28,50 | **Medio** | La persiana baja con «+ SEGUIR» pintado en las lamas | Se cuelga de la cuerda, da un tirón y sube con ella | Corte | persiana, golpe |
| 22 | 28,50–30,13 | **Tres cuartos bajo** | La funda resbala y descubre el coche; «EL PRÓXIMO: ¿TU COCHE NUEVO… O LA BOLSA?» | Tira de la funda con los pies clavados y sale de espaldas con ella | Corte | tela, muelle |
| 23 | 30,13–31,13 | **Firma → vuelve al fotograma 0** | El banco abre la boca delante de un fajo nuevo… ¡ñam! | Guiño y mano redonda en alto; vuelve a acercar el fajo | Bucle con el plano 1 | campanilla, persiana |

**Plano estrella: el 13**, con su preparación (12: la grieta) y su remate (14: los bancos te pagan a ti).
**Tarjetas de video-shotcraft:** `transition/line-carry-transition` (plano 9: la cabeza del tubo clavada en el mismo punto de la pantalla mientras el mundo pasa; una sola vez en todo el reel) y `ui-entrance/paper-craft-moves` · estilo B *popup-book-rise* (plano 13: cada fachada se levanta desde su base, se pasa a 95° y vuelve a 90°, con 7 fotogramas entre una y otra).
**Escala real:** el nivel del silo es proporcional a los euros de cada fin de año (243 · 525 · 690 · 1.065 · 1.153 · 1.531 · 1.738 · 2.502 · 3.267 · 5.381); en 2018, 2020 y 2022 sube con las 12 aportaciones de 20 € y baja hasta el valor real de cierre.

## Rondas
### Ronda 0 (unas 120 imágenes fijas)
- La tinta funcionó a la primera: contorno por identificador de pieza + profundidad + normales, sin parpadeo. No hizo falta cambiar de técnica.
- El suelo de la tierra tapaba el foso del silo desde arriba, el euro de las monedas salía girado y el techo dejaba el vestíbulo a oscuras → huecos abiertos al cielo, textura corregida y estructura que no proyecta sombra.
- «¿PAGAS… O COBRAS?» nació como adorno del mostrador y acabó siendo el hilo: lo contesta la máquina del plano 14.

### Ronda 1 (borrador completo a 0,5) — los 5 puntos más flojos
1. **Las esquirlas tapaban los diez pisos** y las monedas parecían fideos → el cristal se abre como un telón a los lados de la cámara y los pisos son pilas ordenadas.
2. **El plano estrella repetía encuadre 1,8 s** → cuatro encuadres dentro de la misma toma (general, medio de los 4, contrapicado de los 10, bancos), con balanceo y pisos que giran a contrapelo.
3. **«≈ 5.400 €» duraba 0,6 s y no contrastaba** con el oro → placa de tinta detrás, años más rápidos y 1 s de lectura.
4. **Listo tapaba «1 PAGO» y «2 NO PAGO»** → número en la cúpula del timbre, rótulo en el mostrador y segundo tiro de cámara en el salto.
5. **La cámara del gancho estaba quieta** → un paso adelante en cada mordisco.

### Ronda 2 (borrador completo a 0,5 con brillo igualado: de 125–190 a 150–170, salto máximo 2)
1. **El estallido se comía la palabra «casi»** → silencio más largo en la voz y cámara lenta: ahora revienta justo en el hueco.
2. **Listo parpadeaba** en el estallido, en el ojo y en la firma → parpadeos movidos de sitio.
3. **Subtítulos encima de rótulos o de Listo** (válvula, silo, ventanilla) → fuera los que repetían el decorado.
4. **El título proyectaba sombra** sobre el primer «1 €» → rótulos sin sombra.
5. **«vuelven», «ellos» y «nada»** quedaban a menos de 10 dB de los golpes → golpes más secos y +2,5 dB en esos finales.

### Ronda 3 (render completo a 1080x1920 con `--mb 4`: todo en VERDE… y descartado) — los 5 puntos más flojos
1. **Doble exposición.** Con contornos de tinta, 4 submuestras se ven como 4 dibujos superpuestos en todo lo rápido (cápsula, tubo, saltos). `revisar.py` no lo detecta → desenfoque propio dentro del motor: obturador corto (90°) y de 4 a 14 submuestras por fotograma según los píxeles que se mueve lo visible (`C.recorrido`, `escena.html?mov=1`). Los cortes no mezclan planos.
2. **El título tapaba el primer «1 €»** de los cuatro en pleno plano estrella → cámara más alta y más lejos: se leen los diez.
3. **El fajo salía gris** (en sombra) en el fotograma 0 → los billetes reciben más luz.
4. **Textos cortados**: «PAGAS… O COBRAS?» en la firma, rótulos a medias detrás de la válvula, la cara del banco en «PAGAS» → reencuadrados o quitados.
5. **La voltereta giraba sobre los pies** y Listo desaparecía detrás del «2»; además tapaba «COMENTA 1 O 2» → gira sobre su centro y el cartel entra cuando ha aterrizado.

### Ronda 4 (render bueno, visto a 4 fotogramas por segundo y en todos los cortes)
1. Listo se salía por la derecha al final de «2.400 €» y en el portazo → recolocado.
2. El subtítulo «En la última década» pisaba el cartel del año → carteles más altos y encuadre de entrada más bajo.
3. Listo rozaba el borde izquierdo en la ventanilla amable → más adentro.
Se rehicieron solo esos tres tramos (6,07–8,27 · 9,87–11,73 · 22,40–23,93 s) y se empalmaron en el máster.

### Ronda 5 (revisión de la coordinación) — solo los planos afectados, sobre el máster
1. **Fotograma 0 doble** (es la miniatura) → los dos primeros van sin desenfoque y el tercero con medio obturador: se entra sin salto (brillo 158,4 · 158,6 · 158,8 · 158,9).
2. **Rótulo del gancho**: 14 px de aire entre «Tu banco te cobra hasta» y «240 €», la línea pasa de 58 a 66 px y el banco baja en cuadro, así que no toca ni las cejas; se va con el tirón de cámara (1,30–1,50 s), antes de pisar los ojos.
3. **Silo**: el golpe se adelanta a «más de cinco mil» (11,07 s) y la cifra aguanta 1,37 s en el mismo sitio, más 0,5 s colgada del aro; marca física «PUSISTE 2.400 €» a su altura real (44,6 %), que el nivel rebasa en 2023 y se queda a la vista. Los años de 2016 a 2022 van algo más deprisa.
4. **Ventanilla 0 €**: ojos más altos y «CUENTAS A» dentro del toldo.
5. **Portada**: fuera «@eleurolisto», que caía sobre el cartel (`"marca": false` en portada.json).
Fallo propio cazado al empalmar: el rótulo viejo reaparecía del fotograma 54 al 58 → tramo ampliado hasta el 60.
Tramos rehechos: 0–2,00 · 9,87–12,90 · 22,40–23,93 · 30,33–31,13 s (el último, para que el bucle encaje con el nuevo encuadre del fotograma 0).
