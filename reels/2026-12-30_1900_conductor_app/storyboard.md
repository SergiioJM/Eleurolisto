# Storyboard · «¿Cuánto se lleva…?» #7 · El conductor de la app en Nochevieja

**Idea madre: «LA SUBIDA» ES UN GLOBO.** Un globo aerostático rojo y dorado con «+25 €» levanta del suelo el coche de la app. **La altura es el precio**: la ciudad entera es un plano a escala (56 unidades = 1 €), la calle está en los 15 €, la azotea en los 40 € y el suelo del garaje de la empresa, 15 € por debajo de la calle, en los 0 €. El dinero sube hasta arriba… y acaba en lo más hondo.
**El hilo:** globo entero → HACIENDA pellizca un jirón (9,08 % de la tela) → LA APP pega un bocado (25 %) → el conductor tira de la cuerda y la cuerda, suelta, se enrosca en «0 €» → el resto (65,92 %) revienta en monedas de 10 céntimos (165 = 16,50 €, los 16,48 € redondeados) que caen por delante de todos y entran por la trampilla de la calle al garaje de LA EMPRESA DEL COCHE.
**La idea que lo sube de nivel: EL COLOR ES EL DINERO.** Todo es tiza sobre azul menos el dinero y quien lo toca. Por eso el conductor es el único personaje **sin color**… hasta que Listo le deja una propina: la moneda cae en su mano y se colorea entero. El CTA («¿le dejas propina?») es el final emocional de la historia, no un cartel.
**Y el cierre es literal:** «el dinero detrás de lo que ves»: Listo coge la esquina del plano, lo levanta como una sábana y detrás está el dinero.
**Se entiende sin sonido:** 15 € → 40 € en la regla del edificio · «2,27 €» en la garra · «6,25 €» en los dientes · cuerda «0 €» · dos fichas con el mismo «≈ 5 €» · garaje lleno «16,48 €» · la foto final con los cuatro importes a su altura.
**Look: R11 v2 «el plano que cobra vida» (NUEVO, 2D).** `toolkit/escena2d/planovivo.js`: decorado de tiza con grano y polvo de verdad, oclusión, seis capas en perspectiva, papel fijo. Personajes en color con volumen, sombra rayada a lápiz, contorno azul marino y filo de tiza. Rotulación: Rammetto One (el dinero, letra de globo) y Barlow Condensed (el plano). Placas esmaltadas con el nombre de cada uno.
**Cámara:** única, con inercia y sacudida solo en los golpes; cortes en el fotograma exacto; desenfoque propio por submuestras.

