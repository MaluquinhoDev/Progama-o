(() => {
"use strict";
const game=window.GameAPI,engine=window.SensorEngine;
if(!game||!engine)return;
const plots=[[44,9],[45,9],[44,10],[45,10],[44,13],[45,13],[43,13]];
const state={schema:2,reservoirLevel:20,soilMoisture:45,lastMoistureMinute:game.getDay(),moistureRemainder:0,emergency:false,machineRunning:false,automation:{lights:true,irrigation:false,alarm:false,pressGuard:false},tests:0,irrigationCycles:0,plotsWatered:0,wateredPlots:[]};
let cacheKey="",snapshot=null;
const modal=document.createElement("div");modal.id="sensorWorkshopModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card sensor-card"><div class="studio-head"><div><div class="modal-kicker">SENSORES E AUTOMAÇÃO // VALE</div><h2>O Vale que responde</h2></div><button class="close" id="swClose">FECHAR</button></div><p class="sensor-brief">Os sensores transformam condições do mundo em sinais. O relógio informa claro/escuro; a comporta restaurada determina se há água disponível; a umidade dos canteiros diminui com o tempo e aumenta quando a irrigação é executada; presença detecta criaturas hostis perto do beacon; a máquina informa se a prensa está operando.</p><h3>LEITURAS DOS SENSORES</h3><div id="swReadings" class="sensor-readings"></div><h3>AMBIENTE REAL</h3><div class="sensor-control"><p>O reservatório depende da comporta restaurada. A umidade decai a cada 120 minutos do relógio do jogo; executar a regra de irrigação recupera a umidade e ativa os canteiros.</p><label class="sensor-check"><input id="swEmergency" type="checkbox"> SIMULAR EMERGÊNCIA</label></div><h3>AUTOMAÇÕES</h3><div id="swAutomations" class="sensor-automations"></div><h3>SAÍDAS E DIAGNÓSTICO</h3><div id="swOutputs" class="sensor-outputs"></div><div class="studio-actions"><button id="swTest">TESTAR TODAS AS REGRAS</button></div><p id="swFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">Limite: quatro automações fixas, leituras discretas e atualização cacheada. A irrigação altera parcelas reais do mapa e a umidade persistida; não há simulação hidráulica contínua nem crescimento por estágios.</p></div>';
document.body.appendChild(modal);
const $=id=>document.getElementById(id);
const automationMeta=[{id:"lights",label:"Luzes noturnas",rule:"NOT claro"},{id:"irrigation",label:"Irrigação",rule:"solo seco AND água adequada"},{id:"alarm",label:"Alarme",rule:"presença OR emergência"},{id:"pressGuard",output:"pressStop",label:"Proteção da prensa",rule:"água baixa AND prensa operando"}];
function refresh(){
 const mechanical=window.MechanicalWorkshop?.report?.();
 state.machineRunning=!!Object.values(mechanical?.machines||{}).some(machine=>machine.type==="press"&&machine.powered);
 cacheKey="";return read();
}
function read(){
 const minutes=game.getDay(),dark=minutes<360||minutes>=1140,alarmX=35*game.T+16,alarmY=15*game.T+8,threats=window.RPGWorld?.threatsNear?.(alarmX,alarmY,160)||[];
 const moisture=window.SoilModel.advanceMoisture(state.soilMoisture,state.lastMoistureMinute,minutes,state.moistureRemainder);state.soilMoisture=moisture.moisture;state.lastMoistureMinute=moisture.lastMinute;state.moistureRemainder=moisture.remainder;
 const reservoirAdequate=game.hasStoryFlag("sluiceRepaired");state.reservoirLevel=reservoirAdequate?80:20;
 const readings={bright:!dark,dark,reservoirAdequate,soilDry:state.soilMoisture<30,presence:threats.length>0,threatCount:threats.length,emergency:state.emergency,machineRunning:state.machineRunning};
 const key=[minutes,state.reservoirLevel,state.soilMoisture,readings.threatCount,state.emergency,state.machineRunning,...Object.values(state.automation)].join("|");
 if(key!==cacheKey){const result=engine.evaluate(readings,state.automation);snapshot={readings,outputs:result.outputs,diagnostics:result.diagnostics,durationMs:result.durationMs,evaluations:result.evaluations};cacheKey=key;}
 return snapshot;
}
function save(){game.save(true);cacheKey="";}
function render(){
 const data=read(),r=data.readings;const box=$("swReadings");box.replaceChildren();
 const sensors=[
  ["LUMINOSIDADE",r.bright?"CLARO":"ESCURO","Relógio do mundo"],
  ["RESERVATÓRIO",r.reservoirAdequate?"ADEQUADO":"BAIXO","Comporta "+(r.reservoirAdequate?"restaurada · fluxo disponível":"não restaurada · sem fluxo")],
  ["SOLO",r.soilDry?"SECO":"ÚMIDO","Canteiros · "+state.soilMoisture+"% · "+state.plotsWatered+" parcelas irrigadas"],
  ["PRESENÇA",r.presence?"AMEAÇA DETECTADA":"SEM AMEAÇA",r.threatCount+" criatura(s) hostil(is) perto do beacon"],
  ["MÁQUINA",r.machineRunning?"PRENSA OPERANDO":"PRENSA PARADA","Estado da Oficina Mecânica"],
  ["EMERGÊNCIA",r.emergency?"ATIVA":"NORMAL","Interruptor de teste"]
 ];
 sensors.forEach(item=>{const row=document.createElement("div");row.className="sensor-reading";const label=document.createElement("b");label.textContent=item[0];const value=document.createElement("strong");value.textContent=item[1];const origin=document.createElement("small");origin.textContent=item[2];row.append(label,value,origin);box.append(row);});
 $("swEmergency").checked=state.emergency;
 const autos=$("swAutomations");autos.replaceChildren();
 automationMeta.forEach(meta=>{const label=document.createElement("label");label.className="sensor-automation";const input=document.createElement("input");input.type="checkbox";input.checked=!!state.automation[meta.id];input.addEventListener("change",()=>{state.automation[meta.id]=input.checked;save();render();});const text=document.createElement("span");text.textContent=meta.label+" · "+meta.rule;label.append(input,text);autos.append(label);});
 const outputs=$("swOutputs");outputs.replaceChildren();
 automationMeta.forEach(meta=>{const row=document.createElement("div");row.className="sensor-output";const label=document.createElement("span");label.textContent=meta.label;const value=document.createElement("b");value.textContent=data.outputs[meta.output||meta.id]?"ATIVA":"INATIVA";const diagnostic=document.createElement("small");const d=data.diagnostics[meta.output||meta.id];diagnostic.textContent=!d.enabled?"Automação desativada":d.status==="ok"?"Nós: "+d.visited.length+" · saída: "+(d.values?.out?1:0):"Falha na rede lógica";row.append(label,value,diagnostic);outputs.append(row);});
}
function testRules(){
 state.tests++;let data=read();let irrigated=0;if(data.outputs.irrigation){state.soilMoisture=window.SoilModel.waterSoil(state.soilMoisture);state.lastMoistureMinute=game.getDay();state.moistureRemainder=0;const result=game.hasStoryFlag("eastGateOpen")?window.SoilModel.irrigatePlots(game.world,plots):{grown:[],watered:[]};irrigated=result.watered.length;const watered=new Set(state.wateredPlots);result.watered.forEach(plot=>watered.add(plot.x+","+plot.y));state.wateredPlots=Array.from(watered).slice(0,7);state.plotsWatered=state.wateredPlots.length;state.irrigationCycles++;cacheKey="";data=read();}const active=Object.entries(data.outputs).filter(([,v])=>v).map(([k])=>k);
 game.addStoryFlag("sensorAutomationTested");game.log("Sensores testados · "+active.length+" saída(s) ativa(s): "+(active.join(", ")||"nenhuma")+". Parcelas irrigadas nesta execução: "+irrigated+".");game.toast("REGRAS AVALIADAS · "+active.length+" SAÍDA(S)");
 $("swFeedback").textContent=active.length?"Saídas ativas: "+active.join(", ")+". Parcelas irrigadas: "+irrigated+".":irrigated?"Irrigação executada: "+irrigated+" parcelas receberam água.":"Nenhuma saída ativa. Confira os valores e habilite a automação correspondente.";
 save();game.updateHUD();render();
}
function updateAvailability(){const b=document.getElementById("sensorWorkshopBtn");if(b)b.disabled=!game.hasStoryFlag("oldComputerRestored");}
function open(){if(!game.hasStoryFlag("oldComputerRestored")){game.toast("Restaure primeiro o Computador Antigo.");return;}refresh();render();modal.classList.remove("hidden");game.log("Console de sensores aberto.");}
$("swClose").addEventListener("click",()=>modal.classList.add("hidden"));
$("swEmergency").addEventListener("change",event=>{state.emergency=event.target.checked;save();render();});
$("swTest").addEventListener("click",testRules);
game.registerSystem("sensor-workshop",{serialize(){return JSON.parse(JSON.stringify(state));},load(raw){if(!raw||![1,2].includes(raw.schema))return;state.reservoirLevel=game.hasStoryFlag("sluiceRepaired")?80:20;state.soilMoisture=Math.max(0,Math.min(100,Number(raw.soilMoisture)||0));state.lastMoistureMinute=Number.isInteger(raw.lastMoistureMinute)?Math.max(0,Math.min(1439,raw.lastMoistureMinute)):game.getDay();state.moistureRemainder=Number.isInteger(raw.moistureRemainder)?Math.max(0,Math.min(119,raw.moistureRemainder)):0;state.irrigationCycles=Number.isInteger(raw.irrigationCycles)?Math.max(0,raw.irrigationCycles):0;state.wateredPlots=Array.isArray(raw.wateredPlots)?raw.wateredPlots.filter(x=>typeof x==="string"&&x.length<8&&x.split(",").length===2&&x.split(",").every(part=>Number.isInteger(Number(part))&&Number(part)>=0&&Number(part)<48)).slice(0,7):[];state.plotsWatered=state.wateredPlots.length||Math.max(0,Math.min(7,Number(raw.plotsWatered)||0));state.emergency=!!raw.emergency;state.machineRunning=!!raw.machineRunning;state.automation={lights:raw.automation?.lights!==false,irrigation:!!raw.automation?.irrigation,alarm:!!raw.automation?.alarm,pressGuard:!!raw.automation?.pressGuard};state.tests=Number.isInteger(raw.tests)?Math.max(0,raw.tests):0;cacheKey="";}});
game.registerHook("hud",updateAvailability);
game.registerHook("report",()=>{const d=read();return {system:"sensor-workshop",schema:2,readings:d.readings,outputs:d.outputs,soilMoisture:state.soilMoisture,irrigationCycles:state.irrigationCycles,plotsWatered:state.plotsWatered,evaluationDurationMs:d.durationMs||0,evaluations:d.evaluations||0,automationsEnabled:Object.values(state.automation).filter(Boolean).length,tests:state.tests};});
const button=document.getElementById("sensorWorkshopBtn");if(button)button.addEventListener("click",open);
window.ValeSensors={open,read,refresh,report:()=>read()};
refresh();updateAvailability();game.log("Sensores inicializados · quatro automações lógicas disponíveis após restaurar o Computador Antigo.");
})();