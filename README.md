# Copito Adventure

Esqueleto de metroidvania para navegador, creado con HTML, CSS y JavaScript sin dependencias.

## Jugar en local

Desde la carpeta del proyecto:

```powershell
py -m http.server 8000
```

Abre `http://localhost:8000`.

Para trabajar antes del 24 de diciembre sin que aparezca el bloqueo, abre:

```text
http://localhost:8000/?unlock=1
```

Para probar Copito con sus nuevas animaciones y ver los sprites estáticos de
Julián y la gata sin cambiar la escena pública:

```text
http://localhost:8000/?unlock=1&debugSprites=1
```

El bloqueo sigue activo en GitHub Pages y en cualquier enlace normal. El parámetro `unlock=1` lo omite. Pulsa **F2** en la pantalla de fecha o el título para entrar directamente en modo desarrollador con guardado independiente; vuelve a pulsar F2 para abrir la consola.

## Controles

- `A` / `D` o flechas: mover
- `W`, `Espacio` o flecha arriba: saltar
- `J`: atacar
- `K`: dash (después de conseguir el orbe)
- `P` o `Escape`: pausar

En móviles y tablets se muestran controles táctiles.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube esta carpeta.
2. En GitHub, abre **Settings > Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige la rama principal y la carpeta `/ (root)`.
5. Guarda. GitHub Pages publicará el juego en unos minutos.

No necesitas compilar nada: GitHub Pages puede servir estos archivos directamente.

## Dónde extender el juego

- `src/game.js`: física, cámara, estados, enemigos y nivel.
- `styles.css`: presentación y controles táctiles.
- `index.html`: estructura de la página.

El proyecto incluye una habitación horizontal, cámara, plataformas, salto, ataque, enemigo, vida, checkpoint, orbe de habilidad y guardado local. Es una base para reemplazar los gráficos geométricos por sprites y añadir nuevas zonas.

El juego permanece bloqueado hasta el 24 de diciembre de 2026. Desde esa fecha se habilita automáticamente en el navegador.

## Integración de campus

La rama local `feature/integracion-campus` incluye los mapas de entrega como
datos Tiled ortogonales. Ágora es el nivel inicial jugable nuevo; B21, B20,
B14, Coliseo y B16 se cargan mediante el cargador común cuando sus portales
están habilitados.

B19 está conectado al permiso del profesor del Bloque 16; Intercampus es opcional.

## Ágora V2

- Ágora es el nivel inicial jugable.
- Las colisiones se cargan desde `src/assets/maps/agora/agora.tmj`.
- El piso 1 utiliza el mapa de subsuelo, taller y depósito oriental.
- El piso 2 contiene pasarelas, plaza, taller de Julián y accesos elevados.
- El piso 3 contiene azotea, jardín, huerta y mirador.
- La mochila y el mapa El Volador se adquieren al iniciar Ágora.
- El dash se adquiere al activar el checkpoint `cp_dash`.
- Suga se desbloquea en `cp_suga`.

## Controles y acciones

- `A`, `D` o flechas: mover.
- `W`, `Espacio` o flecha arriba: saltar.
- `J`: atacar.
- `X`: pedrada (gadget equipado; `Y` para Algodón).
- `K`: dash.
- `P` o `Escape`: abrir el menú.
- `M`: abrir el mapa El Volador.
- Enter, E o J: avanzar diálogos.

En móviles están disponibles los controles táctiles debajo del canvas.

## Guardado

La partida usa `localStorage` con la clave `copito-adventure-save-v1`.

`Guardar partida` conserva posición, checkpoint, vida, orbe, dash, enemigo,
hint de Suga y progreso del área activa. Recargar sin guardar vuelve al último
guardado manual.

La clave antigua se conserva y admite migración. Una nueva partida reinicia el
progreso y comienza en Ágora.

## Mapas y niveles incluidos