| # | s | Encuadre | Qué se mueve | Qué hace Listo | Salida | Sonido |
|---|---|---|---|---|---|---|
| 1 | 0,00–1,57 | **Seguimiento del despegue**: globo gigante con «15 € → 40 €», banda «¿QUIÉN SE LLEVA LA SUBIDA?», etiqueta #7 | El globo tira, el coche se estira y a los 0,18 s se despega de la calle con golpe de cámara, polvo de tiza y un cono enganchado; la ciudad baja | Pasajero con gorrito, botando de susto en la ventanilla | Corte en movimiento | goma, tirón, muelle, aire |
| 2 | 1,57–2,90 | **Travelling vertical** pegado a la regla del edificio | Pasan 25, 30, 35…, la flecha marca el precio en la regla y el marcador colgado del coche rueda hasta «40 €»; frenazo | Asomado, mide la subida con una cinta métrica que se desenrolla desde la calle | Tirón hacia atrás | un tic por euro, muelle, campanilla |
| 3 | 2,90–3,43 | **General de la ciudad** | La cota 15 → 40 se traza sola («LA SUBIDA»); fuegos de compás; «+25 €» en el globo | Sopla el matasuegras | Corte | tiza, fuegos, campanada |
| 4 | 3,43–4,53 | **Medio del globo** | Llegan los golosos: la garra por la izquierda y la app por detrás, a la derecha | Sentado en la coronilla del globo, mira a uno y a otro | Corte | cable, metal, bote |
| 5 | 4,53–5,33 | **Primerísimo plano** de la ventanilla: el conductor, en tiza | Sube las cejas, mira al globo y sonríe; placa «EL CONDUCTOR» | — | Corte | cristal |
| 6 | 5,33–6,03 | **Primer plano torcido** de la app tras la chimenea | Asoman los ojos, le crecen las ondas de cobertura y se relame; placa «LA APP» | — | Corte | muelle, burbujas |
| 7 | 6,03–6,83 | **Medio** del hombro del globo | La garra pellizca y la tela se estira como chicle | Tira del otro lado con el cuerpo colgando | Corte en el tirón | goma que cruje |
| 8 | 6,83–7,60 | **Macro** y tirón atrás: ¡ñac! | El jirón (9,08 % del globo) se suelta: «2,27 €» | — | Corte | pellizco, rasgón, aire |
| 9 | 7,60–8,00 | **Medio en la cornisa**, con la app cayendo desde arriba | La app aterriza de punta y rebota | Le da el alto… y le hace de trampolín (se aplasta) | Corte | silbido, boing |
| 10 | 8,00–9,03 | **Medio con zoom de choque** | La app abre la bocaza (0,3 s de anticipación) y ¡ñam!: un cuarto de globo (25 %), carrillos llenos y «6,25 €» | Sale despedido dando vueltas | Corte | mordisco en 3 capas, aire |
| 11 | 9,03–10,17 | **Medio del conductor y las cuerdas** | Tira de la cuerda…, el globo se escapa hacia arriba y las cuerdas se quedan flojas. Silencio | — | Zoom | goma, silencio de música |
| 12 | 10,17–11,17 | **Frontal**: la cuerda escribe «0 €» | La cuerda se enrosca sola; el conductor levanta las cejas con media sonrisa | En el techo, con los bolsillos vacíos por fuera | Corte | latigazo, golpe seco |
| 13 | 11,17–12,63 | **General del reloj de fichar** («CONVENIO VTC MADRID») con la **sala de máquinas en sección debajo** | Agujas y engranajes avanzan a golpes de palanca; en el sótano, el conductor va poniendo fichas de «1 h» en una cinta; «9,74 € / HORA»; «SIN PLUS DE NOCHEVIEJA» y «SALVO INCENTIVOS DE SU EMPRESA» quedan fijos en pantalla (12,1 → 13,6 s) mientras el mundo pasa por detrás | Colgado de la palanca: ficha dos veces y sale volando con un tampón | **Sin corte**: latigazo que lo sigue | clac-clonc ×2, barrido |
| 14 | 12,63–14,17 | **Medio de las dos fichas** y, a los 13,60, **primer plano** de «≈ 5 €» = «≈ 5 €» | Cae «NOCHEVIEJA · viaje 40 €», ¡PUM!; con Listo en el aire cae «OTRA NOCHE · viaje 15 €», ¡PUM!; golpe de cámara y las fichas se juntan | Bota sobre el tampón de ficha en ficha y levanta el «=» con «otra» | Corte | dos sellazos, muelles, timbre |
| 15 | 14,17–14,90 | **Medio torcido** del globo herido, a la deriva | La garra y la app vuelven a por más | De pie en el hueco del mordisco, se le ocurre algo: un alfiler | Corte a más cerca | aire que se escapa |
| 16 ★ | 14,90–18,83 | **PLANO ESTRELLA, plano secuencia**: macro del alfiler (en silencio) → reventón a cámara lenta → caída vertical por la ciudad → garaje → la cámara se abre hasta la sección completa | 165 monedas con física y «16,48 €» caen por delante de la garra, de la app y del conductor con la mano tendida, entran por la trampilla (persiana) y llenan el garaje de «LA EMPRESA DEL COCHE»; «CÁLCULO APROXIMADO» cuelga encima del cartel desde los 17,4 s y sigue en la foto final; al abrir, los cuatro importes a su altura (0,9 s) | Pincha, sale volando, cae nadando entre monedas y asoma por el montón | Corte | goma, reventón en 4 capas, viento, persiana, avalancha |
| 17 | 18,83–19,70 | **Primer plano** de la ventanilla | La moneda de la propina cae en la mano y **el conductor se colorea entero** | Se la lanza desde el capó | Corte | moneda, timbre, brillo |
| 18 | 19,70–21,17 | **Medio del coche**, que se inclina a un lado y al otro | Dos globitos: «1 · SÍ» y «2 · NO»; «COMENTA 1 O 2» | Salta al 1 con «uno» y al 2 con «dos» | Corte | boing ×2 |
| 19 | 21,17–22,43 | **El plano entero, con Listo gigante delante** | La hoja se enrolla hacia arriba como una persiana y detrás está el dinero: «+ SEGUIR @eleurolisto», «CADA DÍA A LAS 19:00» | Cuelga de un cordón y con su peso levanta la hoja | Corte | papel, monedas, campanilla |
| 20 | 22,43–23,23 | **Primer plano de Listo** delante del muro de monedas | Le cae una moneda gigante en la mano | Estira la mano y la caza | Corte | moneda |
| 21 | 23,23–24,83 | **General del cierre** y la hoja que cae → bucle | A los 24,03 s suelta el cordón y la hoja cae: lleva dibujado el fotograma 0 y el globo se vuelve a inflar | **Firma**: guiño y mano redonda en alto | El último fotograma es el 0 | papel, golpe, globo que se infla |

