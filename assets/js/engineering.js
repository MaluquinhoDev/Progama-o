(() => {
"use strict";
const api=window.GameAPI;
if(!api)throw new Error("GameAPI indisponível para Engenharia Viva");
const modal=document.getElementById("engineeringModal");
if(!modal)throw new Error("Modal do Laboratório de Sinais não encontrado");
const $=id=>document.getElementById(id);
const challenges=[
 {id:"lamp",title:"1 · A luz esquecida",subtitle:"A oficina ainda tem energia, mas a lâmpada não recebe o sinal.",story:"A primeira máquina não precisa de uma porta lógica. Ela precisa de um caminho contínuo entre a fonte e a saída.",task:"Escolha um fio direto e conecte a alavanca à lâmpada.",inputs:["Alavanca"],gate:"wire",explain:"O fio não transforma o sinal: apenas o conduz."},
 {id:"sluice",title:"2 · A comporta de duas chaves",subtitle:"A água só deve passar quando o transmissor estiver ativo e o reservatório estiver cheio.",story:"Beto reconhece o mecanismo: duas travas independentes protegem a comporta. Uma condição sozinha não basta.",task:"Escolha a porta que só libera a saída quando as duas entradas estão ligadas.",inputs:["Transmissor ligado","Reservatório cheio"],gate:"and",explain:"AND exige que todas as entradas sejam verdadeiras."},
 {id:"night",title:"3 · A iluminação noturna",subtitle:"O sensor envia sinal quando encontra claridade. As lanternas precisam acender no escuro.",story:"O sensor não está quebrado. Ele informa exatamente o contrário do que a iluminação precisa. O circuito deve inverter a informação.",task:"Escolha o componente que transforma claridade em ausência de sinal e escuridão em sinal.",inputs:["Há claridade"],gate:"not",explain:"NOT inverte o valor lógico recebido."},
 {id:"alarm",title:"4 · O alarme da estação",subtitle:"O alarme deve tocar quando alguém aperta o botão de emergência ou quando o sensor detecta uma invasão.",story:"O laboratório guarda o último registro. Dois acontecimentos diferentes podem exigir a mesma resposta.",task:"Escolha a porta que ativa a saída quando pelo menos uma entrada estiver ligada.",inputs:["Emergência pressionada","Invasor detectado"],gate:"or",explain:"OR ativa a saída quando pelo menos uma entrada é verdadeira."}
];
const gates=[
 {id:"wire",label:"FIO",desc:"Conduz sem alterar"},
 {id:"and",label:"AND",desc:"Todas as entradas"},
 {id:"not",label:"NOT",desc:"Inverte o sinal"},
 {id:"or",label:"OR",desc:"Qualquer entrada"}
];
let state={schema:1,completed:[],selected:"wire",inputs:{},attempts:0,simulations:0};
let current=0;
function validState(raw){
 if(!raw||raw.schema!==1)return {schema:1,completed:[],selected:"wire",inputs:{},attempts:0,simulations:0};
 const ids=challenges.map(x=>x.id);
 return {schema:1,completed:Array.isArray(raw.completed)?raw.completed.filter(x=>ids.includes(x)).slice(0,4):[],selected:gates.some(x=>x.id===raw.selected)?raw.selected:"wire",inputs:{},attempts:Number.isInteger(raw.attempts)?Math.max(0,Math.min(9999,raw.attempts)):0,simulations:Number.isInteger(raw.simulations)?Math.max(0,Math.min(9999,raw.simulations)):0};
}
function serialize(){return {...state,completed:state.completed.slice(),inputs:{}}}
function load(raw){state=validState(raw);current=firstIncomplete()}
function firstIncomplete(){const i=challenges.findIndex(c=>!state.completed.includes(c.id));return i<0?challenges.length-1:i}
function save(){api.save(true)}
function isComplete(c){return state.completed.includes(c.id)}
function evaluate(gate,values){
 if(gate==="wire")return !!values[0];
 if(gate==="and")return values.every(Boolean);
 if(gate==="or")return values.some(Boolean);
 if(gate==="not")return !values[0];
 return false;
}
function combinations(n){const rows=[];for(let mask=0;mask<(1<<n);mask++){const values=Array.from({length:n},(_,i)=>!!(mask&(1<<(n-1-i))));rows.push(values)}return rows}
function el(tag,cls,txt){const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node}
function render(){
 const c=challenges[current],done=state.completed.length;
 $("engineeringStage").textContent="REGISTROS RECUPERADOS · "+done+"/4";
 $("engineeringTitle").textContent=c.title;
 $("engineeringStory").textContent=c.story;
 $("engineeringSubtitle").textContent=c.subtitle;
 $("engineeringTask").textContent=c.task;
 $("engineeringProgress").style.width=(done/4*100)+"%";
 const palette=$("engineeringPalette");palette.replaceChildren();
 gates.forEach(g=>{
  const b=el("button","engineering-gate"+(state.selected===g.id?" selected":""),g.label);
  b.type="button";b.title=g.desc;b.disabled=isComplete(c);
  b.onclick=()=>{state.selected=g.id;save();render();$("engineeringFeedback").textContent="Componente selecionado: "+g.label+". "+g.desc+".";};
  palette.append(b);
 });
 const inputBox=$("engineeringInputs");inputBox.replaceChildren();
 c.inputs.forEach((label,i)=>{
  const b=el("button","engineering-input",label+": "+(state.inputs[i]?"LIGADO":"DESLIGADO"));
  b.type="button";b.disabled=isComplete(c);
  b.setAttribute("aria-pressed",String(!!state.inputs[i]));
  b.onclick=()=>{state.inputs[i]=!state.inputs[i];render();simulate(false)};
  inputBox.append(b);
 });
 $("engineeringGateName").textContent=gates.find(g=>g.id===state.selected)?.label||"FIO";
 $("engineeringOutput").textContent="AGUARDANDO SIMULAÇÃO";
 $("engineeringOutput").className="engineering-output";
 $("engineeringTruthTable").replaceChildren();
 $("engineeringFeedback").textContent=isComplete(c)?"Registro recuperado. "+c.explain:"Altere as entradas, escolha um componente e observe a saída.";
 $("engineeringRun").disabled=isComplete(c);
 $("engineeringVerify").disabled=isComplete(c);
 $("engineeringNext").classList.toggle("hidden",!isComplete(c));
 $("engineeringNext").textContent=current===3?"ENCERRAR INVESTIGAÇÃO":"PRÓXIMO REGISTRO";
 renderHistory();
}
function renderHistory(){
 const list=$("engineeringRecords");list.replaceChildren();
 challenges.forEach((c,i)=>{
  const row=el("div","engineering-record"+(i===current?" active":""));
  row.append(el("span","",String(i+1).padStart(2,"0")+" · "+c.title.split(" · ")[1]));
  row.append(el("b","",isComplete(c)?"RECUPERADO":i===current?"EM ANÁLISE":"BLOQUEADO"));
  list.append(row);
 });
}
function readValues(c){return c.inputs.map((_,i)=>!!state.inputs[i])}
function simulate(showMessage=true){
 const c=challenges[current],values=readValues(c),out=evaluate(state.selected,values);
 $("engineeringOutput").textContent=out?"SINAL ATIVO · SAÍDA LIGADA":"SEM SINAL · SAÍDA DESLIGADA";
 $("engineeringOutput").className=out?"engineering-output active":"engineering-output";
 state.simulations++;save();
 if(showMessage)$("engineeringFeedback").textContent="Entrada: "+values.map(v=>v?"1":"0").join(" · ")+" → "+gates.find(g=>g.id===state.selected).label+" → saída "+(out?"1":"0")+".";
}
function verify(){
 const c=challenges[current];state.attempts++;
 const rows=combinations(c.inputs.length);
 const expected=rows.map(values=>evaluate(c.gate,values));
 const actual=rows.map(values=>evaluate(state.selected,values));
 const correct=state.selected===c.gate&&actual.every((v,i)=>v===expected[i]);
 const table=$("engineeringTruthTable");table.replaceChildren();
 const head=el("div","engineering-truth-row head");
 c.inputs.forEach(label=>head.append(el("span","",label.replace(/ .*/,""))));
 head.append(el("span","","SAÍDA"));table.append(head);
 rows.forEach((values,i)=>{
  const row=el("div","engineering-truth-row"+(actual[i]===expected[i]?"":" wrong"));
  values.forEach(v=>row.append(el("span","",v?"1":"0")));
  row.append(el("b","",actual[i]?"1":"0"));table.append(row);
 });
 save();
 if(correct){
  if(!state.completed.includes(c.id))state.completed.push(c.id);
  $("engineeringFeedback").textContent="Circuito validado. "+c.explain+" Todas as combinações produziram a saída esperada.";
  $("engineeringOutput").textContent="CIRCUITO VALIDADO";
  $("engineeringOutput").className="engineering-output active";
  if(state.completed.length===4){
   api.addStoryFlag("signalLabComplete");
   if(!(api.inventory.get("signal_manual")||0))api.addItem("signal_manual",1);
   api.log("Laboratório de Sinais restaurado: os quatro registros lógicos foram recuperados.");
   api.toast("LABORATÓRIO RESTAURADO · MANUAL DOS SINAIS RECEBIDO");
  }else api.toast("REGISTRO RECUPERADO");
  save();api.updateHUD();
  $("engineeringRun").disabled=true;$("engineeringVerify").disabled=true;
  $("engineeringNext").classList.remove("hidden");
  renderHistory();
 }else{
  const wrong=rows.findIndex((v,i)=>actual[i]!==expected[i]);
  $("engineeringFeedback").textContent=state.selected!==c.gate
   ?"Esse componente não corresponde à regra necessária. Observe a tabela: há pelo menos uma combinação em que a saída diverge."
   :"A regra escolhida parece correta, mas a tabela apresentou uma divergência. Revise as entradas.";
  $("engineeringOutput").textContent="CIRCUITO INCOMPLETO · LINHA "+(wrong+1);
  $("engineeringOutput").className="engineering-output";
  api.toast("SINAL INCONSISTENTE · REVISE O CIRCUITO");
 }
}
function next(){
 if(!isComplete(challenges[current]))return;
 if(current===3){close();api.log("Investigação concluída: Beto recebeu os quatro registros do Laboratório de Sinais.");return}
 current++;state.selected="wire";state.inputs={};save();render();
}
function open(){
 if(!api.hasStoryFlag("memoryCoreRestored")){api.toast("O Núcleo de Memória precisa ser restaurado antes de investigar os sinais.");return}
 current=firstIncomplete();state.inputs={};state.selected="wire";
 modal.classList.remove("hidden");render();api.log("Laboratório de Sinais aberto · registro "+(current+1)+"/4");
}
function close(){modal.classList.add("hidden")}
$("engineeringClose").addEventListener("click",close);
$("engineeringRun").addEventListener("click",()=>simulate(true));
$("engineeringVerify").addEventListener("click",verify);
$("engineeringNext").addEventListener("click",next);
modal.addEventListener("click",e=>{if(e.target===modal)close()});
api.registerSystem("engineering",{serialize,load});
api.registerHook("report",()=>({system:"engineering-signals",completed:state.completed.length,total:4,stage:current+1,attempts:state.attempts,simulations:state.simulations,complete:state.completed.length===4}));
window.EngineeringWorkshop={open,close,summary:()=>({completed:state.completed.length,total:4,complete:state.completed.length===4})};
api.log("Engenharia Viva carregada: Laboratório de Sinais disponível após a restauração do Núcleo de Memória.");
})();