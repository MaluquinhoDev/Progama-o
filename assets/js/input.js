(() => {
"use strict";
const api=window.GameAPI,engine=window.InputDataEngine;
if(!api||!engine){console.error("GameAPI ou InputDataEngine indisponível: oficina de entrada não iniciada.");return;}
const state={stage:1,done:false,runs:0,mistakes:0,values:{nome:"",idade:null},memory:{},lastOutput:[],lastTrace:[]};
const $=id=>document.getElementById(id);
const modal=document.createElement("div");modal.id="inputWorkshopModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card input-card"><div class="studio-head"><div><div class="modal-kicker" id="iwStage">ETAPA 1/2</div><h2 id="iwTitle">A Voz que Vem de Longe</h2></div><button class="close" id="iwClose" type="button">FECHAR</button></div><p id="iwBrief"></p><div class="iw-concept"><b>O CICLO DA INFORMAÇÃO</b><span>DECLARAR → PERGUNTAR → LER → ARMAZENAR → RESPONDER</span></div><label class="studio-label" for="iwCode">PROGRAMA · PORTUGOL</label><textarea id="iwCode" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Código Portugol da missão"></textarea><div class="input-lab"><label for="iwValue" id="iwInputLabel">DADO FICTÍCIO ENVIADO PELO RÁDIO</label><input id="iwValue" type="text" maxlength="80" autocomplete="off" autocapitalize="off" placeholder="Digite um nome fictício"></div><div class="studio-actions"><button id="iwRun" type="button">▶ EXECUTAR PROGRAMA</button><button id="iwHint" type="button">? PISTA</button><button id="iwReset" type="button">REINICIAR CÓDIGO</button></div><section class="studio-console"><div>CONSOLE · ENTRADA E SAÍDA</div><pre id="iwConsole" aria-live="polite">Aguardando execução...</pre></section><div class="iw-panels"><section class="iw-panel"><h3>MEMÓRIA DO PROGRAMA</h3><div id="iwMemory">Nenhuma variável recebeu dados.</div></section><section class="iw-panel"><h3>RASTRO DA EXECUÇÃO</h3><div id="iwTrace">Aguardando instruções...</div></section></div><p id="iwFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">O simulador aceita apenas declarações cadeia/inteiro, leia() e escreva(). O dado fictício digitado é fornecido à chamada leia() durante a simulação. O avaliador não executa código externo e não substitui o Portugol Studio.</p></div>';
document.body.appendChild(modal);
const tasks=[
{title:"1 · Quem está chamando?",brief:"Um viajante conseguiu alcançar o transmissor do Vale. O alto-falante funciona, mas a estação não consegue registrar quem está do outro lado. Crie uma variável cadeia chamada nome, mostre a pergunta, receba o nome com leia(nome) e apresente uma saudação. Use um nome fictício, não seus dados pessoais.",placeholder:"Ex.: Lia, viajante do Norte",inputLabel:"NOME FICTÍCIO RECEBIDO PELO RÁDIO",starter:'programa\n{\n    funcao inicio()\n    {\n        cadeia nome\n        escreva("Digite seu nome: ")\n        leia(nome)\n        escreva("Olá, ", nome, "!\\n")\n    }\n}',hint:["O nome é um texto, então a variável deve ser cadeia nome.","A sequência precisa ser: declarar nome, perguntar com escreva(), receber com leia(nome) e responder usando nome sem aspas."]},
{title:"2 · Registrar a idade",brief:"A comunicação foi estabelecida. Agora o abrigo precisa registrar a idade fictícia do viajante para organizar os alojamentos. Declare inteiro idade, solicite o número, receba-o com leia(idade) e apresente a idade armazenada.",placeholder:"Ex.: 24",inputLabel:"IDADE FICTÍCIA · SOMENTE NÚMERO INTEIRO",starter:'programa\n{\n    funcao inicio()\n    {\n        inteiro idade\n        escreva("Digite sua idade: ")\n        leia(idade)\n        escreva("A idade digitada foi: ", idade, "\\n")\n    }\n}',hint:["Idade é representada por um número inteiro: inteiro idade.","leia(idade) recebe o número. Para mostrá-lo, use idade sem aspas dentro de escreva()."]}
];

let hint=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function starter(){return tasks[state.done?1:state.stage-1].starter;}
function open(){if(!api.hasStoryFlag("relayPowered")){api.toast("Restaure o transmissor do Vale antes de abrir o canal de entrada.");return;}const s=state.done?2:state.stage,t=tasks[s-1];$("iwStage").textContent=state.done?"REGISTRO COMPLETO":"ETAPA "+s+"/2";$("iwTitle").textContent=state.done?"O Vale aprendeu a escutar":t.title;$("iwBrief").textContent=state.done?"O transmissor recebeu e armazenou os dois dados fictícios. A memória e o rastro preservam como isso aconteceu.":t.brief;$("iwCode").value=t.starter;configureInput(s);$("iwConsole").textContent="Aguardando execução...";$("iwFeedback").textContent="";renderPanels();hint=0;modal.classList.remove("hidden");}
function renderPanels(){
 const memory=$("iwMemory"),trace=$("iwTrace");memory.replaceChildren();trace.replaceChildren();
 const names=["nome","idade"],has=names.some(name=>state.memory[name]);
 if(!has){memory.textContent="Nenhuma variável recebeu dados.";trace.textContent="Aguardando instruções...";return;}
 names.forEach(name=>{const v=state.memory[name];if(!v)return;const row=document.createElement("div");row.className="iw-memory-row";const label=document.createElement("b");label.textContent=name+" · "+v.type;const value=document.createElement("span");value.textContent=v.ready?String(v.value):"sem valor";row.append(label,value);memory.append(row);});
 if(!state.lastTrace.length){trace.textContent="Aguardando instruções...";return;}
 state.lastTrace.forEach((step,index)=>{const row=document.createElement("div");row.className="iw-trace-row";const number=document.createElement("b");number.textContent=String(index+1).padStart(2,"0");const detail=document.createElement("span");detail.textContent=step.detail;row.append(number,detail);trace.append(row);});
}
function configureInput(stage){
 const task=tasks[stage-1],field=$("iwValue");field.value="";field.placeholder=task.placeholder;$("iwInputLabel").textContent=task.inputLabel;
 field.inputMode=stage===2?"numeric":"text";field.maxLength=stage===2?20:80;
}
function run(){
 const stage=state.done?2:state.stage,task=tasks[stage-1],input=$("iwValue").value;state.runs++;
 try{
  const r=engine.execute($("iwCode").value,input),name=stage===1?"nome":"idade",expectedType=stage===1?"cadeia":"inteiro",value=stage===1?input.trim():Number(input.trim());
  const prompt=stage===1?"Digite seu nome: ":"Digite sua idade: ";
  const ending=stage===1?"Olá, "+input.trim()+"!\n":"A idade digitada foi: "+value+"\n";
  const expectedKinds=["declaration","output","input","output"];
  const valid=r.memory[name]&&r.memory[name].type===expectedType&&r.memory[name].value===value&&r.output===prompt+ending&&r.trace.map(x=>x.kind).join(",")===expectedKinds.join(",");
  if(!valid)throw new Error("O programa executou, mas a ordem ou o resultado não corresponde à missão. Confira declaração, pergunta, leitura e resposta.");
  $("iwConsole").textContent=prompt+"\n> "+String(value)+"\n"+ending;
  state.values[name]=value;state.memory=Object.assign({},state.memory,r.memory);state.lastOutput=[r.output];state.lastTrace=r.trace;renderPanels();
  api.log("Entrada de dados · etapa "+stage+" concluída: "+name+" recebeu valor do tipo "+expectedType+".");
  if(stage===1){
   state.stage=2;$("iwStage").textContent="ETAPA 2/2";$("iwTitle").textContent=tasks[1].title;$("iwBrief").textContent=tasks[1].brief;$("iwCode").value=tasks[1].starter;configureInput(2);
   $("iwFeedback").textContent="IDENTIDADE REGISTRADA · a variável nome recebeu um texto. Agora o rádio precisa receber um número inteiro.";
  }else{
   state.done=true;api.addStoryFlag("inputDataComplete");$("iwStage").textContent="REGISTRO COMPLETO";$("iwTitle").textContent="O Vale aprendeu a escutar";$("iwBrief").textContent="O transmissor recebeu um texto e um número, armazenou cada dado no tipo de variável adequado e apresentou os valores. A mensagem agora pode ser compreendida pela estação.";
   $("iwFeedback").textContent="MISSÃO CONCLUÍDA · você distinguiu declaração, entrada, armazenamento e saída. O registro fictício foi recebido pelo rádio.";
   api.toast("ENTRADA DE DADOS RESTAURADA");api.log("A Voz que Vem de Longe · nome e idade recebidos e armazenados.");
  }
  api.updateHUD();api.save(true);
 }catch(e){
  state.mistakes++;$("iwConsole").textContent="ERRO · "+e.message;$("iwFeedback").textContent=e.message;
  api.log("Entrada de dados · "+e.message);api.save(true);
 }
}
$("iwClose").onclick=()=>modal.classList.add("hidden");$("iwRun").onclick=run;$("iwHint").onclick=()=>{const t=tasks[state.done?1:state.stage-1];$("iwFeedback").textContent="PISTA · "+t.hint[Math.min(hint,1)];hint=Math.min(hint+1,1);};$("iwReset").onclick=()=>{$("iwCode").value=starter();$("iwValue").value="";$("iwConsole").textContent="Aguardando execução...";$("iwFeedback").textContent="Código reiniciado.";};
api.registerSystem("input-data",{serialize(){return JSON.parse(JSON.stringify(state));},load(data){if(!data||typeof data!=="object")return;state.stage=Number.isInteger(data.stage)?Math.max(1,Math.min(2,data.stage)):1;state.done=!!data.done;state.runs=Number.isInteger(data.runs)?Math.max(0,data.runs):0;state.mistakes=Number.isInteger(data.mistakes)?Math.max(0,data.mistakes):0;state.values={nome:typeof data.values?.nome==="string"?data.values.nome.slice(0,100):"",idade:Number.isSafeInteger(data.values?.idade)?data.values.idade:null};state.lastOutput=Array.isArray(data.lastOutput)?data.lastOutput.filter(x=>typeof x==="string").slice(0,5):[];state.memory=data.memory&&typeof data.memory==="object"?Object.fromEntries(["nome","idade"].filter(k=>{const v=data.memory[k];return v&&((k==="nome"&&v.type==="cadeia"&&typeof v.value==="string")||(k==="idade"&&v.type==="inteiro"&&Number.isSafeInteger(v.value)))&&v.ready===true;}).map(k=>[k,{type:data.memory[k].type,value:data.memory[k].value,ready:true}])):{};state.lastTrace=Array.isArray(data.lastTrace)?data.lastTrace.filter(x=>x&&["declaration","output","input"].includes(x.kind)&&typeof x.detail==="string").slice(0,20):[];if(state.done)state.stage=2;}});
function updateAvailability(){const button=$("inputWorkshopBtn");if(button)button.disabled=!api.hasStoryFlag("relayPowered");}
api.registerHook("hud",updateAvailability);
api.registerHook("report",()=>({system:"input-data",stage:state.stage,done:state.done,runs:state.runs,mistakes:state.mistakes,receivedName:!!state.values.nome,receivedAge:Number.isInteger(state.values.idade),variables:Object.keys(state.memory)}));
window.InputWorkshop={open,report:()=>({stage:state.stage,done:state.done,runs:state.runs,mistakes:state.mistakes})};
const btn=$("inputWorkshopBtn");if(btn)btn.addEventListener("click",open);updateAvailability();
api.log("Oficina de entrada de dados 1.8 carregada.");
})();