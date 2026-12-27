# Encargos, nuevas zonas y post-game
Rama de prueba: `post-game`. La historia principal y sus permisos no cambian.

## Acceso

Desde cualquier momento de la aventura, pulsa **N** para consultar o entrar a los encargos, o camina a su puerta en el campus exterior y pulsa E. Bloques 24 y 25, Biblioteca y Portería están abiertos incluso antes de conseguir la mochila; los obstáculos interiores exigen el uso real de las habilidades. La Piscina es la única excepción: requiere derrotar a Alcides y reunirse con Xamantha.

| Encargo | Ubicación | Pruebas | Premio |
|---|---|---|---|
| Planos perdidos | Bloque 24, Arquitectura | Tres plantas, doble salto y dash largo, enemigos | Carro RC y 100 monedas |
| Taller de arte invadido | Bloque 25, Artes | Placas de ratones, garras de Misty, galería de doble salto y sensor de barrera, enemigos | Imán, collar de cuarzo, −15% recarga de ataque básico, 120 monedas |
| Cortocircuito | Portería | Barrera, relé con pedrada o minidron, enemigos | EMP, −15% recarga de Suga, +20% alcance de pedrada, 150 monedas |
| Libros extraviados | Biblioteca | Galerías de plataformas, sensor de barrera, tres libros, doble salto y dash largo | Minidron y 100 monedas |
| Carrera contra Xamantha | Piscina | Parkour con doble salto y dash largo, avanzar sin caer al agua en menos de 45 s | +15% velocidad de desplazamiento |

## Recorridos y puertas

Cada mapa de la campaña y cada encargo tiene una puerta de entrada y otra al final. Pulsa **E** junto a una puerta para salir. Reúne a los ratones si están separados. El campus conserva los permisos de la historia. En los encargos, la puerta final entrega el premio si cumpliste los objetivos. **N** permite abandonar un intento. La partida conserva el punto de regreso, las recompensas y los desbloqueos previos. Cada premio se entrega una vez.

- **Sensores.** En Artes, Portería y Biblioteca, coloca la barrera activa dentro del haz azul con **B**. La persiana se recoge y el paso queda libre durante ese intento. En Portería, usa además una pedrada o un disparo del minidron para activar el relé.
- **Biblioteca.** Recorre los estantes con los controles habituales. Puedes buscar los libros en cualquier orden. Sube por la izquierda hacia la sala oeste, entra en el archivo inferior por el sensor y encadena dos saltos y un dash largo desde la galería central para llegar al altillo este. Usa **S** para bajar por las plataformas. Cambia los gadgets con **I**. La salida final está debajo del altillo.
- **Piscina.** Acércate a la bandera a cuadros para hablar con Xamantha. El reloj de 45 segundos empieza después del clavado. Puedes elegir a Copito, Misty, Misky, Algodón o Suga con **1–5** o con el selector durante la carrera. Cambiar de mascota conserva el impulso y los saltos gastados. El agua y el tiempo agotado reinician el intento sin coste. Cruza la meta para cobrar la mejora automáticamente.

## Gadgets

- **G · Carro RC:** 5 de daño por enemigo, avanza hasta chocar o llegar a un borde; 8 s de recarga.
- **Z · Minidron:** vuelo de 15 s, dos corazones independientes; WASD/flechas para pilotar, J para disparar, Z para volver. Radio del disparo: 552 px (1,15 × láser), 1 de daño y 0,45 s entre disparos. Activa relés secundarios expuestos, no activa diálogos, recogidas, puertas ni eventos de historia; no puede dar el golpe final a enemigos persistentes de la campaña. Recarga 60 s.
- **1 · Granada EMP:** deshabilita los Alcidesbots dentro de 960 px (2 × láser) durante 6 s, recarga 60 s. Cancela láseres y látigos; no afecta jefes ni animales.
- **Imán:** equipado, atrae monedas en un radio de 360 px (alcance del látigo), sin botón ni recarga.

Todos los gadgets de Julián siguen costando 100 monedas. Los cuatro nuevos se conceden por encargos, no se venden.

## Arte, final y guardado

Las transiciones ilustradas incluyen las cinco zonas nuevas y muestran la lista de mascotas rescatadas. Misty tiene una nueva pose trasera anatómica y Suga una pose trasera actualizada. Se ha eliminado la ilustración de jinetes. Los profesores/vigilante, estanterías, maquetas, caballetes, esculturas y Xamantha nadando tienen sus propios sprites.

Al reencontrarse con Xamantha se abre el resumen final; puedes seguir explorando y verlo nuevamente desde el menú. Los contadores son del guardado actual. Las misiones se guardan como recompensas y progreso independiente; al abandonar se restaura el bloque y checkpoint de origen. Las estadísticas históricas anteriores a su implementación no se pueden reconstruir.

## Pruebas

```sh
node tests/postgame_regression.mjs
node tests/postgame_game_regression.mjs
```

Las pruebas ejecutan lógica de colisiones, desbloqueo, rutas, recompensas y el juego con un DOM simulado. La prueba de integración recorre la biblioteca y la carrera completa usando los controles del juego.
