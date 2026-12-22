# Diseño de zonas, Copito Adventure

## Herramientas

- Navegador: [PixLab 2D Tilemap Editor](https://tilemap.pixlab.io/).
  Guarda una copia de proyecto JSON y exporta "Tiled map" (.tmj + imágenes);
  el JSON de respaldo de PixLab no es lo mismo que el JSON estándar de Tiled.
- Escritorio: [Tiled](https://www.mapeditor.org/), [especificación JSON](https://doc.mapeditor.org/en/latest/reference/json-map-format/).
  Exporta desde File > Export As > JSON; guarda como .tmj.

Cuadrícula inicial recomendada: 32×32 px, mapa ortogonal (vista lateral,
no isométrica) y dimensiones finitas; las medidas son píxeles de mundo
en escala 1:1 para el Canvas actual de 960×540. Es una decisión inicial
que puedes ajustar antes de crear muchos mapas. Para probar, un mapa de
100×28 baldosas mide 3200×896 px, cercano al mundo original 3200×900.

## Capas y convenciones propuestas

En PixLab pinta las capas de baldosas; en Tiled añade las capas de objetos
o expresa los objetos en un JSON separado. Todavía no hay un importador
de mapas en el juego, así que estos nombres son el contrato propuesto.

| Capa | Tipo | Uso |
|---|---|---|
| Background | tilelayer | Siluetas lejanas, cielo, edificios |
| Terrain | tilelayer | Suelos y plataformas visibles |
| Decoration | tilelayer | Vegetación, bancos, señalización |
| Collision | objectgroup | Rectángulos sólidos (no se dibujan) |
| Entities | objectgroup | spawn, npc, enemy, pickup, checkpoint |
| Exits | objectgroup | Rectángulo trigger, targetRoom y targetSpawn |

Evita confiar solo en el PNG final: el mapa necesita información de
colisión, puntos de aparición y salidas. Para el primer importador,
usa capas finitas de matrices de GID, sin compresión, sin transformaciones
de tiles y tilesets embebidos (no referenciar archivos .tsx externos).
Si PixLab exporta archivos .tsx/.tsj aparte, conserva esas rutas o abre
y reexporta en Tiled con tileset embebido. No confundir vista gráfica
con colisiones; documenta coordenadas y nombres.

## Archivos

Guarda la exportación con su carpeta original, por ejemplo:
```text
src/assets/maps/
  entrada_volador/
    entrada_volador.tmj
    tiles_pasto.png
    tiles_edificio.png
```

Los archivos de tilesets y sus PNG deben quedar con las mismas rutas
relativas que figuran en el .tmj. Puedes compartir tilesets en
src/assets/tiles/ si actualizas las rutas relativas correctamente.
No usar rutas absolutas C:\ ni enlaces a archivos locales. Usa nombres
ASCII sin espacios. No incluir sprites de otros juegos sin autorización.

Para un prototipo, Codex puede convertir manualmente Collision a
rectángulos como los de platforms/walls presentes en src/game.js, y
Entities/Exits a objetos de juego. Para muchas salas, implementar un
cargador en src/world/map.js y transiciones en src/world/zones.js.
No modificar el nivel actual hasta validar una sala de prueba.

## Primeras ideas de zona

Inspirarse en el campus El Volador, reinterpretado como metroidvania:
entrada, corredores verdes, plaza central, biblioteca/laboratorios,
complejo deportivo, sendero del cerro. Son ideas de diseño, no niveles
ya implementados, ni un plano fiel del campus. Deja la ubicación de
Julián, Xamantha y la gata a la dirección creativa. El mapa de campus
original es una referencia, no un tileset para copiar tal cual.
