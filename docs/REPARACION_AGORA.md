# Reparación focalizada — Ágora

Base: rama feature/integracion-campus, blobs originales game.js d13db973dab592abd22c838506b0b000076b00ab y tiledLoader.js 84cb7f822dcc37e6ec77262c76de827cfb1b7734.

El TMJ original está intacto (blob 97591a5b88a530f394640f63088ebc0d083a92ab). No copiar un mapa nuevo ni modificar sus tiles para corregir el controlador.

Cambios:
- Se elimina el escenario de demostración antiguo del código de juego: sus paredes, orbe, enemigo, suelo y checkpoint no se mezclan con Tiled.
- Se carga el atlas antes de dibujar el mapa, se centra la cámara en el spawn, y se renderiza solo lo visible.
- Hitbox 20.8 × 25.6 px y física calibradas según el prototipo. Cámara ×1.65, sin modificar el mapa. Puntos de inicio/checkpoints anclados al centro de los pies.
- Orbe en cp_dash (punto real del mapa). K o Shift activa dash de 0.30 s; la puerta se abre al cruzarla hacia la derecha. Las losas permanecen intactas. S/flecha abajo permiten bajar plataformas de una dirección.
- Checkpoints, Julián, comida, monedas y salidas visibles. Mochila/mapa no se conceden al iniciar. Suga y Julián tienen diálogo. El mapa se abre con M después de obtenerlo.
- Guardado por ID de checkpoint, migración de coordenadas anteriores. Se recomienda iniciar una partida nueva para probar. Arte del tileset provisional, sin reemplazar las ilustraciones definitivas.
- No se habilita el avance a otras áreas todavía: E muestra la salida y guarda progreso. Es una medida provisional para no introducir al usuario en niveles con mecánicas pendientes. No se ha completado el combate especializado, las funciones de Suga, la tienda, regeneración de comida, ni los personajes jugables adicionales en este parche.

## Validación
Desde la raíz:
```powershell
node tests/agora_regression.mjs
python -m http.server 8000
```
Abrir http://localhost:8000/?unlock=1 para jugar antes de Navidad. Pruebas de regresión ejecutan el código real con DOM simulado, no un navegador gráfico. El test usa posiciones de diagnóstico para hitos separados, y ejecuta físicamente el cruce del foso. El verificador del prototipo confirma 15 rutas y restricciones, de forma aproximada. Falta el playtest completo desde inicio hasta azotea en navegador real.

## Prompt de revisión para Codex VS Code

No vuelvas a integrar el ZIP completo. Esta corrección es incremental. No modifiques TMJ ni atlas, ni vuelvas a introducir el escenario legacy. Comprueba git status, revisa el diff, ejecuta el test y después prueba el juego con partida nueva. Verifica spawn, orbe, salto, foso, dash, regreso, Suga, Julián y acceso a azotea usando controles reales. Si una prueba falla, identifica el objeto/posición y el error antes de cambiar geometría. No añadas otros niveles ni hagas push automático. Reporta cada prueba y cualquier bloqueo. Mantén master sin cambios.
