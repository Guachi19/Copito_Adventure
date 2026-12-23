// Dialogue portraits are independent of the in-world sprites.
// Stable character IDs: copito, algodon, misky, misty.
const directory = "./src/assets/portraits/";
const expressionLabels = {
  happy: "feliz",
  angry: "enojado",
  worried: "preocupado",
  neutral: "normal",
  laugh: "riendo",
};
const pet = (id, displayName, extra = {}) => Object.freeze({
  name: displayName,
  expressions: Object.freeze({
    happy: directory + id + "_happy.png",
    angry: directory + id + "_angry.png",
    worried: directory + id + "_worried.png",
    laugh: directory + "coliseo/" + id + "_risa.png",
    ...extra,
  }),
});

export const PET_PORTRAITS = Object.freeze({
  copito: pet("copito", "Copito", {neutral: directory + "copito_neutral.png"}),
  algodon: pet("algodon", "Algodón"),
  misky: pet("misky", "Misky"),
  misty: pet("misty", "Misty"),
});

// The result can be used as a line in any dialogue, even in a multi-speaker scene.
export function petDialogueLine(character, expression, text) {
  const pet = PET_PORTRAITS[character];
  const portrait = pet?.expressions[expression];
  if (!portrait) throw new Error(`Retrato no disponible: ${character}/${expression}`);
  return {
    text,
    name: pet.name.toUpperCase(),
    portrait,
    portraitAlt: pet.name,
    expression: expressionLabels[expression],
  };
}
