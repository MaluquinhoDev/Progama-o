(() => {
"use strict";
const api=window.GameAPI;
const signalEngine=window.SignalEngine;
if(!signalEngine)throw new Error("Motor de sinais indisponível");
if(!api)throw new Error("GameAPI indisponível para Engenharia Viva");
const modal=document.getElementById("engineeringModal");
if(!modal)throw new Error("Modal do Laboratório de Sinais não encontrado");
const $=id=>document.getElementById(id);
const challenges=[
 {id:"lamp",title:"1 · A luz esquecida",subtitle:"A oficina ainda tem energia, mas a lâmpada não recebe o sinal.",story:"A primeira máquina não precisa de uma porta lógica. Ela precisa de um caminho contínuo entre a fonte e a saída.",task:"Instale os dois trechos de fio: um entre a alavanca e a lâmpada, outro entre a saída do circuito e a máquina.",inputs:["Alavanca"],gate:"wire",wires:["1,1","3,1"],inputRows:[1],explain:"O fio não transforma o sinal: apenas o conduz.",flag:"signalLampFixed"},
 {id:"sluice",title:"2 · A comporta de duas chaves",subtitle:"A água só deve passar quando o transmissor estiver ativo e o reservatório estiver cheio.",story:"Beto reconhece o mecanismo: duas travas independentes protegem a comporta. Uma condição sozinha não basta.",task:"Conecte as duas entradas aos pinos A e B da porta AND e ligue a saída à comporta.",inputs:["Transmissor ligado","Reservatório cheio"],gate:"and",wires:["1,0","1,2","3,1"],inputRows:[0,2],explain:"AND exige que todas as entradas sejam verdadeiras.",flag:"sluiceRepaired"},
 {id:"night",title:"3 · A iluminação noturna",subtitle:"O sensor envia sinal quando encontra claridade. As lanternas precisam acender no escuro.",story:"O sensor não está quebrado. Ele informa exatamente o contrário do que a iluminação precisa. O circuito deve inverter a informação.",task:"Conecte o sensor à porta NOT e ligue a saída às lanternas.",inputs:["Há claridade"],gate:"not",wires:["1,1","3,1"],inputRows:[1],explain:"NOT inverte o valor lógico recebido.",flag:"nightLightingRestored"},
 {id:"alarm",title:"4 · O alarme da estação",subtitle:"O alarme deve tocar quando alguém aperta o botão de emergência ou quando o sensor detecta uma invasão.",story:"O laboratório guarda o último registro. Dois acontecimentos diferentes podem exigir a mesma resposta.",task:"Conecte as duas entradas à porta OR e ligue a saída ao alarme.",inputs:["Emergência pressionada","Invasor detectado"],gate:"or",wires:["1,0","1,2","3,1"],inputRows:[0,2],explain:"OR ativa a saída quando pelo menos uma entrada é verdadeira.",flag:"stationAlarmRestored"}
];
const gates=[
 {id:"wire",label:"FIO",desc:"Conduz sem alterar"},
 {id:"and",label:"AND",desc:"Todas as entradas"},
 {id:"not",label:"NOT",desc:"Inverte o sinal"},
 {id:"or",label:"OR",desc:"Qualquer entrada"}
];
const emptyCircuit=()=>({gate:"wire",wires:[],inputs:[]});
let state={schema:2,completed:[],attempts:0,simulations:0,circuits:{}},current=0,lastEvaluation=null;
function validState(raw){
 const clean={schema:2,completed:Array.isArray(raw?.completed)?raw.completed.filter(id=>challenges.some(c=>c.id===id)).slice(0,4):[],attempts:Number.isInteger(raw?.attempts)?Math.max(0,Math.min(9999,raw.attempts)):0,simulations:Number.isInteger(raw?.simulations)?Math.max(0,Math.min(9999,raw.simulations)):0,circuits:{}};
 challenges.forEach(c=>{
  const old=raw?.circuits?.[c.id];
  clean.circuits[c.id]={gate:gates.some(g=>g.id===old?.gate)?old.gate:"wire",wires:Array.isArray(old?.wires)?old.wires.filter(w=>c.wires.includes(w)).slice(0,c.wires.length):[],inputs:Array.isArray(old?.inputs)?c.inputs.map((_,i)=>!!old.inputs[i]):c.inputs.map(()=>false)};
 });
 return clean;
}
function serialize(){return JSON.parse(JSON.stringify(state))}
function load(raw){state=validState(raw||{});current=firstIncomplete()}
function circuit(){const c=challenges[current];return state.circuits[c.id]||(state.circuits[c.id]=emptyCircuit())}
function save(){api.save(true)}
function firstIncomplete(){const i=challenges.findIndex(c=>!state.completed.includes(c.id));return i<0?challenges.length-1:i}
function isComplete(c){return state.completed.includes(c.id)}
function evaluate(gate,values){
 if(gate==="wire")return !!values[0];
 if(gate==="and")return values.length>0&&values.every(Boolean);
 if(gate==="or")return values.some(Boolean);
 if(gate==="not")return !values[0];
 return false;
}
function combinations(n){const rows=[];for(let mask=0;mask<(1<<n);mask++)rows.push(Array.from({length:n},(_,i)=>!!(mask&(1<<(n-1-i)))));return rows}
function el(tag,cls,txt){const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node}
function topologyComplete(c,wireState){return c.wires.every(w=>wireState.includes(w))}
function renderBoard(c,cs){
 const board=$("engineeringBoard");board.replaceChildren();
 board.style.setProperty("--board-cols","5");
 const inputMap=new Map(c.inputRows.map((row,i)=>[row,i]));
 const pins=new Set(c.inputs.length===2?["2,0","2,2"]:[]);
 const wireSet=new Set(cs.wires);
 for(let y=0;y<3;y++)for(let x=0;x<5;x++){
  const key=x+","+y;let cls="engineering-cell",label="·",disabled=true,action=null;
  if(x===0&&inputMap.has(y)){const i=inputMap.get(y);cls+=" source";label=(i===0?"A":"B")+"\n"+(cs.inputs[i]?"1":"0");}
  else if(x===2&&y===1){cls+=" gate-node";label=(gates.find(g=>g.id===cs.gate)?.label||"FIO");}
  else if(pins.has(key)){cls+=" gate-pin";label=key==="2,0"?"A →":"B →";}
  else if(x===4&&y===1){cls+=" output-node";label="SAÍDA";}
  else if(c.wires.includes(key)){cls+=" wire-slot";disabled=isComplete(c);label=wireSet.has(key)?"━━━━":"＋ FIO";action=()=>{const i=cs.wires.indexOf(key);if(i>=0)cs.wires.splice(i,1);else cs.wires.push(key);save();renderBoard(c,cs);simulate(false)};}
  const b=el("button",cls,label);b.type="button";b.disabled=disabled;b.style.gridColumn=String(x+1);b.style.gridRow=String(y+1);
  b.setAttribute("aria-label",key+": "+label.replace("\n"," "));
  if(action)b.addEventListener("click",action);
  board.append(b);
 }
}
function render(){
 const c=challenges[current],cs=circuit(),done=state.completed.length;
 $("engineeringStage").textContent="CIRCUITOS VALIDADOS · "+done+"/4";
 $("engineeringTitle").textContent=c.title;
 $("engineeringStory").textContent=c.story;
 $("engineeringSubtitle").textContent=c.subtitle;
 $("engineeringTask").textContent=c.task;
 $("engineeringProgress").style.width=(done/4*100)+"%";
 const palette=$("engineeringPalette");palette.replaceChildren();
 gates.forEach(g=>{
  const b=el("button","engineering-gate"+(cs.gate===g.id?" selected":""),g.label);
  b.type="button";b.title=g.desc;b.disabled=isComplete(c);
  b.onclick=()=>{cs.gate=g.id;save();render();$("engineeringFeedback").textContent="Componente instalado: "+g.label+". "+g.desc+".";};
  palette.append(b);
 });
 const inputBox=$("engineeringInputs");inputBox.replaceChildren();
 c.inputs.forEach((label,i)=>{
  const b=el("button","engineering-input",label+": "+(cs.inputs[i]?"LIGADO":"DESLIGADO"));
  b.type="button";b.disabled=isComplete(c);b.setAttribute("aria-pressed",String(!!cs.inputs[i]));
  b.onclick=()=>{cs.inputs[i]=!cs.inputs[i];save();render();simulate(false)};
  inputBox.append(b);
 });
 $("engineeringGateName").textContent=gates.find(g=>g.id===cs.gate)?.label||"FIO";
 $("engineeringOutput").textContent="AGUARDANDO SIMULAÇÃO";
 $("engineeringOutput").className="engineering-output";
 $("engineeringTruthTable").replaceChildren();
 $("engineeringFeedback").textContent=isComplete(c)?"Circuito registrado. "+c.explain:"Instale os fios nos encaixes da grade. Um circuito aberto não transmite sinal.";
 $("engineeringRun").disabled=isComplete(c);
 $("engineeringVerify").disabled=isComplete(c);
 $("engineeringNext").classList.toggle("hidden",!isComplete(c));
 $("engineeringNext").textContent=current===3?"ENCERRAR INVESTIGAÇÃO":"PRÓXIMO REGISTRO";
 renderBoard(c,cs);renderHistory();
}
function renderHistory(){
 const list=$("engineeringRecords");list.replaceChildren();
 challenges.forEach((c,i)=>{
  const row=el("div","engineering-record"+(i===current?" active":""));
  row.append(el("span","",String(i+1).padStart(2,"0")+" · "+c.title.split(" · ")[1]));
  row.append(el("b","",isComplete(c)?"REPARADO":i===current?"EM ANÁLISE":"AGUARDANDO"));
  list.append(row);
 });
}
function readValues(c,cs){return c.inputs.map((_,i)=>!!cs.inputs[i])}
function evaluateCircuit(c,cs,values){
 const nodes=c.inputs.map((_,i)=>({id:"input"+i,type:"input",value:!!values[i]}));
 nodes.push({id:"gate",type:cs.gate},{id:"output",type:"output"});
 const edges=[];
 c.inputRows.forEach((row,i)=>{if(cs.wires.includes("1,"+row))edges.push({from:"input"+i,to:"gate",toPort:i});});
 if(cs.wires.includes("3,1"))edges.push({from:"gate",to:"output",toPort:0});
 return signalEngine.evaluate({nodes,edges});
}
function simulate(showMessage=true){
 const c=challenges[current],cs=circuit(),values=readValues(c,cs);
 lastEvaluation=evaluateCircuit(c,cs,values);
 const out=lastEvaluation.outputs.output,connected=lastEvaluation.status==="ok"&&typeof out==="boolean";
 $("engineeringOutput").textContent=!connected?"CIRCUITO ABERTO · "+(lastEvaluation.errors[0]?.message||lastEvaluation.warnings[0]?.message||"FALTA SINAL"):out?"SINAL ATIVO · SAÍDA LIGADA":"SEM SINAL · SAÍDA DESLIGADA";
 $("engineeringOutput").className=connected&&out?"engineering-output active":"engineering-output";
 state.simulations++;save();
 if(showMessage)$("engineeringFeedback").textContent=connected?"Entrada: "+values.map(v=>v?"1":"0").join(" · ")+" → "+gates.find(g=>g.id===cs.gate).label+" → saída "+(out?"1":"0")+".":"Diagnóstico: "+(lastEvaluation.errors[0]?.message||lastEvaluation.warnings[0]?.message||"o sinal não alcançou a saída.");
}
function verify(){
 const c=challenges[current],cs=circuit();state.attempts++;
 const connected=topologyComplete(c,cs.wires),rows=combinations(c.inputs.length);
 const expected=rows.map(values=>evaluate(c.gate,values));
 const actual=rows.map(values=>{const result=evaluateCircuit(c,cs,values);return connected&&result.status==="ok"&&typeof result.outputs.output==="boolean"?result.outputs.output:false;});
 const correct=connected&&cs.gate===c.gate&&actual.every((v,i)=>v===expected[i]);
 const table=$("engineeringTruthTable");table.replaceChildren();
 const head=el("div","engineering-truth-row head");
 c.inputs.forEach((label,i)=>head.append(el("span","",String.fromCharCode(65+i)+" · "+label)));
 head.append(el("span","","SAÍDA"));table.append(head);
 rows.forEach((values,i)=>{
  const row=el("div","engineering-truth-row"+(actual[i]===expected[i]?"":" wrong"));
  values.forEach(v=>row.append(el("span","",v?"1":"0")));
  row.append(el("b","",connected?(actual[i]?"1":"0"):"—"));table.append(row);
 });
 save();
 if(correct){
  if(!state.completed.includes(c.id))state.completed.push(c.id);
  api.addStoryFlag(c.flag);
  $("engineeringFeedback").textContent="Circuito validado. "+c.explain+" A máquina correspondente respondeu no Vale.";
  $("engineeringOutput").textContent="CIRCUITO VALIDADO";$("engineeringOutput").className="engineering-output active";
  if(state.completed.length===4){
   api.addStoryFlag("signalLabComplete");
   if(!(api.inventory.get("signal_manual")||0))api.addItem("signal_manual",1);
   api.log("Laboratório de Sinais restaurado: os quatro circuitos físicos foram montados e testados.");
   api.toast("LABORATÓRIO RESTAURADO · MANUAL DOS SINAIS RECEBIDO");
  }else api.toast("MÁQUINA REPARADA · REGISTRO RECUPERADO");
  save();api.updateHUD();$("engineeringRun").disabled=true;$("engineeringVerify").disabled=true;$("engineeringNext").classList.remove("hidden");renderBoard(c,cs);renderHistory();
 }else{
  const wrong=rows.findIndex((v,i)=>actual[i]!==expected[i]);
  $("engineeringFeedback").textContent=!connected?"A rede está interrompida. Complete todos os encaixes de fio antes de testar a tabela.":cs.gate!==c.gate?"A rede está conectada, mas a porta instalada não corresponde ao comportamento exigido.":"A tabela apresentou uma divergência na linha "+(wrong+1)+".";
  $("engineeringOutput").textContent=!connected?"CIRCUITO INCOMPLETO":"SINAL INCONSISTENTE · LINHA "+(wrong+1);
  $("engineeringOutput").className="engineering-output";api.toast("CIRCUITO NÃO VALIDADO · REVISE A MONTAGEM");
 }
}
function next(){
 if(!isComplete(challenges[current]))return;
 if(current===3){close();api.log("Investigação concluída: Beto recebeu os quatro registros do Laboratório de Sinais.");return}
 current++;save();render();
}
function open(){
 if(!api.hasStoryFlag("memoryCoreRestored")){api.toast("O Núcleo de Memória precisa ser restaurado antes de investigar os sinais.");return}
 current=firstIncomplete();modal.classList.remove("hidden");render();api.log("Laboratório de Sinais aberto · circuito "+(current+1)+"/4");
}
function close(){modal.classList.add("hidden")}
$("engineeringClose").addEventListener("click",close);
$("engineeringRun").addEventListener("click",()=>simulate(true));
$("engineeringVerify").addEventListener("click",verify);
$("engineeringNext").addEventListener("click",next);
modal.addEventListener("click",e=>{if(e.target===modal)close()});
api.registerSystem("engineering",{serialize,load});
api.registerHook("report",()=>({system:"engineering-signal-network",schema:2,completed:state.completed.length,total:4,stage:current+1,attempts:state.attempts,simulations:state.simulations,nodes:challenges.reduce((n,c)=>n+2+c.inputs.length,0),wireSlots:challenges.reduce((n,c)=>n+c.wires.length,0),installedWires:Object.values(state.circuits).reduce((n,c)=>n+c.wires.length,0),complete:state.completed.length===4,engineEvaluations:lastEvaluation?.evaluations||0,engineErrors:lastEvaluation?.errors.length||0,engineWarnings:lastEvaluation?.warnings.length||0,engineStatus:lastEvaluation?.status||"not-run"}));
window.EngineeringWorkshop={open,close,summary:()=>({completed:state.completed.length,total:4,complete:state.completed.length===4})};
api.log("Engenharia Viva carregada: rede de sinais em grade disponível após a restauração do Núcleo de Memória.");
})();