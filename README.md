# Copito Adventure

Esqueleto de metroidvania para navegador, creado con HTML, CSS y JavaScript sin dependencias.

## Jugar en local

Desde la carpeta del proyecto:

```powershell
py -m http.server 8000
```

Abre `http://localhost:8000`.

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