- Ágora V2: nivel inicial activo.
- Bloque 21 V2: jugable, con wrap horizontal.
- Bloque 20: jugable.
- Bloque 14: jugable.
- Coliseo: jugable.
- Bloque 16: jugable hasta el permiso del B19.
- Intercampus: nivel opcional jugable.
- Bloque 19: cuatro pisos, azotea, combate final y dos desenlaces.

## Ejecución local

Desde la raíz del proyecto:

```powershell
py -m http.server 8000
```

URL de prueba desbloqueada:

```text
http://localhost:8000/?unlock=1
```

Modo visual de sprites:

```text
http://localhost:8000/?unlock=1&debugSprites=1
```

El bloqueo normal permanece activo hasta el 24 de diciembre de 2026.

## Bloque 21 V2 — integración jugable

- Tras desbloquear la comida de Ágora, pulsa **E** en la salida al B21.
- Acércate a la cápsula del tiempo en manufactura y termina el diálogo de Copito con Misky para rescatar a Misky y Algodón. Misky es el ratón principal: WASD, J (ataque), K (dash), F (Suga). Algodón es el compañero que se separa con R: flechas, U (ataque), L (dash), O (Suga). Al reunirlos, Misky conserva el control. Cada ratón tiene su propio botón de Suga y puede luchar o invocarla sin cambiar la cámara.
- R reúne o separa a los ratones (deben estar juntos para reunirse); C alterna el seguimiento de cámara; T alterna Copito / ratones cerca de cualquier checkpoint accesible, tras rescatarlos una sola vez; en el interior del B16 alterna Misty / ratones. Comparten cinco corazones y un periodo de invulnerabilidad tras el golpe. Solo recibe el retroceso el ratón golpeado; ambos muestran la misma barra de vida. Cualquiera puede registrar un checkpoint y curarse con Suga en cualquier checkpoint accesible; ambos recuperan vida. Suga comparte su cooldown de ataque de 10 s. Una caída o agotar la vida devuelve al equipo al checkpoint.
- Placas de prensa y electrónica: cada ratón debe sostener su placa correspondiente durante 0,4 s. Los flags se guardan; la llave aparece habilitada después de resolver ambos circuitos.
- E en la salida con la llave abre el Bloque 20. Se mantiene el equipo entre B21 y B20.
- Q activa/desactiva el olfato de Copito en tierra: WASD/flechas recorren la cámara; el personaje y la simulación quedan inmóviles. Resalta objetos de progresión y salidas habilitadas. M muestra el mapa de bloques visitados, desbloqueados y bloqueados.
- Se conserva la velocidad reducida de Copito (240 px/s y dash de 707,2 px/s); la duración del dash del perro pasa a 0,42 s para atravesar la brecha obligatoria de Ágora. Los ratones conservan 0,30 s; Misty usa 0,42 s. Desde el rescate, el dash de cada compañero es permanente y se restaura también en guardados antiguos. Copito conserva su propio desbloqueo por orbe.
- Pruebas: `node tests/agora_regression.mjs`, `node tests/support_regression.mjs`, `node tests/b21_regression.mjs`, `node tests/mice_combat_regression.mjs`. Las pruebas simulan entradas y posiciones en puntos del mapa; no sustituyen una partida completa manual.

## Bloque 20 — guía de juego

