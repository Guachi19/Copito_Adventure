# Copito Adventure

Metroidvania original para navegador, creado con HTML, CSS y JavaScript (Canvas 2D), sin dependencias.
Copito despierta lejos de Xamantha y recorre el campus El Volador de la Universidad Nacional de Colombia,
sede Medellín, para encontrarla. Quizá esté en peligro... o quizá solo salió a comprar algo.

## Estado actual y colaboración

Paquete de recursos preparado sobre master `bf4015077ff6446c3c69a8a93613010db23f7dfe`
(«Menu y app de Sprites»). El repositorio ya incluye Copito y Xamantha estáticos,
un nivel horizontal, cámara, plataformas, física, salto, ataque, enemigo,
orbe de dash, checkpoints, guardado manual, menú y controles táctiles.
Este paquete no reemplaza código existente salvo este README (revisar diff); añade recursos
y un módulo de animación listo para que Codex lo conecte. No se ha integrado al motor
ni se ha publicado. Julián dirige la historia; Codex integra el motor; ChatGPT prepara assets.

## Ejecutar en local (VS Code, Windows)

No hay que compilar ni instalar Node.js o npm. Desde la raíz del repositorio:

```powershell
py -m http.server 8000
```

En otros sistemas: `python3 -m http.server 8000`.
Abre http://localhost:8000/?unlock=1 para probar antes del lanzamiento.
En la URL normal el juego se desbloquea el 24 de diciembre de 2026,
según el reloj del navegador. El parámetro es para pruebas; conserva el bloqueo.

### Controles

- A / D o flechas: mover.
- W, Espacio o X: saltar.
- J: atacar.
- K: dash, después de conseguir el orbe.
- P o Escape: abrir el menú.
- Móviles y tabletas: controles táctiles.

Usa el menú para guardar partida, continuar, cambiar volumen, entrar a pantalla
completa o restablecer. Sin guardar, recargar puede perder progreso.

## Instalar los recursos de este paquete

Primero guarda los cambios locales y revisa git status. Extrae el ZIP en una
carpeta temporal, copia las nuevas rutas al repositorio y compara este README
con el actual antes de reemplazarlo. No descartes cambios no comprometidos.

```text
Copito_Adventure/
├── README.md                          (esta versión, revisar diff)
├── PROMPT_CODEX.md                    (encargo para Codex)
└── src/
    ├── game.js                        (existente: NO incluido)
    ├── entities/
    │   └── copitoAnimation.js         (nuevo módulo opcional)
    └── assets/
        ├── sprites/
        │   ├── copito_idle.png        (YA existente, conservar)
        │   ├── xamantha_idle.png      (YA existente, conservar)
        │   ├── copito_walk.png        (nuevo)
        │   ├── copito_jump.png        (nuevo)
        │   ├── copito_fall.png        (nuevo)
        │   ├── copito_animation_manifest.json
        │   ├── julian_idle.png        (nuevo)
        │   └── gata_idle.png          (nuevo)
        └── maps/
            └── README_MAPAS.md        (guía)
```

### Sprites

PNG RGBA de 8 bits por canal, transparencia binaria, vecino más cercano.
Las hojas horizontales de Copito miran a la derecha. Los nuevos NPC miran
a la izquierda. Cada fotograma de animación ocupa una celda de 96×80
sin separación, con ancla de pies en (48,72). El idle original tiene
ancla (40,56). Las distintas poses pueden extenderse un poco fuera
de la hitbox; es normal y no altera las colisiones.

| Archivo | Hoja | Fotograma | Frames | Estado |
|---|---:|---:|---:|---|
| copito_idle.png (existente) | 80×56 | 80×56 | 1 | reposo |
| copito_walk.png | 384×80 | 96×80 | 4 | caminar, 10 fps |
| copito_jump.png | 192×80 | 96×80 | 2 | ascenso, 90 ms/frame, no loop |
| copito_fall.png | 192×80 | 96×80 | 2 | descenso, 130 ms/frame, no loop |
| xamantha_idle.png (existente) | 64×152 | 64×152 | 1 | NPC estático |
| julian_idle.png | 64×152 | 64×152 | 1 | NPC estático |
| gata_idle.png | 56×64 | 56×64 | 1 | NPC estático |

La gata conserva su pelaje atigrado naranja y blanco, cuello blanco tipo bufanda
y patitas blancas. Julián lleva gabán oscuro largo, guantes, cargo embarrado y
pendiente de cuarzo morado. No se asignó un nombre a la gata.
Las animaciones son una primera versión de prueba, sin ataque/dash animados propios.

