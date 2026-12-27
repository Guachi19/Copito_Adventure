// The exact joke supplied by Julián. Kept independent from the movement engine
// and the other story branch so it can be merged as a self-contained scene.
const root="./src/assets/portraits/";
const laugh=(name,file)=>({name,src:root+"coliseo/"+file+"_risa.png"});

export const coliseoSuggestion=[
  {
    name:"SUGA",portrait:root+"gata_portrait.png",portraitAlt:"Suga",theme:"cat",
    lines:["Seguramente estén en un lugar donde Julián y Xamantha irían juntos"]
  },
  {
    name:"COPITO",portrait:root+"copito_neutral.png",portraitAlt:"Copito",
    lines:["Vamos al coliseo, seguramente ambos fueron a entrenar"]
  }
];

export const coliseoPunchline=[
  {
    name:"LOS ANIMALES",theme:"cat",
    portraits:[
      laugh("Copito","copito"),laugh("Suga","suga"),laugh("Misty","misty"),
      laugh("Algodón","algodon"),laugh("Misky","misky")
    ],
    lines:["Kahahaahahahaakahajahahah ay si, como si fuesen a venir esos 2 acá"]
  },
  {
    name:"XAMANTHA",scene:"Muy lejos de aquí",portraits:[laugh("Julián","julian"),laugh("Xamantha","xamantha")],
    lines:["No sé que ocurrió, pero seguramente algo muy chistoso ha pasado"]
  }
];

// Each card is a standard dialogue, so mouse, touch and keyboard continue
// to use the existing interaction and pause system.
export function playColiseoCards(open,cards,onComplete){
  let index=0,offset=0;
  const total=cards.reduce((n,c)=>n+c.lines.length,0);
  const next=()=>{
    if(index===cards.length){onComplete?.();return true;}
    const card=cards[index++];
    const lineStart=offset;
    offset+=card.lines.length;
    return open({...card,lineStart,total,cinematic:true,onClose:next,continueLabel:index<cards.length?"Continuar":"Cerrar"});
  };
  return next();
}
