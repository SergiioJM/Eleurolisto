# Storyboard · «¿Cuánto se lleva…?» #8 · La pastelería de tu roscón de Reyes

**Idea madre: EL ROSCÓN ES UN PLANETA (Y UN TIOVIVO).** Todo lo que viene con un roscón ya es de papel: la blonda, la bandeja dorada, la corona de cartón, la caja con su cordel. Así que el mundo entero es un libro desplegable, y en el centro hay **un único roscón gigante** que gira. Encima del borde, de pie, viven los que lo hacen: los ingredientes, Hacienda, el local, la luz y el horno, y quien lo amasa. Cada uno tiene su porción **a escala real de ángulo** y, cuando le toca, la bandeja gira hasta dejarlo arriba y se la lleva.
**Lo que se destapa es la cuenta.** Debajo de cada trozo, la blonda lleva impreso el dueño y el importe, sobre cartulina de su color. Según desaparece el roscón aparece el gráfico: al final la bandeja entera es la cuenta y solo queda un trozo de roscón de verdad.
**El hilo: el haba.** Listo sale del roscón en el fotograma 0 como si fuera la figurita, con la corona de cartón. En el giro, el trozo de 8 € (que es un abanico de papel plisado) se va cerrando mes a mes hasta 24° = 2 €… y debajo aparece el haba. Y a quien le toca el haba, paga.
**La luz eres tú**: cuando la voz dice «la luz», el decorado enrosca a Listo (que es una bombilla) en la farola.
**Se entiende sin sonido**: «30 €» en el roscón → dos bandejas iguales, una con el trocito (8 €) y otra con el trozo enorme (20 €) → cada dueño arranca lo suyo y deja escrito cuánto → queda un trozo: «8 €» → el abanico se cierra con los 12 meses: «2 €» y el haba.
**Look: R10 v2 «el roscón desplegable» (NUEVO, 2D).** `toolkit/escena2d/papel2d.js`: cada pieza es una cartulina recortada con canto blanco, grosor, fibra, tijera imperfecta y sombra que depende de su altura (contacto + penumbra); luz fija arriba a la izquierda aunque la pieza gire; pliegues con perspectiva (libro desplegable), pan de oro, washi y celofán. Articulaciones con encuadernadores dorados. Listo `papel2` (capas). Rotulación: Caprasimo (las cifras, letra de pastelería) y Gabarito (rótulos).
**Color:** cielo de papel ciruela por capas, turquesa en lo que es «de la pastelería», oro en bandeja, corona y estrellas, crema en blonda y letras; el naranja tostado del roscón solo lo tiene el roscón.
**Cámara:** una sola (x, y, zoom, giro) con inercia; 4 capas de paralaje (cielo, nubes con estrellas colgadas, acción, marco de teatrillo desenfocado). Desenfoque propio por submuestras; fotogramas 0 y 1, limpios.
**Ángulos (a escala, se comprueban con código):** ingredientes 65,8° · Hacienda 32,8° · local 61,1° · quien lo amasa 106,6° · pastelería 93,8° (360°). Gancho: 96° (8 €) y 240° (20 €). Giro: 24° (2 €). **Medidos sobre los polígonos dibujados** (`window.ANGULOS()`): 65,82 · 32,89 · 61,10 · 106,58 · 93,76 (suma 360,1) · 96,02 · 240,03 · 24,00.

