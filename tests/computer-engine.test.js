const test=require("node:test");
const assert=require("node:assert/strict");
const engine=require("../assets/js/computer-engine.js");
const sample='programa\n{\n    funcao inicio()\n    {\n        inteiro a\n        inteiro b\n        inteiro resultado\n        a = 5\n        b = 2\n        resultado = a + b\n        escreva(resultado)\n    }\n}';
test("compila Portugol limitado para instruções de máquina",()=>{const p=engine.compile(sample);assert.equal(p.ok,true);assert.deepEqual(p.instructions.map(i=>i.op),["LOAD","LOAD","ADD","OUT"]);});
test("ciclo soma 5 + 2 em passos visíveis e apresenta 7",()=>{const p=engine.compile(sample),s=engine.reset(p);while(!s.done)engine.step(p,s);assert.equal(s.registers.resultado,7);assert.deepEqual(s.output,["7"]);assert.equal(s.trace[0].stage,"FETCH");assert.equal(s.trace.at(-1).stage,"OUTPUT");assert.ok(s.trace.some(x=>x.module==="ULA"));assert.ok(s.trace.some(x=>x.module==="ENTRADA"));});
test("reiniciar ciclo limpa registradores, memória de dados e saída",()=>{const p=engine.compile(sample),s=engine.runAll(p);const reset=engine.reset(p);assert.equal(reset.pc,0);assert.deepEqual(reset.registers,{});assert.deepEqual(reset.output,[]);});
test("ULA executa subtração, multiplicação e divisão",()=>{for(const [op,a,b,expected] of [["-",9,2,7],["*",3,4,12],["/",8,2,4]]){const code='programa\n{\nfuncao inicio()\n{\ninteiro a\ninteiro b\ninteiro c\na = '+a+'\nb = '+b+'\nc = a '+op+' b\nescreva(c)\n}\n}';const p=engine.compile(code),s=engine.runAll(p);assert.equal(s.output[0],String(expected));}});
test("ULA executa AND, OR e NOT",()=>{const code='programa\n{\nfuncao inicio()\n{\nlogico a\nlogico b\nlogico c\na = verdadeiro\nb = falso\nc = a e b\nescreva(c)\n}\n}';const p=engine.compile(code),s=engine.runAll(p);assert.equal(s.output[0],"false");});
test("rejeita variável não declarada, tipos incompatíveis e divisão por zero",()=>{const missing=engine.compile(sample.replace("a = 5","x = 5"));assert.equal(missing.ok,false);const type=engine.compile(sample.replace("inteiro a","logico a"));assert.equal(type.ok,false);const div=engine.compile(sample.replace("resultado = a + b","resultado = a / b").replace("b = 2","b = 0"));const s=engine.runAll(div);assert.match(s.error,/zero/);});

test("ULA executa OR e NOT com valores lógicos",()=>{const code=["programa","{","funcao inicio()","{","logico a","logico b","logico c","logico d","a = verdadeiro","b = falso","c = a ou b","d = nao b","escreva(c)","escreva(d)","}","}"].join("\n");const p=engine.compile(code),s=engine.runAll(p);assert.deepEqual(s.output,["true","true"]);});

test("registra duração da execução do ciclo",()=>{const p=engine.compile(sample),s=engine.runAll(p);assert.equal(typeof s.executionDurationMs,"number");assert.ok(s.executionDurationMs>=0);assert.equal(typeof s.lastStepDurationMs,"number");});

test("limita programa a 6.000 caracteres e 50 instruções",()=>{assert.equal(engine.compile("x".repeat(6001)).ok,false);const code=["programa","{","funcao inicio()","{","inteiro a",...Array(51).fill("a = 1"),"escreva(a)","}","}"].join("\n");assert.equal(engine.compile(code).ok,false);});
