(() => {
"use strict";
const canvas=document.getElementById("world"),ctx=canvas.getContext("2d"),mapCanvas=document.getElementById("mapCanvas"),mctx=mapCanvas.getContext("2d");
const W=48,H=32,T=32,world=Array.from({length:H},()=>Array(W).fill("grass"));
const player={x:7*T+16,y:7*T+16,px:7*T+16,py:7*T+16,speed:141,dir:"down"};
const keys={},inventory=new Map(),events=[],runtimeErrors=[],testHistory=[],frameSamples=[],renderSamples=[],updateSamples=[];let tick=performance.now(),last=performance.now(),frames=0,fps=0,frameTime=0,frameTimeAverage=0,frameTimeMin=Infinity,frameTimeMax=0,frameTimeWindowMin=0,frameTimeWindowMax=0,renderTime=0,updateTime=0,renderTimeAverage=0,updateTimeAverage=0,renderTimeMax=0,updateTimeMax=0,slowFrames=0,verySlowFrames=0,frameP95=0,frameP99=0,metricsWindowMs=0,metricsSampleCount=0,visibleTiles=0,drawCalls=0,collisions=0,collisionWindow=0,collisionsPerSecond=0,blockedXTotal=0,blockedYTotal=0,blockedXWindow=0,blockedYWindow=0,blockedXPerSecond=0,blockedYPerSecond=0,near=[],showGrid=false,showHit=false,debugOpen=false,activeDialog=null,toastTimer=0,day=8*60,quests=0,interacted=new Set(),lastTile="grama",lastObject="nenhum",lastNearCount=-1,performanceObserver=null,sequenceMistakes=0,programRuns=0,programChallengeStage=1,programChallengeDone=false,lastProgramOutput=[],variableStage=1,variableDone=false,variableRuns=0,variableMistakes=0,lastVariableMemory={},lastVariableTrace=[],lastVariableOutput=[],worldRestored=false,lastSaveAt=0,concepts=new Set(),storyFlags=new Set(),variableHintLevel=0;
const SAVE_KEY="fronteira-linguagens-save-v1";
let isResetting=false,cameraX=null,cameraY=null;
async function resetGameProgress(){if(!window.confirm("Começar um jogo novo? Todo o progresso salvo neste navegador será apagado?"))return;isResetting=true;try{localStorage.removeItem(SAVE_KEY);if(window.DurableSave)await window.DurableSave.clear()}catch(err){isResetting=false;toast("NÃO FOI POSSÍVEL APAGAR TODO O SALVAMENTO");log("Falha ao apagar progresso: "+err.message);return}location.reload()}
const npc=[{id:"ana",x:12*T+16,y:8*T+16,name:"ANA · VIAJANTE",kind:"npc"},{id:"beto",x:31*T+16,y:15*T+16,name:"BETO · CONSTRUTOR",kind:"npc"},{id:"placa",x:20*T+16,y:25*T+16,name:"PLACA ANTIGA",kind:"sign"},{id:"memoria",x:34*T+16,y:17*T+16,name:"NÚCLEO DE MEMÓRIA",kind:"machine"}];
const props=[{x:10,y:7,k:"tree"},{x:11,y:7,k:"tree"},{x:8,y:11,k:"rock"},{x:9,y:11,k:"rock"},{x:16,y:9,k:"tree"},{x:17,y:9,k:"tree"},{x:29,y:13,k:"tree"},{x:30,y:13,k:"tree"},{x:34,y:20,k:"rock"},{x:35,y:20,k:"rock"},{x:23,y:24,k:"tree"},{x:24,y:24,k:"tree"}];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(x===0||y===0||x===W-1||y===H-1)world[y][x]="water";else if((x>2&&x<6&&y>15&&y<24)||(x>37&&y>4&&y<18))world[y][x]="water";else if((x+y)%19===0)world[y][x]="flower";else if(x>25&&x<37&&y>4&&y<12)world[y][x]="sand";}
const blocked=new Set(["water","tree","rock","wall"]),colors={grass:"#72a96c",flower:"#83b874",sand:"#c9b878",water:"#4c91a0",tree:"#47784c",rock:"#818b7e",path:"#b89a68",wall:"#6c6554",mud:"#586b55"};
const itemData={leaf:["🍃","Folha"],stone:["🪨","Pedra"],wood:["🪵","Madeira"],paper:["📜","Papel"],book:["📖","Manual de Portugol"],badge:["🧭","Distintivo"],calibration_key:["🗝️","Chave de calibração"],wood_sword:["🗡️","Espada de madeira"],copper_sword:["🗡️","Lâmina de cobre"],wood_pickaxe:["⛏️","Picareta de madeira"],slime_gel:["🟢","Gel de gosma"],wolf_fang:["🦷","Presa de lobo"],hide:["🟫","Couro"],herb:["🌿","Erva medicinal"],potion:["🧪","Poção de cura"],iron_ore:["⛏️","Minério de ferro"],iron_plate:["▰","Placa de ferro"],iron_ingot:["🧱","Lingote de ferro"],iron_sword:["⚔️","Espada de ferro"],iron_armor:["🛡️","Armadura de ferro"],food:["🍲","Refeição"],signal_manual:["📘","Manual dos sinais"],berry:["🫐","Fruta silvestre"],mushroom:["🍄","Cogumelo do brejo"],fiber:["🪴","Fibra resistente"],copper_ore:["🟠","Minério de cobre"],stew:["🥘","Ensopado do Vale"],ancient_core:["🔷","Fragmento do núcleo"]};
function log(s){events.push({time:new Date().toISOString(),message:String(s)});if(events.length>300)events.shift();renderLogs()}
function recordTest(name,checks){const result={time:new Date().toISOString(),name,passed:checks.filter(x=>x.ok).length,total:checks.length,checks};testHistory.push(result);if(testHistory.length>100)testHistory.shift();return result}
function percentile(values,p){if(!values.length)return 0;const a=values.slice().sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.ceil(p*a.length)-1)]}
function buildDiagnosticReport(){return {reportType:"terra-viva-game-diagnostic",schemaVersion:5,extensions:collectExtensionReports(),generatedAt:new Date().toISOString(),game:{title:document.title,url:location.href,version:"sandbox-rpg-v1"},environment:{userAgent:navigator.userAgent,language:navigator.language,platform:navigator.platform,hardwareConcurrency:navigator.hardwareConcurrency||null,deviceMemoryGB:navigator.deviceMemory||null,online:navigator.onLine,screen:{width:screen.width,height:screen.height},viewport:{width:innerWidth,height:innerHeight},devicePixelRatio,memory:performance.memory?{usedJSHeapSize:performance.memory.usedJSHeapSize,totalJSHeapSize:performance.memory.totalJSHeapSize,jsHeapSizeLimit:performance.memory.jsHeapSizeLimit}:null},runtime:{fps,metricsWindowMs,metricsSampleCount,frameTimeMs:frameTimeAverage,frameTimeAverageMs:frameTimeAverage,frameTimeLastMs:frameTime,frameTimeMinMs:frameTimeWindowMin,frameTimeMaxMs:frameTimeWindowMax,frameP95Ms:frameP95,frameP99Ms:frameP99,renderTimeAverageMs:renderTimeAverage,renderTimeMaxMs:renderTimeMax,updateTimeAverageMs:updateTimeAverage,updateTimeMaxMs:updateTimeMax,slowFramesOver25ms:slowFrames,verySlowFramesOver50ms:verySlowFrames,visibleTiles,worldTiles:W*H,drawCalls,canvas:{width:canvas.width,height:canvas.height,pixels:canvas.width*canvas.height},collisionsTotal:collisions,collisionsPerSecond,blockedMoveAttemptsTotal:collisions,blockedMoveAttemptsPerSecond:collisionsPerSecond,blockedHorizontalTotal:blockedXTotal,blockedVerticalTotal:blockedYTotal,blockedHorizontalPerSecond:blockedXPerSecond,blockedVerticalPerSecond:blockedYPerSecond,collisionMetricDefinition:"Contadores representam tentativas de movimento bloqueadas por obstáculo; não representam contatos físicos independentes.",player:{x:player.x,y:player.y,speed:player.speed,direction:player.dir},map:{width:W,height:H,tileSize:T},questProgress:quests,storyFlags:Array.from(storyFlags),sequenceMistakes,programRuns,programChallengeStage,programChallengeDone,lastProgramOutput,variableStage,variableDone,variableRuns,variableMistakes,lastVariableMemory,lastVariableTrace,lastVariableOutput,worldRestored,concepts:Array.from(concepts),conceptProgress:concepts.size,inventory:Object.fromEntries(inventory),entities:{npcs:npc.length,objects:props.length},dialogOpen:activeDialog,debugOpen},errors:runtimeErrors.slice(-100),tests:testHistory.slice(-100),events:events.slice(-300)}} 
function downloadDiagnosticReport(){const report=buildDiagnosticReport(),blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="relatorio-diagnostico-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);log("Relatório JSON exportado");toast("RELATÓRIO EXPORTADO")}
async function copyDiagnosticReport(){try{await navigator.clipboard.writeText(JSON.stringify(buildDiagnosticReport(),null,2));log("Relatório JSON copiado");toast("RELATÓRIO COPIADO")}catch(err){log("Falha ao copiar relatório: "+err.message);toast("CÓPIA INDISPONÍVEL")}}
function renderLogs(){const el=document.getElementById("consoleLines");if(el){el.innerHTML=events.slice(-30).map(x=>"<div>"+esc((x.time?new Date(x.time).toLocaleTimeString()+"  ":"")+x.message)+"</div>").join("");el.scrollTop=el.scrollHeight;document.getElementById("logCount").textContent=events.length+" eventos"}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){const el=document.getElementById("toast");el.textContent=s;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1800)}
function tileAt(x,y){return world[Math.max(0,Math.min(H-1,y))]?.[Math.max(0,Math.min(W-1,x))]||"wall"}
function propAt(tx,ty){return props.find(p=>p.x===tx&&p.y===ty)}
function solidAt(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T);if(blocked.has(tileAt(tx,ty)))return true;if(runExtensionHooks("solid",tx,ty))return true;return !!propAt(tx,ty)}
function blockedAtPosition(x,y){return solidAt(x-9,y-9)||solidAt(x+9,y-9)||solidAt(x-9,y+9)||solidAt(x+9,y+9)}
function move(dx,dy){if(!dx&&!dy)return;const nx=player.x+dx,ny=player.y+dy;let hit=false;if(!blockedAtPosition(nx,player.y))player.x=nx;else{hit=true;blockedXTotal++;blockedXWindow++}if(!blockedAtPosition(player.x,ny))player.y=ny;else{hit=true;blockedYTotal++;blockedYWindow++}if(hit){collisions++;collisionWindow++}if(Math.abs(dx)>Math.abs(dy))player.dir=dx>0?"right":"left";else if(dy)player.dir=dy>0?"down":"up"}
function drawTile(x,y,t){const px=x*T,py=y*T;ctx.fillStyle=colors[t]||colors.grass;ctx.fillRect(px,py,T,T);if(t==="water"){ctx.fillStyle="#a5d8ce55";ctx.fillRect(px+((tick+x*9)%22),py+8,8,2)}if(t==="flower"){ctx.fillStyle="#e7db9b";ctx.fillRect(px+9,py+12,4,4);ctx.fillStyle="#f0d7dd";ctx.fillRect(px+7,py+10,3,3);ctx.fillRect(px+12,py+10,3,3)}if(t==="sand"){ctx.fillStyle="#ffffff20";ctx.fillRect(px+6,py+8,3,2)}}
function drawProp(p){
 const x=p.x*T,y=p.y*T;
 if(p.k==="tree"){ctx.fillStyle="#5c402b";ctx.fillRect(x+13,y+18,7,14);ctx.fillStyle="#285d3a";ctx.fillRect(x+4,y+1,25,23);ctx.fillStyle="#39784a";ctx.fillRect(x+8,y+4,18,14);ctx.fillStyle="#79a66b";ctx.fillRect(x+9,y+5,5,4)}
 else if(p.k==="rock"||p.k==="copper_vein"){ctx.fillStyle="#68776d";ctx.fillRect(x+5,y+13,22,15);ctx.fillStyle=p.k==="copper_vein"?"#bd7545":"#9ca99a";ctx.fillRect(x+9,y+8,15,14);ctx.fillStyle=p.k==="copper_vein"?"#f0b16b":"#c0c7ad";ctx.fillRect(x+11,y+9,7,4);if(p.k==="copper_vein"){ctx.fillRect(x+20,y+18,4,4);ctx.fillRect(x+7,y+20,4,3)}}
 else if(p.k==="berry_bush"){ctx.fillStyle="#315b39";ctx.fillRect(x+5,y+13,22,14);ctx.fillStyle="#4c8b50";ctx.fillRect(x+7,y+7,18,14);ctx.fillStyle="#d87a88";ctx.fillRect(x+9,y+11,4,4);ctx.fillRect(x+20,y+16,4,4)}
 else if(p.k==="reed_patch"){ctx.fillStyle="#47764a";ctx.fillRect(x+7,y+18,18,9);ctx.fillStyle="#b3bd68";for(let i=0;i<5;i++){ctx.fillRect(x+8+i*4,y+4+(i%2)*3,2,18)}}
 else if(p.k==="fungus_cluster"){ctx.fillStyle="#745b48";ctx.fillRect(x+8,y+17,3,10);ctx.fillRect(x+20,y+17,3,10);ctx.fillStyle="#c28bba";ctx.fillRect(x+4,y+12,11,6);ctx.fillRect(x+16,y+10,12,7);ctx.fillStyle="#f0d6e9";ctx.fillRect(x+7,y+13,3,2);ctx.fillRect(x+20,y+11,3,2)}
 else if(p.k==="field_journal"){ctx.fillStyle="#59432e";ctx.fillRect(x+5,y+9,22,18);ctx.fillStyle="#e0c88e";ctx.fillRect(x+7,y+7,18,16);ctx.fillStyle="#7e6846";ctx.fillRect(x+10,y+11,12,2);ctx.fillRect(x+10,y+16,9,2)}
 else if(p.k==="sealed_altar"||p.k==="echo_fragment"){ctx.fillStyle="#35453f";ctx.fillRect(x+4,y+12,24,16);ctx.fillStyle=p.k==="echo_fragment"?"#a9e9d5":"#8c9b85";ctx.fillRect(x+9,y+5,14,12);ctx.fillStyle=p.k==="echo_fragment"?"#d5fff0":"#d2bd7b";ctx.fillRect(x+13,y+8,6,6)}
 else if(p.k==="echo_tablet"){ctx.fillStyle="#354d4b";ctx.fillRect(x+7,y+3,18,27);ctx.fillStyle="#9bc5ad";ctx.fillRect(x+10,y+6,12,3);ctx.fillRect(x+10,y+13,12,2);ctx.fillRect(x+10,y+19,8,2);ctx.fillStyle="#d8f0c4";ctx.fillRect(x+14,y+24,4,3)}
 else if(p.k==="echo_archive"){ctx.fillStyle="#3a514a";ctx.fillRect(x+4,y+9,24,20);ctx.fillStyle="#9bc5ad";ctx.fillRect(x+7,y+5,18,17);ctx.fillStyle="#d8f0c4";ctx.fillRect(x+11,y+9,10,2);ctx.fillRect(x+11,y+14,10,2);ctx.fillRect(x+11,y+19,6,2);ctx.fillStyle="#f0d18b";ctx.fillRect(x+13,y+24,6,4)}
}
function drawEntity(e){const x=e.x,y=e.y;ctx.fillStyle="#0005";ctx.fillRect(x-10,y+8,20,5);if(e.kind==="npc"){ctx.fillStyle=e.id==="ana"?"#e2b16c":e.id==="lia"?"#8dbd9a":"#7e9fc1";ctx.fillRect(x-8,y-10,16,18);ctx.fillStyle="#e8c8a3";ctx.fillRect(x-7,y-18,14,12);ctx.fillStyle=e.id==="lia"?"#425c49":"#44352b";ctx.fillRect(x-7,y-19,14,5);ctx.fillStyle="#1d2524";ctx.fillRect(x-4,y-13,2,2);ctx.fillRect(x+3,y-13,2,2)}else if(e.kind==="machine"){ctx.fillStyle=storyFlags.has("relayPowered")?"#315d43":"#253c38";ctx.fillRect(x-14,y-15,28,27);ctx.fillStyle=storyFlags.has("relayPowered")?"#b6ef87":"#8bd3a0";ctx.fillRect(x-9,y-10,18,16);ctx.fillStyle="#d7f5a4";ctx.fillRect(x-4,y-5,8,8)}else{ctx.fillStyle="#b9a66c";ctx.fillRect(x-11,y-17,22,25);ctx.fillStyle="#f2e5b9";ctx.fillRect(x-8,y-14,16,17);ctx.fillStyle="#4e5944";ctx.font="bold 8px monospace";ctx.fillText("i",x-2,y+1)}ctx.fillStyle="#f5f0dc";ctx.font="10px monospace";ctx.textAlign="center";ctx.fillText(e.name.split(" · ")[0],x,y-25);ctx.textAlign="left"}
function drawWorldSystems(){const sensorSnapshot=window.ValeSensors?.read?.();const isNight=sensorSnapshot?sensorSnapshot.readings.dark:day<360||day>=1140;const lamp=(tx,ty,lit=true)=>{const x=tx*T+16,y=ty*T+10;ctx.fillStyle="#493c2b";ctx.fillRect(x-2,y,4,17);ctx.fillStyle=lit?"#f6df83":"#87927e";ctx.fillRect(x-5,y-5,10,8);if(lit){ctx.fillStyle="#f6df8330";ctx.beginPath();ctx.arc(x,y-1,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff0a8";ctx.fillRect(x-2,y-3,4,4)}};if(storyFlags.has("relayPowered")){lamp(34,16);lamp(35,17)}if(storyFlags.has("lighthouseLit")){[38,40,42].forEach(x=>lamp(x,11));ctx.fillStyle="#bce8a0";ctx.fillRect(45*T+10,8*T+5,12,22);ctx.fillStyle="#fff1a0";ctx.fillRect(45*T+12,8*T+2,8,7)}if(storyFlags.has("lighthouseLit")&&!storyFlags.has("eastGateOpen")){ctx.fillStyle="#493323";ctx.fillRect(43*T+4,11*T+2,5,28);ctx.fillRect(43*T+23,11*T+2,5,28);ctx.fillRect(43*T+4,11*T+5,24,5);ctx.fillStyle="#b78a53";ctx.fillRect(43*T+10,11*T+10,12,18)}if(storyFlags.has("eastGateOpen")){ctx.fillStyle="#493323";ctx.fillRect(43*T+4,11*T+2,5,28);ctx.fillRect(43*T+23,11*T+2,5,28);ctx.fillStyle="#b78a53";ctx.fillRect(44*T+2,8*T+5,24,27);ctx.fillStyle="#e6d29a";ctx.fillRect(44*T+13,8*T+14,3,3)}if(storyFlags.has("memoryCell2")){ctx.fillStyle="#6ab6bd";ctx.fillRect(44*T+3,10*T+24,28,3)}if(storyFlags.has("memoryCell5")){ctx.fillStyle="#6ab6bd";ctx.fillRect(44*T+3,12*T+3,60,3)}if(storyFlags.has("memoryCell7")){ctx.fillStyle="#6ab6bd";ctx.fillRect(44*T+3,13*T+22,60,3)}if(storyFlags.has("memoryCoreRestored")){ctx.fillStyle="#b5ed91";ctx.fillRect(34*T+9,17*T-19,14,3);ctx.fillRect(34*T+14,17*T-24,4,8)}if(storyFlags.has("signalLampFixed"))lamp(31,14);if(storyFlags.has("nightLightingRestored")){lamp(30,12,sensorSnapshot?sensorSnapshot.outputs.lights:isNight);lamp(31,12,sensorSnapshot?sensorSnapshot.outputs.lights:isNight)}if(storyFlags.has("sluiceRepaired")){const gx=32*T,gy=17*T;ctx.fillStyle="#55a6ad";ctx.fillRect(gx+7,gy+7,18,11);ctx.fillStyle="#a6e3d9";ctx.fillRect(gx+9+(Math.floor(tick/180)%7),gy+9,5,2);ctx.fillRect(gx+18-(Math.floor(tick/220)%6),gy+14,4,2);ctx.fillStyle="#493323";ctx.fillRect(gx+2,gy,4,25);ctx.fillRect(gx+26,gy,4,25);ctx.fillStyle="#b78a53";ctx.fillRect(gx+7,gy+2,18,4);ctx.fillRect(gx+7,gy+19,18,4)}else{const gx=32*T,gy=17*T;ctx.fillStyle="#493323";ctx.fillRect(gx+2,gy,4,25);ctx.fillRect(gx+26,gy,4,25);ctx.fillStyle="#b78a53";ctx.fillRect(gx+5,gy+10,22,5)}if(storyFlags.has("stationAlarmRestored")){const ax=35*T+16,ay=15*T+8;ctx.fillStyle="#6c4035";ctx.fillRect(ax-3,ay,6,13);const alarmActive=!!sensorSnapshot?.outputs.alarm;ctx.fillStyle=alarmActive&&Math.floor(tick/350)%2?"#ffb36a":alarmActive?"#ef6c62":"#87927e";ctx.beginPath();ctx.arc(ax,ay,5,0,Math.PI*2);ctx.fill()}if(sensorSnapshot?.outputs.irrigation){ctx.fillStyle="#8bd5d1";[[44,9],[45,9],[44,10],[45,10],[44,13],[45,13],[43,13]].forEach(([tx,ty],i)=>{const x=tx*T+8+(Math.floor(tick/130+i*7)%12),y=ty*T+8+(Math.floor(tick/100+i*5)%12);ctx.fillRect(x,y,3,5)})}if(storyFlags.has("signalLabComplete")){lamp(32,14);lamp(33,14)}if(storyFlags.has("oldComputerRestored")){const x=40*T+16,y=19*T+13;ctx.fillStyle="#463b2d";ctx.fillRect(x-12,y-9,24,18);ctx.fillStyle="#75b6a4";ctx.fillRect(x-9,y-6,18,11);ctx.fillStyle="#d8c18a";ctx.fillRect(x-3,y+9,6,5);ctx.fillStyle="#6d5736";ctx.fillRect(x-10,y+14,20,3)}}
function drawPlayer(){const x=player.x,y=player.y;ctx.fillStyle="#0005";ctx.fillRect(x-10,y+9,20,5);ctx.fillStyle="#334b75";ctx.fillRect(x-9,y-10,18,20);ctx.fillStyle="#e5b98c";ctx.fillRect(x-7,y-19,14,12);ctx.fillStyle="#563d2b";ctx.fillRect(x-8,y-21,16,6);ctx.fillStyle="#20221e";if(player.dir==="left")ctx.fillRect(x-6,y-14,2,2);else if(player.dir==="right")ctx.fillRect(x+4,y-14,2,2);else{ctx.fillRect(x-4,y-14,2,2);ctx.fillRect(x+3,y-14,2,2)}ctx.fillStyle="#c7e67a";ctx.fillRect(x-3,y-4,6,3)}
function render(){ctx.clearRect(0,0,canvas.width,canvas.height);const maxCamX=Math.max(0,W*T-canvas.width),maxCamY=Math.max(0,H*T-canvas.height),targetCamX=Math.max(0,Math.min(maxCamX,player.x-canvas.width/2)),targetCamY=Math.max(0,Math.min(maxCamY,player.y-canvas.height/2));if(cameraX===null||cameraY===null){cameraX=targetCamX;cameraY=targetCamY}else if(!worldPaused()){const cameraBlend=1-Math.pow(.88,Math.max(0,Math.min(50,frameTime||16.667))/16.667);cameraX+=(targetCamX-cameraX)*cameraBlend;cameraY+=(targetCamY-cameraY)*cameraBlend}cameraX=Math.max(0,Math.min(maxCamX,cameraX));cameraY=Math.max(0,Math.min(maxCamY,cameraY));const camX=Math.round(cameraX),camY=Math.round(cameraY);const sx=Math.max(0,Math.floor(camX/T)),sy=Math.max(0,Math.floor(camY/T)),ex=Math.min(W-1,Math.ceil((camX+canvas.width)/T)),ey=Math.min(H-1,Math.ceil((camY+canvas.height)/T));visibleTiles=0;drawCalls=1;ctx.save();ctx.translate(-camX,-camY);for(let y=sy;y<=ey;y++)for(let x=sx;x<=ex;x++){drawTile(x,y,tileAt(x,y));visibleTiles++;drawCalls++}props.forEach(p=>{if(p.x*T+T>=camX&&p.x*T<=camX+canvas.width&&p.y*T+T>=camY&&p.y*T<=camY+canvas.height){drawProp(p);drawCalls++}});drawWorldSystems();drawCalls++;npc.forEach(e=>{if(e.x>=camX-32&&e.x<=camX+canvas.width+32&&e.y>=camY-32&&e.y<=camY+canvas.height+32){drawEntity(e);drawCalls++}});drawPlayer();drawCalls++;if(showGrid){ctx.strokeStyle="#d7ef9b55";ctx.lineWidth=1;for(let x=sx;x<=ex+1;x++)ctx.beginPath(),ctx.moveTo(x*T,camY),ctx.lineTo(x*T,camY+canvas.height),ctx.stroke();for(let y=sy;y<=ey+1;y++)ctx.beginPath(),ctx.moveTo(camX,y*T),ctx.lineTo(camX+canvas.width,y*T),ctx.stroke()}if(showHit){ctx.strokeStyle="#ff4c4c";ctx.lineWidth=2;ctx.strokeRect(player.x-9,player.y-9,18,18);npc.forEach(e=>ctx.strokeRect(e.x-11,e.y-19,22,28));props.forEach(p=>ctx.strokeRect(p.x*T+3,p.y*T+3,26,27))}ctx.restore();const hour=Math.floor(day/60)%24;if(hour<6||hour>=20){ctx.fillStyle="rgba(7,14,25,.18)";ctx.fillRect(0,0,canvas.width,canvas.height)}else if(hour<8||hour>=18){ctx.fillStyle="rgba(240,160,80,.07)";ctx.fillRect(0,0,canvas.width,canvas.height)}return {camX,camY}}
function saveGame(force=false){
  const now=performance.now();if(!force&&now-lastSaveAt<1800)return;
  try{
    const data={schemaVersion:4,extensions:serializeExtensions(),savedAt:new Date().toISOString(),player:{x:player.x,y:player.y,dir:player.dir},world,props,inventory:Array.from(inventory.entries()),quests,interacted:Array.from(interacted),storyFlags:Array.from(storyFlags),day,sequenceMistakes,programRuns,programChallengeStage,programChallengeDone,lastProgramOutput,variableStage,variableDone,variableRuns,variableMistakes,lastVariableMemory,lastVariableTrace,lastVariableOutput,worldRestored,concepts:Array.from(concepts)};
    localStorage.setItem(SAVE_KEY,JSON.stringify(data));if(window.DurableSave)window.DurableSave.mirror(data).catch(err=>{const status=document.getElementById("saveState");if(status)status.textContent="SAVE LOCAL · BACKUP COM FALHA";runtimeErrors.push({time:new Date().toISOString(),type:"backup",message:err.message})});lastSaveAt=now;
    const status=document.getElementById("saveState");if(status)status.textContent="PROGRESSO SALVO";
  }catch(err){const status=document.getElementById("saveState");if(status)status.textContent="SALVAMENTO INDISPONÍVEL";runtimeErrors.push({time:new Date().toISOString(),type:"storage",message:err.message})}
}
function loadGame(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);if(!raw)return false;
    const data=JSON.parse(raw);if(!data||![1,2,3,4].includes(data.schemaVersion))throw new Error("Versão do salvamento incompatível");
    if(!Array.isArray(data.world)||data.world.length!==H||!data.world.every(row=>Array.isArray(row)&&row.length===W&&row.every(tile=>Object.prototype.hasOwnProperty.call(colors,tile))))throw new Error("Mapa salvo inválido");
    if(!Array.isArray(data.props)||!data.props.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<W&&p.y>=0&&p.y<H&&["tree","rock","berry_bush","reed_patch","fungus_cluster","copper_vein","field_journal","sealed_altar","echo_fragment","echo_tablet","echo_archive"].includes(p.k)))throw new Error("Objetos salvos inválidos");
    if(!data.player||!Number.isFinite(data.player.x)||!Number.isFinite(data.player.y)||data.player.x<0||data.player.y<0||data.player.x>=W*T||data.player.y>=H*T)throw new Error("Posição salva inválida");
    data.world.forEach((row,y)=>world[y]=row.slice());props.splice(0,props.length,...data.props.map(p=>({...p})));
    player.x=data.player.x;player.y=data.player.y;player.dir=["up","down","left","right"].includes(data.player.dir)?data.player.dir:"down";
    if(blockedAtPosition(player.x,player.y)){player.x=7*T+16;player.y=7*T+16}
    inventory.clear();if(Array.isArray(data.inventory))data.inventory.forEach(([key,value])=>{if(itemData[key]&&Number.isInteger(value)&&value>0)inventory.set(key,value)});
    const savedQuests=Number.isInteger(data.quests)?Math.max(0,Math.min(4,data.quests)):0;
    interacted.clear();if(Array.isArray(data.interacted))data.interacted.filter(id=>["ana","beto","lia"].includes(id)).forEach(id=>interacted.add(id));
    storyFlags.clear();
    if(Array.isArray(data.storyFlags))data.storyFlags.filter(flag=>["anaGreeting","anaFollowup","betoAnalogy","archiveRestored","archiveDelivered","relayPowered","lighthouseLit","eastGateOpen","memoryCell2","memoryCell5","memoryCell7","memoryCoreRestored","engineeringIntroduced","signalLampFixed","sluiceRepaired","nightLightingRestored","stationAlarmRestored","signalLabComplete","logicTransferComplete","mechanicalWorkshopComplete","oldComputerRestored","sensorAutomationTested","inputDataComplete","fieldCampBuilt","rootWardenDefeated"].includes(flag)).forEach(flag=>storyFlags.add(flag));
    else{if(savedQuests>=1)storyFlags.add("anaGreeting");if(savedQuests>=2)storyFlags.add("betoAnalogy")}
    day=Number.isFinite(data.day)?((data.day%1440)+1440)%1440:8*60;
    sequenceMistakes=Number.isInteger(data.sequenceMistakes)?Math.max(0,data.sequenceMistakes):0;
    programRuns=Number.isInteger(data.programRuns)?Math.max(0,data.programRuns):0;
    programChallengeDone=typeof data.programChallengeDone==="boolean"?data.programChallengeDone:(data.schemaVersion===1&&savedQuests>=3);
    programChallengeStage=Number.isInteger(data.programChallengeStage)?Math.max(1,Math.min(3,data.programChallengeStage)):(programChallengeDone?3:1);
    lastProgramOutput=Array.isArray(data.lastProgramOutput)?data.lastProgramOutput.filter(x=>typeof x==="string").slice(0,10):[];
    variableStage=Number.isInteger(data.variableStage)?Math.max(1,Math.min(4,data.variableStage)):1;
    variableDone=!!data.variableDone;variableRuns=Number.isInteger(data.variableRuns)?Math.max(0,data.variableRuns):0;variableMistakes=Number.isInteger(data.variableMistakes)?Math.max(0,data.variableMistakes):0;
    if(programChallengeStage>=2||programChallengeDone)storyFlags.add("relayPowered");
    if(programChallengeStage>=3||programChallengeDone)storyFlags.add("lighthouseLit");
    if(programChallengeDone)storyFlags.add("eastGateOpen");
    if(variableStage>=2||variableDone)storyFlags.add("memoryCell2");
    if(variableStage>=3||variableDone)storyFlags.add("memoryCell5");
    if(variableStage>=4||variableDone)storyFlags.add("memoryCell7");
    if(variableDone){storyFlags.add("memoryCoreRestored");if(data.schemaVersion<4)bloomMemoryPlots(7)}
    lastVariableMemory=data.lastVariableMemory&&typeof data.lastVariableMemory==="object"?data.lastVariableMemory:{};
    lastVariableTrace=Array.isArray(data.lastVariableTrace)?data.lastVariableTrace.slice(0,100):[];
    lastVariableOutput=Array.isArray(data.lastVariableOutput)?data.lastVariableOutput.filter(x=>typeof x==="string").slice(0,20):[];
    worldRestored=!!data.worldRestored;pendingExtensions=data.extensions&&typeof data.extensions==="object"?data.extensions:{};extensionSystems.forEach((system,id)=>{if(pendingExtensions[id]&&system.load)system.load(pendingExtensions[id])});concepts.clear();if(Array.isArray(data.concepts))data.concepts.filter(key=>["algorithm","source","program","studio"].includes(key)).forEach(key=>concepts.add(key));
    // Compatibilidade: versões antigas avançavam 3/4 e 4/4 juntas ao concluir o programa.
    quests=variableDone?4:programChallengeDone?3:storyFlags.has("betoAnalogy")?2:storyFlags.has("anaGreeting")?1:0;
    const status=document.getElementById("saveState");if(status)status.textContent="PROGRESSO RECUPERADO";
    log("Progresso recuperado e reconciliado ("+new Date(data.savedAt||Date.now()).toLocaleString()+") · campanha "+quests+"/4");
    return true;
  }catch(err){const status=document.getElementById("saveState");if(status)status.textContent="SALVAMENTO INVÁLIDO";log("Não foi possível recuperar o progresso: "+err.message);return false}
}function updateHUD(){
 const worldStatus=[storyFlags.has("relayPowered")?"Transmissor: ligado":"Transmissor: sem energia",storyFlags.has("lighthouseLit")?"Farol: iluminado":"Farol: apagado",storyFlags.has("eastGateOpen")?"Região oriental: acessível":"Região oriental: isolada",storyFlags.has("memoryCell2")?"Irrigação: 2 canteiros":storyFlags.has("memoryCell5")?"Irrigação: 5 canteiros":storyFlags.has("memoryCell7")?"Irrigação: 7 canteiros":"Irrigação: sem controle",storyFlags.has("memoryCoreRestored")?"Memória do Vale: restaurada":"Memória do Vale: incompleta","Arquivo do Vale: "+concepts.size+"/4 registros",storyFlags.has("signalLabComplete")?"Sinais: quatro máquinas reparadas":"Sinais: "+[storyFlags.has("signalLampFixed"),storyFlags.has("sluiceRepaired"),storyFlags.has("nightLightingRestored"),storyFlags.has("stationAlarmRestored")].filter(Boolean).length+"/4 máquinas reparadas",storyFlags.has("sluiceRepaired")?"Comporta: liberada":"Comporta: travada",storyFlags.has("nightLightingRestored")?(day<360||day>=1140?"Iluminação: acesa":"Iluminação: em espera"):"Iluminação: manual",storyFlags.has("stationAlarmRestored")?"Alarme: armado":"Alarme: inativo",storyFlags.has("logicTransferComplete")?"Portugol: cinco regras traduzidas":"Portugol: tradução pendente",storyFlags.has("mechanicalWorkshopComplete")?"Oficina: placa de ferro produzida":"Oficina: transmissão pendente",storyFlags.has("oldComputerRestored")?"Computador: registro 7 recuperado":"Computador: aguardando reparo",storyFlags.has("sensorAutomationTested")?"Sensores: automações testadas":"Sensores: teste pendente",storyFlags.has("inputDataComplete")?"Entrada de dados: registro recebido":"Entrada de dados: pendente"];
 const worldText=document.getElementById("worldStateText"),worldCount=document.getElementById("worldStateCount");if(worldText)worldText.textContent=worldStatus.join("\n");if(worldCount)worldCount.textContent=[storyFlags.has("relayPowered"),storyFlags.has("lighthouseLit"),storyFlags.has("eastGateOpen"),storyFlags.has("memoryCell2"),storyFlags.has("memoryCoreRestored")].filter(Boolean).length+"/5";
 const q=[
  ["Uma língua para o mundo","Converse com Ana. Descubra como uma conversa começa e qual estrutura torna a comunicação reconhecível."],
  ["O esqueleto da conversa","A estrutura foi identificada. Encontre Beto e explique o que permanece quando as palavras mudam de idioma."],
  ["O manual de calibração perdido","Recupere os quatro registros do Arquivo do Vale. Beto precisa do manual para operar a estação."],
  ["A memória esquecida","O transmissor voltou a funcionar. Restaure o Núcleo de Memória usando variáveis."],
  ["O vale recuperou a memória","Campanha principal concluída. A estação executa instruções e consegue guardar informações."]
 ];
 const n=Math.max(0,Math.min(4,quests));let detail=q[n][1];
 if(n===2){if(concepts.size<4)detail+=" Registros recuperados: "+concepts.size+"/4. Sem o manual, a bancada permanece bloqueada.";else if(!storyFlags.has("archiveDelivered"))detail+=" Manual recuperado: volte a Beto para liberar a bancada.";else detail+=" Oficina de programação: "+(programChallengeDone?3:programChallengeStage)+"/3.";}
 if(n===3)detail+=" Etapa do núcleo: "+(variableDone?4:variableStage)+"/4.";
 document.getElementById("questCount").textContent=quests+"/4";
 document.getElementById("questTitle").textContent=q[n][0];
 document.getElementById("questText").textContent=detail;
 document.getElementById("questBar").style.width=(quests/4*100)+"%";
 document.getElementById("objective").textContent="OBJETIVO: "+detail;
 document.getElementById("conceptCount").textContent=concepts.size+"/4";
 document.getElementById("conceptList").innerHTML=[["algorithm","Algoritmo"],["source","Código-fonte"],["program","Programa"],["studio","Portugol Studio"]].map(([key,label])=>'<span class="concept-chip '+(concepts.has(key)?"found":"")+'">'+(concepts.has(key)?"✓ ":"◇ ")+label+'</span>').join("");
 document.getElementById("inventory").innerHTML=Array.from(inventory.entries()).map(([k,v])=>'<div class="slot" title="'+itemData[k][1]+'">'+itemData[k][0]+'<small>'+v+'</small></div>').join("")||'<div class="slot empty">·</div>'.repeat(4);
 runExtensionHooks("hud");
}function addItem(k,n=1){inventory.set(k,(inventory.get(k)||0)+n);updateHUD();saveGame(true);toast("COLETADO: "+itemData[k][1]);log("Inventário +"+n+" "+itemData[k][1])}
function completeQuest(n){if(quests<n){quests=n;updateHUD();saveGame(true);log("Objetivo concluído: etapa "+n);toast("MISSÃO ATUALIZADA")}}
function nearest(){let list=npc.filter(e=>e.id!=="memoria"||programChallengeDone).map(e=>({...e,d:Math.hypot(e.x-player.x,e.y-player.y)})).filter(e=>e.d<65).sort((a,b)=>a.d-b.d);return list[0]}
function openDialog(who,title,txt,choices){activeDialog=true;document.getElementById("dialogWho").textContent=who;document.getElementById("dialogTitle").textContent=title;document.getElementById("dialogText").textContent=txt;const box=document.getElementById("dialogChoices");box.replaceChildren();choices.forEach(c=>{const b=document.createElement("button");b.textContent=c.label;b.onclick=()=>{closeDialog();c.run()};box.appendChild(b)});document.getElementById("dialog").classList.remove("hidden")}
function closeDialog(){activeDialog=false;document.getElementById("dialog").classList.add("hidden")}
function worldPaused(){return !!activeDialog||debugOpen||!!document.querySelector(".modal:not(.hidden)")}
function ensureWorldProp(x,y,k){if(!props.some(p=>p.x===x&&p.y===y))props.push({x,y,k})}
function applyWorldState(){if(storyFlags.has("lighthouseLit"))for(let x=38;x<=42;x++)world[11][x]="path";if(storyFlags.has("eastGateOpen")){for(let y=8;y<=14;y++)for(let x=43;x<=46;x++)world[y][x]=(y===8||y===14||x===46)?"sand":"grass";for(let x=38;x<=43;x++)world[11][x]="path";ensureWorldProp(46,8,"tree");ensureWorldProp(46,14,"rock");ensureWorldProp(43,8,"tree");if(!npc.some(e=>e.id==="lia"))npc.push({id:"lia",x:45*T+16,y:12*T+16,name:"LIA · CARTÓGRAFA",kind:"npc"})}}
function bloomMemoryPlots(count){const plots=[[44,9],[45,9],[44,10],[45,10],[44,13],[45,13],[43,13]];let grown=0;plots.slice(0,count).forEach(([x,y])=>{if(world[y]?.[x]==="grass"){world[y][x]="flower";grown++}});return grown}
function applyProgramMilestone(stage){if(stage===1){storyFlags.add("relayPowered");log("O código reacendeu o transmissor: a máquina ganhou luz e o sinal voltou a atravessar a estação.");toast("TRANSMISSOR LIGADO · A ESTAÇÃO RESPONDE")}if(stage===2){storyFlags.add("lighthouseLit");applyWorldState();log("A correção da estrutura restaurou o farol. A ponte de sinal surgiu sobre a água; três lanternas guiam o caminho.");toast("FAROL ACESO · PONTE DE SINAL ABERTA")}if(stage===3){storyFlags.add("eastGateOpen");applyWorldState();log("A sequência de mensagens abriu o portão oriental. Uma margem antes submersa voltou a existir; Lia chegou para mapear o lugar.");toast("PORTÃO ABERTO · NOVA REGIÃO DESCOBERTA")}updateHUD();saveGame(true)}
function applyMemoryMilestone(stage){const count=[2,5,7,7][stage-1],flag=["memoryCell2","memoryCell5","memoryCell7","memoryCoreRestored"][stage-1];if(stage<4){storyFlags.add(flag);const grown=bloomMemoryPlots(count);log("A memória guardou "+count+" unidades de energia: "+grown+" canteiros responderam à irrigação.");toast("MEMÓRIA "+count+" · "+grown+" CANTEIROS ATIVADOS")}else{storyFlags.add("memoryCoreRestored");log("O núcleo aprendeu a guardar números, textos, estados lógicos e caracteres. A comunidade agora pode registrar seu próprio território.");toast("NÚCLEO RESTAURADO · O VALE LEMBRA")}applyWorldState();updateHUD();saveGame(true)}
function restoreWorld(){worldRestored=true;let changed=0,existing=0;for(let y=13;y<=18;y++)for(let x=28;x<=35;x++){if((x+y)%2!==0)continue;if(world[y][x]==="grass"){world[y][x]="flower";changed++}else if(world[y][x]==="flower")existing++}const total=changed+existing;log("A estação foi restaurada; "+changed+" flores novas, "+existing+" já existentes e "+total+" flores no canteiro da oficina.");saveGame(true);toast(total>0?"O VALE VOLTOU A FLORESCER":"ESTAÇÃO RESTAURADA")}
function workshopStarter(stage){
 if(stage===1)return 'programa\n{\n    funcao inicio()\n    {\n        \n    }\n}';
 if(stage===2)return 'programa\n{\n    funcao inicio()\n    {\n        escreva("FAROL ATIVO")\n    }';
 return 'programa\n{\n    funcao inicio()\n    {\n        escreva("PORTAO ABERTO")\n        escreva("SIGA A LUZ")\n        \n    }\n}';
}
function openProgrammingWorkshop(){
 const stage=programChallengeDone?3:programChallengeStage;
 const task=[
  {title:"1 · Reacender o transmissor",brief:'A estação está sem energia. Insira escreva("SINAL RESTABELECIDO") dentro da função inicio(). Ao executar, o núcleo do transmissor voltará a brilhar.'},
  {title:"2 · Acender o farol",brief:"O farol recebeu um código quase pronto, mas falta uma chave de fechamento. Corrija a estrutura: o farol iluminará a água e revelará uma ponte de sinal."},
  {title:"3 · Abrir a margem oriental",brief:'Adicione escreva("VALE SEGURO") depois das duas mensagens existentes. A sequência completa abrirá o portão e revelará uma nova região.'}
 ][stage-1];
 document.getElementById("studioStage").textContent=programChallengeDone?"OFICINA CONCLUÍDA":"ETAPA "+stage+"/3";
 document.getElementById("studioTitle").textContent=programChallengeDone?"A estação está operando":task.title;
 document.getElementById("studioBrief").textContent=programChallengeDone?"Você recuperou o transmissor, corrigiu o código e enviou a mensagem completa.":task.brief;
 document.getElementById("studioCode").value=programChallengeDone?workshopStarter(3).replace("        \n",'        escreva("VALE SEGURO")\n'):workshopStarter(stage);
 document.getElementById("studioOutput").textContent="Aguardando execução...";
 document.getElementById("studioFeedback").textContent="";
 document.getElementById("studioModal").classList.remove("hidden");
 log("Oficina de programação aberta · etapa "+stage+"/3");
}
function workshopHint(){
 const stage=programChallengeDone?3:programChallengeStage;
 const hints=[
  'Pista: a instrução deve ficar entre as chaves de funcao inicio(). Use escreva("SINAL RESTABELECIDO") com aspas duplas e parênteses.',
  "Pista: há dois blocos abertos: programa e funcao inicio(). Cada um precisa de sua própria chave }.",
  'Pista: adicione uma terceira chamada escreva("VALE SEGURO") antes da chave que fecha a função.'
 ];
 document.getElementById("studioFeedback").textContent=hints[stage-1];
}
function validateWorkshopCode(source){
 const lines=source.split(/\r?\n/);
 const fail=(line,message)=>({ok:false,line,message});
 const clean=source.replace(/"(?:\\.|[^"\\])*"/g,'""');
 const p=lines.findIndex(x=>x.trim()==="programa");
 const f=lines.findIndex(x=>/^\s*funcao\s+inicio\s*\(\s*\)\s*$/.test(x));
 if(p<0)return fail(1,"Não encontrei programa. Essa palavra inicia a estrutura principal.");
 if(f<0)return fail(1,"A função principal precisa estar escrita como funcao inicio(). Confira os parênteses.");
 if(f<=p)return fail(f+1,"funcao inicio() precisa estar dentro do bloco programa.");
 const opens=(clean.match(/\{/g)||[]).length,closes=(clean.match(/\}/g)||[]).length;
 if(opens!==closes)return fail(lines.length,opens>closes?"Falta uma chave } para fechar um bloco. Compare os dois blocos abertos.":"Há uma chave } sobrando.");
 const po=(clean.match(/\(/g)||[]).length,pc=(clean.match(/\)/g)||[]).length;
 if(po!==pc)return fail(f+1,"Um parêntese foi aberto e não foi fechado. Confira escreva(...).");
 if(!/programa\s*\{/.test(source)||!/funcao\s+inicio\s*\(\s*\)\s*\{/.test(source))return fail(f+1,"A estrutura exige programa { e, dentro dele, funcao inicio() {.");
 if(/\bleia\s*\(/.test(source))return fail(lines.findIndex(x=>/\bleia\s*\(/.test(x))+1,"leia() recebe dados. Nesta missão precisamos enviar mensagens com escreva().");
 const output=[];
 const functionStart=source.indexOf("{",source.indexOf("funcao"));
 const functionEnd=source.indexOf("}",functionStart);
 for(let i=0;i<lines.length;i++){
  if(/\bescreva\b/.test(lines[i])){
   const lineStart=lines.slice(0,i).reduce((n,line)=>n+line.length+1,0);
   if(lineStart<=functionStart||lineStart>=functionEnd)return fail(i+1,"A instrução escreva() precisa ficar dentro das chaves de funcao inicio().");
   const m=lines[i].match(/^\s*escreva\s*\(\s*"((?:\\.|[^"\\])*)"\s*\)\s*$/);
   if(!m)return fail(i+1,'Instrução incompleta. Use escreva("mensagem") com aspas duplas e parênteses fechados.');
   output.push(m[1].replace(/\\"/g,'"').replace(/\\n/g,"\n"));
  }
 }
 if(!output.length)return fail(f+1,"A estrutura existe, mas não há instrução escreva() para executar.");
 return {ok:true,output};
}
function runWorkshop(){
 const source=document.getElementById("studioCode").value;
 programRuns++;
 const result=validateWorkshopCode(source);
 if(!result.ok){
  sequenceMistakes++;saveGame(true);
  document.getElementById("studioOutput").textContent="ERRO DE SINTAXE · linha "+result.line;
  document.getElementById("studioFeedback").textContent=result.message;
  log("Depuração · linha "+result.line+": "+result.message);
  return;
 }
 const stage=programChallengeDone?3:programChallengeStage;
 const expected=[["SINAL RESTABELECIDO"],["FAROL ATIVO"],["PORTAO ABERTO","SIGA A LUZ","VALE SEGURO"]][stage-1];
 document.getElementById("studioOutput").textContent=result.output.join("\n");
 if(JSON.stringify(result.output)!==JSON.stringify(expected)){
  sequenceMistakes++;saveGame(true);
  document.getElementById("studioFeedback").textContent=stage===1?"O código executou, mas a estação espera exatamente SINAL RESTABELECIDO.":stage===2?"O código executou, mas o farol espera FAROL ATIVO.":"A ordem esperada é PORTAO ABERTO, SIGA A LUZ e VALE SEGURO.";
  log("Saída diferente do objetivo · etapa "+stage);
  return;
 }
 lastProgramOutput=result.output.slice();applyProgramMilestone(stage);
 if(stage<3){
  programChallengeStage=stage+1;saveGame(true);updateHUD();
  document.getElementById("studioStage").textContent="ETAPA "+programChallengeStage+"/3";
  document.getElementById("studioTitle").textContent=programChallengeStage===2?"2 · Encontrar a falha no farol":"3 · Enviar a mensagem completa";
  document.getElementById("studioBrief").textContent=programChallengeStage===2?"O farol recebeu um código quase pronto, mas o programa não inicia. Existe uma chave de fechamento ausente. Corrija a estrutura sem remover a mensagem.":'Adicione escreva("VALE SEGURO") depois das duas mensagens existentes. Preserve a ordem.';
  document.getElementById("studioCode").value=workshopStarter(programChallengeStage);
  document.getElementById("studioOutput").textContent="Saída confirmada. Próximo trecho carregado.";
  document.getElementById("studioFeedback").textContent=stage===1?"EXECUÇÃO CORRETA. O transmissor acendeu no mundo; a próxima tarefa foi liberada.":"EXECUÇÃO CORRETA. O farol iluminou a água e revelou a ponte; a última tarefa foi liberada.";
  log("Etapa "+stage+" concluída na oficina");
  return;
 }
 if(!programChallengeDone){
  programChallengeDone=true;saveGame(true);
  document.getElementById("studioStage").textContent="OFICINA CONCLUÍDA";
  document.getElementById("studioTitle").textContent="A estação voltou a falar";
  document.getElementById("studioBrief").textContent="As três transmissões foram executadas. O transmissor acendeu, o farol revelou a ponte e o portão oriental abriu uma nova região. O código alterou o território de forma permanente.";
  document.getElementById("studioFeedback").textContent="MISSÃO CONCLUÍDA. O código produziu a saída esperada.";
  completeQuest(3);restoreWorld();addItem("badge");
  log("Oficina concluída: programa escrito, executado e depurado");
 }else{
  document.getElementById("studioFeedback").textContent="Execução correta. A estação continua operando.";
 }
}
function resetWorkshop(){
 const stage=programChallengeDone?3:programChallengeStage;
 document.getElementById("studioCode").value=workshopStarter(stage);
 document.getElementById("studioOutput").textContent="Aguardando execução...";
 document.getElementById("studioFeedback").textContent="Código reiniciado para esta etapa.";
}

function variableStarter(stage){
 const templates=[
  'programa\n{\n funcao inicio()\n {\n  \n }\n}',
  'programa\n{\n funcao inicio()\n {\n  inteiro energia\n  energia = 2\n  \n  \n }\n}',
  'programa\n{\n funcao inicio()\n {\n  inteiro energia\n  energia = 3\n  \n  \n }\n}',
  'programa\n{\n funcao inicio()\n {\n  real peso\n  cadeia setor\n  logico aberta\n  caracter simbolo\n  \n  \n  \n  \n  \n  \n  \n  \n }\n}'
 ];
 return templates[Math.max(0,Math.min(3,stage-1))];
}function variableTask(stage){return [
 {title:"1 · Duas células de energia",brief:"Declare inteiro energia, atribua 2 e mostre o valor. Duas células do jardim oriental serão ativadas."},
 {title:"2 · Atualizar a irrigação",brief:"A variável já guarda 2. Atribua 5 ao mesmo nome e exiba o novo valor. O sistema passará a irrigar cinco canteiros."},
 {title:"3 · Expandir o jardim",brief:"A energia começa em 3 e recebe mais 2. Faça energia = energia + 2. Sete canteiros responderão à operação."},
 {title:"4 · Ensinar o Vale a lembrar",brief:"Guarde 68.5 em real, Farol em cadeia, verdadeiro em logico e A em caracter. Esses dados restaurarão a memória da comunidade."}
 ][stage-1]}
function variableFail(line,message,trace=[],memory={},output=[]){return {ok:false,line,message,trace,memory,output}}
function variableValue(expr,memory,line){
 expr=expr.trim();let m;
 if(/^\d+(?:\.\d+)?$/.test(expr))return Number(expr);
 if((m=expr.match(/^"((?:\\.|[^"\\])*)"$/)))return m[1].replace(/\\"/g,'"').replace(/\\n/g,"\n");
 if((m=expr.match(/^'((?:\\.|[^'\\])*)'$/))){if(Array.from(m[1]).length!==1)throw {line,message:"caracter guarda somente um caractere."};return m[1]}
 if(expr==="verdadeiro")return true;if(expr==="falso")return false;
 if((m=expr.match(/^([A-Za-z_]\w*)\s*([+-])\s*(\d+(?:\.\d+)?)$/))){const v=memory[m[1]];if(!v)throw {line,message:"A variável "+m[1]+" não foi declarada."};if(!v.initialized)throw {line,message:"A variável "+m[1]+" ainda não recebeu valor."};if(typeof v.value!=="number")throw {line,message:"A operação exige uma variável numérica."};return v.value+(m[2]==="+"?1:-1)*Number(m[3])}
 if(/^[A-Za-z_]\w*$/.test(expr)){const v=memory[expr];if(!v)throw {line,message:"A variável "+expr+" não foi declarada."};if(!v.initialized)throw {line,message:"A variável "+expr+" ainda não recebeu valor."};return v.value}
 throw {line,message:"Expressão não reconhecida. Use um valor, uma variável ou uma operação simples como energia + 2."}
}
function runVariableProgram(source){
 const lines=source.split(/\r?\n/),clean=source.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,"''"),opens=(clean.match(/\{/g)||[]).length,closes=(clean.match(/\}/g)||[]).length;
 if(!/^\s*programa\s*$/m.test(source))return variableFail(1,"O programa precisa começar com programa.");
 if(!/funcao\s+inicio\s*\(\s*\)/.test(source))return variableFail(1,"Não encontrei funcao inicio().");
 if(opens!==2||closes!==2)return variableFail(lines.length,opens>closes?"Falta uma chave } para fechar um bloco.":"A estrutura deve ter dois blocos corretamente fechados.");
 const memory={},trace=[],output=[];
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line||line==="programa"||/^funcao\s+inicio\s*\(\s*\)$/.test(line)||line==="{"||line==="}")continue;
  const n=i+1;let m=line.match(/^(inteiro|real|logico|caracter|cadeia)\s+([A-Za-z_]\w*)$/);
  if(m){if(memory[m[2]])return variableFail(n,"A variável "+m[2]+" já foi declarada.",trace,memory,output);memory[m[2]]={type:m[1],value:null,initialized:false};}
  else if((m=line.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/))){const name=m[1],v=memory[name];if(!v)return variableFail(n,"A variável "+name+" não foi declarada.",trace,memory,output);let value;try{value=variableValue(m[2],memory,n)}catch(e){return variableFail(e.line||n,e.message,trace,memory,output)}const ok=v.type==="inteiro"?Number.isInteger(value):v.type==="real"?typeof value==="number":v.type==="logico"?typeof value==="boolean":v.type==="cadeia"?typeof value==="string":v.type==="caracter"?typeof value==="string"&&Array.from(value).length===1:false;if(!ok)return variableFail(n,"Tipo incompatível: "+name+" foi declarada como "+v.type+".",trace,memory,output);v.value=value;v.initialized=true;}
  else if((m=line.match(/^escreva\s*\(\s*([A-Za-z_]\w*)\s*\)$/))){const v=memory[m[1]];if(!v)return variableFail(n,"A variável "+m[1]+" não foi declarada.",trace,memory,output);if(!v.initialized)return variableFail(n,"A variável "+m[1]+" ainda não recebeu valor.",trace,memory,output);output.push(typeof v.value==="boolean"?(v.value?"verdadeiro":"falso"):String(v.value));}
  else return variableFail(n,"Instrução não reconhecida. Use declaração, atribuição ou escreva(variavel).",trace,memory,output);
  trace.push({line:n,code:line,event:m&&m[1]&&/^(inteiro|real|logico|caracter|cadeia)$/.test(m[1])?"declaração":line.startsWith("escreva")?"saída":"atribuição",memory:JSON.parse(JSON.stringify(memory)),output:output.slice()});
 }
 return {ok:true,memory,trace,output};
}
function openVariableWorkshop(){
 const stage=variableDone?4:variableStage,task=variableTask(stage);
 document.getElementById("variableStage").textContent=variableDone?"NÚCLEO RESTAURADO":"ETAPA "+stage+"/4";
 document.getElementById("variableTitle").textContent=variableDone?"A memória do Vale está ativa":task.title;
 document.getElementById("variableBrief").textContent=variableDone?"O núcleo voltou a armazenar informações. O programa final continua disponível para revisão.":task.brief;
 document.getElementById("variableCode").value=variableStarter(stage);variableHintLevel=0;document.getElementById("variableOutput").textContent="Aguardando execução...";document.getElementById("variableFeedback").textContent="";renderVariableMemory({});renderVariableTrace([]);document.getElementById("variableModal").classList.remove("hidden");log("Oficina de variáveis aberta · etapa "+stage+"/4");
}
function renderVariableMemory(memory){const el=document.getElementById("variableMemory"),entries=Object.entries(memory||{});el.innerHTML=entries.length?entries.map(([name,v])=>'<div class="memory-row"><div><b>'+esc(name)+'</b><small>'+esc(v.type)+'</small></div><strong>'+esc(v.initialized?(typeof v.value==="boolean"?(v.value?"verdadeiro":"falso"):String(v.value)):"não inicializada")+'</strong></div>').join(""):'<div class="memory-empty">Nenhuma variável registrada.</div>'}
function renderVariableTrace(trace){const el=document.getElementById("variableTrace");el.innerHTML=trace.length?trace.slice(-12).map(t=>'<div class="trace-row"><small>LINHA '+t.line+' · '+esc(t.event)+'</small><code>'+esc(t.code)+'</code><span>'+esc(Object.entries(t.memory).map(([k,v])=>k+" = "+(v.initialized?String(v.value):"—")).join(" | "))+'</span></div>').join(""):'<div class="memory-empty">O passo a passo aparecerá aqui.</div>'}
function variableHint(){
 const s=variableDone?4:variableStage;
 const hints=[
  ["Comece identificando o tipo de dado e o nome que a estação precisa guardar.","A variável precisa ser declarada, receber um valor e depois ser exibida. Use as três instruções nessa ordem: inteiro, atribuição e escreva."],
  ["A variável energia já existe e guarda 2. Não declare outra com o mesmo nome.","Atribua um novo valor à variável existente e depois exiba energia. A nova atribuição substitui o conteúdo anterior."],
  ["A expressão deve usar o conteúdo atual de energia, não um número inventado no lugar dele.","Use uma atribuição em que energia apareça dos dois lados: o valor atual mais 2. Depois mostre o resultado."],
  ["Associe cada informação ao tipo adequado: decimal, texto, verdadeiro/falso e um único caractere.","Depois das declarações, atribua os quatro valores e use escreva() na ordem solicitada. Caracter usa aspas simples."]
 ][s-1];
 const level=Math.min(variableHintLevel,hints.length-1);
 document.getElementById("variableFeedback").textContent="PISTA "+(level+1)+"/"+hints.length+" · "+hints[level];
 variableHintLevel=Math.min(variableHintLevel+1,hints.length-1);
}function runVariableWorkshop(){
 const result=runVariableProgram(document.getElementById("variableCode").value);variableRuns++;renderVariableMemory(result.memory);renderVariableTrace(result.trace);
 document.getElementById("variableOutput").textContent=result.output.length?result.output.join("\n"):result.ok?"(sem saída)":"ERRO NA LINHA "+result.line;
 if(!result.ok){variableMistakes++;document.getElementById("variableFeedback").textContent="LINHA "+result.line+" · "+result.message;log("Variáveis · "+result.message);saveGame(true);return}
 const s=variableDone?4:variableStage;
 const expected=[["2"],["5"],["5"],["68.5","Farol","verdadeiro","A"]][s-1];
 const assignments=result.trace.filter(t=>t.event==="atribuição").map(t=>t.code.replace(/\s+/g," ").trim());
 const energy=result.memory.energia;
 let demonstrated=false;
 if(s===1)demonstrated=energy?.type==="inteiro"&&energy.initialized&&energy.value===2&&assignments.includes("energia = 2");
 if(s===2){const values=result.trace.filter(t=>t.event==="atribuição"&&/^energia\s*=/.test(t.code)).map(t=>t.memory.energia?.value);demonstrated=energy?.type==="inteiro"&&energy.value===5&&values.length===2&&values[0]===2&&values[1]===5}
 if(s===3){const steps=result.trace.filter(t=>t.event==="atribuição"&&/^energia\s*=/.test(t.code));demonstrated=energy?.type==="inteiro"&&energy.value===5&&steps.length===2&&steps[0].memory.energia?.value===3&&steps[1].code.replace(/\s+/g," ").trim()==="energia = energia + 2"&&steps[1].memory.energia?.value===5}
 const types=s===4&&result.memory.peso?.type==="real"&&result.memory.peso.value===68.5&&result.memory.setor?.type==="cadeia"&&result.memory.setor.value==="Farol"&&result.memory.aberta?.type==="logico"&&result.memory.aberta.value===true&&result.memory.simbolo?.type==="caracter"&&result.memory.simbolo.value==="A";
 if(JSON.stringify(result.output)!==JSON.stringify(expected)||!(s===4?types:demonstrated)){variableMistakes++;document.getElementById("variableFeedback").textContent="A execução ocorreu, mas os valores ou tipos não correspondem ao objetivo. Confira a memória e a ordem das saídas.";log("Variáveis · objetivo não atingido na etapa "+s);saveGame(true);return}
 lastVariableMemory=JSON.parse(JSON.stringify(result.memory));lastVariableTrace=result.trace.slice(-100);lastVariableOutput=result.output.slice();applyMemoryMilestone(s);log("Desafio de variáveis concluído · etapa "+s);
 if(s<4){
  variableStage=s+1;saveGame(true);updateHUD();
  document.getElementById("variableStage").textContent="ETAPA "+variableStage+"/4";
  document.getElementById("variableTitle").textContent=variableTask(variableStage).title;
  document.getElementById("variableBrief").textContent=variableTask(variableStage).brief;
  document.getElementById("variableCode").value=variableStarter(variableStage);variableHintLevel=0;
  document.getElementById("variableFeedback").textContent="Execução correta. A memória registrou a etapa; novo desafio liberado.";
  return;
 }
 if(!variableDone){
  variableDone=true;completeQuest(4);
  document.getElementById("variableStage").textContent="NÚCLEO RESTAURADO";
  document.getElementById("variableTitle").textContent="A memória do Vale está ativa";
  document.getElementById("variableBrief").textContent="Você declarou variáveis, substituiu valores, usou o valor anterior numa operação e escolheu tipos adequados.";
  document.getElementById("variableFeedback").textContent="MISSÃO CONCLUÍDA · o núcleo voltou a armazenar informações.";
  for(let y=16;y<=19;y++)for(let x=32;x<=36;x++)if(world[y][x]==="grass")world[y][x]="flower";
  addItem("badge");saveGame(true);toast("NÚCLEO DE MEMÓRIA RESTAURADO");
 }
}function resetVariableWorkshop(){document.getElementById("variableCode").value=variableStarter(variableDone?4:variableStage);variableHintLevel=0;document.getElementById("variableOutput").textContent="Aguardando execução...";document.getElementById("variableFeedback").textContent="Código reiniciado para esta etapa.";renderVariableMemory({});renderVariableTrace([])}