- El pasillo inferior es seguro y el nivel no tiene enemigos. No hay recorrido circular aquí.
- El checkpoint de comercio está a x=4784 (42,5 % del mapa), en el piso inferior. Allí T cambia Copito / ratones (si ya fueron rescatados), R reúne o divide, F y O permiten invocar a Suga para curar al equipo. Suga puede curar en todos los checkpoints desde su desbloqueo.
- Julián está en comercio, x=5584 (planta baja). E abre la tienda y actualiza el mapa gratis. Sus cinco gadgets tienen los precios del catálogo: doble salto 30, dash largo 45, adhesión 35, pedrada 25 y barrera 50. Se compran una vez; se puede equipar uno para todo el equipo desde la mochila I (dos tras hablar con Julián al final del Coliseo). B activa la barrera (también botón rápido). No se requiere ninguna compra para progresar. X (Y para Algodón) con el morral de pedradas equipado lanza una piedra visible en la misma plataforma, hasta 150 px, con recarga compartida de 2 segundos. J/U sigue siendo el ataque normal y la garra de Misty abre cajas y dispositivos. Cada gadget tiene un efecto visual diferenciado.
- El piso superior se bajó a y=1120, con pasarela continua unidireccional. Las escaleras oeste, central (al lado de la tienda, hacia la derecha) y este tienen peldaños de 32 px y plataformas solapadas. En la escalera derecha (x≈10400), salta hacia la izquierda, luego camina hacia la derecha. La manilla lila XKHC está en x=10992; E para recogerla y desbloquear B14. Alcides está en el extremo contrario (x=272). Catorce Alcidesbot patrullan el piso 2, vuelven tras 18 s si ningún jugador está cerca. Los maceta usan un látigo de raíz de hasta 4 s y 360 px, que atrapa al animal alcanzado y lo arrastra hacia el robot con enredaderas; al llegar sigue preso hasta usar un ataque cuerpo a cuerpo o dash.
- Tras recogerla, mantén S (o flecha abajo en Algodón) para atravesar el piso superior y bajar. En el piso inferior, salida B14 x=11088, pulsa E con el equipo reunido. Regreso a B21 por x=112.
- Se conserva el personaje/equipo seleccionado entre todos los niveles y al cargar. En B14 también se puede cambiar en cualquier checkpoint accesible; consulta la guía de B14 más abajo.
- [Mapa guía completo de B20 (con ampliación de las escaleras orientales)](docs/Bloque20_guia.svg).
- Verificación específica: `node tests/b20_regression.mjs`.

- Regresión del selector global: `node tests/global_mouse_roster_regression.mjs` (todos los checkpoints de los mapas cargables, conservación del equipo y reanudación de partidas).

## Bloque 14, Coliseo y Bloque 16 — continuidad jugable

### Bloque 14
- [Mapa de los cuatro pisos y la ruta de rescate](docs/Bloque14_guia.svg). Los tres pisos inferiores son anillos horizontales; al cruzar el borde izquierdo/derecho se conserva la altura. El cuarto piso son dos salas aisladas, sin wrap.
- Las pasarelas principales están a y=3456, 2656 y 1728; las salas a y=800. Las escaleras tienen peldaños unidireccionales de hasta 64 px de diferencia, subibles con el salto normal. En el piso 1, busca la escalera al este (x≈6112), sube hacia la izquierda. En el piso 2, sube por el oeste (x≈864), hacia la derecha. En el piso 3, la escalera de x≈640 sube hacia la arena izquierda; la de x≈7008 sube hacia la sala de la caja, a la izquierda.
- Derrota los 12 robots únicos de la arena. No reaparecen al morir, salir o recargar la partida. Pulsa E al lado de Misty (x=2992) para rescatarla. Checkpoint de rescate x=2944, habilitado al limpiar la arena. V selecciona Misty o vuelve a Copito en cualquier checkpoint accesible; T selecciona los ratones. Misty usa J para garra, K para dash, F para Suga, y comparte la vida del equipo.
- Baja con S desde la arena al piso 3 y cruza hacia la escalera de la derecha. En la caja fuerte (x=6960, y=800), da 3 golpes cercanos de garra con Misty: ni Copito, ni los ratones, ni Suga ni la pedrada pueden romperla. Pulsa E para recoger la mochila de Xamantha y desbloquear Coliseo y B16. Activa el último checkpoint a la derecha.
- Regresa al primer piso: salidas a B20 (x=112), B16 (x=560) o Coliseo (x=7472). Pulsa E con el equipo reunido.

