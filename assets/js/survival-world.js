(() => {
"use strict";
const api=window.GameAPI;
if(!api)return;

const baseNodes=[
 {id:"field-journal",x:9,y:13,k:"field_journal",available:true,respawn:0},
 {id:"berry-01",x:11,y:16,k:"berry_bush",available:true,respawn:0},
 {id:"berry-02",x:17,y:20,k:"berry_bush",available:true,respawn:0},
 {id:"reed-01",x:24,y:22,k:"reed_patch",available:true,respawn:0},
 {id:"reed-02",x:27,y:25,k:"reed_patch",available:true,respawn:0},
 {id:"reed-03",x:34,y:27,k:"reed_patch",available:true,respawn:0},
 {id:"fungus-01",x:29,y:22,k:"fungus_cluster",available:true,respawn:0},
 {id:"fungus-02",x:32,y:27,k:"fungus_cluster",available:true,respawn:0},
 {id:"fungus-03",x:36,y:24,k:"fungus_cluster",available:true,respawn:0},
 {id:"copper-01",x:35,y:27,k:"copper_vein",available:true,respawn:0},
 {id:"copper-02",x:39,y:25,k:"copper_vein",available:true,respawn:0},
 {id:"copper-03",x:40,y:29,k:"copper_vein",available:true,respawn:0},
 {id:"root-altar",x:31,y:24,k:"sealed_altar",available:true,respawn:0}
];
const state={
 version:1,hunger:100,hungerClock:0,starveTimer:0,lastMinute:api.getDay(),
 journalRead:false,camp:null,
 nodes:baseNodes.map(n=>({...n})),
 boss:{active:false,defeated:false,x:32*api.T+16,y:26*api.T+16,hp:160,maxHp:160,phase:1,state:"idle",timer:0,cooldown:1,dirX:0,dirY:1,didHit:false,flash:0}
};
const itemDefs={
 berry:["🫐","Fruta silvestre"],mushroom:["🍄","Cogumelo do brejo"],fiber:["🪴","Fibra resistente"],
 copper_ore:["🟠","Minério de cobre"],stew:["🥘","Ensopado do Vale"],ancient_core:["🔷","Fragmento do núcleo"]
};
Object.entries(itemDefs).forEach(([id,data])=>api.registerItem(id,data[0],data[1]));

function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function nodeById(id){return state.nodes.find(n=>n.id===id)}
function applyBiome(){
 for(let y=21;y<=29;y++)for(let x=25;x<=37;x++)if(["grass","flower","sand"].includes(api.world[y]?.[x]))api.world[y][x]="mud";
}
function syncNodes(){
 applyBiome();
 state.nodes.forEach(n=>{
  if(!n.available)return;
  if(!api.props.some(p=>p.id===n.id))api.props.push({id:n.id,x:n.x,y:n.y,k:n.k});
 });
}
function takeNode(target){
 const p=target.prop,node=state.nodes.find(n=>n.id===p.id);
 if(!node)return false;
 if(p.k==="field_journal"){
  if(!state.journalRead){
   state.journalRead=true;node.available=false;api.props.splice(api.props.indexOf(p),1);
   api.showDialog("CADERNO DE CAMPO // ANA","O Vale não é seguro só durante a noite",
    "As anotações foram feitas por alguém que viveu aqui antes da inundação.\n\n“Não confie apenas nas ferramentas. A margem muda depois da chuva, as raízes escondem alimento e o cobre aparece onde a água deixa marcas alaranjadas. Monte um acampamento antes de seguir os sinais para o brejo. O antigo Vigia não distingue viajantes de ameaças.”\n\nHá desenhos de frutos, fibras e uma estrutura de pedra ao sul.",
    [{label:"Guardar as anotações",run:()=>{api.addItem("paper",1);api.log("Caderno de campo encontrado: o Brejo das Raízes foi marcado no registro.");}}]);
   api.log("Nova pista de exploração: recursos e vestígios no Brejo das Raízes.");
   api.save(true);
  }
  return true;
 }
 if(p.k==="sealed_altar"){
  if(state.boss.defeated){
   api.showDialog("ALTAR DO RESERVATÓRIO","O Vigia está em silêncio","O mecanismo não tenta mais expulsar quem se aproxima. O fragmento recuperado pulsa no mesmo ritmo do Núcleo de Memória.",[{label:"Examinar o fragmento",run:()=>api.toast("O fragmento ainda guarda um sinal desconhecido.")}]);
   return true;
  }
  if(window.EchoMystery?.canShutdown()){
   api.showDialog("ALTAR DO RESERVATÓRIO","As três inscrições formam uma regra","Você reuniu os registros da água, do Núcleo e do protocolo. O Vigia não precisa ser destruído à força: a própria condição lógica que o mantém ativo pode ser corrigida.",[
    {label:"Reconstruir o protocolo com as pistas",run:()=>window.EchoMystery.startBossShutdown()},
    {label:"Enfrentar o guardião",run:()=>api.toast("O combate continua disponível. Prepare-se antes de despertar o Vigia.")}
   ]);
   return true;
  }
  if(state.boss.active){api.toast("O Vigia Afogado já despertou.");return true}
  const armed=api.inventory.get("wood_sword")>0||api.inventory.get("copper_sword")>0||api.inventory.get("iron_sword")>0;
  if(!state.camp||!armed||state.hunger<25){
   const missing=[];
   if(!state.camp)missing.push("monte um acampamento");
   if(!armed)missing.push("fabrique uma espada");
   if(state.hunger<25)missing.push("alimente-se antes de lutar");
   api.showDialog("ALTAR DO RESERVATÓRIO","O mecanismo ainda está instável",
    "A pedra vibra sob os pés. Uma inscrição quase apagada diz: “O guardião protege a água; não atravesse sem preparo.”\n\nAntes de despertar o Vigia: "+missing.join("; ")+".",
    [{label:"Recuar e me preparar",run:()=>{}}]);
   return true;
  }
  api.showDialog("ALTAR DO RESERVATÓRIO","Há algo sob as raízes",
   "O mecanismo reconhece o sinal do Núcleo, mas responde com um ruído profundo. A água começa a tremer. O Vigia Afogado foi construído para manter a comporta fechada depois da inundação. Seu protocolo parece ter confundido toda presença viva com uma invasão.\n\nA luta acontece no próprio brejo. Observe o aviso antes dos avanços e recue durante a investida.",
   [{label:"Despertar o Vigia Afogado",run:()=>{
    state.boss.active=true;state.boss.hp=state.boss.maxHp;state.boss.phase=1;state.boss.state="idle";state.boss.cooldown=1;
    api.log("CHEFE DESPERTADO: Vigia Afogado · Guardião das Comportas.");
    api.toast("O VIGIA AFOGADO DESPERTOU");api.save(true);
   }},{label:"Ainda não",run:()=>{}}]);
  return true;
 }
 const yields={
  berry_bush:["berry",2,105],
  reed_patch:["fiber",2,120],
  fungus_cluster:["mushroom",2,110],
  copper_vein:["copper_ore",2,180],
  echo_fragment:["ancient_core",1,0]
 }[p.k];
 if(!yields)return false;
 if(p.k==="copper_vein"&&(api.inventory.get("wood_pickaxe")||0)<=0&&(api.inventory.get("iron_pickaxe")||0)<=0){
  api.toast("O veio é duro demais. Uma picareta é necessária.");return true;
 }
 const [item,count,respawn]=yields;
 node.available=false;node.respawn=respawn;api.props.splice(api.props.indexOf(p),1);
 api.addItem(item,count);
 api.log("Brejo das Raízes · "+itemDefs[item][1]+" coletado. O recurso voltará a crescer.");
 api.save(true);
 return true;
}
function awakenBoss(){
 if(state.boss.defeated){api.toast("O Vigia já foi desativado.");return false}
 if(state.boss.active){api.toast("O Vigia Afogado já está desperto.");return true}
 const armed=api.inventory.get("wood_sword")>0||api.inventory.get("copper_sword")>0||api.inventory.get("iron_sword")>0;
 const missing=[];if(!state.camp)missing.push("monte um acampamento");if(!armed)missing.push("fabrique uma espada");if(state.hunger<25)missing.push("alimente-se antes de lutar");
 if(missing.length){api.toast("Antes do combate: "+missing.join("; "));return false}
 state.boss.active=true;state.boss.hp=state.boss.maxHp;state.boss.phase=1;state.boss.state="idle";state.boss.cooldown=1;
 api.log("CHEFE DESPERTADO: Vigia Afogado · Guardião das Comportas.");api.toast("O VIGIA AFOGADO DESPERTOU");api.save(true);return true;
}
function buildCamp(){
 if(state.camp){api.toast("O acampamento já foi montado.");return}
 const costs={wood:5,stone:3,fiber:2};
 const missing=Object.entries(costs).filter(([id,n])=>(api.inventory.get(id)||0)<n);
 if(missing.length){api.toast("Faltam materiais: "+missing.map(([id,n])=>(n-(api.inventory.get(id)||0))+" "+id).join(", "));return}
 let spot=null;
 const tx=Math.floor(api.player.x/api.T),ty=Math.floor(api.player.y/api.T);
 const candidates=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
 for(const [dx,dy] of candidates){
  const x=Math.max(1,Math.min(api.W-2,tx+dx)),y=Math.max(1,Math.min(api.H-2,ty+dy));
  if(!api.blockedAtPosition(x*api.T+16,y*api.T+16)){spot={x,y};break}
 }
 if(!spot){api.toast("Não há espaço livre para montar o acampamento.");return}
 Object.entries(costs).forEach(([id,n])=>{const left=(api.inventory.get(id)||0)-n;if(left)api.inventory.set(id,left);else api.inventory.delete(id)});
 state.camp={x:spot.x,y:spot.y};
 api.addStoryFlag("fieldCampBuilt");
 api.log("Acampamento montado em "+spot.x+","+spot.y+". Agora existe um ponto seguro para preparar a expedição.");
 api.toast("ACAMPAMENTO MONTADO");api.save(true);renderHUD();
}
function nearCamp(){return state.camp?dist(api.player,{x:(state.camp.x+.5)*api.T,y:(state.camp.y+.5)*api.T})<82:false}
function restAtCamp(){
 if(!state.camp){buildCamp();return}
 if(!nearCamp()){api.toast("Volte ao seu acampamento para descansar.");return}
 const hour=Math.floor(api.getDay()/60);
 if(hour>=6&&hour<19){api.toast("O descanso longo só adianta o tempo durante a noite.");return}
 state.hunger=Math.max(0,state.hunger-8);
 api.healPlayer?.(10);
 api.setDay?.(6*60+30);
 state.lastMinute=api.getDay();state.starveTimer=0;
 api.log("Você passou a noite no acampamento. A manhã chegou, mas a comida consumida não volta.");
 api.toast("AMANHECEU · VIDA +10 · FOME -8");api.save(true);renderHUD();
}
function cookStew(){
 if(!state.camp||!nearCamp()){api.toast("É preciso estar perto do acampamento para cozinhar.");return}
 const costs={berry:2,mushroom:1,herb:1};
 const missing=Object.entries(costs).filter(([id,n])=>(api.inventory.get(id)||0)<n);
 if(missing.length){api.toast("Ensopado exige 2 frutas, 1 cogumelo e 1 erva.");return}
 Object.entries(costs).forEach(([id,n])=>{const left=(api.inventory.get(id)||0)-n;if(left)api.inventory.set(id,left);else api.inventory.delete(id)});
 api.addItem("stew",1);api.log("Ensopado preparado no acampamento.");api.toast("ENSOPADO PRONTO");api.save(true);renderHUD();
}
function eat(){
 const choices=[["stew",45,8],["berry",18,0],["mushroom",22,0],["food",30,5]];
 const found=choices.find(([id])=>(api.inventory.get(id)||0)>0);
 if(!found){api.toast("A mochila está sem alimento. Procure frutos e cogumelos no brejo.");return}
 const [id,amount,heal]=found,count=api.inventory.get(id);
 if(count===1)api.inventory.delete(id);else api.inventory.set(id,count-1);
 state.hunger=Math.min(100,state.hunger+amount);
 if(heal)api.healPlayer?.(heal);
 state.starveTimer=0;
 api.log("Alimento consumido: "+(itemDefs[id]?.[1]||id));
 api.toast("ALIMENTADO · FOME +"+amount+(heal?" · VIDA +"+heal:""));
 api.save(true);renderHUD();
}
function moveBoss(dx,dy){
 const b=state.boss,nx=b.x+dx,ny=b.y+dy;let moved=false;
 if(!api.blockedAtPosition(nx,b.y)){b.x=nx;moved=true}
 if(!api.blockedAtPosition(b.x,ny)){b.y=ny;moved=true}
 return moved;
}
function bossDamage(){
 const b=state.boss;if(!b.active||b.hp<=0)return false;
 const d=dist(api.player,b),v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[api.player.dir]||[0,1];
 const dx=b.x-api.player.x,dy=b.y-api.player.y,dot=(dx*v[0]+dy*v[1])/Math.max(1,d);
 if(d>66||dot<.2||!api.lineOfSight(api.player.x,api.player.y,b.x,b.y)){api.toast("Aproxime-se e fique de frente para o Vigia.");return true}
 if(state.attackCooldown>0)return true;
 state.attackCooldown=.48;
 const weapon=api.inventory.get("iron_sword")>0? "iron":api.inventory.get("copper_sword")>0?"copper":api.inventory.get("wood_sword")>0?"wood":"none";
 const damage=weapon==="iron"?18:weapon==="copper"?14:weapon==="wood"?11:4;
 b.hp=Math.max(0,b.hp-damage);b.flash=.18;
 api.log("Golpe no Vigia Afogado: -"+damage+" · "+b.hp+"/"+b.maxHp);
 if(b.hp<=0)defeatBoss();
 else if(b.hp<=b.maxHp*.5&&b.phase===1){b.phase=2;b.cooldown=.45;api.toast("O VIGIA ENTROU EM SOBRECARGA");api.log("O Vigia mudou de padrão: ataques mais rápidos, mas recuperação menor.")}
 else api.toast("VIGIA ATINGIDO · -"+damage);
 api.save(true);renderHUD();return true;
}
function defeatBoss(method="combat"){
 const b=state.boss;b.active=false;b.defeated=true;b.state="defeated";
 api.addStoryFlag("rootWardenDefeated");
 api.world[25][31]="path";api.world[26][31]="path";api.world[27][31]="path";
 if(!state.nodes.some(n=>n.id==="echo-fragment"))state.nodes.push({id:"echo-fragment",x:33,y:26,k:"echo_fragment",available:true,respawn:0});
 syncNodes();
 api.log("VIGIA AFOGADO DESATIVADO. A comporta abriu uma passagem para a Câmara do Eco; um fragmento ficou no chão.");
 api.toast("CHEFE DERROTADO · PASSAGEM REVELADA");
 api.showDialog(method==="logic"?"PROTOCOLO RESTAURADO":"VIGIA DESATIVADO",method==="logic"?"O guardião reconheceu a regra correta":"O guardião não era uma fera",
  method==="logic"?"A expressão foi avaliada: aguaContaminada E NAO sinalDoNucleo. A água está limpa (falso) e o sinal do Núcleo está ativo (verdadeiro). Portanto, falso E falso resulta em falso.\n\nO Vigia reconhece a autorização, interrompe o ataque e abre a comporta sem precisar ser destruído. O fragmento de núcleo cai da carapaça. Ao sul, as raízes se afastam e revelam a Câmara do Eco.":"Quando o ruído cessa, o Vigia deixa de atacar. Sob a carapaça há uma placa de manutenção: “PROTOCOLO DE CONTENÇÃO — proteger o reservatório até a qualidade da água voltar ao nível seguro”.\n\nO sistema confundiu a contaminação com vida. O fragmento que caiu no chão parece ser uma chave de memória. Ao sul, as raízes se afastam e revelam a entrada da Câmara do Eco.",
  [{label:"Examinar a passagem",run:()=>api.toast("O fragmento está no chão, próximo à entrada da Câmara do Eco.")}]);
 api.save(true);renderHUD();
}
function updateBoss(dt){
 const b=state.boss;if(!b.active||b.hp<=0)return;
 b.flash=Math.max(0,b.flash-dt);b.cooldown=Math.max(0,b.cooldown-dt);
 const d=dist(b,api.player),phase=b.phase,speed=phase===2?61:43;
 if(b.state==="windup"){
  b.timer-=dt;
  if(b.timer<=0){b.state="dash";b.timer=phase===2?.43:.34;b.didHit=false}
 }else if(b.state==="dash"){
  moveBoss(b.dirX* (phase===2?205:168)*dt,b.dirY*(phase===2?205:168)*dt);
  if(!b.didHit&&dist(b,api.player)<31){b.didHit=true;api.damagePlayer?.(phase===2?8:6)}
  b.timer-=dt;
  if(b.timer<=0){b.state="recover";b.timer=phase===2?.62:.95;b.cooldown=phase===2?.7:1.05}
 }else if(b.state==="recover"){
  b.timer-=dt;if(b.timer<=0)b.state="idle";
 }else if(d>52){
  const dx=(api.player.x-b.x)/Math.max(1,d),dy=(api.player.y-b.y)/Math.max(1,d);
  moveBoss(dx*speed*dt,dy*speed*dt);
 }else if(b.cooldown<=0){
  b.state="windup";b.timer=phase===2?.72:1.02;
  const length=Math.max(1,d);b.dirX=(api.player.x-b.x)/length;b.dirY=(api.player.y-b.y)/length;
  api.log(phase===2?"O Vigia prepara uma investida acelerada!":"O Vigia inclina a carapaça: prepare-se para a investida.");
 }
}
function update(dt){
 const minute=api.getDay();let elapsed=minute-state.lastMinute;if(elapsed<0)elapsed+=1440;
 state.lastMinute=minute;state.hungerClock+=elapsed;
 while(state.hungerClock>=45){state.hungerClock-=45;state.hunger=Math.max(0,state.hunger-1)}
 if(state.hunger===0){state.starveTimer+=dt;if(state.starveTimer>=12){state.starveTimer=0;api.damagePlayer?.(1)}}else state.starveTimer=0;
 state.attackCooldown=Math.max(0,state.attackCooldown-dt);
 state.nodes.forEach(n=>{
  if(n.available||n.respawn<=0)return;
  n.respawn=Math.max(0,n.respawn-dt);
  if(n.respawn===0){n.available=true;syncNodes();api.log("Um recurso voltou a crescer no Brejo das Raízes.")}
 });
 updateBoss(dt);
}
function render(ctx,camera){
 ctx.save();ctx.translate(-camera.camX,-camera.camY);
 ctx.fillStyle="#314b38";ctx.font="bold 10px monospace";ctx.fillText("BREJO DAS RAÍZES",25*api.T+5,21*api.T);
 if(state.camp){
  const x=state.camp.x*api.T,y=state.camp.y*api.T;
  ctx.fillStyle="#493323";ctx.fillRect(x+7,y+20,18,5);ctx.fillStyle="#e7a44e";ctx.fillRect(x+12,y+9,8,13);
  ctx.fillStyle="#ffe49a";ctx.fillRect(x+14,y+5,4,8);ctx.fillStyle="#e7a44e55";ctx.beginPath();ctx.arc(x+16,y+14,22,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fff1c1";ctx.font="8px monospace";ctx.fillText("ACAMPAMENTO",x-12,y-3);
 }
 const b=state.boss;
 if(b.active){
  const x=b.x,y=b.y;ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#0007";ctx.beginPath();ctx.ellipse(0,13,24,8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=b.flash>0?"#fff":b.phase===2?"#9a654d":"#537b70";
  ctx.fillRect(-20,-17,40,29);ctx.fillRect(-14,-24,28,12);
  ctx.fillStyle="#293b37";ctx.fillRect(-15,-12,30,7);ctx.fillStyle=b.phase===2?"#ffb36a":"#a9e7d2";ctx.fillRect(-10,-10,6,4);ctx.fillRect(5,-10,6,4);
  ctx.fillStyle="#a88c62";ctx.fillRect(-24,-5,7,17);ctx.fillRect(17,-5,7,17);
  ctx.fillStyle="#d5c59b";ctx.fillRect(-14,9,8,7);ctx.fillRect(7,9,8,7);
  if(b.state==="windup"||b.state==="dash"){ctx.strokeStyle=b.state==="windup"?"#ffe18a":"#ff765e";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,31,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#fff0c2";ctx.font="bold 14px monospace";ctx.textAlign="center";ctx.fillText("!",0,-34)}
  ctx.restore();
  const barW=90;ctx.fillStyle="#241c1b";ctx.fillRect(x-barW/2,y-42,barW,6);ctx.fillStyle="#d86c5f";ctx.fillRect(x-barW/2,y-42,barW*(b.hp/b.maxHp),6);
  ctx.fillStyle="#f6e8ca";ctx.font="bold 9px monospace";ctx.textAlign="center";ctx.fillText("VIGIA AFOGADO",x,y-47);ctx.textAlign="left";
 }
 if(state.boss.defeated){ctx.fillStyle="#b6e8ba";ctx.font="bold 9px monospace";ctx.fillText("CÂMARA DO ECO",32*api.T,25*api.T)}
 ctx.restore();
}
function renderHUD(){
 const hunger=document.getElementById("survivalHunger"),meter=document.getElementById("survivalHungerBar"),status=document.getElementById("survivalState"),objective=document.getElementById("survivalObjective"),bossBar=document.getElementById("survivalBossBar"),bossText=document.getElementById("survivalBossText"),campBtn=document.getElementById("survivalCampBtn");
 if(hunger)hunger.textContent=Math.round(state.hunger)+"/100";
 if(meter){meter.style.width=state.hunger+"%";meter.style.background=state.hunger<=25?"#d86d62":state.hunger<=60?"#e4b86c":"#b7d76d";}
 if(status)status.textContent=state.hunger>60?"ESTÁVEL":state.hunger>25?"ATENÇÃO":"FOME";
 if(objective){
  objective.textContent=!state.journalRead?"Encontre o caderno de campo perto da clareira e descubra o que existe ao sul.":!state.camp?"Monte um acampamento: 5 madeiras, 3 pedras e 2 fibras.":!state.boss.defeated?"Explore o Brejo, leia as três inscrições e investigue o altar. Você pode corrigir o protocolo ou lutar.":!window.EchoMystery?.state?.bridgeSolved?"Recolha o fragmento e decifre a travessia: RAIZ → MARÉ → ECO.":"A Câmara do Eco foi aberta. Investigue o que os antigos deixaram.";
 }
 if(bossBar){bossBar.style.width=(state.boss.active?state.boss.hp/state.boss.maxHp*100:state.boss.defeated?0:0)+"%";bossBar.parentElement.classList.toggle("hidden",!state.boss.active)}
 if(bossText)bossText.textContent=state.boss.active?"VIGIA AFOGADO · "+state.boss.hp+"/"+state.boss.maxHp:state.boss.defeated?"VIGIA DESATIVADO":"NENHUM CHEFE ATIVO";
 if(campBtn)campBtn.textContent=!state.camp?"MONTAR ACAMPAMENTO":nearCamp()?"DESCANSAR / ACAMPAR":"ACAMPAMENTO MONTADO";
}
function serialize(){return JSON.parse(JSON.stringify(state))}
function load(data){
 if(!data||data.version!==1){state.nodes=baseNodes.map(n=>({...n}));syncNodes();return}
 state.hunger=Math.max(0,Math.min(100,Number.isFinite(data.hunger)?data.hunger:100));
 state.hungerClock=Math.max(0,Number(data.hungerClock)||0);state.starveTimer=0;
 state.lastMinute=Number.isFinite(data.lastMinute)?data.lastMinute:api.getDay();
 state.journalRead=!!data.journalRead;
 state.camp=data.camp&&Number.isInteger(data.camp.x)&&Number.isInteger(data.camp.y)&&data.camp.x>0&&data.camp.y>0&&data.camp.x<api.W-1&&data.camp.y<api.H-1?{x:data.camp.x,y:data.camp.y}:null;
 state.nodes=Array.isArray(data.nodes)?data.nodes.filter(n=>baseNodes.some(base=>base.id===n.id)||n.id==="echo-fragment").map(n=>({id:String(n.id),x:Math.max(1,Math.min(api.W-2,Number(n.x)||1)),y:Math.max(1,Math.min(api.H-2,Number(n.y)||1)),k:["field_journal","berry_bush","reed_patch","fungus_cluster","copper_vein","sealed_altar","echo_fragment"].includes(n.k)?n.k:"berry_bush",available:n.available!==false,respawn:Math.max(0,Number(n.respawn)||0)})):baseNodes.map(n=>({...n}));
 const b=data.boss&&typeof data.boss==="object"?data.boss:{};
 state.boss={...state.boss,active:!!b.active,defeated:!!b.defeated,x:Number.isFinite(b.x)?b.x:32*api.T+16,y:Number.isFinite(b.y)?b.y:26*api.T+16,hp:Math.max(0,Math.min(160,Number.isFinite(b.hp)?b.hp:160)),phase:b.phase===2?2:1,state:["idle","windup","dash","recover","defeated"].includes(b.state)?b.state:"idle",timer:Math.max(0,Number(b.timer)||0),cooldown:Math.max(0,Number(b.cooldown)||0),dirX:Number.isFinite(b.dirX)?b.dirX:0,dirY:Number.isFinite(b.dirY)?b.dirY:1,didHit:!!b.didHit,flash:0};
 if(state.boss.defeated)state.boss.active=false;
 syncNodes();
}
load(null);
api.registerSystem("survival",{serialize,load});
api.registerHook("resource",takeNode);
api.registerHook("action",bossDamage);
api.registerHook("update",update);
api.registerHook("render",render);
api.registerHook("hud",renderHUD);
api.registerHook("report",()=>({hunger:state.hunger,journalRead:state.journalRead,camp:state.camp,boss:{active:state.boss.active,defeated:state.boss.defeated,hp:state.boss.hp,maxHp:state.boss.maxHp,phase:state.boss.phase},availableResources:state.nodes.filter(n=>n.available).length}));
document.getElementById("survivalCampBtn")?.addEventListener("click",()=>state.camp?restAtCamp():buildCamp());
document.getElementById("survivalEatBtn")?.addEventListener("click",eat);
document.getElementById("survivalCookBtn")?.addEventListener("click",cookStew);
renderHUD();
api.log("Sobrevivência narrativa carregada · fome, coleta regional, acampamento e Vigia Afogado.");
window.SurvivalWorld={state,buildCamp,eat,cookStew,restAtCamp,awakenBoss,resolveBossByKnowledge(){if(state.boss.defeated)return false;state.boss.active=false;state.boss.hp=0;defeatBoss("logic");return true}};
})();