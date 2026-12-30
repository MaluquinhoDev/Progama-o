const test=require("node:test");
const assert=require("node:assert/strict");
const {tasks,evaluateCode,parseExpression,evaluateAst}=require("../assets/js/logic-transfer.js");
test("as quatro traduções iniciais reproduzem todas as combinações",()=>{for(const task of tasks){const result=evaluateCode(task.starter,task);assert.equal(result.ok,true,task.id+": "+result.error);assert.equal(result.correct,true,task.id);assert.equal(result.rows.length,1<<task.inputs.length);}});
test("AND escrito como OR é rejeitado pela tabela completa",()=>{const task=tasks.find(t=>t.id==="and");const code=task.starter.replace(" e "," ou ");const result=evaluateCode(code,task);assert.equal(result.ok,true);assert.equal(result.correct,false);assert.ok(result.rows.some(row=>!row.pass));});
test("NOT sem inversão não reproduz a regra do sensor",()=>{const task=tasks.find(t=>t.id==="not");const result=evaluateCode(task.starter.replace("nao haClaridade","haClaridade"),task);assert.equal(result.ok,true);assert.equal(result.correct,false);});
test("variável não declarada produz diagnóstico",()=>{const task=tasks.find(t=>t.id==="wire");const result=evaluateCode(task.starter.replace("se (sinal)","se (botao)"),task);assert.equal(result.ok,false);assert.match(result.error,/não foi declarada/i);});
test("exige usar todas as entradas e declarar cada uma",()=>{const task=tasks.find(t=>t.id==="or");const result=evaluateCode(task.starter.replace("emergencia ou invasao","emergencia"),task);assert.equal(result.ok,false);assert.match(result.error,/todas as entradas/i);});
test("rejeita instruções fora do subconjunto didático",()=>{const task=tasks[0];const result=evaluateCode(task.starter.replace('logico sinal','inteiro sinal'),task);assert.equal(result.ok,false);});
test("expressões respeitam precedência e parênteses",()=>{const task=tasks.find(t=>t.id==="or");const code=task.starter.replace("emergencia ou invasao","(emergencia ou invasao)");const result=evaluateCode(code,task);assert.equal(result.correct,true);});

test("desafio novo combina AND e OR em uma regra composta",()=>{const task=tasks.find(t=>t.id==="combined");const result=evaluateCode(task.starter,task);assert.equal(result.ok,true,result.error);assert.equal(result.correct,true);assert.equal(result.rows.length,8);assert.equal(task.compute(task.caseValues),true);});
test("operador E tem precedência sobre OU",()=>{const parsed=parseExpression("a ou b e c",new Set(["a","b","c"]));assert.equal(evaluateAst(parsed.ast,{a:true,b:false,c:false}),true);assert.equal(evaluateAst(parsed.ast,{a:false,b:true,c:false}),false);assert.equal(evaluateAst(parsed.ast,{a:false,b:true,c:true}),true);});

test("rejeita código maior que 6.000 caracteres",()=>{const task=tasks[0];const r=evaluateCode(task.starter+" ".repeat(6001),task);assert.equal(r.ok,false);assert.match(r.error,/6.000 caracteres/);});