### Coliseo
- Evento opcional: después de la pista del Bloque 14, Suga y Copito recomiendan el Coliseo. Al entrar y caminar unos cinco pasos (120 px desde la entrada), se activa automáticamente la escena de risa con los cinco animales y el corte «Muy lejos de aquí» de Julián y Xamantha. Al final del Coliseo (x=2048) Julián mejora la mochila de Copito con un segundo bolsillo y actualiza el mapa; los portales cercanos permiten elegir Intercampus o Bloque 16. Los guardados anteriores que ya recibieron el bolsillo conservan la mejora sin duplicarla. Ahora I permite equipar dos gadgets simultáneamente; retira uno antes de equipar un tercero. El mapa no ocupa bolsillo.
- Salida izquierda a B14, derecha a B16. Puedes llegar a B16 directamente desde B14 si ya tienes la pista.

### Bloque 16
- [Mapa de los tres circuitos mágicos](docs/Bloque16_guia.svg). Copito espera en el vestíbulo; T activa los ratones y V activa Misty en el checkpoint x=592. Dentro, T/V permiten alternar entre ellos en checkpoints sin introducir a Copito en los laboratorios.
- En orden, pisos 2, 3 y 4: separa a los ratones (R), coloca a Algodón en el sol (flechas) y a Misky en la luna (WASD) durante 1,25 s. Las cuatro cámaras dejan de disparar. Reúne el equipo cerca del checkpoint, selecciona Misty con V y da dos garras J al robot de alarma de fantasía. Los estados se guardan. Repite con los tres circuitos.
- Tras los tres circuitos, entra en el archivo de la cuarta planta con Misty o los ratones. El profesor cierra las puertas: 14 puntos de vida, reactivos ficticios lanzados en arco y cámaras que apuntan a la posición de cada mascota de exactamente 2 s antes del disparo, con aviso previo. Si pierdes, vuelves al checkpoint exterior (x=1104, y=832) sin perder los circuitos.
- Vence al profesor y obtén los permisos (E, x=624 del piso 4); baja hacia el vestíbulo, reúne el equipo y pulsa E en x=368 para volver a Copito. B19 queda desbloqueado y puedes continuar a ese bloque. Puedes volver a B14 o Coliseo.
- Validación por simulación de entradas en tests/b14_b16_regression.mjs: escaleras sin gadgets, wrap por piso, persistencia de arena/objetos, bloqueos por personaje, recompensa/slots, tres puzles, permisos y regreso. Incluye posicionamientos de prueba para aislar cada mecánica; queda pendiente una partida manual completa y el contenido de diálogos, cinemáticas y arte definitivo.

- Estética de laboratorio acristalado, metal gris y mobiliario científico; cada uno de los tres circuitos tiene cuatro cámaras láser desactivables por las placas (mantenerlas 1,25 s), dos Alcidesbot láser custodiando el objetivo de Misty y patrullas adicionales.

### Historia e Intercampus
- El prólogo muestra a Xamantha acariciando a Copito; al despertar aparece su recuerdo. Los diálogos previos al Bloque 21 y posteriores al mismo se activan una vez, antes de sus transiciones. En el rescate de Misty se ve un flashback de Xamantha con 12 fotogramas originales: cuatro caminando con bata, cuatro para detenerse y dejar su mochila lila, y cuatro caminando con ropa casual. La secuencia continua dura 9,35 s y los diálogos cambian automáticamente; la mochila permanece en el suelo durante el cambio de ropa y la salida. Las poses, atlas, anclajes y tiempos están en `src/data/xamanthaAnimations.json`; la mochila usa el mismo sprite en la cinemática, caja fuerte e inventario.
- Intercampus se desbloquea con Julián al final del Coliseo; no es necesario completarlo para visitar Bloque 16 por la ruta directa. Es una estación de 3456 px con 13 robots y tres checkpoints.
- En el checkpoint del circuito, selecciona a Copito y pulsa Q junto al rastro. Con T selecciona los ratones, coloca a Algodón y Misky sobre ambas placas durante medio segundo. Reúnelos junto al checkpoint, cambia a Misty con V, da tres golpes J al contenedor y pulsa E junto a Nachito. La carta y el peluche quedan en la mochila.
- Todas las pistas, la mejora de mochila, los estados del circuito y las escenas completadas se guardan. Para revisar automáticamente la ruta y las regresiones: `for f in tests/*regression.mjs; do node "$f" || exit 1; done`.


