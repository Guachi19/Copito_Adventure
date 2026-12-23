# Parche 02 — Mochila, comida, Suga y enemigos

Aplicar sobre el parche anterior de Ágora (game.js blob d97a77f9be39aca74ea1674cdfdeea8b911f88a0).
No sustituye ningún mapa, tile, sprite ni archivo de guardado. No requiere npm ni ZIP.

## Controles
- I o icono de mochila: inventario (tras hablar con Julián). Mochila visible encima de Copito. Icono del mapa desde el inventario y barra rápida; M sigue funcionando.
- H o botón Comida: consume una ración tras 5 enemigos derrotados, después de adquirir comida. +1 HP. Una ración como máximo; no se gasta si estás al máximo.
- F o botón Suga: si estás sobre el checkpoint final desbloqueado, recupera toda la vida en el fotograma de efecto; si te alejas antes del efecto, se cancela. Fuera del checkpoint, ataca por detrás al enemigo más cercano en la misma plataforma (200 px máximo, 1 HP, cooldown de 10 s); no gasta cooldown si no hay objetivo/espacio.
- El progreso, monedas, carga de comida y cooldown de Suga se guardan con el sistema existente; las partidas anteriores conservan sus flags. Los nuevos campos tienen valores iniciales compatibles.
- Los enemigos patrullan si Copito no está en la misma superficie; cuando comparten suelo continuo persiguen a Copito. Sin saltar automáticamente ni atravesar paredes. Golpes aplican retroceso con colisiones y breve estado de daño; no teletransportan ni invierten dirección cada frame.

## Pruebas
```powershell
node tests/support_regression.mjs
```
Ejecuta también la regresión de Ágora original. El entorno usa DOM simulado y posiciones de diagnóstico; no sustituye el playtest gráfico. Se validaron controles de inventario/mapa, pausa, comida, curación, ataque/cooldown, persecución, recuperación y patrulla. En juego: pulsa I y M, prueba H con vida incompleta, F fuera y dentro del checkpoint final; golpea al Husky y comprueba que responde al movimiento.

Decisiones provisionales: teclas I/H/F, curación completa en CP final, ataque 1 HP, icono corazón temporal para comida, alcance de 200 px. No se habilitan compras, otros gadgets ni otros niveles aún.
