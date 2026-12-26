# Storyboard · «Lo que se queda Hacienda» #9 · La herencia de un piso

**Idea madre: EL EDIFICIO ES LA PÁGINA.** Un bloque de pisos en sección cuyas plantas son las viñetas de una página de tebeo: los forjados son las calles blancas entre viñetas, cada piso lleva su cartela («1.º TU MADRE», «2.º TU TÍA», «3.º TU HERMANO») y la cámara se mueve por la página como un ascensor. En la azotea hay una grúa y de ella cuelga el villano de la serie: la **garra roja de HACIENDA**, con dos tornillos por ojos (la ranura hace de ceja). Baja por el hueco de la escalera, llama a las puertas y se lleva lo que puede.
**El hilo:** el piso que te cae del cielo en el fotograma 0 es una viñeta entera que se encaja en el edificio; la garra la arranca de la página en el plano estrella; y en el último fotograma se la lleva otra vez hacia arriba… de donde vuelve a caer (bucle).
**Se entiende sin sonido:** el piso cae con su cartel «200.000 €» · puerta de la madre → la garra rebusca bajo el felpudo y se queda con «0 €» · puerta de la tía → arranca el piso, lo sacude y en el hueco cae «44.430 €» · las persianas cuentan 6 meses y el «SE VENDE» cría telarañas · el cartel del hermano pasa de «44.430 €» a «≈ 0 €» con las campanadas.
**Respeto:** nada de muerte: puertas, placas, felpudos, muebles y un gato con muy mala leche.
**Look: R9 v2 «el edificio es la página» (NUEVO, 2D).** Canvas 2D con tinta de grosor variable (más gorda en el lado de la sombra, afilada en los extremos), color ligeramente fuera de registro, trama de puntos en las sombras, papel fijo y luz siempre de arriba a la izquierda. Tres o cuatro capas de profundidad: cielo y ciudad sin línea negra, edificio, personajes y primer término en silueta. `toolkit/escena2d/tinta2d.js` y `garra2d.js` (NUEVOS, reutilizables). Rotulación: Lilita One; cartelas: Baloo 2.
**Guion de color:** cielo de tarde de diciembre, azul verdoso a melocotón, FIJO · madre: mostaza y verde botella · tía: fucsia, palmeras y leopardo · hermano: azul petróleo y naranja · escalera: crema con zócalo verde · garra roja · dinero ámbar · Listo verde.
**Cámara:** una sola cámara (x, y, zoom, giro) con inercia y sacudida solo en los golpes; cortes en el fotograma exacto. **Desenfoque propio** por submuestras según lo que se mueve la imagen (nada de doble contorno); fotogramas 0 y 1, limpios.
**Subtítulos:** cartela de narrador (papel amarillo, tinta) en y ≈ 1330–1440, 2–4 palabras; callan cuando el texto ya está en el decorado.

