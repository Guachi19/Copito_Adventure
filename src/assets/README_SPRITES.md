# Copito Adventure — sprites base

## Instalación

Extrae el contenido de este ZIP en la raíz de tu copia local de Copito_Adventure. Se añaden dos archivos nuevos:

| Ruta | Dimensiones de un fotograma | Orientación | Alfa |
|---|---:|---|---|
| src/assets/sprites/copito_idle.png | 80 × 56 px | derecha | Sí |
| src/assets/sprites/xamantha_idle.png | 64 × 152 px | izquierda / 3/4 | Sí |

Son PNG RGBA de 8 bits por canal, recortados a la silueta y reducidos
mediante muestreo de vecino más cercano, con alfa binario y sin fondo.
Son **fotogramas estáticos**, todavía no hojas de animación.

## Prueba en Canvas

El módulo actual del juego es `src/game.js`. Carga ambos recursos desde
este módulo JavaScript, usando sus rutas relativas al módulo:

```js
const spriteCopito = new Image();
spriteCopito.src = new URL("./assets/sprites/copito_idle.png", import.meta.url).href;
const spriteXamantha = new Image();
spriteXamantha.src = new URL("./assets/sprites/xamantha_idle.png", import.meta.url).href;

ctx.imageSmoothingEnabled = false;
```

Dentro de la función drawPlayer() actual, sustituye **solo** las formas
geométricas que representan a Copito por:

```js
if (spriteCopito.complete && spriteCopito.naturalWidth) {
  const h = player.height;
  const w = h * (80 / 56);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spriteCopito, -w / 2, player.height - h, w, h);
}
```

Conserva el ctx.save(), translate(), scale(player.facing, 1), el parpadeo
de invulnerabilidad, el efecto de ataque y ctx.restore() que ya existen.
Mientras carga la imagen, se recomienda mantener un fallback geométrico
o no comenzar el bucle hasta que terminen de cargar los assets.

La caja de colisiones del jugador se ajustó a 69 × 48 px para acompañar el
ancho visible del sprite. Conserva la misma posición de base, gravedad,
velocidad y controles; el sprite se dibuja centrado sobre esa caja.

Para Xamantha, prueba como NPC estático independiente del motor:
mantén su aspecto original (64:152), alinea la base del sprite con el
suelo y usa una escala visual coherente con la del perro. No cambies
mapa, historia ni la lógica de desbloqueo automáticamente.

## Instrucciones de coordinación

No subir cambios a GitHub hasta la autorización de Julián. Este ZIP
contiene exclusivamente dos imágenes y este documento. No reemplaza JS,
HTML, CSS ni otras partes del juego.
