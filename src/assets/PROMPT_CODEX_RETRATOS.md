# Copito Adventure — retratos narrativos y husky rival

Trabaja en mi copia local de Copito_Adventure. Revisa git status y lee los módulos
actuales antes de editar. Este encargo fue preparado sobre master
bf4015077ff6446c3c69a8a93613010db23f7dfe ("Menu y app de Sprites").
Si Codex ya ha reorganizado el motor o integrado las animaciones, adapta las
instrucciones a la estructura local. Preserva todo el progreso y no uses
git reset, ni descartes cambios, ni hagas push/commit/merge sin autorización.

## Archivos

Copia los nuevos recursos a estas rutas sin sustituir los sprites anteriores:

- src/assets/portraits/xamantha_portrait.png — retrato HD narrativo independiente.
- src/assets/portraits/gata_portrait.png — retrato HD narrativo independiente.
- src/assets/sprites/husky_idle.png — sprite estático del nuevo enemigo, mira a la derecha.

Los retratos conservan resolución fuente completa; NO los reduzcas a las
dimensiones de los sprites de juego, ni los conviertas a hojas de baja resolución.

## 1. Introducción: retrato de Xamantha

El código remoto actual dibuja una introducción en drawHud() usando
spriteXamantha (64x152), aproximadamente en (70,260) a 160x380 dentro de
un Canvas de 960x540. Esto amplía el sprite pequeño y además recorta
parte del personaje fuera de pantalla. Corrige esta presentación sin
cambiar la misión ni el sprite de Xamantha que está dentro del mundo.

Crea una capa HTML de diálogo dentro de .canvas-wrap, posicionada por
encima del Canvas, en coordenadas de interfaz (no de cámara) y por
debajo de la pantalla de bloqueo del 24 de diciembre. Usa <img> con
src relativo correcto, por ejemplo "./src/assets/portraits/xamantha_portrait.png"
en index.html, o new URL("./assets/portraits/xamantha_portrait.png",
import.meta.url).href en src/game.js. Evita rutas que empiecen con /
porque GitHub Pages sirve el juego desde /Copito_Adventure/.

En escritorio:
- fondo del juego visible pero oscurecido,
- retrato de Xamantha grande a la izquierda, aproximadamente 40–45% del ancho,
  sin recortar pelo, moño ni vestido,
- nombre y texto a la derecha, panel oscuro translúcido con borde lila,
- imagen con object-fit: contain, relación de aspecto intacta,
  aprovechando el alto disponible; sin deformarlo ni pixelar
  artificialmente a partir del sprite pequeño.
- Botón visible "Comenzar" o "Continuar". Responsivo para móvil:
  retrato arriba y texto debajo, panel desplazable si hace falta.
  Conserva accesibilidad (alt, aria-modal, foco) y modo pantalla completa.

Usa directamente el PNG HD en el DOM; no pasar por un canvas fijo de 960x540 ni
hacer downsampling previo. Conserva la calidad visual también en pantallas HiDPI.
Si el diseño ya utiliza un sistema de diálogo, amplíalo en vez de duplicarlo.
Si el retrato no carga, el texto y el botón deben seguir funcionando.

Conserva la misión que ya existe. Texto sugerido:
XAMANTHA
"Copito, necesito tu ayuda."
"Explora el campus y encuentra el orbe perdido. Con él podrás desbloquear el dash."
No adelantes el final ni cambies los objetivos actuales.

## 2. Primer checkpoint: gatita celosa

Al entrar en contacto con el checkpoint existente, registra primero el
checkpoint exactamente como antes (posición de respawn, estado activo).
Luego muestra el retrato HD de la gata en el MISMO componente reutilizable
de diálogo. No utilices el sprite reducido gata_idle.png como retrato, ni
obligues al jugador a acercarse a un NPC nuevo.

Diálogo propuesto:
GATITA
"¿Y tú qué haces todavía aquí, Copito?"
"Si quieres encontrar a Xamantha, tendrás que investigar más allá de este lugar."
"Y no creas que te estoy ayudando porque me caigas bien... ¡anda, ve!"

El retrato tiene una expresión ligeramente molesta/tsundere; acompaña el tono con
un panel de diálogo cálido discreto (p. ej., ámbar suave). No inventes su nombre.