| # | s | Encuadre | Qué se mueve | Qué hace Listo | Transición (salida) | Sonido |
|---|---|---|---|---|---|---|
| 1 | 0,00–0,80 | **Seguimiento en caída**: el piso de la tía, entero, cae del cielo llenando el cuadro (gancho: etiqueta #9, «HEREDAS UN PISO: 200.000 €»; en el rótulo del tejado, «¿DE TU MADRE O DE TU TÍA?») | Muebles, gato, lámpara y jaula flotan ingrávidos; nubes y líneas suben; al final sube también el edificio por detrás | Flota agarrado a la lámpara de araña, pataleando | El piso se encaja: ¡CLONC! | silbido que baja, viento, timbre de la jaula |
| 2 | 0,80–2,27 | **General del edificio** (grúa hacia atrás en el golpe) y **acercamiento al balcón** (1,50) | El edificio se aplasta y rebota, polvo, el rótulo sale volando, los muebles caen uno a uno; cuelga la etiqueta «200.000 €» | Cae de culo en el sofá; aparece de un salto en el balcón con la llave | Latigazo hacia abajo | golpe en 5 capas, muelles |
| 3 | 2,27–3,23 | **Medio** del rellano del 1.º: puerta «TU MADRE», felpudo «HOLA» | La cámara frena con rebote | Baja montado en la barandilla, salta, se aplasta y señala la puerta | Corte en movimiento | barrido, rotulador, muelle |
| 4 | 3,23–4,07 | **Macro** de la placa de leopardo «TU TÍA» y el timbre | El timbre se hunde dos veces y vibra: ¡DING! ¡DONG! | **Primer plano**: llama y se le tuerce la cara | Corte en el timbrazo | timbre, campana |
| 5 | 4,07–4,90 | **Contrapicado** por el hueco de la escalera | La garra cae hacia cámara, llena el cuadro y frena en seco | Abajo del todo, manos arriba | Corte con zoom | cable, metal, frenazo |
| 6 | 4,90–5,90 | **Contrapicado corto y torcido**: la garra hace de BALANZA con dos llaveros | En «no es lo mismo» el de la tía se hunde y el de la madre sube; un tornillo se aburre y el otro se enfada | — | Barrido | metal, «clonc» |
| 7 | 5,90–6,70 | **Travelling a pie de calle**: azulejo «SEVILLA», naranjo en primer término | La garra camina de puntillas por la acera; cae una naranja | Saluda y se come la naranja con la cabeza | Corte | pasitos, naranja |
| 8 | 6,70–7,83 | **Medio corto** de la puerta de la madre, con empuje final | Toc, toc con un dedo de hierro; la puerta se abre; la garra se agacha y tira del felpudo, que se estira | Abre desde dentro, guiño, y se aparta a mirar | Silencio de música | nudillo en madera, cerrojo, tirón |
| 9 | 7,83–9,13 | **Primer plano de la garra** | El felpudo sale volando y se le queda de babero: por detrás pone **«0 €»**; flamea, baja una araña y cría telaraña | Aterriza en el felpudo y le caen las gafas de sol | La garra se larga hacia arriba | «plof», muelle, tictac |
| 10 | 9,13–10,03 | **Seguimiento vertical** del 1.º al 2.º y **general corto** al morder | La garra sube por el hueco, cruza y clava los dedos en la cornisa | Protege la puerta de la tía con los brazos abiertos, temblando | El mordisco | cable, crujido |
| 11 ★ | 10,03–12,77 | **PLANO ESTRELLA, plano secuencia**: general → el piso sale hacia cámara como un cajón y sube → zoom de choque al hueco (10,97) → general con lluvia (11,77) | La viñeta se rasga (¡RAAAS!), se ve la caja, el papel roto y los cables; el edificio cojea; la garra la sacude y los muebles resbalan; **«44.430 €»** cae a plomo en el hueco y se queda de puntal; llueven monedas y billetes con física, por detrás de la cifra y por la calle | Colgado del balcón del piso arrancado; se suelta, da una voltereta y acaba sentado encima de la cifra, manos a la cabeza | Corte | rasgón + 4 capas, hueco de música, golpe en 7 capas, monedas |
| 12 | 12,77–14,00 | **Medio a dos** y **plano corto** cuando gira la placa | Un dedo de hierro manda a paseo el ladrillo (casi le da a la cámara) y la lámpara; la placa gira: «HACIENDA» → **«SOLO DINERO»**. Detrás, la puerta de la tía da al cielo | Ofrece un ladrillo, ofrece la lámpara… manos a la cabeza | Corte | golpes, lamas, clac |
| 13 | 14,00–14,90 | **Fachada**, subiendo en zigzag hasta el general | Seis persianas caen: MES 1 … MES 6; arriba, «PLAZO: 6 MESES» | Trepa de alféizar en alféizar huyendo; la última lo aplasta | Corte | seis persianazos |
| 14 | 14,90–15,43 | **Medio**: cartel «SE VENDE · PISO · 200.000 €» en el balcón | Le crecen telarañas, baja la araña; la garra le enseña el reloj | Dormido encima del cartel (Zzz) | Corte a más cerca | tictac |
| 15 | 15,43–16,40 | **Primer plano** de Listo dormido, la araña y el reloj | El reloj da el toque en «vender» | Se despierta de un bote | La cámara sale disparada hacia arriba | timbrazo, muelle |
| 16 | 16,40–17,23 | **Medio** del rellano del 3.º: puerta «TU HERMANO», reloj a las doce menos nada | La garra, con gorrito de cotillón, hace cola; en la puerta, el cartel mecánico «HOY · 44.430 €» | Entra rodando y enseña las uvas | Corte | matasuegras, tictac |
| 17 | 17,23–18,70 | **General de dos plantas** (3.º y 2.º, una encima de otra) | Cae otro «44.430 €» idéntico en el piso del hermano (chafa el sofá) y un «=» se clava entre los dos | Sentado en la cifra de abajo, sostiene el «=» y no se lo cree | Corte | el mismo golpe otra vez, «=» |
| 18 | 18,70–20,57 | **Tablón de la comunidad**: seguimiento hacia abajo y zoom con el sello | El bando «ANDALUCÍA 2027 · HERENCIA ENTRE HERMANOS · −99 %» se desenrolla; sello «APROBADO · 22·DIC·2026» (al lado, «SE BUSCA»: el gato) | Lo desenrolla colgado del rollo, se cae… y vuelve del cielo montado en el tampón | Tres viñetas tapan la página | papel, sellazo |
| 19 | 20,57–21,33 | **Tres viñetas en diagonal** (tarjeta *comic-panel-split*): reloj que da las doce «1 DE ENERO» · garra con la uva · Listo | Entran una a una, cada una con su golpe | **Primer plano** con los mofletes llenos de uvas | Corte | campanadas |
| 20 | 21,33–23,60 | **Macro del cartel** y, con el cambio, **general corto de la puerta** (22,57) | Las lamas giran: «HOY · 44.430 €» → **«DESDE ENERO · ≈ 0 €»**; serpentinas; a la garra se le caen los párpados y el gorrito y se queda con una uva | Sube de un salto a colgar «SI ERA SU CASA», cae y brinda con la copa | Corte | lamas, campanada, timbre, matasuegras |
| 21 | 23,60–24,93 | **Macro del portero automático**: del 1 al 2 de un latigazo | «¿JUSTO…» / «…O INJUSTO?» sobre cada timbre | De pie en el 1, voltereta al 2 y brazos cruzados | Corte | latigazo |
| 22 | 24,93–26,37 | **General del portero**, inclinado a un lado y al otro | Los timbres se hunden; cae la tarjeta «COMENTA 1 O 2» | Salta al 1 con «uno» y al 2 con «dos», guiño | Corte | ¡ding! ¡dong! |
| 23 | 26,37–27,03 | **Medio de los buzones** | La puertecita sale de un golpe y salta «+ SEGUIR» | Sale del buzón con un muelle, sujetando el cartel | Corte en movimiento | cerrojo, muelle |
| 24 | 27,03–28,70 | **Medio que se abre a tirones** | La garra tira de la carta y se despliega en tres: «EL PRÓXIMO:» → «EL SALARIO» → «MÍNIMO», cada pliegue con su palabra | Cuelga de la carta y con su peso la va abriendo | Corte | papel ×2, golpe |
| 25 | 28,70–29,23 | **Medio dentro del piso** | El piso cuelga de la garra en el cielo; «+ SEGUIR @eleurolisto» | **Firma**: guiño y mano redonda en alto | La garra tira | campanilla |
| 26 | 29,23–29,87 | **Seguimiento hacia arriba** → bucle | La garra lanza el piso, lo suelta y se va; los muebles vuelven a flotar y el título cae en su sitio | Otra vez flotando, agarrado a la lámpara | El último fotograma es el 0 | tirón, cable |

**Plano estrella: el 11** (10,03–12,77 s).
**Tarjetas de video-shotcraft:** `rhythm/panel-grid-moves` · estilo C *comic-panel-split* (plano 19: tres viñetas inclinadas con ranura de papel, el mismo instante desde tres sitios, cada una con su golpe y su empuje) y `camera/crash-zoom-punch`, versión de parada en seco (plano 11: 0,17 s hasta «44.430 €» y sacudida que se apaga).
**Paneles planos:** solo el bando del tablón (18). Todo lo demás es decorado.
**Datos en pantalla:** «LOS HIJOS RESTAN HASTA 1.000.000 €» (9), «SOBRINO O SOBRINA · CÁLCULO APROXIMADO» (11), «PLAZO: 6 MESES» (13), «ANDALUCÍA 2027 · HERENCIA ENTRE HERMANOS · −99 %» y «APROBADO 22·DIC·2026» (18), «1 DE ENERO» (19), «SI ERA SU CASA» (20). Lo de Madrid (≈ 23.760 €) se queda en el texto: en pantalla estorbaba.

## Rondas
### Ronda 0 (unas 40 imágenes fijas)
- Primero el motor de tinta (contorno en polígono, media luna de sombra, trama y color fuera de registro) y la garra; después los decorados. Con el edificio entero en pantalla se vio que la idea de «la página» funcionaba sola.
- El rellano era estrecho (los rótulos se cortaban con el tabique) y el papel pintado se salía de su viñeta → rellano más ancho y cada planta recortada a su marco.
- «¿DE TU MADRE O DE TU TÍA?» iba a ser un subtítulo: pasó a ser el rótulo del tejado del piso que cae.

### Ronda 1 (borrador a 0,5) — los 5 puntos más flojos
1. **«44.430 €» se perdía en el hueco** y las monedas le tapaban la mitad de abajo → letra estirada como un puntal, y el dinero en dos lluvias: una por detrás de la cifra y otra por la calle.
2. **El tablón esperaba a la voz 1,1 s** (panel vacío) → el bando lo desenrolla Listo con su peso, se cae y vuelve con el sello.
3. **La carta del cierre estaba quieta 1,5 s** → se despliega en tres tirones, uno por palabra.
4. **«SE VENDE» repetía encuadre 1,5 s** → corte a primer plano en «siga».
5. **El cable de la garra cruzaba «44.430 €» y «≈ 0 €»**, y el naranjo tapaba «SEVILLA» → la garra pasa por detrás del cartel y el árbol se aparta.

### Ronda 2 (borrador con brillo igualado: de 130–187 a 148–168)
1. **El hueco necesitaba tanta ganancia que quemaba los blancos** → ladrillo más claro; Sevilla y el portero, con otra pared: ahora la corrección no pasa del ±15 %.
2. **«HOY · 44.430 €» era un cartel sobre naranja liso** → Listo sube a colgar «SI ERA SU CASA»; la puerta gana bombillas, pegatinas y mirilla.
3. **Los planos 5 y 6 eran el mismo encuadre** → el 6, torcido y más cerca, con la garra haciendo de balanza.
4. **Subtítulos encima del decorado** («no es lo mismo» sobre el llavero, «siga sin vender» sobre «SE VENDE», «Pero Andalucía» sobre «−99 %») → recolocados o fuera, que el decorado ya lo dice.
5. **Las submuestras se contaban** en los saltos de las persianas y en las viñetas → de 14 a 34 por fotograma.

### Ronda 3 (render completo a 1080x1920, visto a 4 fotogramas por segundo, en todos los cortes y, a tamaño completo, en los movimientos rápidos… y descartado)
1. **Doble exposición** en 8,07 s (Listo saltando al felpudo) y 20,20 s (la voltereta con el tampón): la cámara iba quieta y el motor ponía pocas submuestras → ahora compara en pequeño el principio y el final del obturador y elige solo entre 4 y 30.
2. **Dos Listos a la vez** de 1,30 a 1,55 s (en el sofá y cayendo al balcón) → el sofá lo lanza por el techo y cae al balcón.
3. **Listo colgado, fuera de la zona útil** en pleno plano estrella → la cámara se va a la derecha y se abre un poco.
4. **Rótulos cortados**: «HACIEND» en el primer plano de «SE VENDE» y la caja de «HOY · 44.430 €» → reencuadrados.
5. **Subtítulos que cruzaban un corte** (4,90 y 17,23 s) → se cortan en el fotograma del corte. El «≈» de la fuente era fino y se solapaba → dibujado a mano.
Y en el sonido: guitarra una octava arriba (se confundía con el contrabajo) y nada suena en el hueco de antes de «cuarenta y cuatro mil».

### Ronda 4 (render final, visto a 5 fotogramas por segundo; se rehicieron tres tramos y se empalmaron)
1. «SE VENDE» quedaba a 16 px del borde en el primer plano → más aire (15,43–16,40 s).
2. Listo se metía en la columna de botones en «SOLO DINERO» → la cámara se acerca menos (13,47–14,00 s).
3. «¡DING!» pegado al borde derecho → más adentro (3,23–4,07 s).
Control: `revisar.py` todo en VERDE; brillo 148,9–168,5 con salto máximo 5,2 (el golpe del 0,8 s); mezcla transcrita en local con Whisper: se entienden todas las palabras del guion.
Lo que `revisar.py` no mide: «44.430 €» está 0,8 s en primer plano y luego 0,9 s más en el general, con un movimiento de cámara en medio; y en «cambios fuertes» cuenta también el movimiento continuo de cámara, no solo los cortes.

### Ronda 5 (retoques de la coordinación) — solo los tramos afectados, sobre el máster
1. **«siga sin vender.»** pisaba el borde del cartel y el reloj → arriba a la izquierda, en el cristal vacío (15,43–16,40 s).
2. **Trocitos de ropa tendida, antena y depósito** asomando bajo «200.000 €» → la azotea va vacía mientras está el título (0,33–1,80 s; el depósito también pasaba borroso por abajo a los 0,47 s). Los trastos siguen en los demás planos.
3. **Fondo demasiado alto**: la mediana de los huecos sin voz pasa de −15,9 a −19,8 dBFS (música −5,2 dB, relleno −2,5 dB, lluvia de monedas y tictac 4 dB menos todavía); golpes principales y campanadas, igual; «que» y «si» suben unos 3 dB.
4. **Portada**: fuera el cable, que cruzaba por detrás del título y de la píldora; comprobada a 360 px.
Empalmes: 0,33 · 1,80 · 3,23 · 4,07 · 13,47 · 14,00 · 15,43 · 16,40 s, mirados a tamaño completo; brillo sin saltos nuevos (máximo 5,2). `revisar.py`, todo en VERDE.
