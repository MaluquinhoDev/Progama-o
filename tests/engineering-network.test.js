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
  const ids = ["engineeringModal","engineeringClose","engineeringTitle","engineeringStage","engineeringMode","engineeringConnections",
    "engineeringSubtitle","engineeringStory","engineeringTask","engineeringProgress",
    "engineeringPalette","engineeringInputs","engineeringGateName","engineeringOutput",
    "engineeringTruthTable","engineeringFeedback","engineeringDebug","engineeringStep","engineeringRun","engineeringVerify",
    "engineeringNext","engineeringRecords","engineeringBoard"];
  const elements = Object.fromEntries(ids.map(id => [id, new ElementMock(id)]));
  const document = {
    getElementById(id) { return elements[id] ||= new ElementMock(id); },
    createElement() { return new ElementMock(); },
    createElementNS() { return new ElementMock(); }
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
function selectGate(game,label){const button=game.elements.engineeringPalette.children.find(node=>node.textContent===label);assert.ok(button,"peça disponível: "+label);button.click();}
function placePart(game){const cell=game.elements.engineeringBoard.children.find(node=>node.className.includes("empty-cell")&&!node.disabled);assert.ok(cell,"célula vazia disponível");cell.click();const placed=game.elements.engineeringBoard.children.find(node=>node.attributes["data-node-id"]?.startsWith("part"));assert.ok(placed,"componente instalado");return placed.attributes["data-node-id"];}
function clickNode(game,id){const node=game.elements.engineeringBoard.children.find(item=>item.attributes["data-node-id"]===id);assert.ok(node,"nó disponível: "+id);node.click();}
function connectNodes(game,from,to){const mode=game.elements.engineeringMode.children.find(node=>node.textContent==="CONECTAR");assert.ok(mode);mode.click();clickNode(game,from);clickNode(game,to);}
function buildCircuit(game,gate,inputCount){selectGate(game,gate);const part=placePart(game);for(let i=0;i<inputCount;i++)connectNodes(game,"input"+i,part);connectNodes(game,part,"output");}
function verify(game){game.elements.engineeringVerify.click();}

test("não valida um circuito com fio ausente", () => {
  const game = createGame(); game.window.EngineeringWorkshop.open();
  selectGate(game,"FIO");const part=placePart(game);connectNodes(game,"input0",part);verify(game);
  assert.equal(game.api.system.serialize().completed.length, 0);
  assert.match(game.elements.engineeringFeedback.textContent,/componente isolado|entrada sem caminho|saída sem sinal/i);
});
test("não valida uma porta lógica incompatível mesmo com os fios instalados", () => {
  const game = createGame(); game.window.EngineeringWorkshop.open();
  buildCircuit(game,"NOT",1);verify(game);
  assert.equal(game.api.system.serialize().completed.length, 0);
  assert.match(game.elements.engineeringFeedback.textContent,/divergência|componente isolado|entrada sem caminho/i);
});
test("valida os quatro circuitos, registra reparos no mundo e entrega o manual", () => {
  const game = createGame(); game.window.EngineeringWorkshop.open();
  const gates = ["FIO", "AND", "NOT", "OR"];
  for (let i = 0; i < gates.length; i++) {
    buildCircuit(game,gates[i],i===0||i===2?1:2);verify(game);
    assert.equal(game.api.system.serialize().completed.length, i + 1);
    if (i < gates.length - 1) game.elements.engineeringNext.click();
  }
  for (const flag of ["signalLampFixed","sluiceRepaired","nightLightingRestored","stationAlarmRestored","signalLabComplete"])
    assert.ok(game.flags.has(flag), "flag persistente: " + flag);
  assert.equal(game.inventory.get("signal_manual"), 1);
  assert.equal(game.api.system.serialize().schema, 3);
  assert.equal(game.api.report().complete, true);
});
test("migra progresso antigo sem aceitar IDs de desafio desconhecidos", () => {
  const game = createGame();
  game.api.system.load({ schema: 1, completed: ["lamp", "not-a-challenge"], attempts: 3, simulations: 5 });
  const saved = game.api.system.serialize();
  assert.equal(saved.schema, 3);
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

test("migra circuito em andamento do schema 2 para uma rede editável",()=>{
 const game=createGame();game.api.system.load({schema:2,completed:[],circuits:{lamp:{gate:"wire",wires:["1,1"],inputs:[true]}}});
 const saved=game.api.system.serialize();assert.equal(saved.schema,3);assert.equal(saved.circuits.lamp.graph.nodes[0].type,"wire");assert.deepEqual(Array.from(saved.circuits.lamp.graph.edges.map(e=>e.from)),["input0"]);
});
test("editor limita componentes e persiste nós e conexões",()=>{
 const game=createGame();game.window.EngineeringWorkshop.open();buildCircuit(game,"NOT",1);
 const saved=game.api.system.serialize().circuits.lamp;assert.equal(saved.graph.nodes.length,1);assert.equal(saved.graph.edges.length,2);assert.equal(game.api.report().schema,3);assert.equal(game.api.report().placedComponents,1);
});

test("depurador percorre nós da rede e informa estado de cada etapa",()=>{
 const game=createGame();game.window.EngineeringWorkshop.open();buildCircuit(game,"NOT",1);game.elements.engineeringRun.click();
 game.elements.engineeringStep.click();assert.match(game.elements.engineeringDebug.textContent,/PASSO 1\/3/);
 game.elements.engineeringStep.click();assert.match(game.elements.engineeringDebug.textContent,/NOT/);
 game.elements.engineeringStep.click();assert.match(game.elements.engineeringDebug.textContent,/SAÍDA/);
 game.elements.engineeringStep.click();assert.match(game.elements.engineeringDebug.textContent,/Fim da trilha/);
});

test("desenha conexões direcionadas na própria grade",()=>{
 const game=createGame();game.window.EngineeringWorkshop.open();buildCircuit(game,"FIO",1);
 const layer=game.elements.engineeringBoard.children.find(node=>node.className==="engineering-wires");
 assert.ok(layer,"camada SVG de conexões presente");assert.equal(layer.children.length,3,"defs mais duas conexões");
});

test("descarta nós inválidos e conexões ausentes de save corrompido",()=>{const game=createGame();game.api.system.load({schema:3,completed:["lamp","desafio-inventado"],circuits:{lamp:{gate:"wire",inputs:[false],graph:{nodes:[{id:"bad",type:"magic",x:2,y:1},{id:"part1",type:"wire",x:2,y:1}],edges:[{from:"input0",to:"part1",toPort:0},{from:"missing",to:"part1",toPort:0}]}}}});const saved=game.api.system.serialize();assert.equal(saved.completed.length,1);assert.equal(saved.completed[0],"lamp");assert.equal(saved.circuits.lamp.graph.nodes.length,1);assert.equal(saved.circuits.lamp.graph.edges.length,1);});
