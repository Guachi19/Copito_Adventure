# Retratos narrativos de mascotas

Los retratos son PNG independientes, con transparencia, en `src/assets/portraits/`.
No se sustituyen los sprites de animación ni se modifica la física de los personajes.

| Mascota (ID) | Feliz | Enojado | Preocupado | Normal | Risa |
|---|---|---|---|---|---|
| Copito (`copito`) | `copito_happy.png` | `copito_angry.png` | `copito_worried.png` | `copito_neutral.png` | `coliseo/copito_risa.png` |
| Algodón (`algodon`) | `algodon_happy.png` | `algodon_angry.png` | `algodon_worried.png` | — | `coliseo/algodon_risa.png` |
| Misky (`misky`) | `misky_happy.png` | `misky_angry.png` | `misky_worried.png` | — | `coliseo/misky_risa.png` |
| Misty (`misty`) | `misty_happy.png` | `misty_angry.png` | `misty_worried.png` | — | `coliseo/misty_risa.png` |

Para añadir una línea con el nombre, expresión y retrato de una mascota:

```js
import { petDialogueLine } from "./portraits.js";

// En las líneas de una escena de diálogo:
petDialogueLine("misky", "worried", "Texto de la conversación")
petDialogueLine("copito", "happy", "Texto de Copito")
```

Expresiones aceptadas: `happy`, `angry`, `worried`, `laugh` y, solo para Copito, `neutral`.
La función devuelve el formato que reconoce el componente de diálogo existente.
Suga conserva su retrato original de soporte.
