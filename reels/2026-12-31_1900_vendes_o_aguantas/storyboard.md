# Storyboard · «Polémica» #6 · ¿Vendes o aguantas?

**Idea madre.** La bolsa es una montaña rusa de juguete montada en la feria de la misma ciudad del taxi, en Nochevieja. **La altura de la vía ES el índice** (a escala dentro de cada tramo) y **la vía es roja donde baja y verde donde sube**: el decorado es la gráfica. La vagoneta lleva delante, detrás y en el salpicadero un marcador mecánico con TU dinero; las cifras no se cuentan, se ven caer. Una guirnalda de bombillas a la altura exacta de «10.000 €» hace de línea de flotación: se sabe si vas ganando o perdiendo sin sonido.
**Dos viajes.** Viaje 1, 2026 (plaza): caída del 9,6 % y remontada por encima. Viaje 2, 2007 → 2025 (avenida): la misma caída, pero 18 Nocheviejas hasta volver a la guirnalda. El contraste es la polémica.
**Look.** Mundo del taxi (noche azul clara, fachadas con ventanas, campanario, guirnaldas, suelo que refleja), otra atracción: casetas de rayas, carpas, noria, taquilla, letreros de feria de letra egipcia (Alfa Slab One) con bombillas fijas. Subtítulos en **entrada de feria** (crema, borde rojo, taladros), nada que ver con el rótulo del taxi.
**Guion de color.** Azul (noche) · rojo (baja / vendes) · verde (sube / aguantas / Listo) · ámbar (tu dinero) · crema (letreros y entradas).
**Luz.** Las tres luces fijas de `cine_noche.js`. Ninguna bombilla parpadea ni corre. Brillo igualado con `revelado.js`. En los 18 arcos: arcos de tono medio, parecidos al fondo, para que pase forma y no luz (nada de estroboscopio).
**Cámara.** Más vertical y subjetiva que en el taxi: contrapicados, cabina, raíles hacia el suelo, grúas. `camaraSuave` + sacudida solo en golpes.

