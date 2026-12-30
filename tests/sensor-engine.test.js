const test=require("node:test");
const assert=require("node:assert/strict");
const {evaluate}=require("../assets/js/sensor-engine.js");
test("sensor de luz usa NOT: acende apenas no escuro",()=>{const auto={lights:true};assert.equal(evaluate({bright:false},auto).outputs.lights,true);assert.equal(evaluate({bright:true},auto).outputs.lights,false);});
test("irrigação exige solo seco E reservatório adequado",()=>{const auto={irrigation:true};for(const dry of [false,true])for(const water of [false,true])assert.equal(evaluate({soilDry:dry,reservoirAdequate:water},auto).outputs.irrigation,dry&&water);});
test("alarme responde a presença OU emergência",()=>{const auto={alarm:true};for(const presence of [false,true])for(const emergency of [false,true])assert.equal(evaluate({presence,emergency},auto).outputs.alarm,presence||emergency);});
test("proteção da prensa para quando falta água e a máquina está operando",()=>{const auto={pressGuard:true};assert.equal(evaluate({reservoirAdequate:false,machineRunning:true},auto).outputs.pressStop,true);assert.equal(evaluate({reservoirAdequate:true,machineRunning:true},auto).outputs.pressStop,false);assert.equal(evaluate({reservoirAdequate:false,machineRunning:false},auto).outputs.pressStop,false);});
test("automação desativada não produz saída e mantém diagnóstico",()=>{const r=evaluate({bright:false,soilDry:true,reservoirAdequate:true,presence:true,emergency:true},{lights:false,irrigation:false,alarm:false});assert.equal(Object.values(r.outputs).some(Boolean),false);assert.equal(r.diagnostics.lights.status,"disabled");});

test("registra duração e quantidade de nós avaliados",()=>{const r=evaluate({bright:false},{lights:true});assert.equal(typeof r.durationMs,"number");assert.ok(r.evaluations>=3);});
