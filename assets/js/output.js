(() => {
"use strict";
const api=window.GameAPI;
if(!api){console.error("GameAPI indisponível: oficina de saída não iniciada.");return;}
const state={stage:1,done:false,runs:0,mistakes:0,memory:{},trace:[],output:[]};
const flags={hello:false,variable:false,changed:false};
let hintLevel=0;
const $=id=>document.getElementById(id);
const modal=document.createElement("div");
modal.id="outputWorkshopModal";modal.className="modal hidden";
modal.innerHTML='<div class="modal-card output-card"><div class="studio-head"><div><div class="modal-kicker" id="owStage">ETAPA 1/3</div><h2 id="owTitle">A primeira mensagem</h2></div><button class="close" id="owClose">FECHAR</button></div><p id="owBrief"></p><label class="studio-label" for="owCode">PROGRAMA · PORTUGOL</label><textarea id="owCode" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="studio-actions"><button id="owRun">▶ EXECUTAR PROGRAMA</button><button id="owHint">? PISTA</button><button id="owReset">REINICIAR CÓDIGO</button></div><section class="studio-console"><div>CONSOLE · SAÍDA DO PROGRAMA</div><pre id="owConsole">Aguardando execução...</pre></section><p id="owFeedback" class="studio-feedback" aria-live="polite"></p><p class="studio-footnote">Simulador didático limitado a textos, variáveis cadeia, atribuições textuais e escreva(). Não executa código externo nem substitui o Portugol Studio.</p></div>';
document.body.appendChild(modal);
const tasks=[
 {title:"1 · A primeira mensagem",brief:"A estação já executa programas, mas ninguém consegue ver o que ela faz. Escreva a mensagem Olá Mundo! usando escreva()."},
 {title:"2 · Mostrar o que está guardado",brief:"Declare cadeia cor, guarde Azul e mostre a frase A cor é: seguida pelo conteúdo da variável. O painel público exibirá o valor que está na memória."},
 {title:"3 · A mesma variável, outro valor",brief:"Mostre primeiro Azul. Depois atribua Verde à mesma variável e mostre a nova frase. O painel registrará as duas saídas em sequência."}
];
function starter(stage){
 const head='programa\n{\n    funcao inicio()\n    {\n';
 if(stage===1)return head+'        escreva("Olá Mundo!")\n        \n    }\n}';
 if(stage===2)return head+'        cadeia cor\n        cor = "Azul"\n        escreva("A cor é: ", cor, "\\n")\n        \n    }\n}';
 return head+'        cadeia cor\n        cor = "Azul"\n        escreva("A cor é: ", cor, "\\n")\n        cor = "Verde"\n        escreva("Agora a cor mudou para: ", cor, "\\n")\n        \n    }\n}';
}
function fail(line,message,trace=[],memory={},output=[]){return {ok:false,line,message,trace,memory,output};}
function argsOf(source,line){
 const parts=[];let current="",quote=false,escaped=false;
 for(const ch of source){
  if(quote){current+=ch;if(escaped)escaped=false;else if(ch==="\\")escaped=true;else if(ch==='"')quote=false;continue;}
  if(ch==='"'){quote=true;current+=ch;}
  else if(ch===","){if(!current.trim())throw {line,message:"Há um argumento vazio em escreva()."};parts.push(current.trim());current="";}
  else current+=ch;
 }
 if(quote)throw {line,message:"Faltou fechar as aspas de um texto."};
 if(!current.trim())throw {line,message:"escreva() precisa receber pelo menos um argumento."};
 parts.push(current.trim());return parts;
}
function run(source){
 const lines=source.split(/\r?\n/),clean=source.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,"''");
 const opens=(clean.match(/\{/g)||[]).length,closes=(clean.match(/\}/g)||[]).length;
 if(!/^\s*programa\s*$/m.test(source))return fail(1,"O programa precisa começar com programa.");
 if(!/funcao\s+inicio\s*\(\s*\)/.test(source))return fail(1,"Não encontrei funcao inicio().");
 if(opens!==2||closes!==2)return fail(lines.length,opens>closes?"Falta uma chave } para fechar um bloco.":"A estrutura deve ter dois blocos corretamente fechados.");
 const memory={},trace=[],output=[];
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line||line==="programa"||/^funcao\s+inicio\s*\(\s*\)$/.test(line)||line==="{"||line==="}")continue;
  const n=i+1;let m=line.match(/^cadeia\s+([A-Za-z_]\w*)$/);
  if(m){if(memory[m[1]])return fail(n,"A variável "+m[1]+" já foi declarada.",trace,memory,output);memory[m[1]]={type:"cadeia",value:null,initialized:false};}
  else if((m=line.match(/^([A-Za-z_]\w*)\s*=\s*("(?:\\.|[^"\\])*")$/))){
   const v=memory[m[1]];if(!v)return fail(n,"A variável "+m[1]+" não foi declarada.",trace,memory,output);
   try{v.value=JSON.parse(m[2]);}catch(e){return fail(n,"Texto inválido: confira as aspas e os caracteres especiais.",trace,memory,output);}
   v.initialized=true;
  }else if((m=line.match(/^escreva\s*\((.*)\)\s*$/))){
   let value="",args;try{args=argsOf(m[1],n);}catch(e){return fail(e.line||n,e.message,trace,memory,output);}
   for(const arg of args){
    if(/^"(?:\\.|[^"\\])*"$/.test(arg)){try{value+=JSON.parse(arg);}catch(e){return fail(n,"Texto inválido em escreva().",trace,memory,output);}}
    else if(/^[A-Za-z_]\w*$/.test(arg)){const v=memory[arg];if(!v)return fail(n,"A variável "+arg+" não foi declarada.",trace,memory,output);if(!v.initialized)return fail(n,"A variável "+arg+" ainda não recebeu valor.",trace,memory,output);value+=v.value;}
    else return fail(n,"Use textos entre aspas ou o nome de uma variável em escreva().",trace,memory,output);
   }
   output.push(value);
  }else return fail(n,"Instrução não reconhecida. Use cadeia, atribuição textual ou escreva().",trace,memory,output);
  trace.push({line:n,code:line,event:line.startsWith("escreva")?"saída":line.startsWith("cadeia")?"declaração":"atribuição",memory:JSON.parse(JSON.stringify(memory)),output:output.slice()});
 }
 return {ok:true,memory,trace,output};
}
function open(){
 const stage=state.done?3:state.stage,task=tasks[stage-1];
 $("owStage").textContent=state.done?"PAINEL ATIVO":"ETAPA "+stage+"/3";
 $("owTitle").textContent=state.done?"O Vale consegue se comunicar":task.title;
 $("owBrief").textContent=state.done?"A estação já apresenta mensagens e valores armazenados. O painel conserva a última demonstração.":task.brief;
 $("owCode").value=starter(stage);$("owConsole").textContent="Aguardando execução...";$("owFeedback").textContent="";hintLevel=0;modal.classList.remove("hidden");
}
function hint(){
 const hints=[
 ["A mensagem deve ficar entre aspas dentro de escreva().","Use escreva(\"Olá Mundo!\") dentro de funcao inicio()."],
 ["Declare cadeia cor, atribua \"Azul\" e depois use escreva() com texto e cor separados por vírgula.","A variável aparece sem aspas: escreva(\"A cor é: \", cor, \"\\n\")."],
 ["Não crie outra variável. Atualize cor de Azul para Verde e exiba novamente.","A ordem importa: atribuição Azul, saída; atribuição Verde, saída."]
 ];
 const pair=hints[state.done?2:state.stage-1];$("owFeedback").textContent="PISTA · "+pair[Math.min(hintLevel,1)];hintLevel=Math.min(hintLevel+1,1);
}
function renderBoard(ctx,camera){
 if(!flags.hello)return;
 const x=44*api.T+2,y=10*api.T+3;ctx.save();ctx.translate(-camera.camX,-camera.camY);
 ctx.fillStyle="#493c2b";ctx.fillRect(x,y,27,27);ctx.fillStyle="#182923";ctx.fillRect(x+3,y+3,21,18);
 ctx.fillStyle=flags.variable?"#c8e879":"#9fd7c0";ctx.font="bold 6px monospace";ctx.fillText(flags.changed?"VERDE":flags.variable?"AZUL":"OLA",x+5,y+14);
 ctx.fillStyle="#d8c18c";ctx.fillRect(x+10,y+27,8,5);
 if(flags.changed){ctx.fillStyle="#c8e879";ctx.fillRect(x+5,y+5,19,3);}
 ctx.restore();
}
function runWorkshop(){
 const result=run($("owCode").value);state.runs++;
 $("owConsole").textContent=result.output.length?result.output.join(""):result.ok?"(sem saída)":"ERRO NA LINHA "+result.line;
 if(!result.ok){state.mistakes++;$("owFeedback").textContent="LINHA "+result.line+" · "+result.message;api.log("Saída de dados · "+result.message);api.save(true);return;}
 const stage=state.done?3:state.stage;let valid=false;
 if(stage===1)valid=result.output.length===1&&result.output[0]==="Olá Mundo!";
 if(stage===2)valid=result.memory.cor?.type==="cadeia"&&result.memory.cor.value==="Azul"&&result.output.length===1&&result.output[0]==="A cor é: Azul\n";
 if(stage===3){const vals=result.trace.filter(t=>t.event==="atribuição"&&t.code.startsWith("cor")).map(t=>t.memory.cor?.value);valid=vals.length===2&&vals[0]==="Azul"&&vals[1]==="Verde"&&result.output.length===2&&result.output[0]==="A cor é: Azul\n"&&result.output[1]==="Agora a cor mudou para: Verde\n";}
 if(!valid){state.mistakes++;$("owFeedback").textContent="O programa executou, mas a saída ou a sequência de valores não corresponde ao objetivo. Confira a ordem das instruções.";api.log("Saída de dados · objetivo não atingido na etapa "+stage);api.save(true);return;}
 state.memory=JSON.parse(JSON.stringify(result.memory));state.trace=result.trace.slice(-100);state.output=result.output.slice();
 flags[["hello","variable","changed"][stage-1]]=true;
 api.log("Saída de dados concluída · etapa "+stage+" · "+result.output.join(" | "));
 if(stage===3){state.done=true;$("owStage").textContent="PAINEL ATIVO";$("owTitle").textContent="O Vale consegue se comunicar";$("owBrief").textContent="Você exibiu um texto, mostrou o conteúdo de uma variável e tornou visível a mudança de Azul para Verde.";$("owFeedback").textContent="MISSÃO CONCLUÍDA · as mensagens foram instaladas no painel público.";api.toast("O VALE VOLTOU A FALAR");}
 else{state.stage=stage+1;$("owStage").textContent="ETAPA "+state.stage+"/3";$("owTitle").textContent=tasks[state.stage-1].title;$("owBrief").textContent=tasks[state.stage-1].brief;$("owCode").value=starter(state.stage);$("owFeedback").textContent="Saída correta. A mensagem chegou ao Vale; novo desafio liberado.";api.toast(stage===1?"OLÁ MUNDO · PAINEL ACESO":"VARIÁVEL EXIBIDA · AZUL NO PAINEL");}
 api.updateHUD();api.save(true);
}
$("owClose").onclick=()=>modal.classList.add("hidden");
$("owRun").onclick=runWorkshop;$("owHint").onclick=hint;
$("owReset").onclick=()=>{$("owCode").value=starter(state.done?3:state.stage);$("owConsole").textContent="Aguardando execução...";$("owFeedback").textContent="Código reiniciado.";};
api.registerSystem("output-data",{
 serialize(){return {stage:state.stage,done:state.done,runs:state.runs,mistakes:state.mistakes,memory:state.memory,trace:state.trace,output:state.output,flags};},
 load(data){if(!data||typeof data!=="object")return;state.stage=Number.isInteger(data.stage)?Math.max(1,Math.min(3,data.stage)):1;state.done=!!data.done;state.runs=Number.isInteger(data.runs)?Math.max(0,data.runs):0;state.mistakes=Number.isInteger(data.mistakes)?Math.max(0,data.mistakes):0;state.memory=data.memory&&typeof data.memory==="object"?data.memory:{};state.trace=Array.isArray(data.trace)?data.trace.slice(0,100):[];state.output=Array.isArray(data.output)?data.output.filter(x=>typeof x==="string").slice(0,20):[];for(const key of Object.keys(flags))flags[key]=!!(data.flags&&data.flags[key]);if(state.done){flags.hello=flags.variable=flags.changed=true;}else if(state.stage>=2)flags.hello=true;if(state.stage>=3)flags.variable=true;}
});
api.registerHook("render",renderBoard);
api.registerHook("hud",()=>{if(!api.hasStoryFlag("memoryCoreRestored"))return;const progress=state.done?3:state.stage-1;const title=$("questTitle"),text=$("questText"),count=$("questCount"),bar=$("questBar"),objective=$("objective");if(title)title.textContent="A voz do Vale · saída de dados";if(text)text.textContent=state.done?"A estação exibe mensagens e valores armazenados. O painel público conserva a demonstração de Azul para Verde.":"Etapa "+state.stage+"/3: "+tasks[state.stage-1].brief;if(count)count.textContent="1.7 · "+progress+"/3";if(bar)bar.style.width=(progress/3*100)+"%";if(objective)objective.textContent="OBJETIVO: "+(state.done?"Saída de dados concluída.":tasks[state.stage-1].brief)});
api.registerHook("report",()=>({stage:state.stage,done:state.done,runs:state.runs,mistakes:state.mistakes,flags:{...flags},lastOutput:state.output}));
window.OutputWorkshop={open,run:runWorkshop,report:()=>({stage:state.stage,done:state.done,runs:state.runs,mistakes:state.mistakes})};
api.log("Oficina de saída de dados 1.7 carregada.");
})();