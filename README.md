# Copito Adventure

Esqueleto de metroidvania para navegador, creado con HTML, CSS y JavaScript sin dependencias.

## Jugar en local

Desde la carpeta del proyecto:

```powershell
py -m http.server 8000
```

Abre `http://localhost:8000`.

Para trabajar antes del 24 de diciembre sin que aparezca el bloqueo, abre:

```text
http://localhost:8000/?unlock=1
```

Para probar Copito con sus nuevas animaciones y ver los sprites estáticos de
Julián y la gata sin cambiar la escena pública:

```text
http://localhost:8000/?unlock=1&debugSprites=1
```

El bloqueo sigue activo en GitHub Pages y en cualquier enlace normal. El parámetro `unlock=1` solo desactiva la pantalla temporalmente en el navegador donde lo abras.

## Controles

- `A` / `D` o flechas: mover
- `W`, `Espacio` o `X`: saltar
- `J`: atacar
- `K`: dash (después de conseguir el orbe)
- `P` o `Escape`: pausar

En móviles y tablets se muestran controles táctiles.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube esta carpeta.
2. En GitHub, abre **Settings > Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige la rama principal y la carpeta `/ (root)`.
5. Guarda. GitHub Pages publicará el juego en unos minutos.

No necesitas compilar nada: GitHub Pages puede servir estos archivos directamente.

## Dónde extender el juego

- `src/game.js`: física, cámara, estados, enemigos y nivel.
- `styles.css`: presentación y controles táctiles.
- `index.html`: estructura de la página.

El proyecto incluye una habitación horizontal, cámara, plataformas, salto, ataque, enemigo, vida, checkpoint, orbe de habilidad y guardado local. Es una base para reemplazar los gráficos geométricos por sprites y añadir nuevas zonas.

El juego permanece bloqueado hasta el 24 de diciembre de 2026. Desde esa fecha se habilita automáticamente en el navegador.

## Integración de campus

La rama local `feature/integracion-campus` incluye los mapas de entrega como
datos Tiled ortogonales. Ágora es el nivel inicial jugable nuevo; B21, B20,
B14, Coliseo y B16 se cargan mediante el cargador común cuando sus portales
están habilitados.

B19 e Intercampus siguen pendientes y muestran un estado claro sin inventar
un mapa definitivo.

## Ágora V2

- Ágora es el nivel inicial jugable.
- Las colisiones se cargan desde `src/assets/maps/agora/agora.tmj`.
- El piso 1 utiliza el mapa de subsuelo, taller y depósito oriental.
- El piso 2 contiene pasarelas, plaza, taller de Julián y accesos elevados.
- El piso 3 contiene azotea, jardín, huerta y mirador.
- La mochila y el mapa El Volador se adquieren al iniciar Ágora.
- El dash se adquiere al activar el checkpoint `cp_dash`.
- Suga se desbloquea en `cp_suga`.

## Controles y acciones

- `A`, `D` o flechas: mover.
- `W`, `Espacio` o `X`: saltar.
- `J`: atacar.
- `K`: dash.
- `P` o `Escape`: abrir el menú.
- `M`: abrir el mapa El Volador.
- Enter, E o J: avanzar diálogos.

En móviles están disponibles los controles táctiles debajo del canvas.

## Guardado

La partida usa `localStorage` con la clave `copito-adventure-save-v1`.

`Guardar partida` conserva posición, checkpoint, vida, orbe, dash, enemigo,
hint de Suga y progreso del área activa. Recargar sin guardar vuelve al último
guardado manual.

La clave antigua se conserva y admite migración. Una nueva partida reinicia el
progreso y comienza en Ágora.

## Mapas y niveles incluidos

- Ágora V2: nivel inicial activo.
- Bloque 21 V2: TMJ registrado, con wrap horizontal previsto.
- Bloque 20: TMJ registrado.
- Bloque 14: TMJ registrado.
- Coliseo: TMJ registrado.
- Bloque 16: TMJ registrado.
- Bloque 19 e Intercampus: estado pendiente; no tienen nivel jugable.

## Ejecución local

Desde la raíz del proyecto:

```powershell
py -m http.server 8000
```

URL de prueba desbloqueada:

```text
http://localhost:8000/?unlock=1
```

Modo visual de sprites:

```text
http://localhost:8000/?unlock=1&debugSprites=1
```

El bloqueo normal permanece activo hasta el 24 de diciembre de 2026.