function openBetoWorkshop(){
  if(concepts.size<4){
    openDialog("BETO // MANUAL DE CALIBRAÇÃO","Não ligue a estação ainda",
      "O transmissor está instável. A sequência errada pode sobrecarregar o circuito e apagar o pouco sinal que resta. O manual de calibração foi dividido em quatro registros no Arquivo do Vale. Recupere-os para descobrir como a estação pensa, recebe instruções e executa tarefas.",
      [{label:"Investigar o Arquivo do Vale",run:openConceptArchive},{label:"Deixar para depois",run:()=>toast("A bancada continua bloqueada até o manual ser recuperado.")}]);
    return;
  }
  if(!storyFlags.has("archiveDelivered")){
    if(!inventory.has("calibration_key"))addItem("calibration_key");
    storyFlags.add("archiveDelivered");saveGame(true);updateHUD();
    openDialog("BETO // CHAVE RECEBIDA","A bancada está liberada",
      "Você recuperou o manual e trouxe a chave de calibração. Agora consigo ajustar o transmissor sem arriscar queimar o circuito. A bancada está ativa. O próximo passo é escrever e executar o programa.",
      [{label:"Abrir a bancada de programação",run:openProgrammingWorkshop}]);
    return;
  }
  if(storyFlags.has("memoryCoreRestored")&&window.EngineeringWorkshop){
    if(!storyFlags.has("engineeringIntroduced")){
      openDialog("BETO // SINAL SOB A ÁGUA","Uma máquina ainda está chamando",
        "Depois que o Núcleo de Memória voltou a funcionar, comecei a ouvir pulsos vindo da antiga casa das comportas. Não parecem palavras nem mensagens do transmissor. São sinais: às vezes chegam, às vezes desaparecem.\n\nLia encontrou uma construção no mapa, perto do reservatório. Meu avô chamava aquele lugar de Laboratório de Sinais. Antes de tentar reativá-lo, precisamos descobrir como essas máquinas conversam entre si.",
        [{label:"Investigar o Laboratório de Sinais",run:()=>{storyFlags.add("engineeringIntroduced");saveGame(true);window.EngineeringWorkshop.open();}},
         {label:"Voltar à bancada de Portugol",run:openProgrammingWorkshop}]);
    }else{
      openDialog("BETO // OFICINA DE ENGENHARIA","O Vale voltou a transmitir",
        "O núcleo estável revelou uma linguagem anterior às palavras: sinais que controlam portas, alarmes e máquinas. O laboratório registra o que você já descobriu. A bancada de Portugol continua disponível; agora também podemos investigar os circuitos.",
        [{label:"Abrir o Laboratório de Sinais",run:()=>window.EngineeringWorkshop.open()},
         {label:"Revisar a bancada de Portugol",run:openProgrammingWorkshop},
         {label:"Fechar a conversa",run:()=>{}}]);
    }
    return;
  }
  openProgrammingWorkshop();
}
function openConceptArchive(){
  const entries=[
    {label:(concepts.has("algorithm")?"✓ ":"◇ ")+"1 · A sequência perdida",run:()=>openArchivePuzzle("algorithm")},
    {label:(concepts.has("source")?"✓ ":"◇ ")+"2 · A escrita dos antigos",run:()=>openArchivePuzzle("source")},
    {label:(concepts.has("program")?"✓ ":"◇ ")+"3 · A máquina adormecida",run:()=>openArchivePuzzle("program")},
    {label:(concepts.has("studio")?"✓ ":"◇ ")+"4 · O laboratório dos construtores",run:()=>openArchivePuzzle("studio")}
  ];
  openDialog("ARQUIVO DO VALE // RUÍNAS INTERATIVAS","Máquinas aguardam restauração",
    "Quatro mecanismos guardam o manual de calibração do transmissor. Beto não consegue operar a bancada com segurança sem esses registros. Cada mecanismo recuperado aproxima você da chave que libera a oficina. Progresso: "+concepts.size+"/4.",entries);
}
function openArchivePuzzle(key){
  const puzzles={
    algorithm:{
      name:"A SEQUÊNCIA PERDIDA",
      intro:"Um pequeno transportador precisa levar uma caixa até a plataforma. O mecanismo aceita uma instrução por vez. A caixa está no chão; a plataforma está adiante.",
      steps:[
        {task:"O que precisa acontecer primeiro?",options:["Ligar o mecanismo","Pegar a caixa","Entregar a caixa"],correct:1,feedback:"A caixa ainda está no chão. O transportador não pode entregar algo que não pegou."},
        {task:"A caixa já está nas mãos do transportador. Qual é a próxima ação?",options:["Entregar a caixa","Caminhar até a plataforma","Pegar a caixa novamente"],correct:1,feedback:"A plataforma está distante. Primeiro é necessário chegar até ela."},
        {task:"O transportador chegou à plataforma carregando a caixa.",options:["Entregar a caixa","Voltar ao início","Pegar outra caixa"],correct:0,feedback:"A sequência termina ao entregar a caixa no destino."}
      ],
      done:"O mecanismo executou a sequência completa: pegar, deslocar e entregar. A lógica organizada dos passos é um algoritmo."
    },
    source:{
      name:"A ESCRITA DOS ANTIGOS",
      intro:"Uma placa contém a lógica de uma mensagem, mas foi copiada para a linguagem da estação com símbolos faltando. Reconstrua a instrução escrita.",
      steps:[
        {task:"A instrução precisa chamar o comando que mostra uma mensagem. Qual palavra inicia a chamada?",options:["escreva","mensagem","mostrar"],correct:0,feedback:"Nesta linguagem de aprendizagem, o comando apresentado para exibir informações é escreva."},
        {task:"O comando precisa receber o texto. Como o texto literal deve ser delimitado?",options:["Por aspas duplas","Por colchetes","Sem nenhum delimitador"],correct:0,feedback:"O texto literal é colocado entre aspas duplas para ser distinguido do nome de uma variável."},
        {task:"A chamada precisa abrir e fechar seus argumentos. Qual par de símbolos completa a forma?",options:["{ }","( )","[ ]"],correct:1,feedback:"A chamada de escreva utiliza parênteses para envolver o argumento."}
      ],
      done:'A instrução reconstruída é escreva("SINAL RESTABELECIDO"). A lógica foi representada por escrito seguindo palavras e regras de uma linguagem: isso é código-fonte.'
    },
    program:{
      name:"A MÁQUINA ADORMECIDA",
      intro:"A máquina recebeu este pequeno conjunto de instruções: escreva(\"LUZ\") e depois escreva(\"PONTE\"). Ela está pronta para executar. Descubra o comportamento produzido pelo conjunto.",
      steps:[
        {task:"A máquina executa a primeira instrução. O que aparece?",options:["LUZ","PONTE","Nada: a instrução só declara uma variável"],correct:0,feedback:"A primeira chamada de escreva exibe o texto LUZ."},
        {task:"A primeira instrução terminou. O que acontece com a segunda?",options:["É ignorada automaticamente","Exibe PONTE","Apaga LUZ e encerra o computador"],correct:1,feedback:"As instruções são executadas em sequência; a segunda chamada exibe PONTE."},
        {task:"O conjunto foi executado. O que melhor descreve o que a máquina recebeu?",options:["Um conjunto de instruções que realiza uma tarefa","Apenas uma ideia sem implementação","O editor usado para escrever o texto"],correct:0,feedback:"O conjunto implementado de instruções que o computador executa é um programa."}
      ],
      done:"A máquina executou as instruções na ordem e produziu duas saídas. Um programa é um conjunto organizado de instruções implementadas para realizar uma tarefa."
    },
    studio:{
      name:"O LABORATÓRIO DOS CONSTRUTORES",
      intro:"O laboratório possui ferramentas diferentes. Uma ferramenta escreve o código, outra executa e outra ajuda a entender o ambiente. Use cada recurso na situação adequada.",
      steps:[
        {task:"Você precisa criar e editar as instruções. Onde trabalha?",options:["Na área de edição de código","No botão Executar","Na tela de ajuda"],correct:0,feedback:"O editor é a área em que o código-fonte é escrito e alterado."},
        {task:"O código está escrito. Você quer observar o resultado.",options:["Abrir a ajuda","Executar o programa","Apagar o projeto"],correct:1,feedback:"A execução processa as instruções e permite observar o resultado."},
        {task:"Você esqueceu como uma ferramenta funciona. O que consulta?",options:["A saída do programa","A tela de ajuda e documentação","O inventário do jogo"],correct:1,feedback:"A ajuda e a documentação explicam recursos, comandos e funcionamento do ambiente."}
      ],
      done:"Você utilizou editor, execução e ajuda. O Portugol Studio reúne esses recursos em um ambiente de desenvolvimento voltado à aprendizagem."
    }
  };
  const puzzle=puzzles[key];if(!puzzle)return;
  let step=0,errors=0;
  function showStep(note){
    const current=puzzle.steps[step];
    const choices=current.options.map((label,index)=>({label,run:()=>{
      if(index!==current.correct){
        errors++;
        openDialog("MECANISMO NÃO AVANÇOU","Observe o que a máquina precisa",
          current.feedback+"\n\nA tentativa não apagou seu progresso. Analise a situação e escolha novamente.",
          [{label:"Tentar outra vez",run:()=>showStep("")},{label:"Voltar ao arquivo",run:openConceptArchive}]);
        return;
      }
      step++;
      if(step>=puzzle.steps.length){
        concepts.add(key);
        const archiveComplete=concepts.size===4;
        if(archiveComplete){storyFlags.add("archiveRestored");if(!inventory.has("calibration_key"))addItem("calibration_key");}
        updateHUD();saveGame(true);
        log("Mecanismo restaurado no Arquivo do Vale: "+puzzle.name+" · tentativas incorretas: "+errors);
        openDialog(archiveComplete?"MANUAL RECONSTRUÍDO":"MECANISMO RESTAURADO",archiveComplete?"A chave de calibração foi encontrada":"Fragmento recuperado",puzzle.done+"\n\nO arquivo registra esta descoberta. Progresso: "+concepts.size+"/4."+(archiveComplete?"\n\nVocê recebeu a Chave de calibração. Beto está esperando na oficina.":"") ,
          [{label:archiveComplete?"Voltar a Beto":"Investigar outro mecanismo",run:archiveComplete?()=>{closeDialog();openBetoWorkshop();}:openConceptArchive}]);
      }else showStep("");
    }}));
    if(note)choices.unshift({label:"Ler a pista novamente",run:()=>showStep("")});
    openDialog("INVESTIGAÇÃO "+(step+1)+"/"+puzzle.steps.length,puzzle.name,
      puzzle.intro+"\n\n"+current.task+"\n\nTentativas incorretas: "+errors,choices);
  }
  if(concepts.has(key)){
    openDialog("REGISTRO RECUPERADO",puzzle.name,puzzle.done,[{label:"Voltar ao arquivo",run:openConceptArchive}]);
    return;
  }
  showStep("");
}
function interact(){
 const e=nearest();
 if(!e&&runExtensionHooks("interact"))return;
 if(!e){
  const candidates=[];const cx=Math.floor(player.x/T),cy=Math.floor(player.y/T);
  for(let y=Math.max(0,cy-2);y<=Math.min(H-1,cy+2);y++)for(let x=Math.max(0,cx-2);x<=Math.min(W-1,cx+2);x++){
   const d=Math.hypot((x+.5)*T-player.x,(y+.5)*T-player.y);
   if(d<=58&&tileAt(x,y)==="flower")candidates.push({type:"flower",x,y,d});
   const p=propAt(x,y);if(p&&d<=58)candidates.push({type:"prop",prop:p,d});
  }
  candidates.sort((a,b)=>a.d-b.d);const target=candidates[0];
  if(target&&runExtensionHooks("resource",target))return;
  if(!target){toast("Aproxime-se de uma flor, árvore ou pedra.");return}
  if(target.type==="flower"){addItem("leaf");world[target.y][target.x]="grass";log("Flor coletada em "+target.x+","+target.y);saveGame(true)}
  else{const p=target.prop;addItem(p.k==="rock"?"stone":"wood");props.splice(props.indexOf(p),1);log((p.k==="rock"?"Pedra":"Árvore")+" removida do mundo");saveGame(true)}
  return;
 }
 if(e.kind==="npc"&&runExtensionHooks("npcTalk",e.id))return;
 if(e.kind==="npc")runExtensionHooks("npcMet",e.id);
 if(e.id==="lia"){
  if(storyFlags.has("memoryCoreRestored"))openDialog("LIA // CARTÓGRAFA","O Vale voltou a lembrar","Eu registrei o nome deste lugar: Farol. A irrigação funciona, o portão permanece aberto e os moradores já conseguem guardar informações diferentes. O arquivo também precisa ser cuidado: lembrar, testar e revisar impede que o conhecimento se perca.",[{label:"Aprender a mostrar informações",run:()=>window.OutputWorkshop&&window.OutputWorkshop.open()},{label:"Revisar o que aprendi",run:()=>window.LearningNotebook&&window.LearningNotebook.open()},{label:"Examinar o mapa sob o reservatório",run:()=>openDialog("LIA // CARTA HIDRÁULICA","Uma instalação apagada do mapa","Quando o Núcleo de Memória voltou, um trecho antigo apareceu entre os registros cartográficos. Há uma construção junto ao reservatório, ligada por linhas a duas comportas e a pequenas lâmpadas. Não parece uma máquina comum: cada linha termina em um símbolo diferente.\n\nBeto conhece os mecanismos antigos. Acho que ele vai reconhecer o desenho.",[{label:"Vou conversar com Beto",run:()=>toast("Beto reconheceu o símbolo da antiga casa das comportas.")},{label:"Voltar ao mapa",run:()=>{}}])},{label:"Conversar sobre o novo assentamento",run:()=>{if(!interacted.has("lia")){interacted.add("lia");addItem("paper")}toast("Lia começou o mapa permanente do Vale.")}}]);
  else openDialog("LIA // CARTÓGRAFA","Uma margem que voltou a existir","Eu mapeava esta região antes da água subir. O farol abriu o caminho, mas ainda falta ensinar o núcleo a guardar os dados do lugar. Sem memória, ninguém consegue manter a irrigação funcionando.",[{label:"Vou restaurar o núcleo.",run:openVariableWorkshop}]);
  return;
 }
 if(e.id==="memoria"){
  openDialog("NÚCLEO // MEMÓRIA DA ESTAÇÃO","A máquina que esqueceu","A estação voltou a falar, mas ainda não consegue guardar informações. Cada valor desaparece quando chega o próximo. O núcleo precisa aprender a criar espaços identificados, armazenar valores e atualizar sua memória.",[{label:"Reconstruir a memória",run:openVariableWorkshop},{label:"O que é uma variável?",run:()=>openDialog("ANOTAÇÃO DE BETO","Uma caixa com nome","Uma variável é um espaço identificado por um nome, associado a um tipo e a um valor. A declaração cria esse espaço; a atribuição guarda ou substitui o valor.",[{label:"Voltar ao núcleo",run:()=>interact()}])}]);
  return;
 }
 if(e.id==="ana"){
  if(!interacted.has("ana")){interacted.add("ana");saveGame(true);log("Ana encontrada: primeira conversa iniciada");}
  openDialog("ENCONTRO // ANA","A conversa começa antes das palavras","Oi! Sou Ana. Estou tentando ensinar o computador a conversar com as pessoas. Mas ele só entende instruções escritas numa linguagem que conhece. Como você começa uma conversa?",[
   {label:"Cumprimentar — “Bom dia!”",run:()=>{
    if(!storyFlags.has("anaGreeting")){storyFlags.add("anaGreeting");completeQuest(1);addItem("leaf");log("Estrutura de conversa reconhecida: cumprimento, desenvolvimento e despedida");}
    openDialog("ANA","Isso! Uma estrutura reconhecível.","Uma conversa costuma ter começo, desenvolvimento e despedida. A forma pode variar, mas existe uma estrutura geral. Beto está trabalhando numa oficina ao leste. Ele conhece uma forma de traduzir essa estrutura para instruções de computador.",[
     {label:"Entendi. Vou explorar.",run:()=>{
      if(!storyFlags.has("anaFollowup")){storyFlags.add("anaFollowup");addItem("paper");saveGame(true);}
      toast("Beto está trabalhando a leste. A próxima etapa é comparar estrutura e idioma.");
     }}
    ]);
   }},
   {label:"Começar falando sem contexto",run:()=>toast("Ana espera um começo que a outra pessoa reconheça. Observe a função de um cumprimento.")}
  ]);
  return;
 }
 if(e.id==="beto"){
  if(quests<1){toast("Primeiro, identifique com Ana a estrutura de uma conversa.");return}
  if(storyFlags.has("betoAnalogy")){openBetoWorkshop();return}
  openDialog("ENCONTRO // BETO","O construtor de pontes","A estrutura da conversa é parecida mesmo quando o idioma muda. Em português dizemos “Olá” e em inglês “Hi”. A palavra muda; a função de cumprimentar permanece. As linguagens de programação também têm estruturas e particularidades.",[
   {label:"A forma pode permanecer, mesmo com palavras diferentes.",run:()=>{
    if(!storyFlags.has("betoAnalogy")){storyFlags.add("betoAnalogy");completeQuest(2);if(!interacted.has("beto")){interacted.add("beto");addItem("book")}log("Analogia compreendida: função comunicativa e palavras são coisas distintas");}
    openBetoWorkshop();
   }},
   {label:"Toda linguagem tem exatamente as mesmas regras.",run:()=>toast("Não exatamente: linguagens compartilham algumas ideias, mas cada uma tem sintaxe e regras próprias.")},
   {label:"Programar é apenas traduzir palavras do português.",run:()=>toast("Não. É preciso expressar instruções seguindo as regras da linguagem.")}
  ]);
  return;
 }
 openDialog("ARQUIVO // PLACA ANTIGA","O conhecimento não cabe numa placa","A placa revela uma passagem para o antigo arquivo do vale. Há registros sobre a lógica, sua transformação em código e a ferramenta usada para aprender programação.",[
  {label:"Abrir o caderno de conceitos",run:openConceptArchive},
  {label:"Guardar o mapa do arquivo",run:()=>{addItem("paper");log("Arquivo de conceitos localizado")}}
 ]);
}function action(){if(runExtensionHooks("action"))return;const e=nearest();if(e){interact();return}const tx=Math.floor(player.x/T),ty=Math.floor(player.y/T);if(tileAt(tx,ty)==="flower")interact();else toast("Ação sem alvo. Aproxime-se de uma pessoa, placa ou recurso.")}
function drawMap(){mctx.fillStyle="#1b2b27";mctx.fillRect(0,0,560,360);for(let y=0;y<H;y++)for(let x=0;x<W;x++){mctx.fillStyle=colors[tileAt(x,y)]||"#72a96c";mctx.fillRect(x*560/W,y*360/H,560/W+1,360/H+1)}props.forEach(p=>{mctx.fillStyle=p.k==="tree"?"#214a2e":p.k==="berry_bush"?"#d87a88":p.k==="reed_patch"?"#b3bd68":p.k==="fungus_cluster"?"#c28bba":p.k==="copper_vein"?"#d8894d":p.k==="sealed_altar"?"#d5c59b":p.k==="echo_tablet"?"#a9d6d0":p.k==="echo_archive"?"#e4d29b":"#777";mctx.fillRect(p.x*560/W,p.y*360/H,7,7)});npc.forEach(e=>{mctx.fillStyle=e.kind==="npc"?"#f1d77b":"#fff";mctx.fillRect(e.x/T*560/W-2,e.y/T*360/H-2,5,5)});mctx.fillStyle="#fff";mctx.beginPath();mctx.arc(player.x/T*560/W,player.y/T*360/H,5,0,Math.PI*2);mctx.fill()}
function diagnostic(){document.getElementById("debug").classList.toggle("hidden");debugOpen=!document.getElementById("debug").classList.contains("hidden");document.body.classList.toggle("dev-panel-open",debugOpen);if(debugOpen){log("Painel de diagnóstico aberto");refreshDebug()}}
function refreshDebug(){const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value};set("fps",fps);set("frameMs",frameTimeAverage.toFixed(1)+" ms médio");set("coords",Math.round(player.x)+", "+Math.round(player.y));set("tileCoord",Math.floor(player.x/T)+", "+Math.floor(player.y/T));set("velocity",player.speed.toFixed(1)+" px/s");set("collisionMode","ATIVA");set("tileName",tileAt(Math.floor(player.x/T),Math.floor(player.y/T)));set("objectName",lastObject);set("entityCount",1+npc.length+props.length+" (jogador + NPCs + objetos)");set("memoryStat",(W*H*4/1024).toFixed(1)+" KB (estimativa do mapa)");set("nearStat",near.length+props.filter(p=>Math.hypot((p.x+.5)*T-player.x,(p.y+.5)*T-player.y)<65).length);set("collisionStat",collisionsPerSecond+" bloqueios/s ("+collisions+" total · X "+blockedXPerSecond+"/s · Y "+blockedYPerSecond+"/s)");set("regionStat",W+"×"+H+" tiles");set("renderMs",renderTimeAverage.toFixed(2)+" ms médio / "+renderTimeMax.toFixed(2)+" máx.");set("updateMs",updateTimeAverage.toFixed(2)+" ms médio / "+updateTimeMax.toFixed(2)+" máx.");set("framePercentiles","P95 "+frameP95.toFixed(1)+" ms · P99 "+frameP99.toFixed(1)+" ms");set("slowFrames",slowFrames+" >25 ms · "+verySlowFrames+" >50 ms");set("visibleTiles",visibleTiles+" / "+(W*H));set("drawCalls",drawCalls)}
function runStartupDiagnostics(){
 const domIds=["world","mapCanvas","debug","consoleLines","questCount","inventory","studioModal","studioCode","studioRun","variableModal","variableCode","variableRun","variableMemory","variableTrace","engineeringModal","craftModal","craftBtn","modsModal","modsBtn","achievementsModal","achievementsBtn","characterModal","characterBtn","survivalHunger","survivalHungerBar","survivalObjective","echoCluesStatus","echoCluesBtn","survivalCampBtn","survivalEatBtn","survivalCookBtn","survivalBossBar","exportReport","copyReport","testIntegrity","testCollision","testAssets"];
 const checks=[
  {name:"Dimensões do mapa",ok:world.length===H&&world.every(row=>row.length===W)},
  {name:"Tiles válidos",ok:world.every(row=>row.every(tile=>Object.prototype.hasOwnProperty.call(colors,tile)))},
  {name:"Posição do jogador",ok:Number.isFinite(player.x)&&Number.isFinite(player.y)&&player.x>=0&&player.y>=0&&player.x<W*T&&player.y<H*T&&!blockedAtPosition(player.x,player.y)},
  {name:"Posições de NPCs",ok:npc.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&e.x>=0&&e.y>=0&&e.x<W*T&&e.y<H*T)},
  {name:"Objetos do mapa",ok:props.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<W&&p.y<H&&["tree","rock","berry_bush","reed_patch","fungus_cluster","copper_vein","field_journal","sealed_altar","echo_fragment","echo_tablet","echo_archive"].includes(p.k))},
  {name:"Elementos da interface",ok:domIds.every(id=>!!document.getElementById(id))},
  {name:"Contextos Canvas",ok:!!ctx&&!!mctx},
  {name:"Inventário",ok:Array.from(inventory.entries()).every(([key,value])=>!!itemData[key]&&Number.isInteger(value)&&value>0)},
  {name:"Progresso",ok:Number.isInteger(quests)&&quests>=0&&quests<=4&&Number.isInteger(variableStage)&&variableStage>=1&&variableStage<=4},{name:"Consequências do programa coerentes",ok:(!storyFlags.has("lighthouseLit")||storyFlags.has("relayPowered"))&&(!storyFlags.has("eastGateOpen")||storyFlags.has("lighthouseLit"))&&(!storyFlags.has("memoryCoreRestored")||storyFlags.has("memoryCell7"))},{name:"Campanha coerente",ok:(!programChallengeDone||quests>=3)&&(!variableDone||quests===4)&&(!storyFlags.has("betoAnalogy")||storyFlags.has("anaGreeting"))},
  {name:"Amostragem de desempenho",ok:Array.isArray(frameSamples)&&Array.isArray(renderSamples)&&Array.isArray(updateSamples)}
 ];
 recordTest("Diagnóstico automático · inicialização",checks);
 const water=solidAt(T/2,T/2),freeCell=(()=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!solidAt(x*T+16,y*T+16))return {x,y};return null})();
 const collisionChecks=[
  {name:"Água bloqueia movimento",ok:water},
  {name:"Existe terreno transitável",ok:!!freeCell},
  {name:"Hitbox não atravessa água",ok:blockedAtPosition(T/2,T/2)},
  {name:"Árvore/pedra respeita colisão",ok:props.length>0&&props.every(p=>solidAt(p.x*T+16,p.y*T+16))},
  {name:"Limites externos bloqueiam",ok:blockedAtPosition(1,1)}
 ];
 recordTest("Diagnóstico automático · colisões",collisionChecks);
 const patch=[];for(let y=13;y<=18;y++)for(let x=28;x<=35;x++)if((x+y)%2===0)patch.push(world[y][x]);
 recordTest("Diagnóstico automático · restauração",[
  {name:"Canteiro dentro do mapa",ok:patch.length===24},
  {name:"Canteiro com tiles preserváveis",ok:patch.every(tile=>tile==="grass"||tile==="flower")},
  {name:"Contador de flores pode distinguir novas e existentes",ok:patch.every(tile=>tile==="grass"||tile==="flower")}
 ]);
 log("Diagnóstico automático concluído: "+testHistory.slice(-3).reduce((n,t)=>n+t.passed,0)+"/"+testHistory.slice(-3).reduce((n,t)=>n+t.total,0)+" verificações aprovadas");
}
function devKitEnabled(){return new URLSearchParams(location.search).get("dev")==="1"}
function devKitSetStage(stage){
 const valid=["inicio","arquivo","arquivo-3","arquivo-4","bancada","programa-1","programa-2","programa-3","farol","portao","nucleo-1","nucleo-2","nucleo-3","final"];if(!valid.includes(stage)){toast("Fase desconhecida");return}
 inventory.clear();interacted.clear();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){world[y][x]="grass";if(x===0||y===0||x===W-1||y===H-1)world[y][x]="water";else if((x>2&&x<6&&y>15&&y<24)||(x>37&&y>4&&y<18))world[y][x]="water";else if((x+y)%19===0)world[y][x]="flower";else if(x>25&&x<37&&y>4&&y<12)world[y][x]="sand";}
 props.splice(0,props.length,...[{x:10,y:7,k:"tree"},{x:11,y:7,k:"tree"},{x:8,y:11,k:"rock"},{x:9,y:11,k:"rock"},{x:16,y:9,k:"tree"},{x:17,y:9,k:"tree"},{x:29,y:13,k:"tree"},{x:30,y:13,k:"tree"},{x:34,y:20,k:"rock"},{x:35,y:20,k:"rock"},{x:23,y:24,k:"tree"},{x:24,y:24,k:"tree"}]);
 const liaIndex=npc.findIndex(e=>e.id==="lia");if(liaIndex>=0)npc.splice(liaIndex,1);
 const flags=["anaGreeting","anaFollowup","betoAnalogy","archiveRestored","archiveDelivered","relayPowered","lighthouseLit","eastGateOpen","memoryCell2","memoryCell5","memoryCell7","memoryCoreRestored"];
 storyFlags.clear();flags.forEach(f=>storyFlags.delete(f));
 concepts.clear();inventory.delete("calibration_key");
 programChallengeDone=false;programChallengeStage=1;variableDone=false;variableStage=1;
 if(stage==="inicio"){quests=0;interacted.clear();player.x=7*T+16;player.y=7*T+16;}
 else{
  storyFlags.add("anaGreeting");storyFlags.add("anaFollowup");storyFlags.add("betoAnalogy");quests=2;
  if(stage.startsWith("arquivo")){
   const count=stage==="arquivo-3"?3:stage==="arquivo-4"?4:0;
   ["algorithm","source","program","studio"].slice(0,count).forEach(k=>concepts.add(k));
   if(count===4){storyFlags.add("archiveRestored");storyFlags.add("archiveDelivered");inventory.set("calibration_key",1);}
   player.x=20*T+16;player.y=25*T+16;
  }
  if(stage==="bancada"||stage.startsWith("programa")||stage==="farol"||stage==="portao"||stage.startsWith("nucleo")||stage==="final"){
   ["algorithm","source","program","studio"].forEach(k=>concepts.add(k));storyFlags.add("archiveRestored");storyFlags.add("archiveDelivered");inventory.set("calibration_key",1);
   if(stage==="bancada"||stage.startsWith("programa")){player.x=31*T+16;player.y=15*T+16;}
  }
  if(stage==="programa-2"||stage==="farol"||stage==="portao"||stage==="nucleo-1"||stage==="nucleo-2"||stage==="nucleo-3"||stage==="final"){programChallengeStage=2;storyFlags.add("relayPowered");}
  if(stage==="programa-3"||stage==="portao"||stage==="nucleo-1"||stage==="nucleo-2"||stage==="nucleo-3"||stage==="final"){programChallengeStage=3;storyFlags.add("lighthouseLit");}
  if(stage==="farol"){programChallengeStage=2;storyFlags.delete("lighthouseLit");player.x=40*T+16;player.y=11*T+16;}
  if(stage==="portao"||stage==="nucleo-1"||stage==="nucleo-2"||stage==="nucleo-3"||stage==="final"){programChallengeDone=true;programChallengeStage=3;storyFlags.add("lighthouseLit");storyFlags.add("eastGateOpen");quests=3;player.x=45*T+16;player.y=12*T+16;}
  if(stage.startsWith("nucleo")||stage==="final"){
   const n=stage==="nucleo-1"?1:stage==="nucleo-2"?2:stage==="nucleo-3"?3:4;
   variableStage=n;variableDone=n===4;quests=n===4?4:3;
   if(n>=2)storyFlags.add("memoryCell2");if(n>=3)storyFlags.add("memoryCell5");if(n>=4){storyFlags.add("memoryCell7");storyFlags.add("memoryCoreRestored");}
   player.x=34*T+16;player.y=17*T+16;
  }
 }
 if(stage==="final"){quests=4;variableDone=true;variableStage=4;programChallengeDone=true;["relayPowered","lighthouseLit","eastGateOpen","memoryCell2","memoryCell5","memoryCell7","memoryCoreRestored"].forEach(f=>storyFlags.add(f));}
 applyWorldState();updateHUD();saveGame(true);log("DEV KIT: cenário carregado — "+stage);toast("CENÁRIO DE TESTE: "+stage);
}
function devKitTeleport(target){
 const positions={inicio:[7,7],ana:[12,8],beto:[31,15],placa:[20,25],memoria:[34,17],lia:[45,12],farol:[40,11],portao:[44,11]};
 const p=positions[target];if(!p){toast("Destino de teleporte desconhecido");return}
 player.x=p[0]*T+16;player.y=p[1]*T+16;player.px=player.x;player.py=player.y;log("DEV KIT: teleporte para "+target);toast("TELEPORTE: "+target);
}
function devKitSaveScenario(name){
 const raw=localStorage.getItem(SAVE_KEY);if(!raw){toast("Nenhum salvamento para copiar");return}
 try{const all=JSON.parse(localStorage.getItem("fronteira-dev-scenarios-v1")||"{}");all[name]=JSON.parse(raw);localStorage.setItem("fronteira-dev-scenarios-v1",JSON.stringify(all));log("DEV KIT: cenário salvo — "+name);toast("CENÁRIO SALVO")}catch(err){log("DEV KIT: falha ao salvar cenário: "+err.message);toast("FALHA AO SALVAR CENÁRIO")}
}
function devKitLoadScenario(name){
 try{const all=JSON.parse(localStorage.getItem("fronteira-dev-scenarios-v1")||"{}");if(!all[name]){toast("Cenário não encontrado");return}localStorage.setItem(SAVE_KEY,JSON.stringify(all[name]));log("DEV KIT: carregando cenário "+name);location.reload()}catch(err){log("DEV KIT: falha ao carregar cenário: "+err.message);toast("FALHA AO CARREGAR CENÁRIO")}
}
function installDevKit(){
 if(!devKitEnabled())return;
 const panel=document.createElement("section");panel.className="debug-card devkit-card";panel.innerHTML="<h3>DEV KIT · CONTROLES DE TESTE</h3>\n<p>Ativo somente com <b>?dev=1</b>. Os cenários rápidos alteram o progresso atual e salvam no slot normal. Salvamentos de teste ficam separados.</p>\n<details class=\"devkit-group\" open>\n <summary>PROGRESSÃO DA CAMPANHA <span>14 cenários</span></summary>\n <div class=\"devkit-buttons\">\n  <button data-stage=\"inicio\">INÍCIO</button><button data-stage=\"arquivo\">ARQUIVO 0/4</button><button data-stage=\"arquivo-3\">ARQUIVO 3/4</button><button data-stage=\"arquivo-4\">ARQUIVO 4/4</button><button data-stage=\"bancada\">BANCADA</button><button data-stage=\"programa-1\">PROGRAMA 1</button><button data-stage=\"programa-2\">PROGRAMA 2</button><button data-stage=\"programa-3\">PROGRAMA 3</button><button data-stage=\"farol\">FAROL</button><button data-stage=\"portao\">PORTÃO</button><button data-stage=\"nucleo-1\">NÚCLEO 1</button><button data-stage=\"nucleo-2\">NÚCLEO 2</button><button data-stage=\"nucleo-3\">NÚCLEO 3</button><button data-stage=\"final\">CAMPANHA FINAL</button>\n </div>\n</details>\n<details class=\"devkit-group\">\n <summary>TELEPORTE <span>8 destinos</span></summary>\n <div class=\"devkit-buttons\">\n  <button data-teleport=\"inicio\">INÍCIO</button><button data-teleport=\"ana\">ANA</button><button data-teleport=\"beto\">BETO</button><button data-teleport=\"placa\">PLACA</button><button data-teleport=\"memoria\">NÚCLEO</button><button data-teleport=\"lia\">LIA</button><button data-teleport=\"farol\">FAROL</button><button data-teleport=\"portao\">PORTÃO</button>\n </div>\n</details>\n<details class=\"devkit-group\">\n <summary>CENÁRIOS SALVOS <span>armazenamento local</span></summary>\n <div class=\"devkit-save\">\n  <label for=\"devScenarioName\">NOME DO CENÁRIO</label>\n  <input id=\"devScenarioName\" maxlength=\"32\" value=\"meu-cenario\" autocomplete=\"off\">\n  <button id=\"devScenarioSave\" type=\"button\">SALVAR ESTADO ATUAL</button>\n  <label for=\"devScenarioSelect\">CENÁRIO DISPONÍVEL</label>\n  <select id=\"devScenarioSelect\"><option value=\"\">Nenhum cenário carregado</option></select>\n  <button id=\"devScenarioRefresh\" type=\"button\">ATUALIZAR LISTA</button>\n  <button id=\"devScenarioLoad\" type=\"button\">CARREGAR CENÁRIO SELECIONADO</button>\n  <p id=\"devScenarioStatus\" role=\"status\" aria-live=\"polite\">Os cenários ficam neste navegador e não são enviados ao servidor.</p>\n </div>\n</details>\n<small class=\"devkit-warning\">A troca de progressão altera o salvamento normal. Carregar um cenário salvo substitui o estado ativo e recarrega o jogo.</small>"
 const grid=document.querySelector("#debug .debug-grid");if(grid)grid.insertBefore(panel,grid.firstElementChild);
 function refreshScenarioList(selected){
  const select=panel.querySelector("#devScenarioSelect"),status=panel.querySelector("#devScenarioStatus");if(!select)return;
  let all={};try{all=JSON.parse(localStorage.getItem("fronteira-dev-scenarios-v1")||"{}");}catch(err){if(status)status.textContent="Não foi possível ler os cenários: "+err.message;return;}
  const names=Object.keys(all).filter(name=>all[name]&&typeof all[name]==="object").sort((a,b)=>a.localeCompare(b,"pt-BR"));
  select.replaceChildren();const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent=names.length?"Selecione um cenário":"Nenhum cenário salvo";select.appendChild(placeholder);
  names.forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;select.appendChild(option);});
  if(selected&&names.includes(selected))select.value=selected;
  if(status)status.textContent=names.length?names.length+" cenário(s) disponível(is) neste navegador.":"Nenhum cenário salvo neste navegador.";
 }

 panel.querySelectorAll("[data-stage]").forEach(b=>b.addEventListener("click",()=>devKitSetStage(b.dataset.stage)));
 panel.querySelectorAll("[data-teleport]").forEach(b=>b.addEventListener("click",()=>devKitTeleport(b.dataset.teleport)));
 panel.querySelector("#devScenarioSave").onclick=()=>{const name=panel.querySelector("#devScenarioName").value.trim().split("/").join("-").split(String.fromCharCode(92)).join("-").slice(0,32)||"meu-cenario";devKitSaveScenario(name);refreshScenarioList(name);};
 panel.querySelector("#devScenarioRefresh").onclick=()=>refreshScenarioList(panel.querySelector("#devScenarioSelect").value);
 panel.querySelector("#devScenarioLoad").onclick=()=>{const name=panel.querySelector("#devScenarioSelect").value;if(!name){panel.querySelector("#devScenarioStatus").textContent="Selecione um cenário na lista antes de carregar.";return;}devKitLoadScenario(name);};
 refreshScenarioList();
 const quick=document.createElement("button");quick.type="button";quick.id="devQuickOpen";quick.className="dev-quick-open";quick.textContent="DEV KIT";quick.setAttribute("aria-label","Abrir ferramentas do modo desenvolvedor");quick.title="Abrir o Dev Kit";quick.addEventListener("click",()=>{if(!debugOpen)diagnostic();panel.scrollIntoView({block:"start",behavior:"smooth"});});document.body.appendChild(quick);document.body.classList.add("dev-mode");
 log("DEV KIT habilitado pela URL ?dev=1");
}
function command(s){const v=s.trim().toLowerCase();if(!v)return;if(v==="ajuda")log("Comandos: ajuda, status, mapa, voltar, limpar; com ?dev=1: fase inicio|arquivo|arquivo-3|arquivo-4|bancada|programa-1|programa-2|programa-3|farol|portao|nucleo-1|nucleo-2|nucleo-3|final; teleportar ana|beto|placa|memoria|lia");else if(v==="status")log("Jogador "+Math.round(player.x)+","+Math.round(player.y)+" | missão "+quests+"/4 | entidades "+(npc.length+props.length));else if(v==="mapa"){document.getElementById("mapModal").classList.remove("hidden");drawMap()}else if(v==="voltar"){player.x=7*T+16;player.y=7*T+16;log("Jogador reposicionado no marco inicial")}else if(v==="limpar"){events.length=0;renderLogs()}else if(v.startsWith("fase ")){if(!devKitEnabled()){log("Comandos de fase exigem ?dev=1");return}devKitSetStage(v.slice(5).trim())}else if(v.startsWith("teleportar ")){if(!devKitEnabled()){log("Teleporte exige ?dev=1");return}devKitTeleport(v.slice(11).trim())}else log("Comando desconhecido: "+v+" (digite ajuda)")}
function average(values){return values.length?values.reduce((sum,value)=>sum+value,0)/values.length:0}
function frame(now){
 if(now-lastSaveAt>10000)saveGame(true);
 const rawDt=Math.max(0,now-last);last=now;frameTime=rawDt;frameSamples.push(rawDt);
 if(rawDt>25)slowFrames++;if(rawDt>50)verySlowFrames++;
 const physicsDt=Math.min(rawDt,50)/1000;frames++;
 const us=performance.now();
 if(!worldPaused()){
  let dx=0,dy=0;
  if(keys.w||keys.arrowup)dy=-1;if(keys.s||keys.arrowdown)dy=1;
  if(keys.a||keys.arrowleft)dx=-1;if(keys.d||keys.arrowright)dx=1;
  if(dx&&dy){dx*=.707;dy*=.707}
  move(dx*player.speed*physicsDt,dy*player.speed*physicsDt)
 }
 if(!worldPaused())runExtensionHooks("update",physicsDt,now);
 near=npc.filter(e=>Math.hypot(e.x-player.x,e.y-player.y)<65);
 lastTile=tileAt(Math.floor(player.x/T),Math.floor(player.y/T));
 lastObject=propAt(Math.floor(player.x/T),Math.floor(player.y/T))?.k||near[0]?.name||"nenhum";
 const count=near.length+props.filter(p=>Math.hypot((p.x+.5)*T-player.x,(p.y+.5)*T-player.y)<65).length;
 if(count!==lastNearCount){document.getElementById("nearStat").textContent=count;lastNearCount=count}
 updateTime=performance.now()-us;updateSamples.push(updateTime);
 const rs=performance.now();const camera=render();runExtensionHooks("render",ctx,camera);renderTime=performance.now()-rs;renderSamples.push(renderTime);
 if(now-tick>=1000){
  const elapsed=now-tick;metricsWindowMs=elapsed;metricsSampleCount=frameSamples.length;
  fps=Math.round(frames*1000/elapsed);
  frameTimeAverage=average(frameSamples);
  frameTimeWindowMin=frameSamples.length?Math.min(...frameSamples):0;
  frameTimeWindowMax=frameSamples.length?Math.max(...frameSamples):0;
  frameP95=percentile(frameSamples,.95);frameP99=percentile(frameSamples,.99);
  renderTimeAverage=average(renderSamples);renderTimeMax=renderSamples.length?Math.max(...renderSamples):0;
  updateTimeAverage=average(updateSamples);updateTimeMax=updateSamples.length?Math.max(...updateSamples):0;
  collisionsPerSecond=Math.round(collisionWindow*1000/elapsed);blockedXPerSecond=Math.round(blockedXWindow*1000/elapsed);blockedYPerSecond=Math.round(blockedYWindow*1000/elapsed);
  collisionWindow=0;blockedXWindow=0;blockedYWindow=0;frames=0;
  frameSamples.length=0;renderSamples.length=0;updateSamples.length=0;
  slowFrames=0;verySlowFrames=0;tick=now;if(!worldPaused())day=(day+1)%1440;
  document.getElementById("clock").textContent="DIA 01 · "+String(Math.floor(day/60)).padStart(2,"0")+":"+String(day%60).padStart(2,"0");
 }
 if(debugOpen)refreshDebug();
 requestAnimationFrame(frame)
}
window.addEventListener("keydown",e=>{const target=e.target;const typing=target instanceof HTMLElement&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));if(typing)return;const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();if(k==="f3"||k==="f4"){diagnostic();return}if(k==="escape"){closeDialog();["mapModal","helpModal","craftModal","modsModal","achievementsModal","characterModal","studioModal","variableModal"].forEach(id=>document.getElementById(id)?.classList.add("hidden"));document.getElementById("debug").classList.add("hidden");debugOpen=false;document.body.classList.remove("dev-panel-open");return}if(worldPaused()&&k!=="f3")return;if(k==="m"){document.getElementById("mapModal").classList.remove("hidden");drawMap();return}if(k==="e"){interact();return}if(k===" "){action();return}keys[k]=true});
window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false});
window.addEventListener("error",e=>{const item={time:new Date().toISOString(),type:"javascript",message:e.message||"erro desconhecido",filename:e.filename||"",line:e.lineno||0,column:e.colno||0,stack:e.error&&e.error.stack?String(e.error.stack):""};runtimeErrors.push(item);if(runtimeErrors.length>100)runtimeErrors.shift();log("ERRO JS: "+item.message+" ("+item.filename+":"+item.line+":"+item.column+")");});
window.addEventListener("unhandledrejection",e=>{const reason=e.reason,item={time:new Date().toISOString(),type:"unhandledrejection",message:reason&&reason.message?reason.message:String(reason),stack:reason&&reason.stack?String(reason.stack):""};runtimeErrors.push(item);if(runtimeErrors.length>100)runtimeErrors.shift();log("PROMESSA REJEITADA: "+item.message);});
document.getElementById("dialogClose").onclick=closeDialog;document.getElementById("studioClose").onclick=()=>document.getElementById("studioModal").classList.add("hidden");document.getElementById("studioRun").onclick=runWorkshop;document.getElementById("studioHint").onclick=workshopHint;document.getElementById("studioReset").onclick=resetWorkshop;document.getElementById("variableClose").onclick=()=>document.getElementById("variableModal").classList.add("hidden");document.getElementById("variableRun").onclick=runVariableWorkshop;document.getElementById("variableHint").onclick=variableHint;document.getElementById("variableReset").onclick=resetVariableWorkshop;document.getElementById("codexBtn").onclick=openConceptArchive;document.getElementById("debugBtn").onclick=diagnostic;installDevKit();document.getElementById("debugClose").onclick=()=>{document.getElementById("debug").classList.add("hidden");debugOpen=false;document.body.classList.remove("dev-panel-open")};document.getElementById("mapBtn").onclick=()=>{document.getElementById("mapModal").classList.remove("hidden");drawMap()};document.getElementById("mapClose").onclick=()=>document.getElementById("mapModal").classList.add("hidden");document.getElementById("logBtn").onclick=()=>{diagnostic();document.querySelector(".console").scrollIntoView({block:"nearest"})};document.getElementById("helpBtn").onclick=()=>document.getElementById("helpModal").classList.remove("hidden");document.getElementById("helpClose").onclick=()=>document.getElementById("helpModal").classList.add("hidden");
document.getElementById("gridToggle").onchange=e=>{showGrid=e.target.checked;log("Grade de tiles "+(showGrid?"ativada":"desativada"))};document.getElementById("hitToggle").onchange=e=>{showHit=e.target.checked;log("Visualização de hitboxes "+(showHit?"ativada":"desativada"))};
document.getElementById("testAssets").onclick=()=>{const results=[];try{const testCtx=canvas.getContext("2d"),mapCtx=mapCanvas.getContext("2d");if(!testCtx||!mapCtx)throw new Error("Contexto 2D indisponível");const pixel=testCtx.getImageData(0,0,1,1);testCtx.save();testCtx.fillStyle="#ff00ff";testCtx.fillRect(0,0,1,1);const drawn=testCtx.getImageData(0,0,1,1).data;testCtx.putImageData(pixel,0,0);testCtx.restore();if(drawn[0]!==255||drawn[2]!==255)throw new Error("Canvas não confirmou o desenho de teste");results.push("Canvas principal: PASSOU","Canvas do mapa: "+(mapCtx?"PASSOU":"FALHOU"));log("TESTE GRÁFICO PASSOU — "+results.join("; "));recordTest("Recursos gráficos",[{name:"Canvas principal",ok:true},{name:"Canvas do mapa",ok:!!mapCtx}]);toast("TESTE GRÁFICO PASSOU")}catch(err){recordTest("Recursos gráficos",[{name:"Canvas",ok:false,error:err.message}]);log("TESTE GRÁFICO FALHOU: "+err.message);toast("FALHA GRÁFICA")}};
document.getElementById("testCollision").onclick=()=>{const tree=props.find(p=>p.k==="tree"),rock=props.find(p=>p.k==="rock");let free=null;for(let y=1;y<H-1&&!free;y++)for(let x=1;x<W-1;x++)if(!solidAt(x*T+16,y*T+16)){free={x,y};break}const checks=[{name:"água",ok:solidAt(T/2,T/2)},{name:"árvore existente",ok:!!tree&&solidAt(tree.x*T+16,tree.y*T+16)},{name:"pedra existente",ok:!!rock&&solidAt(rock.x*T+16,rock.y*T+16)},{name:"grama/terreno livre",ok:!!free},{name:"hitbox na água",ok:blockedAtPosition(T/2,T/2)},{name:"limite do mapa",ok:blockedAtPosition(1,1)}];checks.forEach(c=>log("COLISÃO "+(c.ok?"PASSOU":"FALHOU")+" — "+c.name));recordTest("Colisões · teste manual",checks);const passed=checks.filter(c=>c.ok).length;log("RESUMO DE COLISÃO: "+passed+"/"+checks.length+" testes aprovados");toast(passed===checks.length?"COLISÕES OK":"FALHA EM COLISÕES")};
document.getElementById("teleport").onclick=()=>{player.x=7*T+16;player.y=7*T+16;log("Teleporte de diagnóstico para marco inicial");toast("MARCO INICIAL")};
document.getElementById("testIntegrity").onclick=()=>{const checks=[["dimensões do mapa",world.length===H&&world.every(row=>row.length===W)],["tiles válidos",world.every(row=>row.every(tile=>Object.prototype.hasOwnProperty.call(colors,tile)))],["jogador dentro do mapa",player.x>=0&&player.y>=0&&player.x<W*T&&player.y<H*T],["NPCs com posição válida",npc.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y))],["objetos dentro do mapa",props.every(p=>p.x>=0&&p.y>=0&&p.x<W&&p.y<H)],["missões dentro do intervalo",Number.isInteger(quests)&&quests>=0&&quests<=4],["itens do inventário válidos",Array.from(inventory.keys()).every(k=>!!itemData[k])],["elementos essenciais da interface",["world","mapCanvas","debug","consoleLines","questCount","inventory","studioModal","studioCode","studioRun","variableModal","variableCode","variableRun","variableMemory","variableTrace","inputWorkshopBtn","inputWorkshopModal","iwCode","iwRun","iwMemory","iwTrace"].every(id=>!!document.getElementById(id))]];let passed=0;checks.forEach(([name,ok])=>{if(ok)passed++;log("INTEGRIDADE "+(ok?"PASSOU":"FALHOU")+" — "+name)});recordTest("Integridade",checks.map(([name,ok])=>({name,ok})));log("RESUMO DE INTEGRIDADE: "+passed+"/"+checks.length+" testes aprovados");toast(passed===checks.length?"INTEGRIDADE OK":"INTEGRIDADE COM FALHAS")};document.getElementById("testSave").onclick=()=>{const checks=[];try{saveGame(true);const raw=localStorage.getItem(SAVE_KEY),data=raw?JSON.parse(raw):null;checks.push({name:"Gravação no armazenamento local",ok:!!raw},{name:"Versão do salvamento",ok:!!data&&data.schemaVersion===4},{name:"Módulos RPG",ok:!!data&&!!data.extensions&&!!data.extensions.rpg},{name:"Mapa completo",ok:!!data&&Array.isArray(data.world)&&data.world.length===H&&data.world.every(row=>row.length===W)},{name:"Posição do jogador",ok:!!data&&Number.isFinite(data.player?.x)&&Number.isFinite(data.player?.y)},{name:"Caderno de conceitos",ok:!!data&&Array.isArray(data.concepts)&&data.concepts.every(key=>["algorithm","source","program","studio"].includes(key))},{name:"Oficina de variáveis",ok:!!data&&Number.isInteger(data.variableStage)&&data.variableStage>=1&&data.variableStage<=4},{name:"Memória simulada",ok:!!data&&typeof data.lastVariableMemory==="object"&&Array.isArray(data.lastVariableTrace)},{name:"Oficina de entrada de dados",ok:!!data&&!!data.extensions&&!!data.extensions["input-data"]&&Number.isInteger(data.extensions["input-data"].stage)},{name:"Etapas da campanha",ok:!!data&&Number.isInteger(data.programChallengeStage)&&typeof data.programChallengeDone==="boolean"&&Array.isArray(data.storyFlags)},{name:"Gerenciador de backup carregado",ok:!!window.DurableSave&&typeof window.DurableSave.restoreLatest==="function"},{name:"IndexedDB disponível",ok:"indexedDB" in window}); }catch(err){checks.push({name:"Armazenamento local",ok:false,error:err.message})}recordTest("Salvamento local",checks);const passed=checks.filter(x=>x.ok).length;log("TESTE DE SALVAMENTO: "+passed+"/"+checks.length+" aprovados");toast(passed===checks.length?"SALVAMENTO OK":"FALHA NO SALVAMENTO")};document.getElementById("exportReport").onclick=downloadDiagnosticReport;document.getElementById("copyReport").onclick=copyDiagnosticReport;document.getElementById("clearLog").onclick=()=>{events.length=0;renderLogs()};document.getElementById("runCommand").onclick=()=>{const i=document.getElementById("commandInput");command(i.value);i.value=""};document.getElementById("commandInput").addEventListener("keydown",e=>{if(e.key==="Enter")document.getElementById("runCommand").click()});
if("PerformanceObserver" in window&&Array.isArray(PerformanceObserver.supportedEntryTypes)&&PerformanceObserver.supportedEntryTypes.includes("longtask")){try{performanceObserver=new PerformanceObserver(list=>{for(const entry of list.getEntries()){log("TAREFA LONGA: "+entry.duration.toFixed(1)+" ms")}});performanceObserver.observe({type:"longtask",buffered:true})}catch(err){log("Medição de tarefas longas indisponível: "+err.message)}}else{log("Medição de tarefas longas não suportada neste navegador.")}
document.addEventListener("visibilitychange",()=>{if(document.hidden){keys.w=keys.a=keys.s=keys.d=keys.arrowup=keys.arrowdown=keys.arrowleft=keys.arrowright=false;last=performance.now();log("Aba em segundo plano: medição pausada")}else{last=performance.now();tick=last;frames=0;frameSamples.length=0;renderSamples.length=0;updateSamples.length=0;slowFrames=0;verySlowFrames=0;collisionWindow=0;blockedXWindow=0;blockedYWindow=0;log("Aba voltou ao primeiro plano: nova janela de medição")}});
document.getElementById("newGameBtn").addEventListener("click",resetGameProgress);