## Integración mínima del módulo de animación en src/game.js

**Delegar a Codex**, usando PROMPT_CODEX.md. Las siguientes indicaciones son para
el código actual de master; si cambia el motor, adaptar sin perder funcionalidades.

1. Agrega un import al comienzo del módulo existente.

```js
import { createCopitoAnimator } from "./entities/copitoAnimation.js";
```

2. Después de las dos líneas existentes que crean y asignan spriteCopito, instancia:

```js
const copitoAnimator = createCopitoAnimator({ idleImage: spriteCopito });
```

3. En update(dt), después de que updatePlayer(dt) aplique física y colisiones,
   y dentro de la ruta activa (después del return de paused || introActive):

```js
updatePlayer(dt);
copitoAnimator.update(player, dt);
// conserva updateEnemy(dt) y todo lo que sigue.
```

4. En drawPlayer(), reemplaza solo el bloque actual que pinta el spriteIdle
   o fallback por esto (el resto permanece intacto):

```js
if (!copitoAnimator.draw(ctx, player)) {
  ctx.fillStyle = "#f6f8ff";
  ctx.beginPath();
  ctx.roundRect(-player.width / 2, 0, player.width, player.height, 10);
  ctx.fill();
}
```

No quites ctx.save(), translate(player.x + player.width/2, player.y),
scale(player.facing,1), ctx.globalAlpha, arco de ataque ni ctx.restore().
El módulo preserva la escala del idle con player.height/56 y alinea
el ancla de pies. Si una imagen no carga, utiliza idle y luego el fallback.
No altera las propiedades de player; conserva la caja de 69×48.

### Estado de las animaciones

- En suelo: idle si |vx| <= 12; walk si |vx| > 12.
- En aire: jump si vy < 0; fall si vy >= 0.
- Reproduce walk en bucle; jump y fall conservan su último fotograma.
- Avanza por dt (segundos), no por reloj real; al pausar debe congelarse.
- El dash y ataque conservan su comportamiento anterior y reutilizan
  las poses básicas hasta que diseñemos animaciones específicas.

### Prueba de NPC

Carga imágenes nuevas desde src/game.js con rutas relativas al módulo:
```js
const spriteJulian = new Image();
spriteJulian.src = new URL("./assets/sprites/julian_idle.png", import.meta.url).href;
const spriteGata = new Image();
spriteGata.src = new URL("./assets/sprites/gata_idle.png", import.meta.url).href;
```
Prueba con un modo debug opcional (p. ej., ?unlock=1&debugSprites=1).
No ubiques definitivamente a los NPC ni inventes diálogos. Mantén proporción
y alinea sus bases con el suelo. Una escala inicial puede ser 1:1 para Julián
como Xamantha actual; la gata puede probarse con 0.7 de escala para que se vea
algo menor que Copito, luego decidir con Julián. Mantén imageSmoothingEnabled=false.

## Mapas y diseño de niveles

Para construir el campus, crear salas individuales inspiradas en lugares del
campus, no un PNG gigantesco. Usar [PixLab](https://tilemap.pixlab.io/) en navegador
o [Tiled](https://www.mapeditor.org/) en escritorio, con cuadrícula ortogonal
inicial de 32×32px. Exportar un mapa estándar de Tiled JSON/.tmj y sus tilesets.
Consultar [formato JSON](https://doc.mapeditor.org/en/latest/reference/json-map-format/).
No hay importador de mapas todavía; los mapas futuros no serán jugables solo por
copiarlos. Véase src/assets/maps/README_MAPAS.md para las capas, carpetas,
colisión, puntos de aparición y salidas propuestos.

## Checklist de validación

- Sin errores de JavaScript ni peticiones 404 en DevTools, sprites cargados.
- Copito camina en ambas direcciones, cambia de lado, se detiene, salta y cae.
- Los fotogramas no se cortan ni flotan en suelo, y el sentido horizontal es correcto.
- Menú, pausa, ataque, daño, orbe, dash, guardado y controles táctiles se conservan.
- Julián y la gata se muestran solo en modo de pruebas sin alterar la historia.
- La URL normal conserva la fecha de desbloqueo.
- Revisar git diff y comunicar pruebas; no hacer commit, push ni merge sin autorización.

## Publicación en GitHub Pages

No necesitas compilar: GitHub Pages sirve estos archivos directamente.
En Settings > Pages > Build and deployment, elegir Deploy from a branch,
master y /(root) si aún no está configurado. No cambiar configuración ni
publicar nuevas versiones sin permiso de Julián.
