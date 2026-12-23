# Copito Adventure — Entrega completa hasta Bloque 16

**17 ZIP originales verificados por CRC**, todas sus guías Markdown (en docs_paquetes, separadas por paquete), 3 documentos sueltos y el PNG corregido de Julián, además de las reglas y el prompt maestro. Ningún cambio en GitHub.

## Uso rápido en Windows / VS Code

1. Extrae este ZIP en una carpeta aparte del repo, por ejemplo Downloads/Copito_Adventure_Entrega_Completa. No descomprimas todos los ZIP encima del repositorio.
2. Abre tu copia local de Copito_Adventure en VS Code. Copia el contenido de PROMPT_MAESTRO_CODEX.md en Codex e indica la ruta de la carpeta descomprimida.
3. Codex puede ejecutar `py preparar_assets.py` desde la carpeta de entrega (Linux/macOS: `python3 preparar_assets.py`). Prepara los assets vigentes en integracion_preparada/src/assets y crea su manifiesto. **No escribe en GitHub ni en el repo**.
4. Codex debe fusionar con cuidado, implementar el motor y probar según REGLAS_INTEGRACION.md y las guías originales. No debes instalar cada ZIP por separado.
5. Ejecuta el juego desde la raíz con `py -m http.server 8000`. Prueba http://localhost:8000/?unlock=1. La publicación normal continúa bloqueada hasta 24/12/2026.

## Inventario (orden de integración)

| # | Paquete | Uso |
|---:|---|---|
| 1 | Copito_Adventure_Sprites.zip | Base; conservar iguales en repo |
| 2 | Copito_Adventure_Assets_v2.zip | Base y animación; no reinstalar JS |
| 3 | Copito_Adventure_Retratos_Husky.zip | Retratos HD y husky |
| 4 | Copito_Adventure_Coordinacion.zip | Guías coordinación, no sobreescribir AGENTS |
| 5 | Copito_Adventure_Animaciones_v3.zip | Combate y actores |
| 6 | Copito_Adventure_Habilidades_v4.zip | Dash, pogo, Suga, Misky con flor |
| 7 | Copito_Adventure_Alcides_Concepto_v1.zip | Idles robots y retrato neutral |
| 8 | Copito_Adventure_Alcides_v2.zip | A.I.cides definitivo y dos expresiones |
| 9 | Copito_Adventure_Personajes_v5.zip | Ataques bots, expresiones y Xamantha lab |
| 10 | Copito_Adventure_Mapa_El_Volador_v1.zip | Menú y grafo mundial |
| 11 | Copito_Adventure_Agora_v1.zip | Histórico: reemplazado por Ágora V2 |
| 12 | Copito_Adventure_Agora_v2.zip | Nivel definitivo de diseño Ágora |
| 13 | Copito_Adventure_Bloque21_v1.zip | Histórico: reemplazado por B21 V2 |
| 14 | Copito_Adventure_Bloque21_v2.zip | Cuatro anillos y llave B20 |
| 15 | Copito_Adventure_Mapas_20_14_Coliseo.zip | Mapas, gadgets y retratos |
| 16 | Coliseo_Retratos_De_Risa.zip | Duplicado: retratos ya incluidos en Mapas 20/14/Coliseo |
| 17 | Copito_Adventure_Bloque16.zip | Laboratorios y permiso del B19 |

## Estado remoto comprobado

Repositorio https://github.com/Guachi19/Copito_Adventure, rama master. Se leyeron README.md, index.html, styles.css, src/game.js y src/entities/copitoAnimation.js; se compararon 10 PNG contra el material de los paquetes. Nueve idénticos; julian_idle de Assets v2 difiere y la corrección suelta coincide con GitHub. El remoto ya tiene animación básica y retratos iniciales, y un enemigo Husky. Los niveles nuevos no están integrados en el src/game.js leído. No puedo comprobar cambios de VS Code aún sin push.

El material de los niveles es geometría de blockout, datos, guías, imágenes conceptuales, sprites, prototipos y tests separados; no es un juego ya integrado. Mis decisiones técnicas de normalización de flags, resolución de versiones, controles provisionales y ruta se documentan en REGLAS_INTEGRACION.md. El B19, Intercampus y fases finales no tienen niveles terminados.

## Datos de verificación

INVENTARIO.json incluye hashes SHA-256 y tamaño de cada ZIP. preparar_assets.py valida los hashes, las prioridades y genera un manifiesto por asset. Si encuentra conflictos no autorizados, falla antes de copiar. Los tests originales se conservan dentro de sus ZIP; ejecutarlos en carpetas independientes.