const extensionHooks={update:[],render:[],hud:[],interact:[],action:[],solid:[],resource:[],report:[]};
const extensionSystems=new Map();let pendingExtensions={};
function runExtensionHooks(kind,...args){let handled=false;for(const fn of extensionHooks[kind]||[]){try{if(fn(...args)===true)handled=true}catch(err){log("Extensão "+kind+" falhou: "+err.message)}}return handled}
function serializeExtensions(){const out={};extensionSystems.forEach((system,id)=>{try{out[id]=system.serialize?system.serialize():null}catch(err){log("Falha ao salvar extensão "+id+": "+err.message)}});return out}
function collectExtensionReports(){const out={};extensionHooks.report.forEach((fn,i)=>{try{out["report_"+i]=fn()}catch(err){out["report_"+i]={error:err.message}}});return out}
window.GameAPI={
 W,H,T,world,player,inventory,npc,props,itemData,hasStoryFlag:flag=>storyFlags.has(flag),showDialog:openDialog,
 registerItem(id,icon,label){itemData[id]=[icon,label]},
 addStoryFlag(flag){if(typeof flag==="string"&&/^[a-zA-Z0-9_-]{1,64}$/.test(flag)){storyFlags.add(flag);saveGame(true);updateHUD()}},
 addItem,save:saveGame,updateHUD,log,toast,blockedAtPosition,getDay:()=>day,setDay(value){if(Number.isFinite(value)){day=((Math.floor(value)%1440)+1440)%1440;const clock=document.getElementById("clock");if(clock)clock.textContent="DIA 01 · "+String(Math.floor(day/60)).padStart(2,"0")+":"+String(day%60).padStart(2,"0");saveGame(true)}},questProgress:()=>quests,
 registerHook(kind,fn){if(extensionHooks[kind]&&typeof fn==="function")extensionHooks[kind].push(fn)},
 isPaused:worldPaused,clearInput(){Object.keys(keys).forEach(key=>{keys[key]=false})},
 lineOfSight(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),steps=Math.max(1,Math.ceil(d/12));for(let i=1;i<steps;i++){const t=i/steps;if(solidAt(x1+(x2-x1)*t,y1+(y2-y1)*t))return false}return true},
 registerSystem(id,system){extensionSystems.set(id,system);if(system.load){try{system.load(pendingExtensions&&pendingExtensions[id]?pendingExtensions[id]:null)}catch(err){log("Falha ao carregar extensão "+id+": "+err.message)}}},
 getExtensionReport:()=>collectExtensionReports()
};

loadGame();applyWorldState();updateHUD();runStartupDiagnostics();window.addEventListener("pagehide",()=>{if(!isResetting)saveGame(true)});log("Mundo carregado: "+W+"×"+H+" tiles");log("Renderizador otimizado: somente área visível");log("Sistemas de colisão ativos");requestAnimationFrame(frame);
})();