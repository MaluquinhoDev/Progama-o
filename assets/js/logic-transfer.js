(() => {
"use strict";
const tasks=[
 {id:"wire",title:"1 · O sinal sem transformação",brief:"O fio transporta informação sem modificá-la. Traduza o comportamento do primeiro circuito para uma condição em Portugol.",inputs:[{name:"sinal",label:"Sinal da alavanca"}],trueOutput:"LIGADO",falseOutput:"DESLIGADO",caseValues:{sinal:true},caseLabel:"Sinal da alavanca = 1",compute:v=>v.sinal,hint:"Use se (sinal). O ramo senao representa o sinal desligado.",starter:'programa\n{\n    funcao inicio()\n    {\n        logico sinal\n        se (sinal)\n        {\n            escreva("LIGADO")\n        }\n        senao\n        {\n            escreva("DESLIGADO")\n        }\n    }\n}'},
 {id:"and",title:"2 · A comporta e as duas condições",brief:"A comporta só abre com transmissor ligado E reservatório cheio. As duas variáveis representam entradas independentes.",inputs:[{name:"transmissorLigado",label:"Transmissor"},{name:"reservatorioCheio",label:"Reservatório"}],trueOutput:"ABRIR",falseOutput:"MANTER FECHADA",caseValues:{transmissorLigado:true,reservatorioCheio:false},caseLabel:"Transmissor = 1 · Reservatório = 0",compute:v=>v.transmissorLigado&&v.reservatorioCheio,hint:"A palavra lógica e exige que as duas condições sejam verdadeiras.",starter:'programa\n{\n    funcao inicio()\n    {\n        logico transmissorLigado\n        logico reservatorioCheio\n        se (transmissorLigado e reservatorioCheio)\n        {\n            escreva("ABRIR")\n        }\n        senao\n        {\n            escreva("MANTER FECHADA")\n        }\n    }\n}'},
 {id:"not",title:"3 · Iluminar o escuro",brief:"O sensor informa que existe claridade. As lanternas precisam acender quando essa condição for falsa.",inputs:[{name:"haClaridade",label:"Há claridade"}],trueOutput:"ACENDER",falseOutput:"APAGAR",caseValues:{haClaridade:true},caseLabel:"Há claridade = 1",compute:v=>!v.haClaridade,hint:"O operador nao inverte o valor da variável haClaridade.",starter:'programa\n{\n    funcao inicio()\n    {\n        logico haClaridade\n        se (nao haClaridade)\n        {\n            escreva("ACENDER")\n        }\n        senao\n        {\n            escreva("APAGAR")\n        }\n    }\n}'},
 {id:"or",title:"4 · O alarme e duas causas",brief:"O alarme toca com emergência OU invasão. Uma das condições já é suficiente para disparar a resposta.",inputs:[{name:"emergencia",label:"Emergência"},{name:"invasao",label:"Invasão"}],trueOutput:"TOCAR",falseOutput:"SILÊNCIO",caseValues:{emergencia:false,invasao:true},caseLabel:"Emergência = 0 · Invasão = 1",compute:v=>v.emergencia||v.invasao,hint:"O operador ou ativa a condição quando pelo menos uma das entradas é verdadeira.",starter:'programa\n{\n    funcao inicio()\n    {\n        logico emergencia\n        logico invasao\n        se (emergencia ou invasao)\n        {\n            escreva("TOCAR")\n        }\n        senao\n        {\n            escreva("SILÊNCIO")\n        }\n    }\n}'},
 {id:"combined",title:"5 · A proteção combinada",brief:"Um novo problema surgiu: a comporta deve abrir com transmissor ligado E reservatório cheio, OU quando o botão de emergência for acionado. Combine duas regras em uma condição.",inputs:[{name:"transmissorLigado",label:"Transmissor"},{name:"reservatorioCheio",label:"Reservatório"},{name:"emergencia",label:"Emergência"}],trueOutput:"ABRIR OU ALARMAR",falseOutput:"AGUARDAR",caseValues:{transmissorLigado:false,reservatorioCheio:false,emergencia:true},caseLabel:"Transmissor = 0 · Reservatório = 0 · Emergência = 1",compute:v=>(v.transmissorLigado&&v.reservatorioCheio)||v.emergencia,hint:"Agrupe primeiro transmissorLigado e reservatorioCheio com e. Depois combine o resultado com emergencia usando ou.",starter:'programa\n{\n    funcao inicio()\n    {\n        logico transmissorLigado\n        logico reservatorioCheio\n        logico emergencia\n        se ((transmissorLigado e reservatorioCheio) ou emergencia)\n        {\n            escreva("ABRIR OU ALARMAR")\n        }\n        senao\n        {\n            escreva("AGUARDAR")\n        }\n    }\n}'}
];
function tokenize(source){
 source=source.trim();const tokens=[];let pos=0;const re=/\s*(\(|\)|e\b|ou\b|nao\b|[A-Za-z_]\w*)/iy;
 while(pos<source.length){re.lastIndex=pos;const match=re.exec(source);if(!match)throw new Error("Expressão contém um símbolo não reconhecido perto de: "+source.slice(pos,pos+12));tokens.push(match[1].toLowerCase());pos=re.lastIndex;}
 if(!tokens.length)throw new Error("A condição de se() está vazia.");
 return tokens;
}
function parseExpression(source,declared){
 const tokens=tokenize(source);let i=0;const used=new Set();
 function primary(){
  const token=tokens[i++];
  if(token==="("){const node=or();if(tokens[i]!==")")throw new Error("Faltou fechar um parêntese na condição.");i++;return node;}
  if(!token||[")","e","ou","nao"].includes(token))throw new Error("Esperava uma variável lógica na condição.");
  if(!declared.has(token))throw new Error("A variável "+token+" não foi declarada como logico.");
  used.add(token);return {type:"variable",name:token};
 }
 function unary(){if(tokens[i]==="nao"){i++;return {type:"not",value:unary()};}return primary();}
 function and(){let node=unary();while(tokens[i]==="e"){i++;node={type:"and",left:node,right:unary()};}return node;}
 function or(){let node=and();while(tokens[i]==="ou"){i++;node={type:"or",left:node,right:and()};}return node;}
 const ast=or();if(i!==tokens.length)throw new Error("Há um operador ou parêntese fora de lugar na condição.");
 return {ast,used};
}
function evaluateAst(node,values){
 if(node.type==="variable")return !!values[node.name];
 if(node.type==="not")return !evaluateAst(node.value,values);
 if(node.type==="and")return evaluateAst(node.left,values)&&evaluateAst(node.right,values);
 if(node.type==="or")return evaluateAst(node.left,values)||evaluateAst(node.right,values);
 return false;
}
function matching(source,start,open,close){
 let depth=0,quoted=false,escaped=false;
 for(let i=start;i<source.length;i++){const ch=source[i];if(quoted){if(escaped)escaped=false;else if(ch==="\\")escaped=true;else if(ch==='"')quoted=false;continue;}if(ch==='"'){quoted=true;continue;}if(ch===open)depth++;else if(ch===close&&--depth===0)return i;}
 return -1;
}
function outputFromBlock(block){
 const m=block.match(/^\s*escreva\s*\(\s*("(?:\\.|[^"\\])*")\s*\)\s*;?\s*$/);
 if(!m)throw new Error('Cada ramo precisa conter uma única instrução escreva("texto").');
 try{return JSON.parse(m[1]);}catch(e){throw new Error("Texto de saída inválido; confira as aspas.");}
}
function evaluateCode(source,task){
 try{
  if(typeof source!=="string"||source.length>6000)throw new Error("O código excede o limite de 6.000 caracteres.");
  const clean=source.replace(/"(?:\\.|[^"\\])*"/g,match=>" ".repeat(match.length));
  if(!/^\s*programa\s*\{/m.test(clean)||! /funcao\s+inicio\s*\(\s*\)\s*\{/m.test(clean))throw new Error("Use a estrutura programa { funcao inicio() { ... } }.");
  if((clean.match(/\{/g)||[]).length!==4||(clean.match(/\}/g)||[]).length!==4)throw new Error("O programa precisa fechar os blocos programa, inicio, se e senao.");
  const declarations=[...source.matchAll(/^\s*logico\s+([A-Za-z_]\w*)\s*;?\s*$/gmi)].map(m=>m[1].toLowerCase());
  const expectedNames=task.inputs.map(x=>x.name.toLowerCase());
  if(declarations.length!==expectedNames.length||expectedNames.some(name=>declarations.filter(x=>x===name).length!==1))throw new Error("Declare uma vez cada variável logica exigida: "+expectedNames.join(", ")+".");
  if((clean.match(/\bse\s*\(/g)||[]).length!==1||(clean.match(/\bsenao\b/g)||[]).length!==1||(clean.match(/\bescreva\s*\(/g)||[]).length!==2)throw new Error("Use exatamente um se(), um senao e uma escreva() em cada ramo.");
  if(/\b(leia|enquanto|para|inteiro|cadeia|retorne)\b/i.test(clean)||/\w+\s*=/.test(clean))throw new Error("Esta atividade aceita apenas variáveis logicas e uma condição se/senao; atribuições e outros comandos não fazem parte deste avaliador.");
  const ifMatch=/\bse\s*\(/i.exec(clean);const openParen=clean.indexOf("(",ifMatch.index),closeParen=matching(clean,openParen,"(",")");
  if(closeParen<0)throw new Error("Faltou fechar os parênteses da condição se().");
  const openThen=clean.indexOf("{",closeParen);if(openThen<0)throw new Error("Faltou abrir o bloco de se().");
  const closeThen=matching(clean,openThen,"{","}");if(closeThen<0)throw new Error("Faltou fechar o bloco de se().");
  const elseMatch=/\bsenao\s*\{/i.exec(clean.slice(closeThen+1));if(!elseMatch)throw new Error("O bloco senao precisa vir depois do bloco se().");
  const elseStart=closeThen+1+elseMatch.index,openElse=clean.indexOf("{",elseStart),closeElse=matching(clean,openElse,"{","}");
  if(closeElse<0)throw new Error("Faltou fechar o bloco senao.");
  const expression=source.slice(openParen+1,closeParen);
  const declared=new Set(declarations);
  const parsed=parseExpression(expression,declared);
  if(expectedNames.some(name=>!parsed.used.has(name)))throw new Error("A condição precisa usar todas as entradas do circuito: "+expectedNames.join(", ")+".");
  const thenOutput=outputFromBlock(source.slice(openThen+1,closeThen));
  const elseOutput=outputFromBlock(source.slice(openElse+1,closeElse));
  const prefix=source.slice(0,ifMatch.index),suffix=source.slice(closeElse+1);
  const outside=(prefix+suffix).replace(/^\s*programa\s*\{/m,"").replace(/funcao\s+inicio\s*\(\s*\)\s*\{/,"").replace(/^\s*logico\s+[A-Za-z_]\w*\s*;?\s*$/gmi,"").replace(/[{}]/g,"").trim();
  if(outside)throw new Error("Há instruções fora da estrutura permitida para esta atividade.");
  const rows=[];
  for(let mask=0;mask<(1<<task.inputs.length);mask++){
   const values={};task.inputs.forEach((input,index)=>{const value=!!(mask&(1<<(task.inputs.length-1-index)));values[input.name]=value;values[input.name.toLowerCase()]=value;});
   const condition=evaluateAst(parsed.ast,values),actual=condition?thenOutput:elseOutput,expected=task.compute(values)?task.trueOutput:task.falseOutput;
   rows.push({values,expected,actual,pass:actual===expected});
  }
  return {ok:true,correct:rows.every(row=>row.pass),rows,thenOutput,elseOutput};
 }catch(error){return {ok:false,error:error.message,rows:[]};}
}
const api={tasks,evaluateCode,parseExpression,evaluateAst};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window==="undefined")return;
const game=window.GameAPI;if(!game)return;
const state={schema:1,completed:[],attempts:0,mistakes:0};
const modal=document.createElement("div");modal.id="logicTransferModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card logic-transfer-card"><div class="studio-head"><div><div class="modal-kicker" id="ltStage">TRADUÇÃO DE CIRCUITOS</div><h2 id="ltTitle">Da grade ao Portugol</h2></div><button class="close" id="ltClose" type="button">FECHAR</button></div><p id="ltBrief"></p><div class="lt-case"><b id="ltCaseLabel"></b><label for="ltPrediction">PREVISÃO DA SAÍDA</label><select id="ltPrediction"><option value="">Escolha antes de executar</option></select></div><label class="studio-label" for="ltCode">PROGRAMA · SUBCONJUNTO LÓGICO DIDÁTICO</label><div class="lt-editor-tools" role="toolbar" aria-label="Inserir elementos de Portugol"><button type="button" data-insert=" se () ">SE ( )</button><button type="button" data-insert=" senao ">SENÃO</button><button type="button" data-insert=" e ">E</button><button type="button" data-insert=" ou ">OU</button><button type="button" data-insert="nao ">NÃO</button><button type="button" data-insert="()"> ( ) </button><button type="button" data-insert="    ">↹ RECUO</button></div><textarea id="ltCode" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Código Portugol da atividade"></textarea><div class="lt-editor-status"><span id="ltPosition">LIN 1 · COL 1</span><span id="ltChars">0 CARACTERES</span><span>TAB = 4 ESPAÇOS</span></div><div class="studio-actions"><button id="ltRun" type="button">▶ TESTAR TODAS AS COMBINAÇÕES</button><button id="ltHint" type="button">? PISTA</button><button id="ltReset" type="button">REINICIAR CÓDIGO</button></div><div id="ltTable" class="lt-table"></div><p id="ltFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">Avaliador didático limitado a variáveis logicas, operadores e/ou/nao, se/senao e escreva() com texto. Não é o interpretador completo do Portugol e não executa código externo.</p></div>';
document.body.appendChild(modal);
const $=id=>document.getElementById(id);
function save(){game.save(true)}
function firstIncomplete(){return tasks.findIndex(t=>!state.completed.includes(t.id))}
function currentTask(){const i=firstIncomplete();return tasks[i<0?tasks.length-1:i]}
function render(){
 const task=currentTask(),done=state.completed.length===tasks.length;
 $("ltStage").textContent=done?"TRANSFERÊNCIA CONCLUÍDA":"ETAPA "+(state.completed.length+1)+"/"+tasks.length;
 $("ltTitle").textContent=done?"Circuitos traduzidos em Portugol":task.title;
 $("ltBrief").textContent=done?"As cinco regras lógicas agora têm uma representação equivalente em código.":"Problema: "+task.brief+"\n\nA condição deve produzir a mesma saída do circuito em todas as combinações.";
 $("ltCaseLabel").textContent=done?"Cinco traduções validadas.":task.caseLabel;
 const select=$("ltPrediction");select.replaceChildren();const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Escolha antes de executar";select.append(placeholder);
 [task.trueOutput,task.falseOutput].forEach(value=>{const option=document.createElement("option");option.value=value;option.textContent=value;select.append(option);});
 select.value="";
 $("ltCode").value=task.starter;$("ltCode").disabled=done;$("ltPrediction").disabled=done;
 $("ltRun").disabled=done;$("ltHint").disabled=done;$("ltReset").disabled=done;
 modal.querySelectorAll(".lt-editor-tools button").forEach(button=>button.disabled=done);updateEditorStatus();
 $("ltTable").replaceChildren();$("ltFeedback").textContent=done?"MISSÃO CONCLUÍDA · a lógica visual e o código representam as mesmas regras.":"Registre uma previsão para o caso apresentado antes de executar.";
}
function renderRows(task,rows){
 const box=$("ltTable");box.replaceChildren();box.style.setProperty("--lt-input-count",task.inputs.length);
 const head=document.createElement("div");head.className="lt-row head";task.inputs.forEach(input=>{const cell=document.createElement("span");cell.textContent=input.label;head.append(cell);});
 const resultHead=document.createElement("b");resultHead.textContent="ESPERADO / CÓDIGO";head.append(resultHead);box.append(head);
 rows.forEach(row=>{const line=document.createElement("div");line.className="lt-row"+(row.pass?"":" wrong");task.inputs.forEach(input=>{const cell=document.createElement("span");cell.textContent=row.values[input.name]?"1":"0";line.append(cell);});const result=document.createElement("b");result.textContent=row.expected+" / "+row.actual;line.append(result);box.append(line);});
}
function updateEditorStatus(){
 const editor=$("ltCode"),before=editor.value.slice(0,editor.selectionStart),line=before.split("\n").length,column=before.length-(before.lastIndexOf("\n")+1)+1;
 $("ltPosition").textContent="LIN "+line+" · COL "+column;
 $("ltChars").textContent=editor.value.length+" CARACTERES";
}
function insertAtCursor(value){
 const editor=$("ltCode");if(editor.disabled)return;
 const start=editor.selectionStart,end=editor.selectionEnd;
 editor.setRangeText(value,start,end,"end");editor.focus();updateEditorStatus();
}
modal.querySelectorAll("[data-insert]").forEach(button=>button.addEventListener("click",()=>insertAtCursor(button.dataset.insert)));
$("ltCode").addEventListener("input",updateEditorStatus);
["keyup","click","select"].forEach(type=>$("ltCode").addEventListener(type,updateEditorStatus));
$("ltCode").addEventListener("keydown",event=>{
 const editor=event.currentTarget;
 if(event.key==="Tab"){event.preventDefault();insertAtCursor("    ");return;}
 if(event.key==="Enter"){
  const before=editor.value.slice(0,editor.selectionStart),line=before.split("\n").pop(),indent=(line.match(/^\\s*/)||[""])[0];
  if(indent){event.preventDefault();insertAtCursor("\n"+indent);}
 }
});
function run(){
 const task=currentTask();if(!task)return;
 const prediction=$("ltPrediction").value,expectedPrediction=task.compute(task.caseValues)?task.trueOutput:task.falseOutput;
 if(prediction!==expectedPrediction){$("ltFeedback").textContent="A previsão não corresponde ao caso apresentado. O código ainda não foi executado; revise a tabela-verdade do circuito.";return;}
 state.attempts++;const result=evaluateCode($("ltCode").value,task);
 if(!result.ok){state.mistakes++;$("ltFeedback").textContent="CÓDIGO NÃO VALIDADO · "+result.error;$("ltTable").replaceChildren();save();return;}
 renderRows(task,result.rows);
 if(!result.correct){state.mistakes++;const wrong=result.rows.find(row=>!row.pass);$("ltFeedback").textContent="A expressão executou, mas não reproduziu a regra em todas as entradas. Divergência: "+task.inputs.map(input=>input.label+"="+(wrong.values[input.name]?1:0)).join(" · ")+". Esperado: "+wrong.expected+"; obtido: "+wrong.actual+".";save();return;}
 if(!state.completed.includes(task.id))state.completed.push(task.id);
 game.log("Transferência circuito → Portugol validada: "+task.id+".");game.toast("REGRA TRADUZIDA · "+state.completed.length+"/"+tasks.length);
 if(state.completed.length===tasks.length){game.addStoryFlag("logicTransferComplete");game.log("As cinco regras do Laboratório foram representadas em Portugol.");game.toast("TRANSFERÊNCIA PARA PORTUGOL CONCLUÍDA");}
 save();game.updateHUD();render();
}
$("ltClose").addEventListener("click",()=>modal.classList.add("hidden"));
$("ltRun").addEventListener("click",run);
$("ltHint").addEventListener("click",()=>{$("ltFeedback").textContent="PISTA · "+currentTask().hint;});
$("ltReset").addEventListener("click",()=>{const task=currentTask();$("ltCode").value=task.starter;$("ltPrediction").value="";$("ltFeedback").textContent="Código reiniciado.";});
function open(){if(!game.hasStoryFlag("signalLabComplete")){game.toast("Conclua primeiro os quatro circuitos do Laboratório.");return;}render();modal.classList.remove("hidden");}
game.registerSystem("logic-transfer",{serialize(){return JSON.parse(JSON.stringify(state));},load(raw){if(!raw||raw.schema!==1)return;state.completed=Array.isArray(raw.completed)?raw.completed.filter(id=>tasks.some(t=>t.id===id)):[];state.attempts=Number.isInteger(raw.attempts)?Math.max(0,raw.attempts):0;state.mistakes=Number.isInteger(raw.mistakes)?Math.max(0,raw.mistakes):0;}});
game.registerHook("report",()=>({system:"logic-transfer",schema:1,completed:state.completed.length,total:tasks.length,attempts:state.attempts,mistakes:state.mistakes,complete:state.completed.length===tasks.length}));
window.LogicTransferWorkshop={open,report:()=>({completed:state.completed.length,total:tasks.length,complete:state.completed.length===tasks.length})};
})();