**Plano estrella: el 16** (14,90–18,83 s).
**Tarjetas de video-shotcraft:** `rhythm/speed-ramp-freeze` (16: el tiempo de la simulación se remapea, 0,13x mientras se lee la cifra y 1,42x en la caída, con el desenfoque atado a la velocidad) y `transition/page-turn-transitions` (19 y 21: la página es un objeto con canto claro y sombra; aquí se enrolla y vuelve a caer).
**Paneles planos:** ninguno; las fichas (14) son objetos que se estampan.
**Datos en pantalla:** «CONVENIO VTC MADRID», «SIN PLUS DE NOCHEVIEJA», «SALVO INCENTIVOS DE SU EMPRESA» (13–14), «CÁLCULO APROXIMADO» (16).

## Rondas
### Ronda 0 (unas 60 imágenes fijas)
- Primero el mundo de tiza (relleno y línea en lienzos separados para que haya oclusión; grano y polvo solo en la línea) y las hojas de objetos: globo, coche, conductor en sus dos paletas, app, reloj, monedas.
- La física: al principio las monedas se empujaban en el aire y «explotaban» al entrar en el garaje → una moneda en el aire solo choca con lo que ya está posado, y la corrección no añade velocidad.
- El globo entero gira, se infla y se deja estirar; el jirón y el bocado salen por bisección hasta el 9,08 % y el 25,00 % de lo que se ve.

### Ronda 1 (borrador a 0,5) — los 5 puntos más flojos
1. **Lo que se movía con la cámara quieta se veía repetido** (la app botando, la garra) → se compara el principio y el final del obturador y se ponen hasta 34 submuestras.
2. **«un mordisco.» pisaba «6,25 €»** y «en Nochevieja puede costar» tocaba el marcador → encuadres más altos.
3. **La garra tapaba el «+» de «+25 €»** y la app casi no se veía → más abierta, cada uno a su lado.
4. **Listo chocaba con la placa «¿LE DEJAS PROPINA?»** al saltar entre globitos → la placa se va hacia arriba cuando empieza a saltar; ya se ha leído en el plano anterior.
5. **Listo salía por debajo del suelo del garaje** antes de asomar por el montón → recortado al suelo.

### Ronda 2 (borrador con brillo igualado: de 78–116 a 94–106)
1. **«40 €» y «+25 €» se cortaban por el borde de su lienzo** en el globo → lienzo más ancho y letra más pequeña; la banda y la etiqueta, con aire.
2. **El plano del reloj era lo más plano del vídeo** → engranajes que giran con la palanca, y Listo colgado de ella por el lado de fuera.
3. **La exposición teñía de limón el «16,48 €»** al compensar el garaje oscuro → garaje, tierra y coche más claros; la corrección baja del 28 % al 23 % en el peor fotograma.
4. **El globo tenía aristas en los primeros planos** → perfil tres veces más denso.
5. **El gancho estaba clavado** → golpe de cámara en el despegue, polvo y un cono que se va colgando del parachoques.

