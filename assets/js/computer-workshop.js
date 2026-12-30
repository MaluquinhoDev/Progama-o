(() => {
"use strict";
const game=window.GameAPI,engine=window.ComputerEngine;
if(!game||!engine)return;
const starter='programa\n{\n    funcao inicio()\n    {\n        inteiro a\n        inteiro b\n        inteiro resultado\n        a = 5\n        b = 2\n        resultado = a + b\n        escreva(resultado)\n    }\n}';
const state={schema:1,completed:false,runs:0,source:starter,lastOutput:[],machineState:null};
let program=null,machine=null;
const modal=document.createElement("div");modal.id="computerWorkshopModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card computer-card"><div class="studio-head"><div><div class="modal-kicker">COMPUTADOR ANTIGO // CICLO DE INSTRUÇÃO</div><h2>O registro perdido</h2></div><button class="close" id="cwClose">FECHAR</button></div><p class="computer-brief">O painel de manutenção foi restaurado com a placa de ferro. Escreva um programa curto em Portugol, carregue-o e acompanhe como o computador busca, decodifica, lê, executa, armazena e apresenta o resultado 5 + 2.</p><label class="studio-label" for="cwCode">PROGRAMA · PORTUGOL DIDÁTICO</label><textarea id="cwCode" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="studio-actions"><button id="cwLoad">CARREGAR PROGRAMA</button><button id="cwStep" disabled>PRÓXIMA MICROETAPA</button><button id="cwRun" disabled>EXECUTAR CICLO</button><button id="cwReset" disabled>REINICIAR CICLO</button></div><div class="computer-cycle"><div><b id="cwCycle">PC 0 · AGUARDANDO PROGRAMA</b><small id="cwStage">O programa ainda não foi carregado.</small></div><div id="cwModules" class="computer-modules"><section class="computer-module" data-module="ENTRADA"><b>ENTRADA</b><pre id="cwInput">Valores de entrada</pre></section><section class="computer-module" data-module="MEMÓRIA"><b>MEMÓRIA</b><pre id="cwMemory">Programa e dados</pre></section><section class="computer-module" data-module="CONTROLE"><b>UNIDADE DE CONTROLE</b><pre id="cwControl">Aguardando instrução</pre></section><section class="computer-module" data-module="REGISTRADORES"><b>REGISTRADORES</b><pre id="cwRegisters">Vazios</pre></section><section class="computer-module" data-module="ULA"><b>ULA</b><pre id="cwAlu">Sem operação</pre></section><section class="computer-module" data-module="SAÍDA"><b>SAÍDA</b><pre id="cwOutput">Aguardando resultado</pre></section></div></div><p id="cwFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">O avaliador aceita um subconjunto limitado de Portugol: inteiro/logico, atribuição, + − × ÷, e/ou/nao e escreva(variável). A memória e os registradores são modelos didáticos. Um eixo transmite movimento; um barramento transmite informação — não são fisicamente equivalentes.</p></div>';
document.body.appendChild(modal);
const $=id=>document.getElementById(id);
function save(){game.save(true)}
function serializeMachine(){return machine?JSON.parse(JSON.stringify(machine)):null}
function restoreMachine(raw,compiled){
 if(!raw||typeof raw!=="object"||!Number.isInteger(raw.pc)||raw.pc<0||raw.pc>compiled.instructions.length||!Number.isInteger(raw.stageIndex)||raw.stageIndex<0)return null;
 const done=raw.done===true;if(done&&raw.pc!==compiled.instructions.length)return null;if(!done&&raw.pc>=compiled.instructions.length)return null;
 const current=compiled.instructions[Math.min(raw.pc,compiled.instructions.length-1)];
 const phaseCount=current?(current.op==="OUT"?4:5):0;if(!done&&raw.stageIndex>=phaseCount)return null;
 const stages=new Set(["PRONTO","FETCH","DECODE","READ","EXECUTE","STORE","OUTPUT"]);
 const modules=new Set(["MEMÓRIA","CONTROLE","REGISTRADORES","ULA","MEMÓRIA / REGISTRADORES","SAÍDA","ENTRADA"]);
 if(!stages.has(raw.stage)||raw.activeModule!==null&&!modules.has(raw.activeModule))return null;
 const registers={};
 for(const [name,value] of Object.entries(raw.registers||{})){const type=compiled.variables[name];if(!type)return null;if(type==="inteiro"&&(!Number.isFinite(value)||typeof value!=="number")||type==="logico"&&typeof value!=="boolean")return null;registers[name]=value;}
 const memory={program:compiled.instructions.map(i=>i.source)};
 for(const [name,value] of Object.entries(raw.memory||{})){if(name==="program")continue;if(!compiled.variables[name])return null;memory[name]=value;}
 const output=Array.isArray(raw.output)?raw.output.filter(x=>typeof x==="string").slice(0,10):[];
 const trace=Array.isArray(raw.trace)&&raw.trace.length<=500?raw.trace.filter(x=>x&&stages.has(x.stage)&&modules.has(x.module)&&typeof x.detail==="string").map(x=>({pc:Number.isInteger(x.pc)?Math.max(0,Math.min(compiled.instructions.length,x.pc)):0,stage:x.stage,module:x.module,instruction:String(x.instruction||"").slice(0,200),detail:x.detail.slice(0,300),registers:x.registers&&typeof x.registers==="object"?x.registers:{},output:Array.isArray(x.output)?x.output.filter(v=>typeof v==="string").slice(0,10):[]})):null;
 if(!trace)return null;
 const clean=engine.reset(compiled);clean.pc=raw.pc;clean.stageIndex=raw.stageIndex;clean.stage=raw.stage;clean.activeModule=raw.activeModule;
 clean.ir=raw.ir&&compiled.instructions.some(i=>i.source===raw.ir.source)?compiled.instructions.find(i=>i.source===raw.ir.source):null;
 clean.control=raw.control&&typeof raw.control.opcode==="string"?{opcode:raw.control.opcode,destination:typeof raw.control.destination==="string"?raw.control.destination:null}:null;
 clean.operands=raw.operands&&typeof raw.operands==="object"?raw.operands:null;
 clean.alu=raw.alu&&typeof raw.alu.operation==="string"&&(typeof raw.alu.result==="number"||typeof raw.alu.result==="boolean")?{operation:raw.alu.operation,result:raw.alu.result}:null;
 clean.registers=registers;clean.memory=memory;clean.output=output;clean.trace=trace;clean.done=done;clean.error=typeof raw.error==="string"?raw.error.slice(0,300):null;
 clean.lastStepDurationMs=Number.isFinite(raw.lastStepDurationMs)?Math.max(0,Math.min(10000,raw.lastStepDurationMs)):0;clean.executionDurationMs=Number.isFinite(raw.executionDurationMs)?Math.max(0,Math.min(10000,raw.executionDurationMs)):0;
 return clean;
}
function loadProgram(){
 const result=engine.compile($("cwCode").value);
 if(!result.ok){$("cwFeedback").textContent="LINHA "+result.line+" · "+result.message;program=null;machine=null;render();return false;}
 program=result;state.source=$("cwCode").value;machine=engine.reset(program);state.machineState=serializeMachine();$("cwFeedback").textContent="Programa carregado · "+program.instructions.length+" instrução(ões) convertidas em operações de máquina.";render();save();return true;
}
function complete(){
 if(!machine?.done||state.completed||machine.output.length!==1||machine.output[0]!=="7"||machine.registers.a!==5||machine.registers.b!==2||machine.registers.resultado!==7||!program.instructions.some(i=>i.op==="ADD"&&i.dest==="resultado"))return;
 state.completed=true;state.lastOutput=machine.output.slice();
 const plates=game.inventory.get("iron_plate")||0;if(plates>1)game.inventory.set("iron_plate",plates-1);else game.inventory.delete("iron_plate");
 game.addStoryFlag("oldComputerRestored");game.log("Computador Antigo restaurado · o ciclo executou 5 + 2 e recuperou o registro 7.");game.toast("COMPUTADOR ANTIGO RESTAURADO");$("cwFeedback").textContent="REGISTRO RECUPERADO · a ULA calculou 7, os registradores guardaram o valor e a saída apresentou o resultado.";game.updateHUD();save();
}
function step(){
 if(!program||!machine||machine.done)return;
 try{engine.step(program,machine);state.machineState=serializeMachine();render();if(machine.done)complete();save();}
 catch(error){machine.error=error.message;$("cwFeedback").textContent="FALHA NO CICLO · "+error.message;render();save();}
}
function runAll(){
 if(!program||!machine)return;
 state.runs++;machine=engine.runAll(program,machine);state.machineState=serializeMachine();render();
 if(machine.error)$("cwFeedback").textContent="EXECUÇÃO INTERROMPIDA · "+machine.error;else if(machine.done)complete();
 save();
}
function render(){
 const m=machine;
 $("cwStep").disabled=!program||!m||m.done||!!m.error;$("cwRun").disabled=!program||!m||m.done||!!m.error;$("cwReset").disabled=!program;
 $("cwCycle").textContent=m?"PC "+m.pc+" / "+program.instructions.length+" · "+(m.done?"FIM":m.stage):"PC 0 · AGUARDANDO PROGRAMA";
 $("cwStage").textContent=m?(m.trace.length?m.trace[m.trace.length-1].detail:"Pronto para buscar a primeira instrução."):"O programa ainda não foi carregado.";
 $("cwInput").textContent=m?JSON.stringify(m.operands||{estado:"aguardando entrada"},null,2):"Valores de entrada";
 $("cwMemory").textContent=m?JSON.stringify(m.memory,null,2):"Programa e dados";
 $("cwControl").textContent=m?JSON.stringify(m.control||{estado:"aguardando"},null,2):"Aguardando instrução";
 $("cwRegisters").textContent=m?JSON.stringify(m.registers,null,2):"Vazios";
 $("cwAlu").textContent=m?JSON.stringify(m.alu||{estado:"ociosa"},null,2):"Sem operação";
 $("cwOutput").textContent=m&&m.output.length?m.output.join("\n"):"Aguardando resultado";
 document.querySelectorAll("#cwModules .computer-module").forEach(el=>el.classList.toggle("active",!!m&&el.dataset.module===m.activeModule));
}
function resetCycle(){if(!program)return;machine=engine.reset(program);state.machineState=serializeMachine();$("cwFeedback").textContent="Ciclo reiniciado. O contador de programa voltou à primeira instrução.";render();save();}
function updateAvailability(){const b=document.getElementById("computerWorkshopBtn");if(b)b.disabled=!game.hasStoryFlag("mechanicalWorkshopComplete")||(!state.completed&&(game.inventory.get("iron_plate")||0)<1);}
function open(){
 if(!state.completed&&!game.hasStoryFlag("mechanicalWorkshopComplete")){game.toast("Restaure primeiro a Oficina Mecânica.");return;}
 if(!state.completed&&(game.inventory.get("iron_plate")||0)<1){game.toast("É necessária uma placa de ferro para reparar o computador.");return;}
 $("cwCode").value=state.source||starter;program=engine.compile($("cwCode").value);machine=null;
 if(program.ok&&state.machineState&&state.source===$("cwCode").value){machine=restoreMachine(state.machineState,program);if(!machine){state.machineState=null;$("cwFeedback").textContent="Save do ciclo inválido descartado com segurança; o programa foi preservado.";} }
 render();modal.classList.remove("hidden");game.log("Computador Antigo aberto · estação de ciclo de instrução.");
}
$("cwCode").addEventListener("input",()=>{program=null;machine=null;state.machineState=null;render();$("cwFeedback").textContent="Código alterado · carregue novamente para atualizar a memória do computador.";});
$("cwClose").addEventListener("click",()=>modal.classList.add("hidden"));
$("cwLoad").addEventListener("click",loadProgram);
$("cwStep").addEventListener("click",step);
$("cwRun").addEventListener("click",runAll);
$("cwReset").addEventListener("click",resetCycle);
game.registerSystem("computer-workshop",{serialize(){return {schema:1,completed:state.completed,runs:state.runs,source:state.source,lastOutput:state.lastOutput,machineState:state.machineState};},load(raw){if(!raw||raw.schema!==1)return;state.completed=!!raw.completed;state.runs=Number.isInteger(raw.runs)?Math.max(0,raw.runs):0;state.source=typeof raw.source==="string"?raw.source.slice(0,6000):starter;state.lastOutput=Array.isArray(raw.lastOutput)?raw.lastOutput.filter(x=>typeof x==="string").slice(0,10):[];let machineSize=0;try{machineSize=raw.machineState?JSON.stringify(raw.machineState).length:0;}catch(e){}state.machineState=raw.machineState&&typeof raw.machineState==="object"&&machineSize<50000?raw.machineState:null;}});
game.registerHook("hud",updateAvailability);
game.registerHook("report",()=>({system:"computer-workshop",schema:1,completed:state.completed,runs:state.runs,pc:machine?.pc||0,stage:machine?.stage||"idle",microsteps:machine?.trace?.length||0,lastStepDurationMs:machine?.lastStepDurationMs||0,executionDurationMs:machine?.executionDurationMs||0,output:machine?.output||state.lastOutput}));
const button=document.getElementById("computerWorkshopBtn");if(button)button.addEventListener("click",open);
window.ComputerWorkshop={open,report:()=>({completed:state.completed,runs:state.runs,pc:machine?.pc||0,stage:machine?.stage||"idle"})};
updateAvailability();game.log("Computador Antigo inicializado · ciclo de instrução discreto disponível após a Oficina Mecânica.");
})();