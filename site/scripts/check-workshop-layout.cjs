/* Verifica a geometria da montagem sem depender de WebGL ou de novas bibliotecas. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../lib/workshop-layout.ts");
const source = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
}).outputText;
const compiled = new Module(filename, module);
compiled.filename = filename;
compiled.paths = module.paths;
compiled._compile(source, filename);
const { workshopLayout, initialLayerPresence, editableWorkshopLayers, getEditableLayers } = compiled.exports;
const { layers } = require("../lib/workshop-layers.json");
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);
const position = (layout, key) => layout.positions.find((item) => item.key === key);

// A receita inicial precisa preservar as posições já aprovadas no Blender.
for (const opening of [0, 1]) {
  const layout = workshopLayout(opening, initialLayerPresence());
  for (const layer of layers) {
    const item = position(layout, layer.name);
    close(item.y, opening ? layer.opened + 0.45 : layer.closed);
    close(item.opacity, 1);
    close(item.x, 0);
  }
}

// Uma segunda porção de frango move somente o que vem acima dela.
for (const opening of [0, 1]) {
  const base = workshopLayout(opening, initialLayerPresence());
  const presence = initialLayerPresence();
  presence.chicken[1] = 1;
  const extra = workshopLayout(opening, presence);
  const chicken = editableWorkshopLayers.find(({ id }) => id === "chicken");
  const spacing = opening ? chicken.height + 0.16 : 0.88;
  for (const id of ["bottom", "lettuce", "tomato", "onion", "bacon", "chicken"]) {
    close(position(base, id).y, position(extra, id).y);
  }
  for (const id of ["cheese", "top"]) close(position(extra, id).y - position(base, id).y, spacing);
}

// Receitas e todas as combinações: proteína fixa em 1–2; adicionais em 0–2.
let checked = 0;
for (const suffix of ["", "-bovino", "-onion-rings"]) {
  const config = require(`../lib/workshop-layers${suffix}.json`);
  const editable = getEditableLayers(config);
  function combinations(index, quantities) {
    if (index < editable.length) {
      const { id } = editable[index];
      for (let quantity = ["chicken", "beef"].includes(id) ? 1 : 0; quantity <= 2; quantity++) {
        combinations(index + 1, { ...quantities, [id]: quantity });
      }
      return;
    }
    for (const opening of [0, .25, .5, .75, 1]) {
      const presence = initialLayerPresence(config);
      for (const { id } of editable) presence[id] = [Number(quantities[id] >= 1), Number(quantities[id] >= 2)];
      const layout = workshopLayout(opening, presence, config);
      const visible = layout.positions.filter(({ opacity }) => opacity === 1);
      assert.equal(visible.length, 2 + Object.values(quantities).reduce((total, quantity) => total + quantity, 0));
      assert.ok(layout.top > 0 && Number.isFinite(layout.top));
      for (const item of layout.positions) assert.ok(Number.isFinite(item.x) && Number.isFinite(item.y));
      for (let i = 1; i < visible.length; i++) assert.ok(visible[i].y > visible[i - 1].y, `Camadas fora de ordem: ${suffix} ${JSON.stringify(quantities)}`);
      close(position(layout, "bottom").y, config.layers[0].closed + (config.layers[0].opened - config.layers[0].closed) * opening + opening * .45);
      assert.equal(visible.filter(({ key }) => key === "top" || key === "bottom").length, 2);
    }
    checked++;
  }
  combinations(0, {});
}
assert.equal(checked, 702);
console.log(`${checked} combinações verificadas em cinco posições da abertura; pão e proteína preservados.`);
