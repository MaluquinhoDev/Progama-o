const test=require("node:test");
const assert=require("node:assert/strict");
const {evaluate}=require("../assets/js/signal-engine.js");
function runGate(type,values){const nodes=values.map((value,i)=>({id:"in"+i,type:"input",value}));nodes.push({id:"gate",type},{id:"out",type:"output"});const edges=values.map((_,i)=>({from:"in"+i,to:"gate",toPort:i}));edges.push({from:"gate",to:"out",toPort:0});return evaluate({nodes,edges}).outputs.out;}
test("fio conduz 0 e 1 sem alterar o sinal",()=>{assert.equal(runGate("wire",[false]),false);assert.equal(runGate("wire",[true]),true);});
test("NOT inverte todas as combinações",()=>{assert.equal(runGate("not",[false]),true);assert.equal(runGate("not",[true]),false);});
test("AND exige duas entradas verdadeiras",()=>{for(const a of [false,true])for(const b of [false,true])assert.equal(runGate("and",[a,b]),a&&b);});
test("OR ativa com pelo menos uma entrada verdadeira",()=>{for(const a of [false,true])for(const b of [false,true])assert.equal(runGate("or",[a,b]),a||b);});
test("cadeia de componentes propaga o sinal em ordem",()=>{const r=evaluate({nodes:[{id:"src",type:"input",value:true},{id:"wire",type:"wire"},{id:"inv",type:"not"},{id:"out",type:"output"}],edges:[{from:"src",to:"wire"},{from:"wire",to:"inv"},{from:"inv",to:"out"}]});assert.equal(r.status,"ok");assert.equal(r.outputs.out,false);assert.deepEqual(r.visited,["src","wire","inv","out"]);});
test("entrada ausente produz estado sem sinal, não falso",()=>{const r=evaluate({nodes:[{id:"src",type:"input"},{id:"out",type:"output"}],edges:[{from:"src",to:"out"}]});assert.equal(r.status,"no-signal");assert.equal(r.outputs.out,null);assert.ok(r.warnings.some(x=>x.code==="no-signal"));});
test("rejeita pino inexistente e conexão duplicada",()=>{const a=evaluate({nodes:[{id:"src",type:"input",value:true},{id:"gate",type:"not"}],edges:[{from:"src",to:"gate",toPort:1}]});assert.equal(a.status,"invalid");assert.equal(a.errors[0].code,"invalid-port");const b=evaluate({nodes:[{id:"a",type:"input",value:true},{id:"b",type:"input",value:false},{id:"gate",type:"and"}],edges:[{from:"a",to:"gate",toPort:0},{from:"b",to:"gate",toPort:0}]});assert.ok(b.errors.some(x=>x.code==="occupied-port"));});
test("detecta ciclos sem entrar em loop",()=>{const r=evaluate({nodes:[{id:"a",type:"wire"},{id:"b",type:"wire"}],edges:[{from:"a",to:"b"},{from:"b",to:"a"}]});assert.equal(r.status,"invalid");assert.equal(r.errors[0].code,"cycle");});
test("rejeita tipos desconhecidos e ligações em direção incompatível",()=>{const a=evaluate({nodes:[{id:"x",type:"magic"}],edges:[]});assert.equal(a.errors[0].code,"unknown-type");const b=evaluate({nodes:[{id:"out",type:"output"},{id:"in",type:"input",value:true}],edges:[{from:"out",to:"in"}]});assert.ok(b.errors.some(x=>x.code==="direction"));});

test("registra duração de avaliação no diagnóstico",()=>{const r=evaluate({nodes:[{id:"i",type:"input",value:true},{id:"o",type:"output"}],edges:[{from:"i",to:"o"}]});assert.equal(typeof r.durationMs,"number");assert.ok(r.durationMs>=0);});

test("rejeita grafos acima do limite explícito",()=>{const nodes=Array.from({length:21},(_,i)=>({id:"n"+i,type:"input",value:false}));const r=evaluate({nodes,edges:[]});assert.equal(r.status,"invalid");assert.equal(r.errors[0].code,"limit");});
