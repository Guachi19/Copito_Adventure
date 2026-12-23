import fs from "node:fs";
import assert from "node:assert/strict";
import { PET_PORTRAITS, petDialogueLine } from "../src/data/portraits.js";

const root = process.cwd();
const characters = ["copito", "algodon", "misky", "misty"];
const required = ["happy", "angry", "worried", "laugh"];
const coliseo = JSON.parse(fs.readFileSync(root + "/src/assets/portraits/coliseo/portraits.json", "utf8"));
assert.deepEqual(Object.keys(PET_PORTRAITS), characters);
for (const id of characters) {
  for (const expression of [...required, ...(id === "copito" ? ["neutral"] : [])]) {
    const line = petDialogueLine(id, expression, "Texto de prueba");
    assert.equal(line.text, "Texto de prueba");
    assert(line.name && line.portraitAlt && line.expression);
    const data = fs.readFileSync(root + "/" + line.portrait);
    assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", line.portrait);
    const w = data.readUInt32BE(16), h = data.readUInt32BE(20);
    assert(w >= 400 && h >= 400, "Retrato demasiado pequeño: " + line.portrait);
    assert.equal(w, h, "El retrato debe ser cuadrado: " + line.portrait);
    assert([4,6].includes(data[25]) || data.includes(Buffer.from("tRNS")), "Se requiere transparencia: " + line.portrait);
    if (expression === "laugh") assert.deepEqual([w,h], coliseo.portraits[id].size);
  }
  const names = required.slice(0, 3).map(e => petDialogueLine(id, e, "").portrait);
  assert.equal(new Set(names).size, 3);
}
assert.throws(() => petDialogueLine("misky", "inexistente", "X"), /Retrato no disponible/);
assert.equal(petDialogueLine("algodon","happy","X").name, "ALGODÓN");
console.log("Retratos: las 4 mascotas, expresiones, archivos PNG y líneas multispeaker OK");