### Alcidesbot láser
- Los Alcidesbot ópticos usan los cuatro cuadros de `alcidesbot_laser_attack.png`. Su alcance de adquisición es de 240 px: fijan el blanco, muestran una línea amarilla discontinua durante 0,75 s y disparan un rayo rosa de 0,24 s. Después se recuperan y recargan.
- Los sólidos y las puertas cerradas cortan el rayo; las plataformas unidireccionales permiten que lo atraviese. Es posible esquivarlo o interrumpir el disparo golpeando al robot. El daño usa las reglas de vida compartida, barrera e inmunidad existentes.
- El módulo `src/combat/laserEffects.js` comparte el efecto y la detección de impacto con el profesor del Bloque 16. Las cámaras de ese jefe mantienen su puntería retardada de 2 s.
- Regresión: `node tests/alcidesbot_laser_regression.mjs`.

### Bloque 19 · final de la aventura
- Desde el vestíbulo del B16, después de derrotar al profesor y recoger los permisos, pulsa E en la salida a B19. El equipo retoma el control de Copito; se puede cambiar a Misty o los ratones en los checkpoints.
- Mapa finito sin wrap: cuatro plantas con ocho Alcidesbots cada una, tres guardias en la azotea, una escalera por extremo alterno y cinco checkpoints (uno en cada piso y otro antes del jefe).
- En la azotea reúne al equipo y entra en la arena de Alcides. Tiene 30 PV, prepara cada salto durante 3 s con aviso en el destino, despega, cae y aterriza con poses distintas; invoca raíces con aviso y lanza cápsulas de robots (máximo tres cápsulas/robots vivos). Las cápsulas se pueden destruir de un golpe antes de que terminen de ensamblarse (1,35 s en el suelo), sin recompensa por matar robots inexistentes. También usa cámaras láser con memoria de dos segundos. A 20 y 10 PV aumenta la presión. Al morir el equipo reinicia el jefe en el checkpoint.
- Al vencerlo se guarda la victoria, aparecen Xamantha y Alcides, y se reproduce el diálogo de las cajas Petri. Acércate a Xamantha para el reencuentro: si conseguiste a Nachito, se lo entregas; en caso contrario, se reproduce el regaño a Julián. Los dos desenlaces incluyen la reunión animada de todos los personajes y se guardan al finalizar.
- Prueba automática: `node tests/b19_alcides_regression.mjs` (incluye los saltos reales de todas las escaleras y la ruta de permiso del B16).


### Pogo, parry y corazones

- Las cuatro mascotas rebotan automáticamente al caer sobre la cabeza de un enemigo. El golpe descendente quita un punto de vida al rival; el contacto lateral sigue siendo peligroso. S (flecha abajo para Algodón o en solitario) inicia voluntariamente el pogo y la pose de caída, atravesando plataformas unidireccionales. Suga camina hasta la espalda del objetivo en tierra y golpea por 1 PV; al invocarla desde el aire, hace un pogo sobre un enemigo de la plataforma inferior por 3 PV. Ambos ataques mantienen los 10 s compartidos de recarga; la curación no cambia.
- Los huskies y robots cuerpo a cuerpo avisan antes de golpear. Un choque entre zonas activas de ataque cancela ambos golpes sin quitar vida. También se pueden interceptar rayos activos, látigos, raíces y reactivos lanzados; la pedrada puede hacer parry en vuelo. No se pueden parar las zonas de reactivo ya derramado ni el simple contacto lateral.
- El último corazón activa una viñeta roja pulsante (estática si se prefiere movimiento reducido). Al perder los cinco corazones, se vuelve al checkpoint con vida llena y se descuentan `ceil(monedas / 10)` monedas. Caer fuera del mapa conserva el comportamiento anterior.
- La pedrada ocupa X (Y para Algodón); W, Espacio o flecha arriba siguen siendo salto cuando corresponda.


