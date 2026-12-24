// Las escenas son datos; el motor conserva el control de las transiciones.
import { clipDuration } from "../cinematics/xamanthaFlashback.js";
import { petDialogueLine } from "./portraits.js";
const portrait = "./src/assets/portraits/";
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
    human("ALCIDES", "alcides_happy.png", "Si niña, no se preocupe, es que mire unos ratones por el laboratorio de física y me preocupa que salgan más"),
  ],
  miskyRescue: [{
    ...petDialogueLine("copito","worried","Tu! como llegaste aqui"),
    scene: "Encuentro con Misky",
    lines: [
      petDialogueLine("copito","worried","Tu! como llegaste aqui"),
      petDialogueLine("misky","happy","No solo yo, tambien vino Misty a buscar a nuestra querida Xamantha, vamos a buscarla"),
      petDialogueLine("copito","happy","Adelante entonces, necesitare su ayuda para romper los seguros de este bloque"),
    ],
  }],
  b21End: [human("ALCIDES", "alcides_angry.png", "Agh, alguien rompió las computadoras del 2do y 4to piso, ahora hay que repararlo")],
  b20Alcides: [human("ALCIDES", "alcides_happy.png", "Mire que había un gato por aquí, compre unos chumrus pero no sé lo he podido dar, me pregunto dónde estará, casi seguro entro al bloque 14")],
  mistyMemory: [{
    name: "XAMANTHA", portrait: portrait + "xamantha_angry.png",
    scene: "Recuerdo de Misty", vignette: "xamantha-flashback", flashbackClip: "mistyMemory",
    timedLines: [0, clipDuration("deposit")],
    lines: [
      "Ay no, que pereza no quiero ir Juli...",
      {...petDialogueLine("misty", "worried", "Encontré a Xamantha guardando algo en el otro lado del bloque, pero como estaba sucia, me venía a bañar cuando rompí algo y los Alcides bot llegaron para atacarme"), theme: "cat"},
    ],
  }],
  b14Backpack: [
    human("SUGA", "gata_portrait.png", "¡Es la mochila de Xamantha! Seguramente se fue a buscar a Julián.", {theme: "cat"}),
  ],
  coliseoJulian: [
    {...petDialogueLine("misty", "worried", "Creímos que aquí estaría Xamantha, ¿la has visto?"), lines:["Creímos que aquí estaría Xamantha, ¿la has visto?"], theme:"cat"},
    human("JULIÁN", "julian_worried.png", "ay... Tal vez fue a traer algo a minas?"),
    human("JULIÁN", "julian_excited.png", "vayan rápido antes de que parta el intercampus"),
  ],
  nachito: [{
    name: "CARTA", portrait: "./src/assets/items/nachito.webp", portraitAlt: "Nachito, peluche de búho con saco de la Nacho",
    lines: ["Esto pondrá muy feliz a Xama"], scene: "Nachito recuperado",
  }],
  b19Aftermath: [
    human("XAMANTHA", "xamantha_lab_happy.png", "Decano, ya termine de lavar las cajas Petri, disculpe la demora"),
    human("ALCIDES", "alcides_portrait.png", "No se preocupe, sus animales vinieron a jugar un rato asi que los estaba entreteniendo"),
    human("XAMANTHA", "xamantha_lab_scared.png", "No puede ser que ellos hayan roto todo eso!!"),
    human("ALCIDES", "alcides_portrait.png", "No se preocupe, son solamente prototipos, estaba verificando su uso para la facultad, aunque como rompieron muchos, usted y julian tendran que trabajar varias horas de corresponsabilidad para pagarlos"),
    {name:"JULIÁN Y XAMANTHA",portraits:[{name:"Julián",src:portrait+"julian_worried.png"},{name:"Xamantha",src:portrait+"xamantha_lab_scared.png"}],lines:["NOOOOOOO"]},
  ],
  b19ReunionGift: [
    {name:"COPITO",portrait:portrait+"copito_happy.png",memory:"./src/assets/items/nachito.webp",lines:[{text:"¡Xama! Te trajimos a Nachito.",memory:"./src/assets/items/nachito.webp"}]},
    human("XAMANTHA","xamantha_lab_happy.png","¡Nachito! Me alegra ver a quienes amo venir a buscarme.",{scene:"Reencuentro",vignette:"reunion",gift:true}),
  ],
  b19ReunionNoGift: [
    human("XAMANTHA","xamantha_lab_happy.png","¡Copito! ¡Vinieron todos a buscarme!",{scene:"Reencuentro",vignette:"reunion"}),
    human("XAMANTHA","xamantha_angry.png","¡Julián! ¿Cómo así que no estabas vigilando a Copito?"),
    human("JULIÁN","julian_worried.png","¡Perdón, amor! Estábamos buscándote."),
    human("XAMANTHA","xamantha_lab_happy.png","Ay, ven acá. Los amo a todos.",{scene:"Reencuentro",vignette:"reunion"}),
  ],
};
