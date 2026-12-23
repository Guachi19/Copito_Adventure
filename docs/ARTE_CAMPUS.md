# Dirección artística · Campus

Primera pasada artística de los seis mapas jugables, inspirada en la referencia de concreto cálido, vigas amarillas, plantas tropicales y paisaje montañoso. Es una reinterpretación del campus para el juego, no un plano real ni una reconstrucción fotográfica.

## Qué cambió

- Atlas original generado de nueve ambientes, comprimido en WebP: src/assets/maps/campus_art.webp. Taller, cómputo, electrónica, cafetería, galería abierta, biblioteca, bioquímica, coliseo y taller de robots.
- src/world/campusArt.js lee las salas ya existentes del TMJ para seleccionar fondos y letreros, anclando cada módulo a la superficie principal local. B21 conserva los temas de sus cuatro plantas; B20 tiene espacios comerciales y zonas verdes; B14 tiene biblioteca, arena y archivo; B16 tiene bioquímica y archivos; Ágora y Coliseo también tienen tratamiento propio.
- Textura de concreto y borde visible de las plataformas se dibujan sobre las celdas de colisión existentes. La altura real de apoyo no cambia. Arte de fondo y columnas no tienen colisión.
- HUD, checkpoints y marco exterior siguen una paleta verde, ámbar y concreto. Los sprites jugables, sus tamaños, los controles, los gadgets y las historias no se modificaron.
- El atlas se decodifica una vez, se dibujan solo los módulos y baldosas visibles y se usa el tileset anterior si no se carga. Se diseñó para respetar los anillos de B21/B14 sin mover salas ni objetos.

## Edición y mezcla de ramas

La dirección artística vive en un módulo de renderizado y su hoja de estilo independiente. No se editó ningún TMJ, mapa de colisiones, propiedad de progreso, objeto interactivo ni sprite. Para nuevas salas, el estilo puede asignarse mediante roomStyle y la tabla de paletas. Esto permite continuar los diálogos en su rama sin tener que duplicar los mapas ni las texturas.

La primera pasada usa módulos reutilizables, por lo que ciertos pasillos repiten motivos; aún falta pulir estructuras singulares, efectos de luces/anims y decoración manual por nivel. El atlas no es un tileset de Tiled; el motor lo usa como fondo y textura de las plataformas, con la exportación TMJ original como fuente física.

## Validación

- tests/campus_art_regression.mjs verifica los seis mapas, selección de fondos, límites de recortes, fallback y que el dibujo no modifica colisiones, objetos ni flags.
- Se renderizaron capturas del bucle real de juego en Canvas nativo, desde checkpoints en los seis mapas. No sustituye una partida manual en navegador.
- Ejecutar el conjunto de regresiones con Node desde la raíz del proyecto.
