const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../assets/js/rpg.js"), "utf8");

class ElementMock {
  constructor() {
    this.children = []; this.textContent = ""; this.title = ""; this.disabled = false;
    this.className = ""; this.style = {};
    this.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
  }
  replaceChildren(...items) { this.children = items; }
  append(...items) { this.children.push(...items); }
  addEventListener() {}
}

function createGame(blockedAtPosition = () => false) {
  const elements = new Map();
  const getElementById = id => {
    if (!elements.has(id)) elements.set(id, new ElementMock());
    return elements.get(id);
  };
  const listeners = {};
  const flags = new Set();
  const inventory = new Map();
  const hooks = {};
  const toasts = [];
  let minute = 8 * 60;
  let dialog = null;
  const api = {
    T: 32,
    player: { x: 7 * 32 + 16, y: 7 * 32 + 16, dir: "right" },
    npc: [
      { id: "ana", x: 12 * 32 + 16, y: 8 * 32 + 16, name: "ANA", kind: "npc" },
      { id: "beto", x: 31 * 32 + 16, y: 15 * 32 + 16, name: "BETO", kind: "npc" }
    ],
    props: [], inventory, itemData: {},
    registerItem(id, icon, label) { this.itemData[id] = [icon, label]; },
    registerHook(name, fn) { hooks[name] = fn; },
    registerSystem(id, system) { this.system = system; system.load(null); },
    addItem(id, amount = 1) { inventory.set(id, (inventory.get(id) || 0) + amount); },
    save() {}, updateHUD() {}, log() {},
    toast(message) { toasts.push(message); },
    blockedAtPosition(x, y) { return blockedAtPosition(x, y); },
    lineOfSight() { return true; },
    isPaused() { return false; },
    getDay() { return minute; },
    questProgress() { return 0; },
    hasStoryFlag(flag) { return flags.has(flag); },
    showDialog(who, title, text, choices) { dialog = { who, title, text, choices }; }
  };
  const window = {
    GameAPI: api,
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); }
  };
  const document = {
    getElementById,
    createElement() { return new ElementMock(); }
  };
  vm.runInNewContext(source, { window, document, console, Math, JSON, Number, Array, Object, Map, Set, Date });
  return {
    api, hooks, listeners, flags, inventory, toasts, elements, window,
    get dialog() { return dialog; },
    setMinute(value) { minute = value; }
  };
}

test("gosma anuncia o salto antes de causar dano", () => {
  const game = createGame();
  game.api.player.x = 400; game.api.player.y = 300; game.api.player.dir = "right";
  const saved = game.api.system.serialize();
  const slime = saved.enemies.find(enemy => enemy.id === "slime-01");
  slime.x = 448; slime.y = 300; slime.hp = slime.maxHp; slime.combatState = "idle";
  game.api.system.load(saved);

  game.hooks.update(0.016);
  let current = game.api.system.serialize().enemies.find(enemy => enemy.id === "slime-01");
  assert.equal(current.combatState, "windup");
  assert.equal(game.api.system.serialize().hp, 30, "a preparação não causa dano");

  game.hooks.update(0.7);
  current = game.api.system.serialize().enemies.find(enemy => enemy.id === "slime-01");
  assert.equal(current.combatState, "dash");
  game.hooks.update(0.25);
  assert.equal(game.api.system.serialize().hp, 27, "o salto só causa dano ao alcançar o jogador");
});

test("Shift executa esquiva e respeita a recarga", () => {
  const game = createGame();
  const startX = game.api.player.x;
  const press = () => game.listeners.keydown[0]({
    key: "Shift", repeat: false, preventDefault() {}
  });
  press();
  assert.equal(game.api.player.x, startX + 46);
  assert.ok(game.api.system.serialize().invulnerable > 0);
  press();
  assert.equal(game.api.player.x, startX + 46, "não permite esquiva repetida durante a recarga");
  assert.ok(game.toasts.includes("ESQUIVA EM RECARGA"));
});

