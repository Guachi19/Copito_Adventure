# Encargos, nuevas zonas y post-game
Rama de prueba: `post-game`. La historia principal y sus permisos no cambian.

## Acceso

Desde cualquier momento de la aventura, pulsa **N** para consultar o entrar a los encargos, o camina a su puerta en el campus exterior y pulsa E. Bloques 24 y 25, Biblioteca y Portería están abiertos incluso antes de conseguir la mochila; los obstáculos interiores exigen el uso real de las habilidades. La Piscina es la única excepción: requiere derrotar a Alcides y reunirse con Xamantha.

| Encargo | Ubicación | Pruebas | Premio |
|---|---|---|---|
| Planos perdidos | Bloque 24, Arquitectura | Tres plantas, doble salto y dash largo, enemigos | Carro RC y 100 monedas |
| Taller de arte invadido | Bloque 25, Artes | Placas de ratones, garras de Misty, galería de doble salto y arco con barrera, enemigos | Imán, collar de cuarzo, −15% recarga de ataque básico, 120 monedas |
| Cortocircuito | Portería | Barrera, relé con pedrada o minidron, enemigos | EMP, −15% recarga de Suga, +20% alcance de pedrada, 150 monedas |
| Libros extraviados | Biblioteca | Laberinto, arco con barrera, disparar al relé, tres libros | Minidron y 100 monedas |
| Carrera contra Xamantha | Piscina | Parkour con doble salto y dash largo, avanzar sin caer al agua en menos de 45 s | +15% velocidad de desplazamiento |

El encargo de piscina no tiene enemigos; E comienza la carrera y perder devuelve al punto de partida sin quitar monedas ni vidas. La biblioteca usa WASD o flechas, B para atravesar el arco amarillo con escudo y X para disparar al relé rojo. La puerta verde indica una salida desbloqueada. N permite abandonar cualquiera de los encargos. El progreso temporal de los retos no altera eventos de historia. Los premios se registran una sola vez, incluso si repites una misión. Se conservan los desbloqueos de guardados antiguos.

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

Las pruebas ejecutan lógica de colisiones, desbloqueo, rutas, recompensas y el juego con un DOM simulado. Se recomienda jugar el parkour completo para ajustar la dificultad manualmente.
