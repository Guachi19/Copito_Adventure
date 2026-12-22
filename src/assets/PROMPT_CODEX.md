# Encargo para Codex (VS Code)

Trabaja sobre mi copia local de Copito_Adventure. Antes de editar, consulta git status,
lee README.md, src/assets/maps/README_MAPAS.md y todos los cambios actuales.
No descartes cambios locales ni sobreescribas ramas. El paquete fue preparado a partir
de master bf4015077ff6446c3c69a8a93613010db23f7dfe ("Menu y app de Sprites").
Si el código local difiere, adapta la integración mínima a la estructura real.

Objetivo: integrar únicamente la animación de Copito y habilitar una prueba visual
de los nuevos sprites estáticos de Julián y la gata, conservando la lógica existente.

1. Los archivos nuevos están en src/assets/sprites/; no reemplaces copito_idle.png
   ni xamantha_idle.png, que ya están en el repo. Las hojas horizontales nuevas son
   copito_walk.png (4 × 96x80), copito_jump.png (2 × 96x80) y copito_fall.png (2 × 96x80).
   El manifiesto copito_animation_manifest.json documenta sus tamaños, tiempos y anclas.
2. Usa el módulo nuevo src/entities/copitoAnimation.js: importa createCopitoAnimator
   desde src/game.js, instancia con { idleImage: spriteCopito }, llama update(player, dt)
   justo después de updatePlayer(dt) dentro del update activo y usa draw(ctx, player)
   en drawPlayer() dentro de la transformación ya existente. No dupliques translate
   ni scale; conserva parpadeo de invulnerabilidad, ataque, fallback y drawWorld.
3. Movimiento en suelo: walk en bucle a 10 fps si |vx| > 12; idle si no se mueve.
   En aire, jump si vy < 0, fall si vy >= 0; no repetir estas secuencias.
   Pausa y pantalla inicial deben congelar avance temporal. Flip con player.facing.
   Sin cambiar hitbox actual (69×48), velocidad, salto, dash, checkpoints, orbe, guardado,
   menú, desbloqueo del 24 de diciembre, controles táctiles ni historia.
4. Usa julian_idle.png (64x152, mira a izquierda), gata_idle.png (56x64, mira a izquierda).
   Mantén proporción, alinea a suelo, muestra ambos solo en una escena/modo de prueba
   explícito (?unlock=1&debugSprites=1, por ejemplo), sin alterar la ubicación narrativa
   ni el nivel público. No inventes nombres de la gata o diálogos definitivos.
5. Sirve con py -m http.server 8000 y abre http://localhost:8000/?unlock=1.
   Prueba caminar ambos sentidos, frenar, saltar y caer, ataque, dash, pausa, carga,
   guardado y ausencia de errores de sprite / 404. Compara antes y después.
   Si no puedes abrir navegador, ejecuta validaciones de JS y explícita qué queda manual.
6. En la salida dame lista de archivos cambiados, pruebas y errores pendientes.
   No hagas commit, push ni merge sin autorización de Julián. No integres mapas todavía.