### Corazones, gemas de poder y mapa de olfato

- Hay cuatro corazones permanentes escondidos en plataformas o rincones opcionales de Ágora, Bloque 21, Bloque 14 e Intercampus. Al tocarlos se amplía en uno la reserva de vida compartida (5 → 9), llenando solo el corazón nuevo. Se pueden recoger con cualquier mascota; no reaparecen al morir, cambiar de mapa o continuar la partida.
- Dos cristales de poder, en los bloques 20 y 16, aumentan de forma acumulativa un punto el daño del ataque normal, pogo, pedrada, golpe de Suga y pogo de Suga. El segundo reduce un 30 % las recargas compartidas de Suga (10 → 7 s) y pedrada (2 → 1,4 s). Las garras necesarias para abrir cajas y seguros de historia no cambian: conservan el número de golpes propio de cada puzzle.
- Q activa la exploración olfativa del equipo. El mapa resalta todas las pistas todavía pendientes, incluidos NPC obligatorios, circuitos, cajas, llaves, permisos, salidas, checkpoints y mejoras. Amarillo: siguiente objetivo narrativo. Rosa: mejoras. Gris: pistas todavía bloqueadas. WASD o flechas desplazan la cámara sin mover mascotas; mantén − para alejar gradualmente hasta ver el edificio completo; + restaura el zoom normal. Q vuelve a la partida y orienta durante cinco segundos al próximo paso obligatorio. Copito sigue siendo el único que puede resolver el rastro de Nachito.
- Pruebas: `node tests/upgrades_scent_regression.mjs`.

### Sonido

- Música instrumental original de estilo hip-hop y reguetón suave, ambiente natural de campus (aves y viento) y latido de peligro en el último corazón. Las tres pistas son grabaciones originales disponibles localmente en `src/assets/audio/`; se reproducen en bucle sin depender de servicios externos.
- El primer clic, toque o tecla habilita el audio. La música se atenúa en diálogos y menús. Durante la partida, al quedar con 1 PV, baja la música y aparece el latido; se apaga al recuperar vida, morir y reaparecer, abrir un menú o salir al título. Al cambiar de mapa no reinicia la música.
- El control Sonido de ambos menús regula todo el audio, admite 0% para silenciarlo y recuerda el valor al recargar. La partida guardada es independiente de esta preferencia.
- Pruebas: `node tests/campus_audio_regression.mjs`; para navegador, iniciar un servidor local y ejecutar `node tests/campus_audio_browser.mjs`.
- Efectos originales: garra/ataque, pogo y Suga (slash), parry, pedrada al salir de la mano, dash normal/largo, doble salto, agarre de pared y barrera. Los robots, las cámaras del bloque 16 y las cámaras de ambos jefes avisan con un sonido de carga y emiten un zap al disparar. Cada acción suena una vez al iniciarse o alcanzar su fotograma activo; los intentos bloqueados por recarga no repiten el efecto. Los sonidos lejanos se atenúan y el volumen compartido también regula los efectos.
- Prueba de combate y efectos: `node tests/combat_audio_regression.mjs`.
- Mascotas y curación: Copito, Misty y los ratones emiten su propio saludo al seleccionarlos (Algodón también al separarse); Suga maúlla al desbloquearse y en cada invocación válida. Solo suena la recuperación al recuperar corazones realmente con Suga, una ración o una mejora permanente. Los huskies ladran al detectar al equipo y al atacar, con una pausa entre ladridos. Los Alcidesbot emiten golpes metálicos al recibir daño, activar sus ataques físicos y ensamblarse, y pasos discretos solo cerca del jugador. Ningún sonido modifica las reglas de vida, daño o movimiento.

### Mobiliario y enemigos de distancia

