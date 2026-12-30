const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const signalEngine = require("../assets/js/signal-engine.js");

const source = fs.readFileSync(path.join(__dirname, "../assets/js/engineering.js"), "utf8");

class ElementMock {
  constructor(id = "") {
    this.id = id; this.children = []; this.listeners = {};
    this.style = { setProperty() {}, width: "" };
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.textContent = ""; this.className = ""; this.disabled = false; this.attributes = {};
  }
  replaceChildren() { this.children = []; }
  append(child) { this.children.push(child); }
  addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  setAttribute(name, value) { this.attributes[name] = value; }
  click() {
    if (this.disabled) return;
    if (typeof this.onclick === "function") this.onclick();
    for (const callback of this.listeners.click || []) callback({ target: this });
  }
}

function createGame(memoryRestored = true) {
  const ids = ["engineeringModal","engineeringClose","engineeringTitle","engineeringStage",
    "engineeringSubtitle","engineeringStory","engineeringTask","engineeringProgress",
    "engineeringPalette","engineeringInputs","engineeringGateName","engineeringOutput",
    "engineeringTruthTable","engineeringFeedback","engineeringRun","engineeringVerify",
    "engineeringNext","engineeringRecords","engineeringBoard"];
  const elements = Object.fromEntries(ids.map(id => [id, new ElementMock(id)]));
  const document = {
    getElementById(id) { return elements[id] ||= new ElementMock(id); },
    createElement() { return new ElementMock(); }
  };
  const flags = new Set(), inventory = new Map(), toasts = [];
  const api = {
    inventory,
    hasStoryFlag(flag) { return flag === "memoryCoreRestored" && memoryRestored; },
    registerItem() {}, addStoryFlag(flag) { flags.add(flag); },
    addItem(id, amount) { inventory.set(id, (inventory.get(id) || 0) + amount); },
    save() {}, updateHUD() {}, log() {}, toast(message) { toasts.push(message); },
    registerSystem(id, system) { this.system = system; system.load(null); },
    registerHook(name, callback) { this[name] = callback; }
  };
  const window = { GameAPI: api, SignalEngine: signalEngine };
  vm.runInNewContext(source, { window, document });
  return { api, window, elements, flags, inventory, toasts };
}
function selectGate(game, label) {
  const button = game.elements.engineeringPalette.children.find(node => node.textContent === label);
  assert.ok(button, "componente disponível: " + label); button.click();
}
function installWires(game, count = Infinity) {
  const sockets = game.elements.engineeringBoard.children.filter(node => node.className.includes("wire-slot"));
  sockets.slice(0, count).forEach(node => node.click());
  return sockets.length;
}
function verify(game) { game.elements.engineeringVerify.click(); }

test("não valida um circuito com fio ausente", () => {
  const game = createGame(); game.window.EngineeringWorkshop.open();
  selectGate(game, "FIO"); installWires(game, 1); verify(game);
  assert.equal(game.api.system.serialize().completed.length, 0);
  assert.match(game.elements.engineeringFeedback.textContent, /rede está interrompida/i);
});
test("não valida uma porta lógica incompatível mesmo com os fios instalados", () => {
  const game = createGame(); game.window.EngineeringWorkshop.open();
  selectGate(game, "AND"); installWires(game); verify(game);
  assert.equal(game.api.system.serialize().completed.length, 0);
  assert.match(game.elements.engineeringFeedback.textContent, /porta instalada não corresponde/i);
});
test("valida os quatro circuitos, registra reparos no mundo e entrega o manual", () => {
  const game = createGame(); game.window.EngineeringWorkshop.open();
  const gates = ["FIO", "AND", "NOT", "OR"];
  for (let i = 0; i < gates.length; i++) {
    selectGate(game, gates[i]); installWires(game); verify(game);
    assert.equal(game.api.system.serialize().completed.length, i + 1);
    if (i < gates.length - 1) game.elements.engineeringNext.click();
  }
  for (const flag of ["signalLampFixed","sluiceRepaired","nightLightingRestored","stationAlarmRestored","signalLabComplete"])
    assert.ok(game.flags.has(flag), "flag persistente: " + flag);
  assert.equal(game.inventory.get("signal_manual"), 1);
  assert.equal(game.api.system.serialize().schema, 2);
  assert.equal(game.api.report().complete, true);
});
test("migra progresso antigo sem aceitar IDs de desafio desconhecidos", () => {
  const game = createGame();
  game.api.system.load({ schema: 1, completed: ["lamp", "not-a-challenge"], attempts: 3, simulations: 5 });
  const saved = game.api.system.serialize();
  assert.equal(saved.schema, 2);
  assert.deepEqual(Array.from(saved.completed), ["lamp"]);
  assert.equal(saved.attempts, 3); assert.equal(saved.simulations, 5);
});
test("bloqueia a oficina antes da restauração do Núcleo de Memória", () => {
  const game = createGame(false); game.window.EngineeringWorkshop.open();
  assert.match(game.toasts[0], /Núcleo de Memória precisa ser restaurado/i);
  assert.equal(game.api.system.serialize().completed.length, 0);
});

test("preserva os quatro reparos individuais do Laboratório após recarregar o mundo", () => {
  const worldSource = fs.readFileSync(path.join(__dirname, "../assets/js/mundo.js"), "utf8");
  const flags = ["signalLampFixed", "sluiceRepaired", "nightLightingRestored", "stationAlarmRestored"];
  assert.ok(worldSource.includes("data.storyFlags.filter(flag=>["), "o carregamento deve validar a lista de flags persistidas");
  for (const flag of flags) {
    assert.ok(worldSource.includes(JSON.stringify(flag)), "flag persistente aceita: " + flag);
  }
});