El diálogo aparece una sola vez por partida guardada:
- añade un flag catHintSeen al estado; al cargar partidas viejas sin el campo,
  usa false; conserva todos los campos del guardado actual.
- al detectar rectsOverlap(player, checkpoint) y !catHintSeen, abre el diálogo
  si no hay otro activo y marca/guarda catHintSeen al confirmar.
  Mientras esté abierto no se debe disparar de nuevo.
- el guardado manual debe persistir el flag y el reset debe restaurarlo.
- los guardados anteriores con checkpoint activo y sin flag deben poder ver el
  diálogo una vez al volver a tocar el checkpoint.
- No cambies la lógica de checkpoint, muerte, salud, orbe, puerta ni dash.

## 3. Un sistema de diálogo robusto

Reutiliza una función openDialogue y closeDialogue / advanceDialogue con datos
de personaje, retrato y líneas. Maneja estado de diálogo separado de pausa del menú.
Con el juego bloqueado no se puede cerrar la introducción ni iniciar la partida.
Mientras se vea cualquier diálogo, suspende física, animación del jugador,
enemigo, ataques, daño y movimiento de cámara sin afectar el botón de cerrar el
diálogo. Limpia keys/pressed y evita que el mismo evento que cierra el diálogo
provoque un salto o ataque. Acepta Enter/E/J (sin repetición por tecla
mantenida) y botón táctil/clic; bloquea entradas de gameplay, incluidas las
táctiles, mientras esté activo. Evita que el menú y el diálogo queden abiertos
simultáneamente. Respeta pausa y bloqueo ya existentes. Reanuda al continuar
sin acumular dt ni alterar el guardado manual.

## 4. Sustituir el enemigo: cachorro de husky

Utiliza src/assets/sprites/husky_idle.png, que mira a la derecha, en vez de
las formas rectangulares actuales. Es un cachorro de husky gris/negro y blanco,
con ojos azulados y expresión de rival simpático: a Copito no le caen bien los huskies.

En drawEnemy() conserva if (!enemy.alive) return. Carga una vez la imagen
con ruta relativa a módulo (new URL("./assets/sprites/husky_idle.png",
import.meta.url) en src/game.js); valida complete y naturalWidth/naturalHeight.
Para dibujarlo, usa h = enemy.height y w = h * naturalWidth/naturalHeight,
ctx.save(), translate(enemy.x + enemy.width/2, enemy.y + enemy.height),
scale(enemy.direction,1) y drawImage(img,-w/2,-h,w,h) con imageSmoothingEnabled=false.
Restaura ctx al terminar y conserva el dibujo original como fallback si la
imagen no cargó. Mantén el punto de apoyo de las patas en el suelo y no estires
el sprite. Respeta la caja de colisión 42x48 del enemigo actual, dirección,
patrulla, vida, daño, ataque y comportamiento de derrota. Puede sobresalir
un poco la imagen del ancho de colisión; revisar visualmente y no cambiar
la física sin aprobación.

Por ahora es un solo sprite estático (no animar patas ni inventar nuevos ataques).
No añadas varios enemigos ni cambies la dificultad todavía; el mismo asset
puede reutilizarse para más cachorros en futuras zonas.

## 5. Validación

Ejecuta desde raíz: py -m http.server 8000
Prueba http://localhost:8000/?unlock=1
- intro: se ve el retrato HD completo y nítido, misión legible, botón funciona
  tanto en escritorio como móvil y el juego sigue bloqueado en URL normal
  antes del día de lanzamiento;
- control: movimiento, ataque, pausa, dash y animaciones anteriores siguen bien;
- al llegar al checkpoint, la gatita habla una sola vez y no recibe/da daño
  mientras se lee; al cerrar, el checkpoint y la posición de respawn funcionan;
- al guardar y recargar no se repite el diálogo ya leído, y reset lo reinicia;
- nuevo husky patrulla y mira en ambas direcciones sin cambios de colisión;
- consola sin 404, errores ni warnings nuevos; prueba en pantalla completa.
No publiques. Devuelve cambios realizados, pruebas y tareas pendientes.