- Los bloques 21, 14, 16 y 19 tienen 213 obstáculos de laboratorio distribuidos por las plantas (incluidas estaciones agrupadas): computadores, estaciones dobles, tornos, fresadoras, repisas y mesas de laboratorio. Son cuerpos sólidos estáticos de 48–56 px de altura: se pueden saltar, pisar y usar como cobertura frente a los rayos y las raíces. No se modifican las capas de terreno originales, los checkpoints, las áreas de los jefes ni las condiciones de progreso.
- Los robots comunes (cuerpo a cuerpo, láser y maceta) tienen 6 PV, incluidos los que reaparecen y los invocados por Alcides; los huskies conservan 3 y los jefes mantienen su vida. Los Alcidesbot láser detectan en un círculo de 480 px y los maceta en uno de 360 px, incluso por encima o por debajo del robot. Retroceden si están a menos de 88 px hasta recuperar unos 128 px de separación. Si la línea de visión está bloqueada, buscan un ángulo cercano desde la misma plataforma, sin atravesar sólidos ni caer voluntariamente. Los suelos sólidos y el mobiliario bloquean los ataques, las plataformas unidireccionales no. La raíz arrastra al animal atrapado hacia el robot a 220 px/s, también en el aire; durante el arrastre fuerza una pose de resistencia animada. El agarre persiste al llegar y se rompe con un ataque cuerpo a cuerpo o dash del animal atrapado. Los avisos, el parry, las recargas y la inmovilidad durante el ataque se conservan. En desarrollo, `debug hitboxes on` dibuja los radios.
- Pruebas: `node tests/furniture_ranged_regression.mjs` y `node tests/ranged_radius_regression.mjs`.


## Tutorial independiente

Desde el menú de título, **Tutorial** abre un patio de entrenamiento (`?tutorial=1`). Xamantha enseña movimiento, dash, olfato, Misty, Misky/Algodón y Suga; Julián explica mochila, los cinco gadgets, combinaciones, parry y pogo. Cada lección puede seleccionarse o repetirse; al finalizar, vuelve al título. Los gadgets son prestados y el maniquí es reutilizable. No se carga ni se escribe la partida normal o de desarrollo, no se desbloquean eventos de historia y no se comparte el progreso de entrenamiento. Las lecciones y el patio están definidos en `src/tutorial/training.js`.


## Campus exterior caminable

Las puertas interiores llevan a una vista superior del campus El Volador. Usa WASD o flechas para mover a tu mascota activa (si juegas con los ratones, camina Misky) y E frente a una entrada para entrar. La vista muestra Ágora, bloques 14/16/19/20/21/24/25, Coliseo, Intercampus, Biblioteca, Portería y Piscina; M muestra el mismo diseño desde el mapa plegable. Los permisos de acceso se comprueban al entrar (comida, llave, manilla, pista, ruta Intercampus y permiso del Bloque 19). Los diálogos de llegada al 21, final del 21 y sugerencia del Coliseo se mantienen. No se concede ninguna habilidad ni permiso por caminar. Puedes regresar a la puerta de origen y guardar en el exterior. La distribución, puertas, colisiones y permisos se centralizan en `src/world/campusExterior.js`; añadir un edificio requiere también integrar su mapa interior. Con herramientas de desarrollo, `tp campus` abre el exterior desde el bloque cargado sin desbloquear edificios.

## Encargos y post-game

Pulsa **N**, visita **Menú → Encargos de profesores** o camina a una puerta del campus: cuatro encargos opcionales desde el principio (Arquitectura, Artes, Biblioteca y Portería), y una carrera en la Piscina después de reunirte con Xamantha. Los desafíos requieren usar combinaciones de habilidades reales y permiten conseguir el carro RC, imán, minidron, granada EMP y mejoras. Julián vende pedrada por 70, barrera por 85, almohadillas gecko por 95, doble salto por 120 y dash largo por 130 monedas. Los accesos a los bloques tienen una transición ilustrada según las mascotas rescatadas. La reunión final abre las estadísticas y permite seguir explorando.

Detalles de uso, guardado y pruebas: [docs/POST_GAME.md](docs/POST_GAME.md).
