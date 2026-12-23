// Las escenas son datos; el motor conserva el control de las transiciones.
import { petDialogueLine } from "./portraits.js";
const portrait = "./src/assets/portraits/";
const sprites = "./src/assets/sprites/";
const human = (name, file, text, extra = {}) => ({
  name, portraitAlt: name, portrait: portrait + file, lines: [text], ...extra
});
export const storyScenes = {
  farewell: [human("XAMANTHA", "xamantha_portrait.png", "regreso en un momento", {
    illustration: "./src/assets/cinematics/xamantha_pat_head.webp",
    vignette: "pat-head",
    scene: "Un momento antes…",
  })],
  b21Arrival: [
    human("XAMANTHA", "xamantha_lab_scared.png", "oiga, decano, esas cosas son seguras rondando por ahí, se miran algo... Volátiles", {scene: "Antes · Bloque 21"}),
    human("ALCIDES", "alcides_portrait.png", "Si niña, no se preocupe, es que mire unos ratones por el laboratorio de física y me preocupa que salgan más"),
  ],
  b21End: [human("ALCIDES", "alcides_angry.png", "Agh, alguien rompió las computadoras del 2do y 4to piso, ahora hay que repararlo")],
  b20Alcides: [human("ALCIDES", "alcides_portrait.png", "Mire que había un gato por aquí, compre unos chumrus pero no sé lo he podido dar, me pregunto dónde estará, casi seguro entro al bloque 14")],
  mistyMemory: [
    human("XAMANTHA", "xamantha_angry.png", "Ay no, que pereza no quiero ir Juli...", {
      scene: "Recuerdo de Misty", vignette: "outfit", labSprite: sprites + "xamantha_lab_idle.png", casualSprite: sprites + "xamantha_idle.png",
    }),
    {name: "MISTY", theme: "cat", scene: "Recuerdo de Misty", vignette: "outfit", labSprite: sprites + "xamantha_lab_idle.png", casualSprite: sprites + "xamantha_idle.png", lines: [
      petDialogueLine("misty", "worried", "Encontré a Xamantha guardando algo en el otro lado del bloque, pero como estaba sucia, me venía a bañar cuando rompí algo y los Alcides bot llegaron para atacarme"),
    ]},
  ],
  b14Backpack: [
    human("SUGA", "gata_portrait.png", "¡Es la mochila de Xamantha! Seguramente se fue a buscar a Julián.", {theme: "cat"}),
  ],
  coliseoJulian: [
    human("JULIÁN", "julian_worried.png", "ay... Tal vez fue a traer algo a minas?"),
    human("JULIÁN", "julian_excited.png", "vayan rápido antes de que parta el intercampus"),
  ],
  nachito: [{
    name: "CARTA", portrait: "./src/assets/items/nachito.webp", portraitAlt: "Nachito, peluche de búho con saco de la Nacho",
    lines: ["Esto pondrá muy feliz a Xama"], scene: "Nachito recuperado",
  }],
};
