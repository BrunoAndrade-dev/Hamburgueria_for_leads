const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const filename = path.resolve(__dirname, "../lib/workshop-combo.ts");
const compiled = new Module(filename, module);
compiled.filename = filename;
compiled.paths = module.paths;
compiled._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, filename);
const { initialCombo, comboReducer: reduce, comboDecisions: decisions, comboItems } = compiled.exports;

let state = initialCombo();
assert.equal(decisions(state).complete, false);
assert.deepEqual(reduce(state, { type: "side", id: "fries", delta: 1 }), state, "Porção exige escolha de tamanho");
state = reduce(state, { type: "size", id: "fries", size: "medium" });
assert.equal(decisions(state).sides, false, "Escolher tamanho sem adicionar não conclui a etapa");
for (let i = 0; i < 4; i++) state = reduce(state, { type: "side", id: "fries", delta: 1 });
assert.equal(state.fries.quantity, 2);
state = reduce(state, { type: "size", id: "nuggets", size: "large" });
state = reduce(state, { type: "side", id: "nuggets", delta: 1 });
assert.equal(comboItems(state).items.length, 2, "Batata e nuggets podem coexistir");
assert.equal(decisions(state).complete, false, "Bebida precisa de escolha explícita");
state = reduce(state, { type: "soda", delta: 5 });
assert.equal(state.soda, 2);
assert.equal(decisions(state).complete, true);
assert.equal(comboItems(state).items.length, 3, "Duas porções não duplicam o objeto da cena");
state = reduce(state, { type: "no-sides", checked: true });
assert.equal(state.fries.quantity + state.nuggets.quantity, 0);
assert.equal(decisions(state).complete, true);
state = reduce(state, { type: "no-drink", checked: true });
assert.equal(state.soda, 0);
assert.equal(decisions(state).complete, true, "Recusar ambas as etapas também libera a combinação");
state = reduce(state, { type: "no-drink", checked: false });
assert.equal(decisions(state).complete, false);

const assets = require("../public/media/workshop/combo/validation-front.json");
assert.equal(assets.length, 7);
for (const asset of assets) {
  assert.ok(asset.closed && asset.volume > 0 && asset.width > 0 && asset.depth > 0 && asset.height > 0);
}
// Todos os tamanhos e presenças: objetos separados e apoiados dentro da tábua.
let checked = 0;
for (const fries of [0, 1, 2]) for (const nuggets of [0, 1, 2]) for (const soda of [0, 1, 2]) {
  for (const fsize of ["small", "medium", "large"]) for (const nsize of ["small", "medium", "large"]) {
    const combo = { ...initialCombo(), fries: { size: fsize, quantity: fries }, nuggets: { size: nsize, quantity: nuggets }, soda };
    const layout = comboItems(combo);
    const bounds = layout.items.map((item) => {
      const asset = assets.find(({ id }) => id === item.id);
      return { left: item.x - asset.width / 2, right: item.x + asset.width / 2 };
    });
    bounds.push({ left: layout.burgerX - 2.025, right: layout.burgerX + 2.025 });
    bounds.sort((a, b) => a.left - b.left);
    for (let i = 0; i < bounds.length; i++) {
      assert.ok(bounds[i].left > -layout.boardWidth / 2 && bounds[i].right < layout.boardWidth / 2);
      if (i) assert.ok(bounds[i].left > bounds[i - 1].right, "Produtos não devem se sobrepor");
    }
    checked++;
  }
}
assert.equal(checked, 243);
console.log(`Fluxo de escolhas, limites, sete volumes e ${checked} composições de combo verificados.`);