test("rotina de NPC desloca Ana gradualmente sem teletransporte", () => {
  const game = createGame();
  const ana = game.api.npc.find(person => person.id === "ana");
  const startX = ana.x;
  game.hooks.update(0.25);
  assert.ok(ana.x > startX, "Ana começou a caminhar até o destino da manhã");
  assert.ok(ana.x < 13 * 32 + 16, "Ana ainda não chegou instantaneamente ao destino");
  assert.equal(ana.y, 8 * 32 + 16, "o deslocamento respeita o limite de velocidade por quadro");
});

test("conversas registram confiança, concedem consequência única e persistem", () => {
  const game = createGame();
  game.hooks.npcMet("ana");
  game.flags.add("anaGreeting");

  assert.equal(game.hooks.npcTalk("ana"), true);
  game.dialog.choices[0].run();
  let saved = game.api.system.serialize();
  assert.equal(saved.npcRelationships.ana.trust, 1);
  assert.equal(game.inventory.get("herb") || 0, 0);

  game.hooks.npcTalk("ana");
  game.dialog.choices[0].run();
  assert.equal(game.api.system.serialize().npcRelationships.ana.trust, 1,
    "uma conversa significativa por período evita farm de confiança");

  game.setMinute(12 * 60);
  game.hooks.update(0.016);
  game.hooks.npcTalk("ana");
  game.dialog.choices[0].run();
  saved = game.api.system.serialize();
  assert.equal(saved.npcRelationships.ana.trust, 2);
  assert.equal(saved.npcRelationships.ana.rewarded, true);
  assert.equal(game.inventory.get("herb"), 1);

  const restored = createGame();
  restored.api.system.load(saved);
  assert.equal(restored.api.system.serialize().npcRelationships.ana.trust, 2);
  assert.equal(restored.api.system.serialize().npcRelationships.ana.rewarded, true);
});


test("ciclo diário permite nova conversa no mesmo período no dia seguinte", () => {
  const game = createGame();
  game.hooks.npcMet("ana");
  game.flags.add("anaGreeting");
  game.hooks.npcTalk("ana");
  game.dialog.choices[0].run();
  assert.equal(game.api.system.serialize().npcRelationships.ana.trust, 1);

  game.setMinute(23 * 60 + 50);
  game.hooks.update(0.016);
  game.setMinute(8 * 60);
  game.hooks.update(0.016);
  game.hooks.npcTalk("ana");
  game.dialog.choices[0].run();
  assert.equal(game.api.system.serialize().npcRelationships.ana.trust, 2);
});


test("rotina encontra caminho alternativo quando um tile está bloqueado", () => {
  const game = createGame((x, y) => Math.floor(x / 32) === 13 && Math.floor(y / 32) === 8);
  const ana = game.api.npc.find(person => person.id === "ana");
  const startY = ana.y;
  game.hooks.update(0.25);
  assert.equal(ana.x, 12 * 32 + 16, "Ana não atravessa o tile bloqueado à direita");
  assert.ok(ana.y > startY, "Ana contorna o obstáculo por baixo");
});

test("Ana e Beto produzem uma cena contextual sem interromper o controle", () => {
  const game = createGame();
  game.flags.add("relayPowered");
  const ana = game.api.npc.find(person => person.id === "ana");
  const beto = game.api.npc.find(person => person.id === "beto");
  ana.x = 400; ana.y = 300;
  beto.x = 460; beto.y = 320;
  game.api.player.x = 400; game.api.player.y = 300;
  game.hooks.update(0.016);
  const saved = game.api.system.serialize();
  assert.ok(saved.npcScenes.includes("relay"));
  assert.ok(game.toasts.some(message => message.includes("ANA E BETO")));
});

test("sensor de ameaças recebe inimigos vivos próximos e ignora distância",()=>{const game=createGame();const near=game.window.RPGWorld.threatsNear(39*32+16,22*32+16,100);assert.ok(near.some(enemy=>enemy.id==="wolf-01"));assert.equal(game.window.RPGWorld.threatsNear(2*32,2*32,100).length,0);});
