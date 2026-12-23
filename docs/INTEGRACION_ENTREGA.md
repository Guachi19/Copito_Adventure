# Integración de la entrega completa

## Rama

`feature/integracion-campus`

## Recursos preparados

- 146 assets validados desde `Copito_Adventure_Entrega_Completa`.
- Todos los PNG existentes idénticos se conservaron.
- La entrega se preparó fuera del repositorio en `integracion_preparada`.
- Se agregaron mapas TMJ, progresión, retratos, sprites de combate y bloques de enemigos.

## Motor

- `src/world/tiledLoader.js` carga mapas TMJ y normaliza superficies sólidas,
  atravesables y objetos de zonas.
- Ágora, B21, B20, B14, Coliseo y B16 están registrados como áreas.
- B21 conserva wrap X horizontal sin wrap Y.
- B19 e Intercampus no tienen nivel definitivo y siguen pendientes.

## Guardado

La clave existente `copito-adventure-save-v1` conserva los campos anteriores.
Se prepara una migración con `area`, `progression` y `catHintSeen`.
