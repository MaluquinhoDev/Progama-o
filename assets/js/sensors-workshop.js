(() => {
"use strict";
const game=window.GameAPI,engine=window.SensorEngine;
if(!game||!engine)return;
const state={schema:1,reservoirLevel:70,soilMoisture:45,emergency:false,machineRunning:false,automation:{lights:true,irrigation:false,alarm:false,pressGuard:false},tests:0};
let cacheKey="",snapshot=null;
const modal=document.createElement("div");modal.id="sensorWorkshopModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card sensor-card"><div class="studio-head"><div><div class="modal-kicker">SENSORES E AUTOMAÇÃO // VALE</div><h2>O Vale que responde</h2></div><button class="close" id="swClose">FECHAR</button></div><p class="sensor-brief">Os sensores transformam condições do mundo em sinais. O relógio informa claro/escuro; o nível e a umidade são ajustáveis na bancada; presença vem da posição do jogador; a máquina informa se a prensa está operando. As regras passam pelo mesmo motor lógico dos circuitos.</p><h3>LEITURAS DOS SENSORES</h3><div id="swReadings" class="sensor-readings"></div><h3>AMBIENTE DE TESTE</h3><div class="sensor-control"><label for="swReservoir">NÍVEL DO RESERVATÓRIO <b id="swReservoirValue">70%</b></label><input id="swReservoir" type="range" min="0" max="100" step="5" value="70"><label for="swSoil">UMIDADE DO SOLO <b id="swSoilValue">45%</b></label><input id="swSoil" type="range" min="0" max="100" step="5" value="45"><label class="sensor-check"><input id="swEmergency" type="checkbox"> SIMULAR EMERGÊNCIA</label></div><h3>AUTOMAÇÕES</h3><div id="swAutomations" class="sensor-automations"></div><h3>SAÍDAS E DIAGNÓSTICO</h3><div id="swOutputs" class="sensor-outputs"></div><div class="studio-actions"><button id="swTest">TESTAR TODAS AS REGRAS</button></div><p id="swFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">Limite: quatro automações fixas, cinco leituras discretas e atualização sob demanda/cacheada por mudança de horário, posição ou estado. Nenhum JavaScript arbitrário é executado. As leituras de reservatório e solo são variáveis da bancada didática, não medidores hidráulicos físicos.</p></div>';
document.body.appendChild(modal);
const $=id=>document.getElementById(id);
const automationMeta=[{id:"lights",label:"Luzes noturnas",rule:"NOT claro"},{id:"irrigation",label:"Irrigação",rule:"solo seco AND água adequada"},{id:"alarm",label:"Alarme",rule:"presença OR emergência"},{id:"pressGuard",output:"pressStop",label:"Proteção da prensa",rule:"água baixa AND prensa operando"}];
function refresh(){
 const mechanical=window.MechanicalWorkshop?.report?.();
 state.machineRunning=!!Object.values(mechanical?.machines||{}).some(machine=>machine.type==="press"&&machine.powered);
 cacheKey="";return read();
}
function read(){
 const minutes=game.getDay(),dark=minutes<360||minutes>=1140,player=game.player||{x:0,y:0},targetX=40*game.T+16,targetY=21*game.T+16;
 const readings={bright:!dark,dark,reservoirAdequate:state.reservoirLevel>=50,soilDry:state.soilMoisture<30,presence:Math.hypot(player.x-targetX,player.y-targetY)<88,emergency:state.emergency,machineRunning:state.machineRunning};
 const key=[minutes,Math.floor(player.x/16),Math.floor(player.y/16),state.reservoirLevel,state.soilMoisture,state.emergency,state.machineRunning,...Object.values(state.automation)].join("|");
 if(key!==cacheKey){const result=engine.evaluate(readings,state.automation);snapshot={readings,outputs:result.outputs,diagnostics:result.diagnostics,durationMs:result.durationMs,evaluations:result.evaluations};cacheKey=key;}
 return snapshot;
}
function save(){game.save(true);cacheKey="";}
function render(){
 const data=read(),r=data.readings;const box=$("swReadings");box.replaceChildren();
 const sensors=[
  ["LUMINOSIDADE",r.bright?"CLARO":"ESCURO","Relógio do mundo"],
  ["RESERVATÓRIO",r.reservoirAdequate?"ADEQUADO":"BAIXO","Bancada · "+state.reservoirLevel+"%"],
  ["SOLO",r.soilDry?"SECO":"ÚMIDO","Bancada · "+state.soilMoisture+"%"],
  ["PRESENÇA",r.presence?"DETECTADA":"AUSENTE","Posição do jogador perto da estação"],
  ["MÁQUINA",r.machineRunning?"PRENSA OPERANDO":"PRENSA PARADA","Estado da Oficina Mecânica"],
  ["EMERGÊNCIA",r.emergency?"ATIVA":"NORMAL","Interruptor de teste"]
 ];
 sensors.forEach(item=>{const row=document.createElement("div");row.className="sensor-reading";const label=document.createElement("b");label.textContent=item[0];const value=document.createElement("strong");value.textContent=item[1];const origin=document.createElement("small");origin.textContent=item[2];row.append(label,value,origin);box.append(row);});
 $("swReservoir").value=state.reservoirLevel;$("swReservoirValue").textContent=state.reservoirLevel+"%";
 $("swSoil").value=state.soilMoisture;$("swSoilValue").textContent=state.soilMoisture+"%";$("swEmergency").checked=state.emergency;
 const autos=$("swAutomations");autos.replaceChildren();
 automationMeta.forEach(meta=>{const label=document.createElement("label");label.className="sensor-automation";const input=document.createElement("input");input.type="checkbox";input.checked=!!state.automation[meta.id];input.addEventListener("change",()=>{state.automation[meta.id]=input.checked;save();render();});const text=document.createElement("span");text.textContent=meta.label+" · "+meta.rule;label.append(input,text);autos.append(label);});
 const outputs=$("swOutputs");outputs.replaceChildren();
 automationMeta.forEach(meta=>{const row=document.createElement("div");row.className="sensor-output";const label=document.createElement("span");label.textContent=meta.label;const value=document.createElement("b");value.textContent=data.outputs[meta.output||meta.id]?"ATIVA":"INATIVA";const diagnostic=document.createElement("small");const d=data.diagnostics[meta.output||meta.id];diagnostic.textContent=!d.enabled?"Automação desativada":d.status==="ok"?"Nós: "+d.visited.length+" · saída: "+(d.values?.out?1:0):"Falha na rede lógica";row.append(label,value,diagnostic);outputs.append(row);});
}
function testRules(){
 state.tests++;const data=read();const active=Object.entries(data.outputs).filter(([,v])=>v).map(([k])=>k);
 game.addStoryFlag("sensorAutomationTested");game.log("Sensores testados · "+active.length+" saída(s) ativa(s): "+(active.join(", ")||"nenhuma")+".");game.toast("REGRAS AVALIADAS · "+active.length+" SAÍDA(S)");
 $("swFeedback").textContent=active.length?"Saídas ativas: "+active.join(", ")+". As regras foram avaliadas pelo motor de sinais.":"Nenhuma saída ativa. Confira os valores e habilite a automação correspondente.";
 save();game.updateHUD();render();
}
function updateAvailability(){const b=document.getElementById("sensorWorkshopBtn");if(b)b.disabled=!game.hasStoryFlag("oldComputerRestored");}
function open(){if(!game.hasStoryFlag("oldComputerRestored")){game.toast("Restaure primeiro o Computador Antigo.");return;}refresh();render();modal.classList.remove("hidden");game.log("Console de sensores aberto.");}
$("swClose").addEventListener("click",()=>modal.classList.add("hidden"));
$("swReservoir").addEventListener("change",event=>{state.reservoirLevel=Number(event.target.value);save();render();});
$("swSoil").addEventListener("change",event=>{state.soilMoisture=Number(event.target.value);save();render();});
$("swEmergency").addEventListener("change",event=>{state.emergency=event.target.checked;save();render();});
$("swTest").addEventListener("click",testRules);
game.registerSystem("sensor-workshop",{serialize(){return JSON.parse(JSON.stringify(state));},load(raw){if(!raw||raw.schema!==1)return;state.reservoirLevel=Math.max(0,Math.min(100,Number(raw.reservoirLevel)||0));state.soilMoisture=Math.max(0,Math.min(100,Number(raw.soilMoisture)||0));state.emergency=!!raw.emergency;state.machineRunning=!!raw.machineRunning;state.automation={lights:raw.automation?.lights!==false,irrigation:!!raw.automation?.irrigation,alarm:!!raw.automation?.alarm,pressGuard:!!raw.automation?.pressGuard};state.tests=Number.isInteger(raw.tests)?Math.max(0,raw.tests):0;cacheKey="";}});
game.registerHook("hud",updateAvailability);
game.registerHook("report",()=>{const d=read();return {system:"sensor-workshop",schema:1,readings:d.readings,outputs:d.outputs,evaluationDurationMs:d.durationMs||0,evaluations:d.evaluations||0,automationsEnabled:Object.values(state.automation).filter(Boolean).length,tests:state.tests};});
const button=document.getElementById("sensorWorkshopBtn");if(button)button.addEventListener("click",open);
window.ValeSensors={open,read,refresh,report:()=>read()};
refresh();updateAvailability();game.log("Sensores inicializados · quatro automações lógicas disponíveis após restaurar o Computador Antigo.");
})();