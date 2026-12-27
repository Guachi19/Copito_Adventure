# Post-game y encargos de profesores

Rama de prueba: `post-game`.

## Entradas y final

Al entrar desde el mapa exterior a cualquiera de las ocho áreas, se muestra una transición ilustrada de hasta 2,4 s (botón Omitir). Se compone el grupo a partir de las banderas de mascotas rescatadas, no de la mascota activa. Hay fondo independiente por área. Los Bloques 14 y 20, Coliseo e Intercampus son interpretaciones del campus; los otros cuatro fondos siguen las referencias fotográficas. También aparece al empezar una partida nueva.

La reunión final con Xamantha, después de Alcides, abre el resumen de aventura: tiempo activo hasta la reunión, jefes, enemigos, muertes, parries, pogos, zonas, corazones, mejoras, gadgets, encargos y monedas. Se puede volver a consultar desde el menú. Los contadores empiezan a registrarse con esta versión: no es posible reconstruir las estadísticas históricas de una partida anterior.

## Tienda

Los cinco gadgets de Julián cuestan 100 monedas cada uno. Mapa y mochila siguen gratuitos. El nuevo coche no está a la venta: se consigue como recompensa.

## Encargos

Pulsa N (o Menú → Encargos de profesores) desde que puedes jugar, incluso sin haber conseguido la mochila. Los mapas son opcionales y no desbloquean eventos de la historia. Dentro del encargo, E en el punto de salida regresa al campus; también se puede abandonar desde el tablero. El regreso conserva el checkpoint y, si se entró desde el exterior, la posición en el campus. Un encargo abandonado antes de finalizar vuelve a empezar; no se cobran recompensas repetidas. Los robots de los encargos no dan monedas individualmente.

| Encargo | Plantas | Obstáculos reales | Premio |
|---|---:|---|---|
| Planos perdidos | 3 | Doble salto sobre el desnivel y cruzar el puente roto con dash largo | Carro RC + 100 monedas |
| Invernadero invadido | 2 | Mantener ambas placas con los dos ratones y cortar la barrera con tres garras de Misty | Collar de cuarzo, −15% recarga del ataque básico, 120 monedas |
| Cortocircuito | 2 | Barrera activa en el arco y una pedrada que impacte físicamente el relé | Ilustración Jinetes del viento, −15% recarga de Suga, +20% alcance de pedrada, 150 monedas |

Tras superar las pruebas y derrotar a los enemigos, interactúa con E en el marcador de premio. Las recompensas y coleccionables quedan en el tablero. La ilustración de Xamantha y Copito se puede abrir desde el mismo tablero.

### Carro RC

Equípalo en uno de los bolsillos de la mochila y pulsa G (o el botón Carro RC). Requiere estar sobre una plataforma. Avanza en la dirección del personaje, atraviesa y causa 5 de daño a cada enemigo una sola vez por activación; se detiene frente a paredes, puertas, borde de plataforma o tras un recorrido máximo preventivo para mapas anillados. Recarga: 8 segundos. No hereda bonificaciones de daño.

## Pruebas

```sh
node tests/postgame_regression.mjs
node tests/postgame_game_regression.mjs
```

La segunda prueba usa el juego real con un DOM de prueba, un guardado previo y las entradas del tablero, comprobando los obstáculos, recompensas, progreso persistente y retorno. Se recomienda probar visualmente las transiciones y el balance de combate en una partida de desarrollo.
