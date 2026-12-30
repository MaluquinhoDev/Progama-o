(() => {
"use strict";
const game=window.GameAPI,engine=window.MechanicalEngine;
if(!game||!engine)return;
game.registerItem("iron_plate","▰","Placa de ferro");
const state={schema:1,nodes:[],edges:[],active:{},processed:0,overloadSeen:false};
let selectedType="shaft",mode="place",source=null,nextId=1,lastResult=null;
const parts=[{id:"shaft",label:"EIXO"},{id:"gear",label:"ENGRENAGEM"},{id:"belt",label:"CORREIA"},{id:"press",label:"PRENSA"},{id:"mill",label:"MOINHO"}];
const modal=document.createElement("div");modal.id="mechanicalWorkshopModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card mechanical-card"><div class="studio-head"><div><div class="modal-kicker">OFICINA MECÂNICA // CREATE</div><h2>O moinho que parou</h2></div><button class="close" id="mwClose">FECHAR</button></div><p class="mechanical-brief">A roda d’água fornece 10 unidades de capacidade. Monte a transmissão com eixo, engrenagem e correia. A engrenagem dobra a velocidade neste modelo didático. A prensa consome 6; o moinho consome 5. Duas máquinas ligadas ao mesmo tempo exigem 11 e sobrecarregam a fonte.</p><h3>COMPONENTES</h3><div id="mwPalette" class="mechanical-palette"></div><h3>FERRAMENTAS</h3><div id="mwModes" class="mechanical-modes"></div><h3>GRADE DE TRANSMISSÃO</h3><div id="mwBoard" class="mechanical-board"></div><h3>CONEXÕES</h3><div id="mwConnections" class="mechanical-connections"></div><div id="mwStatus" class="mechanical-status" aria-live="polite"></div><h3>MÁQUINAS E CARGA</h3><div id="mwMachines" class="mechanical-machines"></div><div class="mechanical-inventory" id="mwInventory"></div><div class="studio-actions"><button id="mwAnalyze">ANALISAR REDE</button><button id="mwProcess">PROCESSAR 2 MINÉRIOS</button></div><p id="mwFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">Modelo discreto didático: roda d’água → eixo → engrenagem → correia → máquina. Não simula física industrial nem reproduz fórmulas internas do Create.</p></div>';
document.body.appendChild(modal);
const $=id=>document.getElementById(id);
function save(){game.save(true)}
function inventory(){return {iron_ore:game.inventory.get("iron_ore")||0,wood:game.inventory.get("wood")||0}}
function report(){lastResult=engine.evaluate({nodes:state.nodes,edges:state.edges},state.active,inventory());return lastResult}
function load(raw){
 if(!raw||raw.schema!==1)return;
 const nodes=Array.isArray(raw.nodes)?raw.nodes.slice(0,12):[],ids=new Set();
 state.nodes=[];
 nodes.forEach(n=>{if(n&&/^part\d+$/.test(n.id)&&!ids.has(n.id)&&parts.some(p=>p.id===n.type)&&Number.isInteger(n.x)&&n.x>=1&&n.x<=4&&Number.isInteger(n.y)&&n.y>=0&&n.y<=2&&!state.nodes.some(x=>x.x===n.x&&x.y===n.y)){ids.add(n.id);state.nodes.push({id:n.id,type:n.type,x:n.x,y:n.y});nextId=Math.max(nextId,Number(n.id.slice(4))+1);}});
 const valid=new Set(["wheel",...state.nodes.map(n=>n.id)]);
 state.edges=Array.isArray(raw.edges)?raw.edges.slice(0,40).filter(e=>e&&valid.has(e.from)&&valid.has(e.to)&&e.from!==e.to).map(e=>({from:e.from,to:e.to})):[];
 state.active={};state.nodes.filter(n=>n.type==="press"||n.type==="mill").forEach(n=>state.active[n.id]=raw.active?.[n.id]!==false);
 state.processed=Number.isInteger(raw.processed)?Math.max(0,Math.min(9999,raw.processed)):0;state.overloadSeen=!!raw.overloadSeen;
}
function nodeType(id){if(id==="wheel")return "wheel";return state.nodes.find(n=>n.id===id)?.type||null}
function nodeLabel(id){if(id==="wheel")return "RODA D'ÁGUA";const n=state.nodes.find(x=>x.id===id);return n?(parts.find(p=>p.id===n.type)?.label||n.type).toUpperCase()+" "+n.id:"?";}
function position(id){if(id==="wheel")return {x:0,y:1};const n=state.nodes.find(x=>x.id===id);return n?{x:n.x,y:n.y}:null}
function addEdge(from,to){
 const a=nodeType(from),b=nodeType(to),allowed={wheel:["shaft"],shaft:["shaft","gear"],gear:["belt"],belt:["belt","press","mill"]};
 if(!a||!b||!(allowed[a]||[]).includes(b))return "Conexão incompatível. A transmissão segue roda → eixo → engrenagem → correia → máquina.";
 if(state.edges.some(e=>e.from===from&&e.to===to))return "Essa conexão já existe.";
 if(state.edges.some(e=>e.to===to))return "A entrada desse componente já está ocupada.";
 state.edges.push({from,to});const result=engine.evaluate({nodes:state.nodes,edges:state.edges},state.active,inventory());
 if(result.errors.length){state.edges.pop();return result.errors[0].message;}
 return null;
}
function renderBoard(){
 const board=$("mwBoard");board.replaceChildren();
 const occupied=new Map(state.nodes.map(n=>[n.x+","+n.y,n]));
 for(let y=0;y<3;y++)for(let x=0;x<5;x++){
  const key=x+","+y;let id=null,label="·",cls="mechanical-cell",disabled=false;
  if(x===0&&y===1){id="wheel";label="RODA\n10";cls+=" source";}
  else if(occupied.has(key)){const n=occupied.get(key);id=n.id;label=(parts.find(p=>p.id===n.type)?.label||n.type)+"\n"+n.id;cls+=" machine";}
  else{cls+=" empty";label=x===0?"·":"+";disabled=x===0;}
  const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=label;b.disabled=disabled;
  if(id){b.setAttribute("data-node-id",id);b.addEventListener("click",()=>clickNode(id));}
  else if(!disabled)b.addEventListener("click",()=>{if(mode!=="place"){$("mwFeedback").textContent="Selecione componentes no modo CONECTAR.";return;}if(state.nodes.length>=12){$("mwFeedback").textContent="Limite de 12 componentes.";return;}const id="part"+nextId++;state.nodes.push({id,type:selectedType,x,y});if(selectedType==="press"||selectedType==="mill")state.active[id]=true;save();render();$("mwFeedback").textContent=parts.find(p=>p.id===selectedType).label+" instalado.";});
  b.style.gridColumn=String(x+1);b.style.gridRow=String(y+1);board.append(b);
 }
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.className="mechanical-wires";svg.setAttribute("viewBox","0 0 500 300");svg.setAttribute("preserveAspectRatio","none");const defs=document.createElementNS("http://www.w3.org/2000/svg","defs"),marker=document.createElementNS("http://www.w3.org/2000/svg","marker"),arrow=document.createElementNS("http://www.w3.org/2000/svg","path");marker.setAttribute("id","mwArrow");marker.setAttribute("viewBox","0 0 10 10");marker.setAttribute("refX","8");marker.setAttribute("refY","5");marker.setAttribute("markerWidth","4");marker.setAttribute("markerHeight","4");marker.setAttribute("orient","auto");arrow.setAttribute("d","M 0 0 L 10 5 L 0 10 z");arrow.setAttribute("fill","#d4a85f");marker.append(arrow);defs.append(marker);svg.append(defs);
 state.edges.forEach(edge=>{const a=position(edge.from),b=position(edge.to);if(!a||!b)return;const x1=(a.x+.5)*100,y1=(a.y+.5)*100,x2=(b.x+.5)*100,y2=(b.y+.5)*100,dx=x2-x1,dy=y2-y1,len=Math.max(1,Math.hypot(dx,dy)),path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d","M "+(x1+dx/len*28)+" "+(y1+dy/len*28)+" L "+(x2-dx/len*32)+" "+(y2-dy/len*32));path.setAttribute("stroke","#d4a85f");path.setAttribute("stroke-width","4");path.setAttribute("fill","none");path.setAttribute("marker-end","url(#mwArrow)");svg.append(path);});
 board.append(svg);
}
function clickNode(id){
 if(mode==="erase"){if(id==="wheel")return;const n=state.nodes.find(x=>x.id===id);if(!n)return;state.nodes=state.nodes.filter(x=>x.id!==id);state.edges=state.edges.filter(e=>e.from!==id&&e.to!==id);delete state.active[id];source=null;save();render();$("mwFeedback").textContent="Componente e conexões removidos.";return;}
 if(mode!=="connect")return;
 if(!source){if(nodeType(id)==="press"||nodeType(id)==="mill"){$("mwFeedback").textContent="Uma máquina não inicia a transmissão.";return;}source=id;$("mwFeedback").textContent="Origem: "+nodeLabel(id)+". Escolha o destino.";renderBoard();return;}
 const error=addEdge(source,id);source=null;if(error)$("mwFeedback").textContent=error;else{$("mwFeedback").textContent="Conexão instalada.";save();}render();
}
function renderConnections(){
 const box=$("mwConnections");box.replaceChildren();
 if(!state.edges.length){const p=document.createElement("p");p.textContent="Nenhuma conexão instalada.";box.append(p);return;}
 state.edges.forEach((edge,index)=>{const row=document.createElement("div");row.className="mechanical-connection";const label=document.createElement("span");label.textContent=nodeLabel(edge.from)+" → "+nodeLabel(edge.to);const remove=document.createElement("button");remove.textContent="REMOVER";remove.addEventListener("click",()=>{state.edges.splice(index,1);save();render();});row.append(label,remove);box.append(row);});
}
function renderMachines(result){
 const box=$("mwMachines");box.replaceChildren();
 const machines=state.nodes.filter(n=>n.type==="press"||n.type==="mill");
 if(!machines.length){const p=document.createElement("p");p.textContent="Posicione uma prensa e um moinho para observar o consumo combinado.";box.append(p);return;}
 machines.forEach(n=>{const info=result.machines[n.id]||{connected:false,powered:false,consumption:n.type==="press"?6:5};const row=document.createElement("div");row.className="mechanical-machine";const label=document.createElement("span");label.textContent=nodeLabel(n.id)+" · "+info.consumption+" unidades · "+(info.speedRatio?"×"+info.speedRatio+" velocidade · ":"")+(info.powered?"ENERGIZADA":info.connected?"SEM ENERGIA":"DESCONECTADA");const toggle=document.createElement("button");toggle.textContent=state.active[n.id]===false?"DESLIGADA":"LIGADA";toggle.addEventListener("click",()=>{state.active[n.id]=state.active[n.id]===false;save();render();});row.append(label,toggle);box.append(row);});
}
function render(){
 const result=report();if(result.overload&&!state.overloadSeen){state.overloadSeen=true;save();}const palette=$("mwPalette");palette.replaceChildren();
 parts.forEach(part=>{const b=document.createElement("button");b.textContent=part.label;b.className=selectedType===part.id?"selected":"";b.disabled=mode!=="place";b.addEventListener("click",()=>{selectedType=part.id;render();});palette.append(b);});
 const modes=$("mwModes");modes.replaceChildren();
 [{id:"place",label:"POSICIONAR"},{id:"connect",label:"CONECTAR"},{id:"erase",label:"APAGAR PEÇA"}].forEach(m=>{const b=document.createElement("button");b.textContent=m.label;b.className=mode===m.id?"selected":"";b.addEventListener("click",()=>{mode=m.id;source=null;render();});modes.append(b);});
 renderBoard();renderConnections();renderMachines(result);
 $("mwStatus").textContent=result.errors.length?result.errors[0].message:result.overload?"SOBRECARGA · "+result.demand+" / "+result.capacity+" unidades":result.status==="powered"?"TRANSMISSÃO ESTÁVEL · "+result.demand+" / "+result.capacity+" unidades":"SEM TRANSMISSÃO COMPLETA · conecte eixo, engrenagem e correia.";
 $("mwInventory").textContent="Minério de ferro: "+inventory().iron_ore+" · Madeira: "+inventory().wood+" · Placas produzidas: "+state.processed;
 const mill=state.nodes.find(n=>n.type==="mill"),millReady=!!mill&&!!result.machines[mill.id]?.connected&&state.active[mill.id]===false;
 $("mwProcess").disabled=!result.canProcess||!state.overloadSeen||!millReady;
}
function process(){
 window.ValeSensors?.refresh?.();const safety=window.ValeSensors?.read?.();if(safety?.outputs.pressStop){$("mwFeedback").textContent="SENSOR DE NÍVEL BAIXO · a proteção automática bloqueou a prensa.";return;}
 const result=report(),mill=state.nodes.find(n=>n.type==="mill");
 if(!mill||!result.machines[mill.id]?.connected){$("mwFeedback").textContent="Instale e conecte o moinho para observar a demanda combinada.";return;}
 if(!state.overloadSeen){$("mwFeedback").textContent="Ative a prensa e o moinho conectados para observar a sobrecarga de 11 unidades.";return;}
 if(state.active[mill.id]!==false){$("mwFeedback").textContent="A demanda excede a fonte. Desligue o moinho para liberar energia à prensa.";return;}
 if(!result.canProcess){$("mwFeedback").textContent=result.warnings[0]?.message||"A prensa precisa de transmissão estável e materiais.";return;}
 const ore=inventory().iron_ore-2,wood=inventory().wood-1;
 if(ore>0)game.inventory.set("iron_ore",ore);else game.inventory.delete("iron_ore");
 if(wood>0)game.inventory.set("wood",wood);else game.inventory.delete("wood");
 state.processed++;game.addItem("iron_plate",1);game.addStoryFlag("mechanicalWorkshopComplete");game.log("Oficina Mecânica · prensa transformou 2 minérios e 1 madeira em uma placa de ferro.");$("mwFeedback").textContent="PROCESSAMENTO CONCLUÍDO · 2 minérios + 1 madeira → 1 placa de ferro.";render();game.save(true);
}
function updateAvailability(){const b=document.getElementById("mechanicalWorkshopBtn");if(b)b.disabled=!game.hasStoryFlag("logicTransferComplete");}
function open(){if(!game.hasStoryFlag("logicTransferComplete")){game.toast("Conclua a tradução dos circuitos para Portugol primeiro.");return;}render();modal.classList.remove("hidden");game.log("Oficina Mecânica aberta.");}
$("mwClose").addEventListener("click",()=>modal.classList.add("hidden"));
$("mwAnalyze").addEventListener("click",()=>{const r=report();$("mwFeedback").textContent=r.errors[0]?.message||r.warnings[0]?.message||"Rede analisada. Capacidade "+r.capacity+", demanda "+r.demand+".";});
$("mwProcess").addEventListener("click",process);
game.registerSystem("mechanical-workshop",{serialize(){return JSON.parse(JSON.stringify(state));},load});
game.registerHook("hud",updateAvailability);
game.registerHook("report",()=>{const r=report();return {system:"mechanical-workshop",schema:1,components:state.nodes.length,connections:state.edges.length,machinesActive:Object.values(r.machines||{}).filter(m=>m.active).length,capacity:r.capacity||10,demand:r.demand||0,overload:!!r.overload,evaluationDurationMs:r.durationMs||0,evaluations:r.evaluations||0,itemsProcessed:state.processed,overloadObserved:state.overloadSeen,complete:game.hasStoryFlag("mechanicalWorkshopComplete")};});
const button=document.getElementById("mechanicalWorkshopBtn");if(button)button.addEventListener("click",open);
window.MechanicalWorkshop={open,report:()=>report()};
updateAvailability();game.log("Oficina Mecânica inicializada · transmissão discreta disponível após a tradução lógica.");
})();