| # | s | Encuadre | Qué se mueve | Qué hace Listo | Salida | Sonido |
|---|---|---|---|---|---|---|
| 1 | 0,00–1,20 | **General del roscón** (gancho: etiqueta #8, «TU ROSCÓN: 30 €» gigante y, en el rótulo, «¿CUÁNTO GANA LA PASTELERÍA? 8 € o 20 €») | El cuchillo de cartulina acaba de caer: ¡CHAC! El roscón se abre en dos, saltan azúcar y guindas, tiembla la cámara; a los 0,84 s el cuchillo sale disparado | Salta del agujero con la corona puesta, como la figurita, y mira irse el cuchillo | Corte en movimiento | golpe en 4 capas, muelle, azúcar, metal |
| 2 | 1,20–2,03 | **Ras de mesa**: el roscón es una montaña de cartulinas con azúcar | La banderita «30 €» se clava con «treinta» y se cimbrea | La planta como un alpinista, a los dos lados | Corte | palillo, muelle |
| 3 | 2,03–3,27 | **Medio frontal**: la pastelería se levanta de la página (libro desplegable) | Fachada, rótulo «¿CUÁNTO GANA?» y toldo se despliegan; los ojos de buey miran a un lado y al otro | Se asoma por la puerta y se encoge de hombros | Corte | cartón ×2, popup |
| 4 | 3,27–3,95 | **Medio** de la bandeja pequeña: el trocito de 8 € (96°) | Cae el trozo; alrededor, el hueco vacío de la blonda | Cae encima; le sabe a poco | Latigazo en diagonal | golpe flojo |
| 5 | 3,95–4,83 | **General de las dos bandejas**, iguales: 8 € contra 20 € (240°) | El trozo enorme cae y hace saltar la bandeja pequeña | Voltereta de una a otra y celebra encima del grande | Corte | golpe gordo |
| 6 ★ | 4,83–6,50 | **PLANO ESTRELLA (4,83–14,90), plano secuencia**: general del planeta girando → **medio** de los ingredientes | La bandeja frena; huevo, harina, mantequilla y guinda aprietan los dientes; ¡RAS! con «cinco»: «5,50 €» | Corta por la línea con unas tijeras más grandes que él | El planeta gira | tijeras ×3, rasgado |
| 7 ★ | 6,50–8,07 | **Medio cerrado, con caída vertical**: la garra de HACIENDA | Baja colgada de una cadeneta de papel, abre las uñas y arranca con «lleva»: «2,73 €» | En jarras; la ve caer; sale colgado del trozo, pataleando | El planeta gira | cadeneta, zarpazo, silbido |
| 8 ★ | 8,07–10,37 | **Seguimiento** por la acera del borde: EL LOCAL → LA LUZ → EL HORNO | Cada uno se despliega con su palabra; el horno abre la bocaza y se traga el trozo con «otro»: «5,09 €» | Cae enroscándose en la farola: la luz es él | El planeta gira | tres desplegados, rosca, bocado |
| 9 ★ | 10,37–12,87 | **Plano corto** de los brazos amasando → tirón atrás con «grande» → **medio** de los dos obradores con el trozo a hombros, como un paso | El trozo más grande (106,6°) sale con «es»: «8,88 €» | Cae del cielo y baila encima del trozo | El planeta gira y la cámara se abre | masa, rasgado grande |
| 10 ★ | 12,87–14,90 | **Cenital general**: la bandeja es la cuenta y queda un trozo. 0,2 s de silencio. Con «ocho» cae la cifra y el trozo bota | «LE QUEDAN A LA PASTELERÍA: 8 € · ANTES DE IMPUESTOS» · «CÁLCULO APROXIMADO» | Llega volando y lo celebra | Corte | silencio, golpe en 4 capas, brillo |
| 11 | 14,90–15,50 | **Primerísimo plano** por una mirilla recortada en tres cartulinas | La mirilla y los ojos se abren de par en par con «¡ojo!» | Solo se le ven los ojos | Corte | desgarro, muelle |
| 12 | 15,50–18,17 | **Medio de la rueda de los meses** y empujón a primer plano con «cada» | Un clic por mes, de ENE a DIC; el trozo, plisado como un abanico, se va cerrando y descubre «EN REYES 8 €»; «TU ROSCÓN 30 €» se da la vuelta: «DE CADA 30 €»; salen la barra, el cruasán, el café… | Corre encima de la rueda, cada vez con menos ganas | Corte | 11 pliegues que suben |
| 13 | 18,17–19,57 | **Macro del abanico** (silencio) → **medio**: último pliegue (24°) y «2 €»; debajo, **el haba** | «MEDIA DEL AÑO: LE QUEDAN 2 €», «DE CADA 30 €» | Tiembla; se le cae la corona a los ojos | Corte | silencio, pliegue, golpe seco, bocina |
| 14 | 19,57–20,60 | **Medio** de la caja 1, «PASTELERÍA»: «¿TÚ?» | La caja se monta sola y se ata el lazo | La cierra de un salto | Corte | cartón ×2 |
| 15 | 20,60–21,23 | **Medio** de la caja 2, «SÚPER», con ventana de celofán | Se monta igual | Se asoma por detrás | Corte | cartón, celofán |
| 16 | 21,23–22,53 | **General de las dos cajas**: «COMENTA 1 o 2» | Las cajas se hunden con «uno» y con «dos» | Salta a la 1, voltereta y a la 2; guiño | Corte | golpes ×2 |
| 17 | 22,53–23,10 | **Medio de la pestaña «TIRA»** | Sale «+ SEGUIR» de la ranura y cae «@eleurolisto» | Tira de la pestaña con todo el cuerpo | Corte | roce de cartón, clac |
| 18 | 23,10–24,67 | **General de la página**: la mancuerna se despliega | «EL PRÓXIMO: EL GIMNASIO DE TU PROPÓSITO» | Con cinta en la frente, la levanta a pulso con «gimnasio» | Corte | página, goma, metal |
| 19 | 24,67–25,37 | **Primer plano** de Listo | «+ SEGUIR @eleurolisto» | **Firma**: guiño y mano redonda en alto | Corte | campanita |
| 20 | 25,37–25,97 | **General del roscón entero** → bucle | Los rótulos vuelven a su sitio y el cuchillo cae: el fotograma siguiente es el 0 | — | El último fotograma es el anterior al golpe | silbido, metal |

**Plano estrella: 6–10** (4,83–14,90 s, 10 s sin un corte): plano secuencia sin un solo corte. El roscón gira como un tiovivo, cuatro dueños le arrancan su porción a escala y lo que queda escrito debajo es la cuenta.
**Tarjetas de video-shotcraft:** `ui-entrance/paper-craft-moves` · B *popup-book-rise* (planos 3, 8, 14, 15 y 18: las piezas se levantan por su base, se pasan un poco y vuelven, y la sombra se queda en la página) y `data/ring-diagram-annotation-reveal` (plano 10: el anillo del que salen las etiquetas, aquí destapadas por el propio roscón).
**Paneles planos:** ninguno; todo es objeto.
**Datos en pantalla:** 30 € · 5,50 € · 2,73 € · 5,09 € · 8,88 € · 8 € «antes de impuestos» · 2 € «media del año, de cada 30 €» · «CÁLCULO APROXIMADO» (10, 1,7 s; 12–13, 3,5 s).

## Rondas
### Ronda 0 (unas 90 imágenes fijas)
- Primero el motor de papel (fibra, canto, grosor y sombra por altura) y Listo `papel2`; después el roscón, la garra y los personajes. La sombra y el grosor se desplazan en coordenadas de pantalla: el roscón gira 360° y la luz no se mueve.
- El roscón parecía una rosca lisa → cinco capas con borde irregular, brillos de huevo, terrones de azúcar y fruta que ningún corte atraviesa.

### Ronda 1 (borrador a 0,5) — los 5 puntos más flojos
1. **El gancho se quedaba quieto de 0,4 a 1,2 s** → el cuchillo toma impulso y sale disparado, y Listo lo sigue con la mirada.
2. **La cifra llegaba con la cámara en marcha** (5,50 €, 2,73 € y 2 €) → la cámara se abre antes y ya está quieta cuando se arranca el trozo.
3. **El plano de «¡ojo!» era casi todo verde claro** y el brillo saltaba 56 puntos → Listo mira por una mirilla recortada.
4. **El trozo a hombros y la rueda de los meses aguantaban demasiado tiempo la misma composición** → los obradores lo mecen como un paso; la rueda da un empujón con «cada» y el centro se da la vuelta.
5. **Cierre con el mismo cielo cuatro veces** → la página de la pestaña es frambuesa y la de la mancuerna, turquesa.

### Ronda 2 (borrador con sonido, brillo igualado de 93–140 a 111–124)
1. **«¿Tú,» era un subtítulo enano** → título «¿TÚ?».
2. **Guindas y azúcar por delante de las cifras** → caen por detrás de las tarjetas, y las del gancho, por detrás de Listo.
3. **La foto final era estática** → con «ocho» bota el trozo, se mecen las tarjetas y salta azúcar.
4. **Listo cortado por el borde con las tijeras** y separado de la farola → reencuadrado y bien enroscado.
5. **El «clonc» tapaba «dos»** (7 dB) → golpes 50 ms antes de la palabra y más bajos.

### Ronda 3 (primeros tramos del render final, descartados)
1. **«20 €» se leía 0,4 s y «5,09 €», 0,35 s** → pausas de la voz más largas ahí (y algo más cortas después de «8 €» y al final): 25,97 s en total.
2. **«TU ROSCÓN», en el centro, bajaba de 34 px** en los generales → el centro crece cuando la cámara se aleja; «HARINA», más grande.
3. **Codos recortados** de Listo en jarras y «¿CUÁNTO GANA?» pegado a los bordes al entrar → corregidos.
4. **«CÁLCULO APROXIMADO» estaba 1,7 s** → vuelve a salir en los planos 12 y 13 (3,5 s).

### Ronda 4 (render completo a 1080x1920, visto a 12–15 fotogramas por segundo… y descartado)
1. **La luz respiraba** al empezar cuatro planos (la ganancia que iguala el brillo cambiaba un 20 % en seis fotogramas; en «¡ojo!», con fondo liso, se notaba) → ganancia en línea recta dentro de cada plano (`toolkit/escena2d/rampa.py`).
2. **Doble exposición** en 9,6 s: la cámara arrancaba a mitad del obturador → arranca en un fotograma exacto.
3. **Azúcar por delante** de «20 €», «EL TROZO MÁS GRANDE» y del «30 €» del centro → por detrás de todo lo que se lee.
4. **La corona de Listo pisaba «PASTELERÍA»** en «COMENTA 1 o 2» y en «2 €» iba pegado al borde → recolocado.
