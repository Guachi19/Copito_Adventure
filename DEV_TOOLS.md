# Herramientas de desarrollo

Pulsa `F2` en la pantalla de fecha o en la portada para entrar directamente a la partida de pruebas, incluso antes del 24 de diciembre. El navegador recarga con `dev=1&devStart=1`. Ya dentro, `F2` abre o cierra la consola.

También puedes abrir explícitamente:

```text
http://localhost:8000/?unlock=1&dev=1
```

Para regresar a la partida normal, elimina los parámetros de desarrollo de la URL y recarga. Si acabas de actualizar, usa `Ctrl+F5` para evitar una copia antigua.

## Seguridad de partidas

El modo desarrollador usa exclusivamente la clave de almacenamiento
`copito-adventure-dev-save-v1`. Nunca lee ni sobrescribe
`copito-adventure-save-v1`, la partida normal. Los cambios hechos con `reset`
solo afectan a la partida de prueba.

En la partida normal, las herramientas siguen desactivadas durante el juego. El atajo de portada navega primero al modo de desarrollo.

## Comandos

| Comando | Descripción |
|---|---|
| `help` | Lista todos los comandos disponibles. |
| `map <area>` | Carga directamente un mapa registrado. |
| `tp <mapa\|objeto\|x,y> [piso\|spawn]` | Teletransporta por mapa, id de objeto o coordenadas. |
| `checkpoint list` | Lista checkpoints registrados en los datos de progresión. |
| `checkpoint load <id>` | Carga un checkpoint y reconstruye banderas previas conocidas. |
| `checkpoint reset <id>` | Reinicia y coloca al jugador en el checkpoint indicado. |
| `event list` | Lista eventos narrativos registrados. |
| `event activate <id>` | Activa las banderas de finalización del evento. |
| `event reset <id>` | Borra las banderas producidas por el evento. |
| `dialogue list` | Lista diálogos registrados más los diálogos principales. |
| `dialogue activate <id>` | Abre un diálogo de prueba. |
| `dialogue reset <id>` | Cierra y reinicia el diálogo indicado. |
| `combat list` | Lista arenas y combates registrados. |
| `combat start <id>` | Carga el área del combate y coloca al jugador en su zona segura. |
| `combat reset <id>` | Reinicia banderas y enemigos del combate indicado. |
| `unlock all` | Desbloquea personajes, progresión principal y gadgets en la partida de prueba. |
| `unlock character <id>` | Desbloquea un personaje: `copito`, `algodon`, `misky`, `suga`, `misty` o `julian`. |
| `unlock item <gadget>` | Compra y equipa un gadget registrado. |
| `unlock ability <id>` | Activa una habilidad como `dash`, `double_jump`, `mouse_pogo` o `suga`. |
| `unlock permission <flag>` | Establece directamente una bandera o permiso registrado. |
| `invincible on\|off` | Activa o desactiva la invulnerabilidad. |
| `heal` | Recupera toda la vida compartida. |
| `speed <px/s>` | Cambia la velocidad horizontal del jugador. |
| `debug hitboxes on\|off` | Dibuja personajes y enemigos como cajas. |
| `debug collisions on\|off` | Dibuja superficies sólidas y de una vía. |
| `debug coords on\|off` | Muestra coordenadas, área y checkpoint. |
| `debug fps on\|off` | Muestra FPS estimados. |
| `debug state on\|off` | Muestra vida, velocidades y estado interno. |
| `panel <maps\|checkpoints\|events\|combat>` | Abre y selecciona una pestaña del panel visual. |
| `save` | Guarda la partida de prueba independiente. |
| `reset` | Reinicia por completo la partida de prueba y recarga el juego desde el comienzo. No afecta la partida normal ni el volumen. |

Los comandos no distinguen mayúsculas/minúsculas solo por coincidencia exacta; las áreas válidas son:
`agora`, `bloque_21`, `bloque_20`, `bloque_14`, `coliseo`, `intercampus`, `bloque_16` y `bloque_19`.

## Consola

- `F2` abre y cierra.
- `Tab` completa comandos e identificadores conocidos.
- Flecha arriba/abajo recorre el historial.
- `Enter` ejecuta el comando.
- El panel visual permite pulsar mapas, checkpoints, eventos y combates sin escribir.

Los listados se generan al cargar los archivos reales `*_progression.json` y los mapas Tiled registrados.

### Pruebas directas de historia y combate

- `event activate misty_memory`: reproduce el recuerdo completo desde cualquier mapa y cierra F2. Al reabrir F2 la animación se pausa; no se marca el evento narrativo real como completado.
- `event reset misty_memory`: cancela/reinicia la escena de prueba; `event list` y la pestaña Eventos la incluyen.
- `combat start b16_professor`: prepara los tres circuitos en la partida de desarrollo, selecciona Misty y comienza el combate en el archivo.
- `combat reset b16_professor`: reinicia el jefe y deja al equipo en el checkpoint exterior; aquí puedes seleccionar a los ratones con T.
- Prueba de navegador: instala Playwright y ejecuta `node tests/misty_memory_browser.mjs` con el servidor local en el puerto 8765. Genera las cinco capturas del recuerdo.

### Bloque 19
- `map bloque_19`: carga el primer piso con el permiso en la partida de desarrollo.
- `checkpoint load b19_checkpoint_roof`: prepara la azotea; T o V permiten cambiar personaje antes de entrar.
- `combat start b19_alcides`: inicia el jefe de 30 PV y cierra F2.
- `combat reset b19_alcides`: restaura el jefe y sus escenas, deja a Copito en el checkpoint de azotea.
- `event activate b19_aftermath`: reproduce la conversación posterior a la victoria.
- `event activate b19_reunion_gift` / `event activate b19_reunion_no_gift`: previsualiza cada desenlace sin marcarlo como completado. `b19_reunion` elige según el inventario actual.
- `combat list`, `event list`, `checkpoint list` y las pestañas correspondientes incluyen los nuevos elementos.

### Encuentro de Misky y efectos de combate

- `event activate misky_rescue`: previsualiza las tres líneas del encuentro desde cualquier mapa, sin otorgar habilidades.
- `event reset misky_rescue`: reinicia la marca narrativa (no elimina a los ratones de una partida avanzada).
- Para probar el desbloqueo real en una partida de desarrollo nueva, usa `tp bloque_21 mouse_unlock` y cierra F2. Acércate a la cápsula; después de las tres líneas se habilitan Misky y Algodón.
- La pedrada de los cuatro personajes (X; Y para Algodón) usa un proyectil de 150 px con colisión durante el vuelo y recarga compartida de 2 s. Misty conserva la prioridad de garra sobre los dispositivos y cajas.
- El Alcidesbot maceta extiende y recoge su raíz en hasta 4 s si no atrapa a nadie (360 px máximo). El daño y agarre respetan paredes, inmunidad y escudo; tras enganchar al animal, el bot recoge la raíz a 220 px/s, también en vertical. El animal no controla su movimiento y sigue atado al llegar hasta usar su propio ataque cuerpo a cuerpo (J/U) o dash (K/L).
