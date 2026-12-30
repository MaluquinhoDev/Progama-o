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
const emptyCircuit=()=>({gate:"wire",wires:[],inputs:[],graph:{nodes:[],edges:[]}});
let state={schema:3,completed:[],attempts:0,simulations:0,circuits:{}},current=0,lastEvaluation=null,debugTrace=[],debugIndex=-1;
let selectedComponent="wire",interactionMode="place",connectionSource=null,nextPartId=1;
const componentTypes=[{id:"wire",label:"FIO"},{id:"not",label:"NOT"},{id:"and",label:"AND"},{id:"or",label:"OR"}];
const portCount={wire:1,not:1,and:2,or:2,output:1};
function validState(raw){
 const clean={schema:3,completed:Array.isArray(raw?.completed)?raw.completed.filter(id=>challenges.some(c=>c.id===id)).slice(0,4):[],attempts:Number.isInteger(raw?.attempts)?Math.max(0,Math.min(9999,raw.attempts)):0,simulations:Number.isInteger(raw?.simulations)?Math.max(0,Math.min(9999,raw.simulations)):0,circuits:{}};
 nextPartId=1;
 challenges.forEach(c=>{
  const old=raw?.circuits?.[c.id]||{};
  const legacyGate=gates.some(g=>g.id===old.gate)?old.gate:"wire";
  let graph=old.graph&&Array.isArray(old.graph.nodes)&&Array.isArray(old.graph.edges)?old.graph:null;
  if(!graph){
   const nodes=[],edges=[];
   if(typeof old.gate==="string"||Array.isArray(old.wires)){
    nodes.push({id:"part1",type:legacyGate,x:2,y:1});
    c.inputRows.forEach((row,i)=>{if(Array.isArray(old.wires)&&old.wires.includes("1,"+row))edges.push({from:"input"+i,to:"part1",toPort:i});});
    if(Array.isArray(old.wires)&&old.wires.includes("3,1"))edges.push({from:"part1",to:"output",toPort:0});
   }
   graph={nodes,edges};
  }
  const ids=new Set(),nodes=[];
  graph.nodes.slice(0,9).forEach(node=>{
   if(!node||typeof node.id!=="string"||!/^part[0-9]{1,4}$/.test(node.id)||ids.has(node.id)||!portCount[node.type]||!Number.isInteger(node.x)||!Number.isInteger(node.y)||node.x<1||node.x>3||node.y<0||node.y>2)return;
   ids.add(node.id);nodes.push({id:node.id,type:node.type,x:node.x,y:node.y});
   nextPartId=Math.max(nextPartId,Number(node.id.slice(4))+1);
  });
  const validIds=new Set(["output",...c.inputs.map((_,i)=>"input"+i),...nodes.map(n=>n.id)]);
  const edges=[];
  graph.edges.slice(0,40).forEach(edge=>{
   if(!edge||!validIds.has(edge.from)||!validIds.has(edge.to)||edge.from===edge.to||!Number.isInteger(edge.toPort)||edge.toPort<0||edge.toPort>1)return;
   edges.push({from:edge.from,to:edge.to,toPort:edge.toPort});
  });
  clean.circuits[c.id]={gate:legacyGate,wires:[],inputs:Array.isArray(old.inputs)?c.inputs.map((_,i)=>!!old.inputs[i]):c.inputs.map(()=>false),graph:{nodes,edges}};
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
function nodeType(c,cs,id){if(id==="output")return "output";const inputIndex=Number(id.slice(5));if(id.startsWith("input")&&Number.isInteger(inputIndex)&&inputIndex>=0&&inputIndex<c.inputs.length)return "input";return cs.graph.nodes.find(n=>n.id===id)?.type||null;}
function nodeLabel(c,cs,id){if(id==="output")return "SAÍDA";if(id.startsWith("input")){const i=Number(id.slice(5));return c.inputs[i]||id;}const node=cs.graph.nodes.find(n=>n.id===id);return node?(componentTypes.find(t=>t.id===node.type)?.label||node.type.toUpperCase())+" "+node.id:"?";}
function invalidateDebug(){lastEvaluation=null;debugTrace=[];debugIndex=-1;if($("engineeringDebug"))$("engineeringDebug").textContent="Rede alterada · execute novamente para depurar.";}
function addConnection(c,cs,from,to){const fromType=nodeType(c,cs,from),toType=nodeType(c,cs,to);if(!fromType||!toType||fromType==="output"||toType==="input"||from===to)return "Direção inválida: conecte uma fonte a um componente ou à saída.";if(cs.graph.edges.some(e=>e.from===from&&e.to===to))return "Essa conexão já existe.";const count=portCount[toType];const used=new Set(cs.graph.edges.filter(e=>e.to===to).map(e=>e.toPort));let port=0;while(port<count&&used.has(port))port++;if(port>=count)return "Todos os pinos de entrada desse componente já estão ocupados.";cs.graph.edges.push({from,to,toPort:port});invalidateDebug();return null;}
function nodePosition(c,cs,id){
 if(id==="output")return {x:4,y:1};
 if(id.startsWith("input")){const index=Number(id.slice(5));return {x:0,y:c.inputRows[index]};}
 const node=cs.graph.nodes.find(item=>item.id===id);return node?{x:node.x,y:node.y}:null;
}
function renderBoard(c,cs){
 const board=$("engineeringBoard");board.replaceChildren();
 board.style.setProperty("--board-cols","5");
 const inputMap=new Map(c.inputRows.map((row,i)=>[row,i]));
 const occupied=new Map(cs.graph.nodes.map(node=>[node.x+","+node.y,node]));
 for(let y=0;y<3;y++)for(let x=0;x<5;x++){
  const key=x+","+y;let cls="engineering-cell",label="·",nodeId=null,disabled=false,action=null;
  if(x===0&&inputMap.has(y)){
   const i=inputMap.get(y);nodeId="input"+i;cls+=" source";label=String.fromCharCode(65+i)+" · "+(cs.inputs[i]?"1":"0");
  }else if(x===4&&y===1){nodeId="output";cls+=" output-node";label="SAÍDA";}
  else if(occupied.has(key)){
   const node=occupied.get(key);nodeId=node.id;cls+=" gate-node";label=(componentTypes.find(t=>t.id===node.type)?.label||node.type.toUpperCase())+"\n"+node.id;
   if(interactionMode==="erase")cls+=" erase-target";
  }else{
   cls+=" empty-cell";label=interactionMode==="place"?"+":interactionMode==="connect"?"··":"×";
   if(x===0||x===4)disabled=true;
   if(x===0||x===4){disabled=true;cls+=" boundary-cell";label="·";action=null;}else action=()=>{if(interactionMode==="place"){if(cs.graph.nodes.length>=9){$("engineeringFeedback").textContent="Limite de 9 componentes por circuito.";return;}const id="part"+nextPartId++;cs.graph.nodes.push({id,type:selectedComponent,x,y});save();render();$("engineeringFeedback").textContent=componentTypes.find(t=>t.id===selectedComponent).label+" instalado em "+key+".";}else if(interactionMode==="connect")$("engineeringFeedback").textContent="Escolha um componente de origem e depois o destino.";};
  }
  const b=el("button",cls,label);b.type="button";b.style.gridColumn=String(x+1);b.style.gridRow=String(y+1);b.setAttribute("aria-label",key+": "+label.replace("\n"," "));b.setAttribute("data-cell",key);
  if(nodeId){b.setAttribute("data-node-id",nodeId);action=()=>{if(interactionMode==="connect"){if(!connectionSource){if(nodeType(c,cs,nodeId)==="output"){$("engineeringFeedback").textContent="A saída não pode iniciar uma conexão.";return;}connectionSource=nodeId;$("engineeringFeedback").textContent="ORIGEM SELECIONADA · "+nodeLabel(c,cs,nodeId)+". Toque novamente para cancelar ou escolha o destino.";renderBoard(c,cs);return;}if(connectionSource===nodeId){connectionSource=null;$("engineeringFeedback").textContent="Conexão cancelada. Escolha uma nova origem.";renderBoard(c,cs);return;}const error=addConnection(c,cs,connectionSource,nodeId);connectionSource=null;if(error){$("engineeringFeedback").textContent=error;}else{$("engineeringFeedback").textContent="Conexão instalada.";save();renderConnections(c,cs);}renderBoard(c,cs);}else if(interactionMode==="erase"){const node=cs.graph.nodes.find(n=>n.id===nodeId);if(node){cs.graph.nodes=cs.graph.nodes.filter(n=>n.id!==nodeId);cs.graph.edges=cs.graph.edges.filter(e=>e.from!==nodeId&&e.to!==nodeId);save();render();$("engineeringFeedback").textContent="Componente e conexões removidos.";}}};}
  b.disabled=disabled;if(action)b.addEventListener("click",action);
  if(connectionSource===nodeId){b.classList.add("selected-source");b.setAttribute("aria-pressed","true");}else if(interactionMode==="connect"&&nodeId!=="output")b.setAttribute("aria-pressed","false");
  if(debugTrace.slice(0,debugIndex+1).includes(nodeId))b.classList.add("debug-visited");
  if(debugTrace[debugIndex]===nodeId)b.classList.add("debug-current");
  board.append(b);
 }
 const wireLayer=document.createElementNS("http://www.w3.org/2000/svg","svg");
 wireLayer.className="engineering-wires";wireLayer.setAttribute("viewBox","0 0 500 300");wireLayer.setAttribute("preserveAspectRatio","none");wireLayer.setAttribute("aria-hidden","true");
 const defs=document.createElementNS("http://www.w3.org/2000/svg","defs"),marker=document.createElementNS("http://www.w3.org/2000/svg","marker"),arrow=document.createElementNS("http://www.w3.org/2000/svg","path");
 marker.setAttribute("id","engineeringArrow");marker.setAttribute("viewBox","0 0 10 10");marker.setAttribute("refX","8");marker.setAttribute("refY","5");marker.setAttribute("markerWidth","4");marker.setAttribute("markerHeight","4");marker.setAttribute("orient","auto");
 arrow.setAttribute("d","M 0 0 L 10 5 L 0 10 z");arrow.setAttribute("fill","#c8e879");marker.append(arrow);defs.append(marker);wireLayer.append(defs);
 cs.graph.edges.forEach(edge=>{
  const from=nodePosition(c,cs,edge.from),to=nodePosition(c,cs,edge.to);if(!from||!to)return;
  const x1=(from.x+.5)*100,y1=(from.y+.5)*100,x2=(to.x+.5)*100,y2=(to.y+.5)*100,dx=x2-x1,dy=y2-y1,len=Math.max(1,Math.hypot(dx,dy)),ux=dx/len,uy=dy/len;
  const path=document.createElementNS("http://www.w3.org/2000/svg","path");
  path.setAttribute("d","M "+(x1+ux*29)+" "+(y1+uy*29)+" L "+(x2-ux*34)+" "+(y2-uy*34));
  path.setAttribute("fill","none");path.setAttribute("stroke",debugTrace.slice(0,debugIndex+1).includes(edge.from)&&debugTrace.slice(0,debugIndex+1).includes(edge.to)?"#f2d36d":"#c8e879");path.setAttribute("stroke-width","4");path.setAttribute("stroke-linecap","round");path.setAttribute("marker-end","url(#engineeringArrow)");
  wireLayer.append(path);
 });
 board.append(wireLayer);
}
function renderConnections(c,cs){
 const list=$("engineeringConnections");if(!list)return;list.replaceChildren();
 if(!cs.graph.edges.length){list.append(el("p","engineering-empty","Nenhuma conexão instalada."));return;}
 cs.graph.edges.forEach((edge,index)=>{
  const row=el("div","engineering-connection");
  row.append(el("span","",nodeLabel(c,cs,edge.from)+" → "+nodeLabel(c,cs,edge.to)+" · pino "+(edge.toPort+1)));
  const remove=el("button","engineering-remove","REMOVER");remove.type="button";remove.disabled=isComplete(c);
  remove.addEventListener("click",()=>{cs.graph.edges.splice(index,1);invalidateDebug();save();renderConnections(c,cs);renderBoard(c,cs);$("engineeringFeedback").textContent="Conexão removida.";});
  row.append(remove);list.append(row);
 });
}
function render(){
 lastEvaluation=null;debugTrace=[];debugIndex=-1;
 if($("engineeringDebug"))$("engineeringDebug").textContent="Execute a simulação para iniciar a depuração.";
 const c=challenges[current],cs=circuit(),done=state.completed.length;
 $("engineeringStage").textContent="CIRCUITOS VALIDADOS · "+done+"/4";
 $("engineeringTitle").textContent=c.title;
 $("engineeringStory").textContent=c.story;
 $("engineeringSubtitle").textContent=c.subtitle;
 $("engineeringTask").textContent=c.task;
 $("engineeringProgress").style.width=(done/4*100)+"%";
 const palette=$("engineeringPalette");palette.replaceChildren();
 componentTypes.forEach(g=>{
  const b=el("button","engineering-gate"+(selectedComponent===g.id?" selected":""),g.label);
  b.type="button";b.disabled=isComplete(c)||interactionMode!=="place";
  b.onclick=()=>{selectedComponent=g.id;render();$("engineeringFeedback").textContent="Peça selecionada: "+g.label+". Toque em uma célula vazia para posicionar.";};
  palette.append(b);
 });
 const modeBox=$("engineeringMode");modeBox.replaceChildren();
 [{id:"place",label:"POSICIONAR"},{id:"connect",label:"CONECTAR"},{id:"erase",label:"APAGAR PEÇA"}].forEach(mode=>{
  const b=el("button","engineering-mode"+(interactionMode===mode.id?" selected":""),mode.label);b.type="button";b.disabled=isComplete(c);
  b.onclick=()=>{interactionMode=mode.id;connectionSource=null;render();$("engineeringFeedback").textContent=mode.id==="connect"?"Toque na origem e depois no destino.":"Modo "+mode.label.toLowerCase()+" ativado.";};modeBox.append(b);
 });
 const inputBox=$("engineeringInputs");inputBox.replaceChildren();
 c.inputs.forEach((label,i)=>{
  const b=el("button","engineering-input",label+": "+(cs.inputs[i]?"LIGADO":"DESLIGADO"));
  b.type="button";b.disabled=isComplete(c);b.setAttribute("aria-pressed",String(!!cs.inputs[i]));
  b.onclick=()=>{cs.inputs[i]=!cs.inputs[i];save();render();simulate(false)};
  inputBox.append(b);
 });
 $("engineeringGateName").textContent=cs.graph.nodes.length+" COMPONENTE(S)";
 $("engineeringOutput").textContent="AGUARDANDO SIMULAÇÃO";
 $("engineeringOutput").className="engineering-output";
 $("engineeringTruthTable").replaceChildren();
 $("engineeringFeedback").textContent=isComplete(c)?"Circuito registrado. "+c.explain:"Instale os fios nos encaixes da grade. Um circuito aberto não transmite sinal.";
 $("engineeringRun").disabled=isComplete(c);
 $("engineeringVerify").disabled=isComplete(c);
 $("engineeringNext").classList.toggle("hidden",!isComplete(c));
 $("engineeringNext").textContent=current===3?"TRADUZIR PARA PORTUGOL":"PRÓXIMO REGISTRO";
 renderBoard(c,cs);renderConnections(c,cs);renderHistory();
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
 nodes.push(...cs.graph.nodes.map(node=>({id:node.id,type:node.type})),{id:"output",type:"output"});
 return signalEngine.evaluate({nodes,edges:cs.graph.edges});
}
function simulate(showMessage=true){
 const c=challenges[current],cs=circuit(),values=readValues(c,cs);
 lastEvaluation=evaluateCircuit(c,cs,values);debugTrace=lastEvaluation.visited||[];debugIndex=-1;
 $("engineeringDebug").textContent=lastEvaluation.errors.length?lastEvaluation.errors[0].message:"Trilha pronta · "+debugTrace.length+" componente(s). Pressione PRÓXIMO PASSO.";
 const out=lastEvaluation.outputs.output,connected=lastEvaluation.status==="ok"&&lastEvaluation.warnings.length===0&&typeof out==="boolean";
 $("engineeringOutput").textContent=!connected?"CIRCUITO ABERTO · "+(lastEvaluation.errors[0]?.message||lastEvaluation.warnings[0]?.message||"FALTA SINAL"):out?"SINAL ATIVO · SAÍDA LIGADA":"SEM SINAL · SAÍDA DESLIGADA";
 $("engineeringOutput").className=connected&&out?"engineering-output active":"engineering-output";
 state.simulations++;save();
 if(showMessage)$("engineeringFeedback").textContent=connected?"Entrada: "+values.map(v=>v?"1":"0").join(" · ")+" → "+gates.find(g=>g.id===cs.gate).label+" → saída "+(out?"1":"0")+".":"Diagnóstico: "+(lastEvaluation.errors[0]?.message||lastEvaluation.warnings[0]?.message||"o sinal não alcançou a saída.");
}
function stepDebug(){
 if(!lastEvaluation)simulate(false);
 if(!debugTrace.length){const problem=lastEvaluation?.errors[0]||lastEvaluation?.warnings[0];$("engineeringDebug").textContent=problem?"Depuração interrompida: "+problem.message:"Nenhum componente foi avaliado.";return;}
 if(debugIndex>=debugTrace.length-1){$("engineeringDebug").textContent="Fim da trilha · "+debugTrace.length+" componente(s) avaliados.";return;}
 debugIndex++;
 const id=debugTrace[debugIndex],value=lastEvaluation.values[id],warning=lastEvaluation.warnings.find(item=>item.node===id);
 const stateLabel=value===null?"SEM SINAL":value?"LIGADO (1)":"DESLIGADO (0)";
 $("engineeringDebug").textContent="PASSO "+(debugIndex+1)+"/"+debugTrace.length+" · "+nodeLabel(challenges[current],circuit(),id)+" → "+stateLabel+(warning?" · "+warning.message:"");
 renderBoard(challenges[current],circuit());
}
function verify(){
 const c=challenges[current],cs=circuit();state.attempts++;
 const rows=combinations(c.inputs.length);
 const expected=rows.map(values=>evaluate(c.gate,values));
 const evaluations=rows.map(values=>evaluateCircuit(c,cs,values));
 const actual=evaluations.map(result=>result.status==="ok"&&result.warnings.length===0&&typeof result.outputs.output==="boolean"?result.outputs.output:null);
 const connected=cs.graph.nodes.length>0&&evaluations.every(result=>result.status==="ok"&&result.warnings.length===0);
 const correct=connected&&actual.every((v,i)=>v===expected[i]);
 const table=$("engineeringTruthTable");table.replaceChildren();
 const head=el("div","engineering-truth-row head");
 c.inputs.forEach((label,i)=>head.append(el("span","",String.fromCharCode(65+i)+" · "+label)));
 head.append(el("span","","SAÍDA"));table.append(head);
 rows.forEach((values,i)=>{
  const row=el("div","engineering-truth-row"+(actual[i]===expected[i]?"":" wrong"));
  values.forEach(v=>row.append(el("span","",v?"1":"0")));
  row.append(el("b","",actual[i]===null?"—":actual[i]?"1":"0"));table.append(row);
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
  $("engineeringFeedback").textContent=!connected?"A rede tem componente isolado, entrada sem caminho ou saída sem sinal. Revise as conexões listadas.":"A tabela apresentou uma divergência na linha "+(wrong+1)+".";
  $("engineeringOutput").textContent=!connected?"CIRCUITO INCOMPLETO":"SINAL INCONSISTENTE · LINHA "+(wrong+1);
  $("engineeringOutput").className="engineering-output";api.toast("CIRCUITO NÃO VALIDADO · REVISE A MONTAGEM");
 }
}
function next(){
 if(!isComplete(challenges[current]))return;
 if(current===3){close();api.log("Circuitos montados. A próxima etapa compara as regras com condições em Portugol.");if(window.LogicTransferWorkshop)window.LogicTransferWorkshop.open();else api.toast("A oficina de tradução não foi carregada.");return}
 interactionMode="place";connectionSource=null;current++;save();render();
}
function open(){
 if(!api.hasStoryFlag("memoryCoreRestored")){api.toast("O Núcleo de Memória precisa ser restaurado antes de investigar os sinais.");return}
 current=firstIncomplete();modal.classList.remove("hidden");render();api.log("Laboratório de Sinais aberto · circuito "+(current+1)+"/4");
}
function close(){modal.classList.add("hidden")}
$("engineeringClose").addEventListener("click",close);
$("engineeringRun").addEventListener("click",()=>simulate(true));
$("engineeringStep").addEventListener("click",stepDebug);
$("engineeringVerify").addEventListener("click",verify);
$("engineeringNext").addEventListener("click",next);
modal.addEventListener("click",e=>{if(e.target===modal)close()});
api.registerSystem("engineering",{serialize,load});
api.registerHook("report",()=>({system:"engineering-signal-network",schema:3,completed:state.completed.length,total:4,stage:current+1,attempts:state.attempts,simulations:state.simulations,nodes:challenges.reduce((n,c)=>n+1+c.inputs.length+state.circuits[c.id].graph.nodes.length,0),connections:Object.values(state.circuits).reduce((n,c)=>n+c.graph.edges.length,0),placedComponents:Object.values(state.circuits).reduce((n,c)=>n+c.graph.nodes.length,0),complete:state.completed.length===4,engineEvaluations:lastEvaluation?.evaluations||0,engineErrors:lastEvaluation?.errors.length||0,engineWarnings:lastEvaluation?.warnings.length||0,engineDurationMs:lastEvaluation?.durationMs||0,engineStatus:lastEvaluation?.status||"not-run",debugSteps:debugTrace.length,debugCurrent:debugIndex+1}));
window.EngineeringWorkshop={open,close,summary:()=>({completed:state.completed.length,total:4,complete:state.completed.length===4})};
api.log("Engenharia Viva carregada: editor de circuitos em grade com componentes posicionáveis e conexões direcionadas.");
})();