// Narrative content only. Gameplay continues to grant rewards and checkpoints.
import { petDialogueLine } from "./portraits.js";
const portraits = "./src/assets/portraits/";
const line = (text, portrait, expression) => ({
  text, portrait: portraits + portrait, expression,
});

export const agoraDialogues = {
  intro: {
    name: "COPITO", portraitAlt: "Copito",
    lines: [
      {...petDialogueLine("copito", "worried", "Ñaaaaaam, acabo de despertar, Tengo algo de... Y mi Xamantha!?"), memory: portraits + "xamantha_portrait.png"},
      petDialogueLine("copito", "neutral", "Ay noooo tengo que encontrarla, dónde está que le ocurrió, seguramente Julián sabe dónde está ella"),
    ],
  },
  firstHusky: {
    name: "COPITO", portraitAlt: "Copito",
    lines: [petDialogueLine("copito", "angry", "Grrrrrr un Husky")],
  },
  firstHuskyDefeated: {
    name: "COPITO", portraitAlt: "Copito",
    lines: [petDialogueLine("copito", "angry", "Seguramente ustedes tienen a mi Xamantha")],
  },
  backpack: {
    name: "JULIÁN", portraitAlt: "Julián",
    lines: [
      petDialogueLine("copito", "worried", "Hola Julián, ¿has visto a Xamantha?"),
      line("Hola Copito, no, yo venía acá creyendo que estabas con Xamantha", "julian_excited.png", "feliz"),
      line("pero la verdad, he visto muchos Alcidesbot rondando por ahí, tal vez tiene relación, ve al bloque 21 y busca a Alcides, tengo tu mochila, ten querido", "julian_worried.png", "preocupado"),
    ],
  },
  suga: {
    name: "SUGA", portraitAlt: "Suga", theme: "cat",
    portrait: portraits + "gata_portrait.png",
    lines: ["Ñam, mi dueño se preocupa demasiado por ti, déjame ayudarte mientras tanto"],
  },
};

// Prefer the map's own floor data instead of assigning arbitrary screen heights.
// While airborne keep the last confirmed floor to avoid flicker during jumps.
export function agoraFloorAt(actor, surfaces, tileSize, previousFloor = 1) {
  if (!actor.grounded) return previousFloor;
  const x = actor.x + actor.width / 2, feet = actor.y + actor.height;
  const support = surfaces.find(s =>
    x >= s.x1 * tileSize && x < s.x2 * tileSize &&
    Math.abs(s.y * tileSize - feet) <= 3);
  if (support) return support.floor;
  // Old maps and incomplete metadata still distinguish the main three levels.
  return feet >= 2112 || (x > 6000 && feet >= 1728) ? 1 : feet >= 1000 ? 2 : 3;
}
