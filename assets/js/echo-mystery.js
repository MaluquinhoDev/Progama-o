(() => {
"use strict";
const api=window.GameAPI;
if(!api)return;

const clues=[
 {id:"water",x:26,y:23,title:"A água depois da comporta",body:"A inscrição foi feita por uma técnica do reservatório:\n\n“Quando a comporta voltou a circular, a água perdeu a coloração escura. O sensor azul confirmou: a água está limpa. O Vigia continuou atacando mesmo assim.”\n\nREGISTRO: aguaContaminada = falso.\n\nNo rodapé, alguém escreveu: ‘O guardião confunde presença com perigo.’"},
 {id:"core",x:37,y:23,title:"O pulso do Núcleo",body:"A pedra conserva um desenho do Núcleo de Memória ligado ao reservatório:\n\n“Quando o sinal verde reaparecer, a estação reconhece os habitantes do Vale. O pulso estável significa autorização ativa.”\n\nREGISTRO: sinalDoNucleo = verdadeiro.\n\nUma seta aponta para o altar."},
 {id:"protocol",x:29,y:26,title:"A regra de contenção",body:"O último registro contém a regra original do Vigia:\n\n“Fechar a comporta somente quando a água estiver contaminada E o sinal autorizado estiver ausente.”\n\nREGRA: aguaContaminada E NAO sinalDoNucleo.\n\nAbaixo, há uma sequência de três símbolos: RAIZ → MARÉ → ECO. O desenho indica a ordem das plataformas ao sul: a RAIZ fica acima da margem, a MARÉ segue à direita e o ECO fica acima e à direita da MARÉ. Vire na direção da próxima plataforma e pressione INTERAGIR para saltar."}
];
const pads=[
 {id:"root",x:29,y:27,label:"RAIZ",glyph:"Y",step:1},
 {id:"tide",x:32,y:29,label:"MARÉ",glyph:"≈",step:2},
 {id:"echo",x:35,y:28,label:"ECO",glyph:"◎",step:3},
 {id:"decoy-echo",x:29,y:30,label:"ECO",glyph:"◎",step:2},
 {id:"decoy-root",x:32,y:30,label:"RAIZ",glyph:"Y",step:3}
];
const state={version:1,clues:{water:false,core:false,protocol:false},bridgeSolved:false,bridgeStep:0,bridgeInstalled:false,archiveRead:false,jump:null};
const center=(p)=>({x:(p.x+.5)*api.T,y:(p.y+.5)*api.T});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const allClues=()=>Object.values(state.clues).every(Boolean);
function ensureClues(){
 clues.forEach(c=>{if(!api.props.some(p=>p.id==="echo-tablet-"+c.id))api.props.push({id:"echo-tablet-"+c.id,x:c.x,y:c.y,k:"echo_tablet",clue:c.id})});
}
function applyBridge(){
 if(!api.hasStoryFlag("rootWardenDefeated"))return;
 for(let y=28;y<=30;y++)for(let x=27;x<=35;x++)api.world[y][x]="water";
 api.world[29][26]="path";
 api.world[29][27]="path";
 pads.forEach(p=>api.world[p.y][p.x]="path");
 api.world[29][36]="path";
 if(state.bridgeSolved)for(let x=27;x<=35;x++)api.world[29][x]="path";
 for(let y=26;y<=30;y++)for(let x=38;x<=45;x++)api.world[y][x]=(y===26||y===30||x===38||x===45)?"wall":"path";
 api.world[29][37]="path";api.world[29][38]=state.bridgeSolved?"path":"wall";
 state.bridgeInstalled=true;
 ensureArchive();
}
function ensureArchive(){if(state.bridgeSolved&&!api.props.some(p=>p.id==="echo-archive"))api.props.push({id:"echo-archive",x:42,y:28,k:"echo_archive"})}
function readArchive(){
 const first=!state.archiveRead;
 api.showDialog("CÂMARA DO ECO // REGISTRO FINAL","A falha não estava na máquina, mas na regra","O registro final descreve a última noite da estação:\n\n“Os técnicos perceberam que o Vigia obedecia exatamente ao programa instalado. O erro era humano: a condição de segurança foi escrita sem considerar que o sinal do Núcleo também identificava os moradores. A máquina não enlouqueceu. Ela executou a regra errada sem questionar.”\n\nNa parede há um algoritmo reconstruído:\n\nSE aguaContaminada E NAO sinalDoNucleo\n    escreva(\"COMPORTA FECHADA\")\nSENAO\n    escreva(\"COMPORTA ABERTA\")\n\nA Câmara guarda a primeira tentativa de corrigir o protocolo e uma anotação: “Um algoritmo só é tão confiável quanto as condições que alguém escolheu.”",[
  {label:first?"Guardar o registro no arquivo":"Fechar o registro",run:()=>{if(first){state.archiveRead=true;api.addItem("paper",1)}api.log("Arquivo do Eco consultado: a falha do Vigia foi registrada como erro de condição lógica.");api.save(true)}}
 ]);
 return true;
}
function readClue(target){
 const clue=clues.find(c=>c.id===target.prop.clue);
 if(!clue)return false;
 const first=!state.clues[clue.id];
 state.clues[clue.id]=true;renderClueHUD();
 api.showDialog("ARQUIVO DO RESERVATÓRIO",clue.title,clue.body+"\n\nINSCRIÇÕES DECIFRADAS: "+Object.values(state.clues).filter(Boolean).length+"/3.",[
  {label:first?"Registrar no caderno":"Ler novamente",run:()=>{api.log("Conhecimento recuperado: "+clue.title);api.save(true);api.toast(allClues()?"TRÊS PISTAS REUNIDAS · O PROTOCOLO PODE SER RECONSTRUÍDO":"PISTA REGISTRADA · "+Object.values(state.clues).filter(Boolean).length+"/3");}}
 ]);
 if(first)api.log("Inscrição antiga examinada: "+clue.id);
 api.save(true);
 return true;
}
function startBossShutdown(){
 let step=0;
 const questions=[
  {title:"1 · ESTADO DA ÁGUA",question:"A primeira inscrição registra que a água clareou depois da circulação. Qual valor deve entrar na variável aguaContaminada?",choices:[["verdadeiro",false],["falso",true]],hint:"A inscrição do sensor azul diz que a água está limpa."},
  {title:"2 · SINAL DO NÚCLEO",question:"O pulso verde está estável e reconhece os habitantes. Qual é o valor de sinalDoNucleo?",choices:[["falso",false],["verdadeiro",true]],hint:"O segundo registro chama o pulso estável de autorização ativa."},
  {title:"3 · CONDIÇÃO DO VIGIA",question:"A regra original fecha a comporta quando a água está contaminada E o sinal autorizado está ausente. Qual expressão representa isso?",choices:[["aguaContaminada OU sinalDoNucleo",false],["aguaContaminada E NAO sinalDoNucleo",true],["NAO aguaContaminada E sinalDoNucleo",false]],hint:"A palavra E exige que as duas condições sejam verdadeiras. NAO inverte o sinal."}
 ];
 function ask(){
  const q=questions[step];
  api.showDialog("RECONSTRUÇÃO DO PROTOCOLO",q.title,q.question+"\n\nPista: "+q.hint,[
   ...q.choices.map(([label,correct])=>({label,run:()=>{
    if(!correct){api.log("Protocolo: combinação incorreta na etapa "+(step+1));api.toast("A REGRA NÃO CONFERE · RELEIA AS INSCRIÇÕES");ask();return}
    step++;
    if(step<questions.length){api.log("Protocolo reconstruído: etapa "+step+"/3");ask();return}
    const contaminated=false,signal=true,lock=contaminated&&!signal;
    if(!lock&&window.SurvivalWorld?.resolveBossByKnowledge){
     api.log("Lógica validada: falso E NÃO verdadeiro = falso. O Vigia reconheceu o sinal autorizado.");
     api.toast("PROTOCOLO CORRIGIDO · NÚCLEO RECONHECIDO");
     window.SurvivalWorld.resolveBossByKnowledge();
    }else api.toast("A COMPORTA CONTINUA FECHADA");
   }})),
   {label:"Voltar às inscrições",run:()=>api.toast("As três inscrições permanecem registradas.")}
  ]);
 }
 ask();
}
function renderClueHUD(){
 const count=Object.values(state.clues).filter(Boolean).length,status=document.getElementById("echoCluesStatus"),button=document.getElementById("echoCluesBtn");
 if(status)status.textContent="INSCRIÇÕES DECIFRADAS · "+count+"/3";
 if(button)button.disabled=count===0;
}
function openClueNotebook(){
 const text=clues.map(c=>state.clues[c.id]?"✓ "+c.title+"\n"+c.body:"◇ Inscrição ainda não encontrada.").join("\n\n────────────────\n\n");
 api.showDialog("CADERNO DE INVESTIGAÇÃO","Pistas do Brejo das Raízes",text,[{label:"Voltar à exploração",run:()=>{}}]);
}
function canShutdown(){return allClues()&&!api.hasStoryFlag("rootWardenDefeated")}
function jumpTo(id){
 const chosen=pads.find(p=>p.id===id);if(!chosen)return;
 const correct=["root","tide","echo"][state.bridgeStep];
 const from={x:api.player.x,y:api.player.y};
 if(id!==correct){
  state.bridgeStep=0;
  const start=center({x:26,y:29});api.player.x=start.x;api.player.y=start.y;
  state.jump={from,to:start,time:.32,duration:.32};
  api.log("A plataforma afundou sob o peso. A sequência foi reiniciada.");
  api.toast("SEQUÊNCIA INCORRETA · VOLTE À MARCA VERDE");
  api.save(true);return;
 }
 const to=center(chosen);api.player.x=to.x;api.player.y=to.y;
 state.bridgeStep++;
 state.jump={from,to,time:.32,duration:.32};
 api.log("Travessia lógica: "+chosen.label+" · etapa "+state.bridgeStep+"/3.");
 if(state.bridgeStep>=3){
  const exit=center({x:36,y:29});api.player.x=exit.x;api.player.y=exit.y;
  state.bridgeSolved=true;state.jump={from:to,to:exit,time:.4,duration:.4};applyBridge();ensureArchive();
  api.log("Câmara do Eco acessível: a sequência RAIZ → MARÉ → ECO estabilizou a ponte.");
  api.toast("PONTE DE RESSONÂNCIA ATIVADA");
  api.showDialog("CÂMARA DO ECO","A água aprendeu o caminho","As plataformas se alinham. Não era uma ponte quebrada: era um mecanismo que exigia a sequência registrada nas inscrições. Do outro lado, as raízes formam um corredor até uma sala subterrânea. O fragmento do Vigia começa a pulsar no mesmo ritmo das paredes.",[
   {label:"Registrar a descoberta",run:()=>{api.log("Nova área revelada: Câmara do Eco. A lógica do ambiente foi compreendida.");api.save(true)}}
  ]);
 }else api.toast("SALTO CERTO · "+chosen.label+" · "+state.bridgeStep+"/3");
 api.save(true);
}
function interactBridge(){
 if(!api.hasStoryFlag("rootWardenDefeated")||state.bridgeSolved)return false;
 const start=center({x:26,y:29});
 const current=state.bridgeStep===0?start:center(pads.find(p=>p.id===["root","tide","echo"][state.bridgeStep-1]));
 if(distance(api.player,current)>58)return false;
 if(!allClues()){
  api.showDialog("TRAVESSIA // PLATAFORMAS","Os símbolos ainda não fazem sentido","As pedras flutuantes reagem ao fragmento do Vigia. Três inscrições espalhadas pelo brejo parecem descrever a ordem correta. Sem entender os símbolos, um salto errado pode devolver você à margem.",[
   {label:"Procurar as inscrições",run:()=>api.toast("Investigue as três placas antigas no Brejo das Raízes.")}
  ]);return true;
 }
 const direction=api.player.dir;let choice=null;
 if(state.bridgeStep===0){if(direction==="up")choice="root";else{api.toast("A primeira plataforma é a RAIZ. Ela está acima da marca verde: vire para CIMA e interaja.");return true}}
 else if(state.bridgeStep===1){if(direction==="right")choice="tide";else if(direction==="down")choice="decoy-echo";else{api.toast("A MARÉ está à direita da RAIZ. Vire para a DIREITA e interaja.");return true}}
 else if(state.bridgeStep===2){if(direction==="up")choice="echo";else if(direction==="down")choice="decoy-root";else{api.toast("O ECO está acima e à direita da MARÉ. Vire para CIMA e interaja.");return true}}
 if(!choice)return true;jumpTo(choice);return true;
}
function takeTablet(target){
 if(target?.type!=="prop")return false;
 if(target.prop?.k==="echo_tablet")return readClue(target);
 if(target.prop?.k==="echo_archive"&&state.bridgeSolved)return readArchive();
 return false;
}
function update(dt){
 if(api.hasStoryFlag("rootWardenDefeated")&&!state.bridgeInstalled){applyBridge();api.log("A comporta abriu: a travessia de plataformas surgiu ao sul.");api.save(true)}
 if(state.jump){state.jump.time=Math.max(0,state.jump.time-dt);if(state.jump.time===0)state.jump=null}
}
function render(ctx,camera){
 ctx.save();ctx.translate(-camera.camX,-camera.camY);
 if(api.hasStoryFlag("rootWardenDefeated")&&!state.bridgeSolved){
  for(let y=28;y<=30;y++)for(let x=27;x<=35;x++){
   const px=x*api.T,py=y*api.T;ctx.fillStyle="#214b58";ctx.fillRect(px+2,py+2,28,28);
   ctx.fillStyle="#7db6b2";ctx.fillRect(px+7,py+9,18,3);
   ctx.fillStyle="#b6d8c5";ctx.fillRect(px+13,py+15,5,5);
  }
  const startX=26.5*api.T,startY=29.5*api.T;ctx.fillStyle="#274b3b";ctx.beginPath();ctx.arc(startX,startY,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#b6e8a4";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#e4f0ce";ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText("INÍCIO",startX,startY-18);ctx.textAlign="left";
  pads.forEach(p=>{
   const x=(p.x+.5)*api.T,y=(p.y+.5)*api.T;
   ctx.fillStyle="#213a3a";ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=p.id.startsWith("decoy")?"#8d8d80":"#a8e1c7";ctx.lineWidth=2;ctx.stroke();
   ctx.fillStyle=p.id.startsWith("decoy")?"#b0a78f":"#e0f4ce";ctx.font="bold 13px monospace";ctx.textAlign="center";ctx.fillText(p.glyph,x,y+5);
   ctx.textAlign="left";
  });
  ctx.fillStyle="#d8eee0";ctx.font="bold 9px monospace";ctx.fillText("RAIZ → MARÉ → ECO",26*api.T,27*api.T);
 }
 clues.forEach(c=>{
  const x=(c.x+.5)*api.T,y=(c.y+.5)*api.T;
  ctx.fillStyle=state.clues[c.id]?"#5e927c":"#455d5b";ctx.fillRect(x-10,y-13,20,26);
  ctx.fillStyle=state.clues[c.id]?"#c8f0c9":"#a6c8b9";ctx.fillRect(x-6,y-9,12,4);ctx.fillRect(x-6,y-2,12,2);ctx.fillRect(x-6,y+4,8,2);
  ctx.fillStyle="#f0e6bd";ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText(state.clues[c.id]?"✓":"?",x,y+20);ctx.textAlign="left";
 });
 if(state.jump){
  const p=1-state.jump.time/Math.max(.01,state.jump.duration||.4);const x=state.jump.from.x+(state.jump.to.x-state.jump.from.x)*p,y=state.jump.from.y+(state.jump.to.y-state.jump.from.y)*p-Math.sin(p*Math.PI)*22;
  ctx.strokeStyle="#d7f2ce";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(state.jump.from.x,state.jump.from.y);ctx.quadraticCurveTo((state.jump.from.x+state.jump.to.x)/2,(state.jump.from.y+state.jump.to.y)/2-34,state.jump.to.x,state.jump.to.y);ctx.stroke();
  ctx.fillStyle="#fff0bd";ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function serialize(){return JSON.parse(JSON.stringify(state))}
function load(data){
 if(data&&data.version===1){
  state.clues={water:!!data.clues?.water,core:!!data.clues?.core,protocol:!!data.clues?.protocol};
  state.bridgeSolved=!!data.bridgeSolved;state.bridgeStep=Math.max(0,Math.min(2,Number(data.bridgeStep)||0));state.bridgeInstalled=!!data.bridgeInstalled;state.archiveRead=!!data.archiveRead;
 }
 applyBridge();
}
function report(){return {cluesFound:Object.values(state.clues).filter(Boolean).length,cluesTotal:3,knowledgeShutdownUnlocked:canShutdown(),bridgeSolved:state.bridgeSolved,bridgeStep:state.bridgeStep,archiveRead:state.archiveRead,platformSequence:["RAIZ","MARÉ","ECO"]}}
api.registerSystem("echo-mystery",{serialize,load});
ensureClues();
api.registerHook("resource",takeTablet);
api.registerHook("interact",interactBridge);
api.registerHook("update",update);
api.registerHook("render",render);
api.registerHook("report",report);
api.registerHook("hud",renderClueHUD);
window.EchoMystery={state,canShutdown,startBossShutdown,report,applyBridge};
document.getElementById("echoCluesBtn")?.addEventListener("click",openClueNotebook);
renderClueHUD();
api.log("Mistérios ambientais carregados · inscrições, lógica de contenção e travessia por plataformas.");
})();