### Ronda 3 (render completo a 1080x1920, visto a 5 fotogramas por segundo… y descartado)
1. **El bote de la app no se leía**: tres saltos en 0,6 s eran un borrón y Listo quedaba tapado → un solo gag (cae encima de Listo y lo usa de trampolín) y la bocaza abierta se ve 0,3 s antes del bocado.
2. **«16,48 €» seguía tirando a limón** al compensar el brillo → ahora se aclara sumando bruma azul, no multiplicando: el dorado es el mismo en todo el plano.
3. **La foto final llegaba tarde** (0,6 s con los cuatro importes) → la cámara se abre antes: 0,85 s.
4. **Números de la regla asomando** detrás del título del gancho y de «2,27 €» → los que caen debajo de un rótulo no se dibujan. «LA APP» y «TU VIAJE» bajaban de 34 px en los generales → más grandes.
5. **En la cámara lenta el cable de la garra rozaba «16,48 €»**, y «HACIENDA» y «LA APP» quedaban cortados por el borde → cable hacia fuera, garra más adentro y la placa de la app solo en la foto final.
En el sonido: Listo ya no tapa «dos» con el bote y la avalancha baja en cuanto empieza a verse la cifra.

### Ronda 4 (render final, visto a 5 fotogramas por segundo y en los 20 cortes, fotograma anterior y posterior; se rehicieron tres tramos y se empalmaron)
1. **La app asomaba dos fotogramas por debajo de la chimenea** antes de saltar (5,33 s) → recortada a la chimenea.
2. **«¿Y el resto?» y «el dinero detrás» cruzaban un fotograma el corte** (14,90 y 23,23 s) por un redondeo del tiempo → margen de 1 ms.
Control: `revisar.py` todo en VERDE; brillo 91,3–108,1 con salto máximo de 5,2 (el corte de 5,33 s); voz ≥ 13,5 dB sobre música y efectos en todas las palabras; fondo de los huecos, −19,1 dBFS; mezcla transcrita en local (Whisper small): salen todas las palabras.

### Ronda 5 (retoques de la coordinación) — solo 11,17–14,17 y 16,13–19,70 s, empalmados sobre el máster
1. **El reloj y las fichas parecían una diapositiva** → los planos 13 y 14 son ahora un solo movimiento: Listo sale volando de la palanca con un tampón, la cámara lo sigue, sella la primera ficha, la segunda cae mientras él está en el aire, sella la segunda y, de golpe, primer plano de «≈ 5 €» = «≈ 5 €». Debajo del suelo, sala de máquinas en sección: engranajes que avanzan a golpes de palanca y el conductor poniendo fichas de «1 h» en una cinta. «≈» separado del 5.
2. **«SALVO INCENTIVOS DE SU EMPRESA»**: fijo en pantalla y quieto de 12,2 a 13,6 s (1,4 s), a 62 px.
3. **«CÁLCULO APROXIMADO»**: cuelga encima del cartel de la empresa de 17,4 a 18,83 s (1,4 s), a 82 px y a 45 px en la foto final, que ahora se queda quieta 0,9 s (17,91–18,83 s).
4. **«16,48 €»** encogido en el garaje: 90 px de margen o más a cada lado.
5. **Doble contorno** en un fotograma (13,83 s; el mismo fallo, menos visible, en 16,97 s): la sacudida de cámara arrancaba a mitad del obturador → ahora solo puede arrancar en un fotograma nuevo.
Control: empalmes en 11,17 · 14,17 · 16,13 · 19,70 s mirados fotograma a fotograma (saltos de brillo de 1,6 · 5,5 · 0,3 · 0,7); fotograma 0, el mismo; `revisar.py` todo en VERDE; brillo 90,9–107,9 (salto máximo 5,5); voz ≥ 13,5 dB; huecos −19,2 dBFS.