| # | s | Encuadre | Qué se mueve | Qué hace Listo | Transición (salida) | Sonido |
|---|---|---|---|---|---|---|
| 1 | 0,00–1,33 | **Contrapicado frontal en el precipicio** (gancho: «POLÉMICA #6», «10.000 €» gigante, «EN BOLSA»; colgado de los raíles, el tablón «¿VENDES / O AGUANTAS?») | La vagoneta ya asoma medio cuerpo y sigue venciéndose clac a clac; a 0,85 s cae a plomo y **parte el tablón en dos** (rojo y verde salen cada uno por su lado) | Gorrito de fiesta, agarrado a la barra, ojos como platos; con la caída se le van los pies | La vagoneta se come la cámara | cadena clac-clac-clac, golpe de madera, viento |
| 2 | 1,33–2,13 | **Subjetiva de cabina** | Los raíles se tiran al suelo; en el salpicadero los tambores ruedan de 10.000 hacia abajo | Sus manos redondas en la barra | Curva del valle: latigazo | viento, ruedas, tic-tic del marcador |
| 3 | 2,13–2,80 | **Contrapicado pegado al morro, cámara que huye** | La caída entera detrás; el marcador se clava en 9.036 €, en rojo | Grita con los brazos arriba, el gorrito aguanta por la goma | Aplastón del valle | viento que sube, golpe |
| 4 | 2,80–4,13 | **Medio frontal, horizonte torcido que se endereza** (tarjeta `tension-camera-moves`, dutch-roll) | Frena entre dos flechas: «VENDO» (roja) y «AGUANTO» (verde) saltan con su palabra | Gorrito ladeado, mira a una, mira a la otra | Corte en la segunda mirada | freno, dos golpes de cartel |
| 5 | 4,13–5,20 | **General lateral: la caída es la gráfica** | Letreros «ÍNDICE ESPAÑOL · 26 FEB» arriba y «20 MAR» abajo; la cota baja con él: «−9,6 %» | Baja por la cota como por una barra de bomberos | Aterriza y corta | silbido que baja, golpe |
| 6 | 5,20–6,37 | **Macro de la máquina de entradas** | Salen tres entradas pegadas: SEMANA 1, 2 y 3 | Tira de la ristra a tirones, una por palabra | La última se rasga | trac-trac-trac, rasgón |
| 7 | 6,37–7,40 | **Tres cuartos bajo en el apeadero «SALIDA · VENDO»** | La vagoneta se para; el portillo se abre | Salta al andén con su saco de dinero | Corte en el aterrizaje | freno, muelle |
| 8 | 7,40–8,57 | **Macro del mostrador de la taquilla** | Diez pilas de mil; la décima se va al suelo: «−964 €»; quedan «9.036 €» | Asoma los ojos por detrás del mostrador y ve cómo se le va | Las monedas arrastran la cámara | avalancha de monedas, golpe seco |
| 9 | 8,57–9,67 | **Contrapicado desde el andén, por encima del hombro del que vendió** | La vagoneta sube por la cuesta verde, clac-clac; marcador trasero subiendo | Dos Listos: el del saco mira desde abajo; el otro, agarrado, sube | La cámara sube con él | cadena, engranajes |
| 10 | 9,67–10,77 | **Gran general lateral: la gráfica de 2026 entera** | La vagoneta cruza la guirnalda de «10.000 €»: revienta la cinta, confeti | Brazos en alto al cruzar | Travelling que lo alcanza | cinta, confeti, campanilla |
| 11 | 10,77–12,07 | **Tres cuartos frontal, a la altura del letrero** «28 DIC · 10.563 €» (abajo, «EJEMPLO REAL · SIN COMISIONES») | Marcador en verde, llega y frena | Le caen las **gafas de sol**: «te lo dije» | La vagoneta arranca hacia la cámara | clin, golpe, ding |
| 12 | 12,07–13,33 | **Medio en travelling, a ras de raíl** | Todo pasa volando por detrás | Hace surf de pie en el morro, sobradísimo | Frenazo | viento, música arriba |
| 13–14 ★ | 13,33–20,10 | **PLANO ESTRELLA. Un solo plano secuencia**: primerísimo plano de la cara → hombro y abismo → caída lateral → la cámara va delante de él por el túnel de arcos → 2012 en contrapicado → primer plano de viejecito → grúa hasta ver la avenida entera | Pico de 2007 y **18 arcos**, uno por Nochevieja (2007…2024), con campana y confeti; marcador 10.000 → 3.735 € (2012) → 10.000 (2025); contador «NOCHEVIEJA 1…18»; rampa de velocidad (tarjeta `speed-ramp-freeze`): cae, casi se para en 2012, se dispara, frena en la 18 | Se le resbalan las gafas, «¡ojo!»; grita; se resigna; le va creciendo la **barba blanca**; llega con **bastón**, encorvado | La grúa sube y corta | freno, silencio, viento, 18 campanadas en tres capas, ruedas |
| 15 | 20,10–21,70 | **Contrapicado del martillo de feria** | El disco sube hasta «VALIENTE»… y el cartel da la vuelta: «NO ES LA CLAVE» | Mazazo con todo el cuerpo | El disco se lleva la cámara hacia arriba | mazo, silbido, bong flojo |
| 16 | 21,70–22,50 | **Macro del reloj de la torre** | El minutero gira con él colgando | Colgado del minutero, pataleando | Se suelta y cae | tic-tac, engranaje |
| 17 | 22,50–23,57 | **Picado de la bifurcación** con el tablón «¿CUÁNDO LO NECESITAS?» | Dos vías iguales: «PRONTO» / «DENTRO DE AÑOS» | En la vagoneta, parado en la aguja, se rasca la cabeza | Mira a cámara | aguja que cambia |
| 18 | 23,57–24,37 | **Primerísimo plano, gran angular** | La cámara casi choca con él | Se asoma al objetivo y te señala: «¿tú?» | Se aparta | pop, cristal |
| 19 | 24,37–27,07 | **Los dos pulsadores gigantes**, del mismo tamaño: «1 VENDES» y «2 AGUANTAS» (dos encuadres: frontal bajo → arco lateral en picado) | Los pulsadores se hunden y sueltan confeti | Salta sobre el 1 con «uno» y sobre el 2 con «dos» | Rebota fuera de cuadro | dos muelles, dos golpes |
| 20 | 27,07–28,50 | **Caseta de tiro, desde dentro** | La diana «+ SEGUIR» gira al recibir la bola | Lanza la bola con todo el cuerpo | La bola barre la cámara | bola, diana, premio |
| 21 | 28,50–29,83 | **Teatrillo de guiñol** | Se abre el telón: «EL PRÓXIMO: EL NUEVO SALARIO MÍNIMO» | Tira de la cuerda del telón | El telón se cierra sobre la cámara | anillas, redoble corto |
| 22 | 29,83–30,90 | **Primer plano → vuelve al fotograma 0** | La vagoneta vuelve a trepar clac a clac | Firma: guiño + mano redonda en alto | Bucle con el plano 1 | campanilla, cadena |

**Plano estrella: 13–14 (13,33–20,10 s).** Preparación: la chulería del 12 (surf con gafas) y el frenazo. Remate: la avenida entera con los 18 arcos y las dos puntas a la misma altura, unidas por la guirnalda de «10.000 €».

**Tarjetas de video-shotcraft**: `rhythm/speed-ramp-freeze` (★: reparto no lineal del tiempo; la ventana lenta, en 2012) y `camera/tension-camera-moves` (plano 4: horizonte torcido que se endereza de un golpe; ★ final: la cámara se aleja hasta dejarlo solo al final de su vía).

**Escala real.** Viaje 1: 10.000 € = 14 u de altura; cada euro, 11,5/964 u → 9.036 € queda a 2,5 u y 10.563 € a 20,7 u. Viaje 2: 10.000 € = 19 u, 3.735 € = 3,2 u. Las diez pilas de monedas son diez pilas de 28: se caen 27 (964 €) y queda 1 (36 €). La separación horizontal está ajustada para que la vía sea una vía («recorrido aproximado»).

## Rondas
**Ronda 0 (unas 300 imágenes fijas, plano a plano)**. Cambios sobre la tabla al animar:
- La vía se colorea sola según la pendiente (roja donde baja, verde donde sube) y se corrige para que cada pico y cada valle caigan a la altura exacta de su cierre.
- El tablón del gancho va colgado justo delante de la vagoneta: tapa el marcador en el fotograma 0 (la cifra ya está en el título) y se parte cuando cae.
- Plano 9: el que vendió se veía de espaldas y, al ser de cristal, los ojos parecían mirar a cámara al revés → ahora está de cara, con su saco, y mira de reojo cómo sube el otro.
- Plano estrella: la cámara no podía seguir la caída a plomo sin volcarse ni atravesar los arcos → persecución por encima de la vía y por dentro de los arcos, salida a un lado en 2012 (perfil + cartel «2012 · 3.735 €») y vuelta delante de él; los arcos en pendiente fuerte se inclinan con la vía. El contador va en una capa propia: siempre nítido y delante.
- La grúa final baja la bruma y abre el foco para que se vean a la vez «2007 · 10.000 €», «2012 · 3.735 €» y «OCT 2025 · 10.000 €».

### Ronda 1 (borrador completo a 0,5) — los 5 puntos más flojos
1. **El gancho estaba quieto 0,8 s** (la vagoneta solo se arrastraba) → la cámara entra en arco, la vagoneta cabecea en el borde, el tablón se balancea, cae confeti por los lados y la caída se adelanta a 0,74 s.
2. **El dinero volvía a subir en un corte** (9.12x → 9.641 entre los planos 2 y 3): cada plano medía otra altura → los tres planos de la caída comparten recorrido y el marcador solo baja.
3. **Saltos de luz de hasta 49** (reloj crema, cielo azul oscuro, suelo claro) → cielo algo más claro y una exposición por fotograma (`revelado.js`): 5,2 como máximo.
4. **«−9,6 %» pisaba «26 FEB»**, «Pasó este año» tapaba «20 MAR» y «−964 €» se salía por la derecha → entradas escalonadas, letreros recolocados.
5. **La diana con «+ SEGUIR» se quedaba quieta 0,6 s** con Listo de espaldas → tras el pelotazo se da la vuelta y lo celebra de cara.

### Ronda 2 (borrador completo a 0,5 con el brillo igualado, visto a 15 fotogramas por segundo) — los 5 puntos más flojos
1. **Los letreros «¿VENDES / O AGUANTAS?» salían lavados** (se miran de canto y reflejaban el cielo) → sin reflejo y con el rojo y el verde más hondos; el confeti ya no cruza por delante.
2. **La avenida final se paraba a los 0,8 s** y el viejecito llevaba casi 1 s con el mismo encuadre → la cámara le da la vuelta mientras llega y la grúa no deja de alejarse hasta el corte.
3. **Textos por encima de y = 250** («SALIDA», «TE LLEVAS», «VENDO») → bajados.
4. **El signo menos de «−9,6 %» era un hilo** (glifo fino de la fuente) → dibujado con el mismo grosor que la cifra.
5. **Un subtítulo se colaba 2 fotogramas** («esperó…», 16,5 s) y otro tapaba el marcador en la caída → silencios ajustados.

### Ronda 3 (tramos a 0,5 y los 42 fotogramas de antes y después de cada corte) — los 5 puntos más flojos
1. **«18» y «10.000 €» del viejecito quedaban medio tapados** por el subtítulo → cámara un poco más lejos y más alta en 17,9–19,0 s.
2. **Rótulos que se colaban un fotograma** en el plano vecino (1,30 · 13,30 · 22,47 s) → silencios ajustados.
3. **«+563 €» y «AGUANTO» rozaban el borde derecho** → más pequeños y más centrados.
4. **En la diana, Listo salía cortado** al darse la vuelta → da un paso hacia el centro.
5. **La portada tapaba la cara de Listo** con el título → encuadre nuevo: título arriba, cara entera en medio y las dos opciones abajo, del mismo tamaño.

### Ronda 4 (render completo a 1080x1920 con `--mb 4`, visto fotograma a fotograma en los tramos rápidos y en los cortes)
1. **El fotograma 0 tenía la cara de Listo repetida**: temblaba tan rápido que las 4 submuestras se veían como varios ojos → temblor más corto y más lento, y los dos primeros fotogramas sin desenfoque (son la miniatura).
2. **Los movimientos más rápidos se veían a peldaños** (0–1,3 · 4,5–4,9 · 6,9–7,0 · 14,1–18,2 · 27,4–27,9 · 30,4–30,9 s) → esos tramos, con `--mb 8`.
3. **El contador mezclaba dos números** en algunos arcos → el número cambia en el fotograma exacto.
4. **Cuatro subtítulos entraban un fotograma antes del corte** (8,53 · 12,03 · 23,53 · 27,03 s) → si un rótulo cambia a menos de 0,1 s de un corte, ahora cambia EN el corte.
5. **Listo pasaba por delante del «1» y el «2»** al entrar en el plano de los pulsadores → ahora cae del cielo sobre el 1.
6. **El aplastón sobre el «1» caía a mitad de un fotograma** y se veían dos Listos → ajustado al fotograma. **La portada era más oscura que el vídeo** y daba un parpadeo de 25 puntos en el primer fotograma → igualada (salto < 8).
7. **«ÍNDICE ESPAÑOL · 26 FEB» y «28 DIC» empezaban por encima de y = 250 y «AGUANTO» pasaba de x = 1020** → bajados y centrados (planos 5, 9 y 11 rehechos).
Se rehicieron solo esos fotogramas (`--rango`) y se montó el máster fotograma a fotograma, con una sola codificación.

## Lista final de planos (tal como ha quedado)
| # | s | Plano |
|---|---|---|
| 1 | 0,00–1,33 | Contrapicado en arco: la vagoneta cabecea en el precipicio, cae a los 0,74 s y parte el tablón «¿VENDES / O AGUANTAS?» |
| 2 | 1,33–2,13 | Subjetiva de cabina: los raíles hacia el suelo y el marcador bajando |
| 3 | 2,13–2,80 | Pegado al morro, la cámara huye: Listo grita, aplastón del valle, «9.036 €» |
| 4 | 2,80–4,13 | Medio con el horizonte torcido que se endereza: «VENDO» / «AGUANTO» |
| 5 | 4,13–5,20 | General lateral que cae: la caída es la gráfica («ÍNDICE ESPAÑOL · 26 FEB», «−9,6 %», «20 MAR 2026») |
| 6 | 5,20–6,37 | Macro de la máquina: tres entradas, SEMANA 1, 2 y 3 |
| 7 | 6,37–7,40 | Tres cuartos en el apeadero «SALIDA · VENDO»: salta con su saco |
| 8 | 7,40–8,57 | Mostrador: se va la décima pila, «TE LLEVAS 9.036 €», «−964 €» |
| 9 | 8,57–9,67 | Contrapicado con dos Listos: el que vendió abajo, el que aguantó sube |
| 10 | 9,67–10,77 | Gran general: la vagoneta cruza la guirnalda de los 10.000 € |
| 11 | 10,77–12,07 | «28 DIC · 10.563 €», «+563 €» y las gafas de sol («EJEMPLO REAL · SIN COMISIONES») |
| 12 | 12,07–13,33 | Travelling a ras de raíl: surf |
| 13–14 ★ | 13,33–20,10 | **PLANO ESTRELLA** (plano secuencia): «¡ojo!» (13,33) → «LO MÁS ALTO DE 2007» (13,95) → caída (14,3) → arcos 1–5 (14,5–15,5) → «2012 · 3.735 €» casi parado (15,7–16,15) → arcos 6–17, disparado (16,36–17,73) → arco 18 con «¡dieciocho» (17,93) → «10.000 €» en verde y viejecito (18,65) → grúa: la avenida entera (19,1–20,1) |
| 15 | 20,10–21,70 | Torre de fuerza: «VALIENTE» → «NO ES LA CLAVE» |
| 16 | 21,70–22,50 | Reloj: colgado del minutero |
| 17 | 22,50–23,57 | Picado de la bifurcación: «¿CUÁNDO LO NECESITAS?», «PRONTO» / «DENTRO DE AÑOS» |
| 18 | 23,57–24,37 | Primerísimo plano: «¿tú?» |
| 19 | 24,37–27,07 | Pulsadores «1 VENDES» y «2 AGUANTAS»: frontal bajo (hasta 25,63) → arco en picado |
| 20 | 27,07–28,50 | Caseta de tiro: la diana gira y es «+ SEGUIR» |
| 21 | 28,50–29,83 | Teatrillo: «EL PRÓXIMO: EL NUEVO SALARIO MÍNIMO» |
| 22 | 29,83–30,90 | Firma de Listo y vuelta al fotograma 0 |
