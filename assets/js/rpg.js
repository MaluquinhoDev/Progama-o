(() => {
"use strict";
const api=window.GameAPI;
if(!api){console.error("GameAPI não foi inicializada");return}
const state={
  version:1,hp:30,maxHp:30,attackCooldown:0,invulnerable:0,dodgeCooldown:0,dodgeTimer:0,attackFlash:0,crafts:0,craftedRecipes:[],kills:0,rocksMined:0,hudTimer:0,
  npcMet:[],npcScenes:[],dayCycle:0,lastMinute:-1,npcRelationships:{ana:{trust:0,talks:0,lastSlot:-1,lastCycle:-1,rewarded:false},beto:{trust:0,talks:0,lastSlot:-1,lastCycle:-1,rewarded:false},lia:{trust:0,talks:0,lastSlot:-1,lastCycle:-1,rewarded:false}},
  enemies:[
    {id:"slime-01",type:"slime",x:18*api.T+16,y:9*api.T+16,spawnX:18*api.T+16,spawnY:9*api.T+16,hp:18,maxHp:18,damage:3,speed:30,attack:0,wander:0,phase:0,combatState:"idle",stateTimer:0,attackCooldown:0,attackDirX:0,attackDirY:1,didHit:false},
    {id:"slime-02",type:"slime",x:21*api.T+16,y:13*api.T+16,spawnX:21*api.T+16,spawnY:13*api.T+16,hp:18,maxHp:18,damage:3,speed:30,attack:0,wander:0,phase:1,combatState:"idle",stateTimer:0,attackCooldown:0,attackDirX:0,attackDirY:1,didHit:false},
    {id:"wolf-01",type:"wolf",x:39*api.T+16,y:22*api.T+16,spawnX:39*api.T+16,spawnY:22*api.T+16,hp:34,maxHp:34,damage:6,speed:48,attack:0,wander:0,phase:2,combatState:"idle",stateTimer:0,attackCooldown:0,attackDirX:0,attackDirY:1,didHit:false}
  ],
  wildlife:[
    {id:"rabbit-01",x:25*api.T+16,y:7*api.T+16,phase:0},
    {id:"rabbit-02",x:27*api.T+16,y:22*api.T+16,phase:2}
  ],
  equipment:{weapon:null,armor:null},unlocked:["bestiary"],active:["bestiary"],
  achievements:[],worldFlags:[],colonyTimer:0,lastNpcSchedule:-1
};
const items={
  wood_sword:["🗡️","Espada de madeira"],wood_pickaxe:["⛏️","Picareta de madeira"],
  slime_gel:["🟢","Gel de gosma"],wolf_fang:["🦷","Presa de lobo"],hide:["🟫","Couro"],
  herb:["🌿","Erva medicinal"],potion:["🧪","Poção de cura"],iron_ore:["⛏️","Minério de ferro"],
  iron_ingot:["🧱","Lingote de ferro"],iron_sword:["⚔️","Espada de ferro"],
  iron_armor:["🛡️","Armadura de ferro"],food:["🍲","Refeição"]
};
Object.entries(items).forEach(([id,data])=>api.registerItem(id,data[0],data[1]));
const stations=[
  {id:"workbench",name:"Bancada",x:14,y:8,kind:"workbench"},
  {id:"forge",name:"Forja",x:17,y:8,kind:"forge"}
];
const recipes=[
  {id:"wood_sword",name:"Espada de madeira",station:"workbench",needs:{wood:3,stone:2},gives:{wood_sword:1},desc:"Uma arma simples para se defender."},
  {id:"wood_pickaxe",name:"Picareta de madeira",station:"workbench",needs:{wood:2,stone:3},gives:{wood_pickaxe:1},desc:"Ferramenta para extrair minério."},
  {id:"potion",name:"Poção de cura",station:"workbench",module:"alchemy",needs:{herb:2,slime_gel:1},gives:{potion:1},desc:"Recupera 12 pontos de vida."},
  {id:"iron_ingot",name:"Fundir lingote de ferro",station:"forge",module:"engineering",needs:{iron_ore:2,wood:1},gives:{iron_ingot:1},desc:"Processa minério usando madeira como combustível."},
  {id:"iron_sword",name:"Espada de ferro",station:"forge",module:"engineering",needs:{iron_ingot:3,wood:1},gives:{iron_sword:1},desc:"Uma arma mais forte e durável."},
  {id:"iron_armor",name:"Armadura de ferro",station:"forge",module:"engineering",needs:{iron_ingot:5,hide:2},gives:{iron_armor:1},desc:"Reduz o dano recebido."}
];
const modules=[
  {id:"bestiary",name:"Bestiário",desc:"Registra criaturas, hábitos, fraquezas e materiais.",unlock:"Disponível desde o início."},
  {id:"alchemy",name:"Alquimia",desc:"Libera poções e receitas de cura.",unlock:"Derrote uma Gosma do Vale e obtenha gel."},
  {id:"engineering",name:"Engenharia",desc:"Libera fundição e equipamentos de ferro.",unlock:"Fabrique três itens diferentes."},
  {id:"colony",name:"Colônia",desc:"O assentamento produz refeições periodicamente.",unlock:"Restaure o transmissor principal."}
];
const achievements=[
  {id:"first_kill",name:"Primeiro confronto",desc:"Derrote sua primeira criatura."},
  {id:"first_craft",name:"Mãos habilidosas",desc:"Fabrique seu primeiro objeto."},
  {id:"first_potion",name:"Um gole de esperança",desc:"Prepare sua primeira poção."},
  {id:"iron_age",name:"A idade do ferro",desc:"Fabrique uma espada de ferro."},
  {id:"explorer",name:"Além da clareira",descubra:"Explore a região distante do Vale.",desc:"Chegue à região oriental do mapa."},
  {id:"guardian",name:"Protetor do Vale",desc:"Derrote o Lobo Sombrio."},
  {id:"builder",name:"Pequena comunidade",desc:"Ative o módulo Colônia."},
  {id:"signal_guardian",name:"O sinal não ficará sozinho",desc:"Fabrique uma espada de madeira e derrote uma Gosma do Vale; a estação ganha proteção."},
  {id:"living_valley",name:"O Vale voltou a lembrar",desc:"Restaure as variáveis e devolva memória, irrigação e vida à região oriental."}
];
function hasModule(id){return state.active.includes(id)&&state.unlocked.includes(id)}
function unlockModule(id){if(!state.unlocked.includes(id)){state.unlocked.push(id);api.log("Módulo descoberto: "+modules.find(m=>m.id===id).name);api.toast("NOVO MÓDULO: "+modules.find(m=>m.id===id).name);if(id==="colony")award("builder");api.save(true)}}
function award(id){if(state.achievements.includes(id))return;const a=achievements.find(x=>x.id===id);if(!a)return;state.achievements.push(id);api.log("Conquista desbloqueada: "+a.name);api.toast("CONQUISTA: "+a.name);api.save(true)}
function addLoot(id,n){api.addItem(id,n)}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function nearestEnemy(range){return state.enemies.filter(e=>e.hp>0&&distance(e,api.player)<=range).sort((a,b)=>distance(a,api.player)-distance(b,api.player))[0]}
function enemyInFront(range){const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[api.player.dir]||[0,1];return state.enemies.filter(e=>e.hp>0&&distance(e,api.player)<=range).map(e=>{const dx=e.x-api.player.x,dy=e.y-api.player.y,d=Math.max(1,Math.hypot(dx,dy));return {e,d,dot:(dx*v[0]+dy*v[1])/d}}).filter(x=>x.dot>=.25&&api.lineOfSight(api.player.x,api.player.y,x.e.x,x.e.y)).sort((a,b)=>a.d-b.d)[0]?.e}
function attack(){
  if(state.attackCooldown>0)return;
  state.attackCooldown=.42;state.attackFlash=.16;
  const target=enemyInFront(58);
  if(!target){api.toast("Vire-se para a criatura e aproxime-se sem obstáculos.");return}
  const weapon=state.equipment.weapon;
  const damage=weapon==="iron_sword"?16:weapon==="wood_sword"?10:4;
  target.hp=Math.max(0,target.hp-damage);target.flash=.2;
  api.log("Golpe confirmado: "+target.type+" recebeu "+damage+" de dano ("+target.hp+"/"+target.maxHp+").");
  api.toast("ACERTOU · -"+damage+" VIDA");
  if(target.hp<=0)defeat(target);
}
function dodge(){
  if(state.dodgeCooldown>0){api.toast("ESQUIVA EM RECARGA");return}
  const dir={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[api.player.dir]||[0,1];
  const distance=46,dx=dir[0]*distance,dy=dir[1]*distance;
  let moved=false;
  if(!api.blockedAtPosition(api.player.x+dx,api.player.y)){api.player.x+=dx;moved=true}
  if(!api.blockedAtPosition(api.player.x,api.player.y+dy)){api.player.y+=dy;moved=true}
  if(!moved){api.toast("SEM ESPAÇO PARA ESQUIVAR");return}
  state.dodgeCooldown=1.15;state.dodgeTimer=.18;state.invulnerable=Math.max(state.invulnerable,.38);
  api.log("Esquiva executada · janela defensiva de 0,38 s.");
  api.toast("ESQUIVA");
  api.save(true);
}
function moveEnemy(e,dx,dy){
  const nx=e.x+dx,ny=e.y+dy;let moved=false;
  if(!api.blockedAtPosition(nx,e.y)){e.x=nx;moved=true}
  if(!api.blockedAtPosition(e.x,ny)){e.y=ny;moved=true}
  return moved;
}
function updateEnemy(e,dt){
  if(e.hp<=0){
    e.respawnTimer=Math.max(0,(e.respawnTimer||0)-dt);
    if(e.respawnTimer===0){e.hp=e.maxHp;e.x=e.spawnX??e.x;e.y=e.spawnY??e.y;e.attack=0;e.flash=0;e.combatState="idle";e.stateTimer=0;e.attackCooldown=0;api.log("Uma criatura retornou à região onde vivia: "+e.type)}
    return;
  }
  e.flash=Math.max(0,(e.flash||0)-dt);
  e.attackCooldown=Math.max(0,(e.attackCooldown||0)-dt);
  const d=distance(e,api.player),range=e.type==="slime"?138:198;
  const visible=d<range&&api.lineOfSight(e.x,e.y,api.player.x,api.player.y);
  if(!visible){
    e.combatState="idle";e.stateTimer=0;e.didHit=false;e.wander=(e.wander||0)-dt;
    if(e.wander<=0){e.wander=1.3+((state.kills+e.phase)%2);e.dir=e.dir===undefined?1:-e.dir}
    const moved=moveEnemy(e,(e.dir||1)*e.speed*.18*dt,0);
    if(!moved)e.dir=-(e.dir||1);
    return;
  }
  const slime=e.type==="slime",preferred=slime?48:70;
  if(!e.combatState)e.combatState="idle";
  if(e.combatState==="idle"||e.combatState==="chase"){
    if(d>preferred){
      e.combatState="chase";
      const dx=(api.player.x-e.x)/Math.max(1,d),dy=(api.player.y-e.y)/Math.max(1,d);
      if(!moveEnemy(e,dx*e.speed*dt,dy*e.speed*dt))moveEnemy(e,-dy*e.speed*dt,dx*e.speed*dt);
    }else if(e.attackCooldown<=0){
      e.combatState="windup";e.stateTimer=slime?.62:.82;e.didHit=false;
      e.attackDirX=(api.player.x-e.x)/Math.max(1,d);e.attackDirY=(api.player.y-e.y)/Math.max(1,d);
    }
  }else if(e.combatState==="windup"){
    e.stateTimer-=dt;
    if(e.stateTimer<=0){e.combatState="dash";e.stateTimer=slime?.22:.3}
  }else if(e.combatState==="dash"){
    const speed=slime?142:188;
    moveEnemy(e,e.attackDirX*speed*dt,e.attackDirY*speed*dt);
    if(!e.didHit&&distance(e,api.player)<=27&&api.lineOfSight(e.x,e.y,api.player.x,api.player.y)){
      e.didHit=true;damagePlayer(e.damage);
    }
    e.stateTimer-=dt;
    if(e.stateTimer<=0){e.combatState="recover";e.stateTimer=slime?.72:1.05;e.attackCooldown=slime?1.05:1.35}
  }else if(e.combatState==="recover"){
    e.stateTimer-=dt;
    if(e.stateTimer<=0)e.combatState="chase";
  }
}
function npcSlot(){
  const hour=Math.floor(api.getDay()/60);
  return hour<6||hour>=20?0:hour<12?1:hour<18?2:3;
}
function findNpcPath(person,targetX,targetY){
  const width=api.W||48,height=api.H||32,T=api.T;
  const sx=Math.max(0,Math.min(width-1,Math.floor(person.x/T))),sy=Math.max(0,Math.min(height-1,Math.floor(person.y/T)));
  const tx=Math.max(0,Math.min(width-1,Math.floor(targetX/T))),ty=Math.max(0,Math.min(height-1,Math.floor(targetY/T)));
  const start=sy*width+sx,goal=ty*width+tx,total=width*height;
  if(start===goal)return [];
  const parent=new Int32Array(total);parent.fill(-1);parent[start]=start;
  const queue=new Int32Array(total);let head=0,tail=0;queue[tail++]=start;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  while(head<tail&&parent[goal]===-1){
    const current=queue[head++],x=current%width,y=Math.floor(current/width);
    for(const [dx,dy] of dirs){
      const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=width||ny>=height)continue;
      const next=ny*width+nx;if(parent[next]!==-1)continue;
      if(next!==goal&&api.blockedAtPosition(nx*T+16,ny*T+16))continue;
      if(next===goal&&api.blockedAtPosition(nx*T+16,ny*T+16))continue;
      parent[next]=current;queue[tail++]=next;
    }
  }
  if(parent[goal]===-1)return [];
  const path=[];let cursor=goal;
  while(cursor!==start){path.push({x:(cursor%width)*T+16,y:Math.floor(cursor/width)*T+16});cursor=parent[cursor]}
  path.reverse();return path;
}
function updateNPCs(dt){
  const slot=npcSlot();
  const schedules={
    ana:[{x:12,y:8},{x:13,y:10},{x:15,y:17},{x:13,y:10}],
    beto:[{x:29,y:15},{x:15,y:11},{x:30,y:14},{x:30,y:14}],
    lia:[{x:45,y:12},{x:44,y:11},{x:45,y:13},{x:44,y:12}]
  };
  if(slot!==state.lastNpcSchedule){
    state.lastNpcSchedule=slot;
    Object.entries(schedules).forEach(([id,points])=>{
      const person=api.npc.find(n=>n.id===id);
      if(person&&(id!=="lia"||api.hasStoryFlag("eastGateOpen"))){
        const p=points[slot];person.targetX=p.x*api.T+16;person.targetY=p.y*api.T+16;
        person.routePath=findNpcPath(person,person.targetX,person.targetY);person.routeIndex=0;
      }
    });
  }
  Object.keys(schedules).forEach(id=>{
    const person=api.npc.find(n=>n.id===id);
    if(!person||!Number.isFinite(person.targetX)||!Number.isFinite(person.targetY))return;
    if(distance(person,api.player)<30)return;
    if(!Array.isArray(person.routePath))person.routePath=findNpcPath(person,person.targetX,person.targetY);
    while(person.routeIndex<(person.routePath||[]).length&&distance(person,person.routePath[person.routeIndex])<4)person.routeIndex++;
    const waypoint=person.routePath[person.routeIndex];
    if(!waypoint){
      if(distance(person,{x:person.targetX,y:person.targetY})<3){person.x=person.targetX;person.y=person.targetY}
      else person.routePath=findNpcPath(person,person.targetX,person.targetY),person.routeIndex=0;
      return;
    }
    const dx=waypoint.x-person.x,dy=waypoint.y-person.y,d=Math.max(1,Math.hypot(dx,dy)),step=Math.min(d,34*dt);
    if(!moveEnemy(person,dx/d*step,dy/d*step)){
      person.routePath=findNpcPath(person,person.targetX,person.targetY);person.routeIndex=0;
    }
  });
}
function updateNpcScenes(){
  if(!api.hasStoryFlag("relayPowered"))return;
  const ana=api.npc.find(n=>n.id==="ana"),beto=api.npc.find(n=>n.id==="beto");
  if(!ana||!beto||distance(ana,beto)>82||distance(api.player,ana)>190)return;
  const scene=api.hasStoryFlag("memoryCoreRestored")?"memory":api.hasStoryFlag("lighthouseLit")?"lighthouse":"relay";
  if(state.npcScenes.includes(scene))return;
  state.npcScenes.push(scene);
  const lines={
    relay:"ANA: O transmissor voltou. Como sabemos que a mensagem chegou inteira?\nBETO: Primeiro observamos a saída; depois confiamos no resultado.",
    lighthouse:"ANA: A luz alcançou a outra margem.\nBETO: E agora precisamos garantir que o caminho continue seguro.",
    memory:"ANA: O Vale voltou a guardar o que aconteceu.\nBETO: Então não precisamos começar do zero toda vez."
  };
  api.log("Cena entre Ana e Beto · "+scene+"\n"+lines[scene]);
  api.toast("ANA E BETO · "+(scene==="relay"?"A ESTAÇÃO RESPONDE":scene==="lighthouse"?"A LUZ ALCANÇOU A MARGEM":"O VALE LEMBRA"));
  api.save(true);
}
phase:2}
  ],
  equipment:{weapon:null,armor:null},unlocked:["bestiary"],active:["bestiary"],
  achievements:[],worldFlags:[],colonyTimer:0,lastNpcSchedule:-1
};
const items={
  wood_sword:["🗡️","Espada de madeira"],wood_pickaxe:["⛏️","Picareta de madeira"],
  slime_gel:["🟢","Gel de gosma"],wolf_fang:["🦷","Presa de lobo"],hide:["🟫","Couro"],
  herb:["🌿","Erva medicinal"],potion:["🧪","Poção de cura"],iron_ore:["⛏️","Minério de ferro"],
  iron_ingot:["🧱","Lingote de ferro"],iron_sword:["⚔️","Espada de ferro"],
  iron_armor:["🛡️","Armadura de ferro"],food:["🍲","Refeição"]
};
Object.entries(items).forEach(([id,data])=>api.registerItem(id,data[0],data[1]));
const stations=[
  {id:"workbench",name:"Bancada",x:14,y:8,kind:"workbench"},
  {id:"forge",name:"Forja",x:17,y:8,kind:"forge"}
];
const recipes=[
  {id:"wood_sword",name:"Espada de madeira",station:"workbench",needs:{wood:3,stone:2},gives:{wood_sword:1},desc:"Uma arma simples para se defender."},
  {id:"wood_pickaxe",name:"Picareta de madeira",station:"workbench",needs:{wood:2,stone:3},gives:{wood_pickaxe:1},desc:"Ferramenta para extrair minério."},
  {id:"potion",name:"Poção de cura",station:"workbench",module:"alchemy",needs:{herb:2,slime_gel:1},gives:{potion:1},desc:"Recupera 12 pontos de vida."},
  {id:"iron_ingot",name:"Fundir lingote de ferro",station:"forge",module:"engineering",needs:{iron_ore:2,wood:1},gives:{iron_ingot:1},desc:"Processa minério usando madeira como combustível."},
  {id:"iron_sword",name:"Espada de ferro",station:"forge",module:"engineering",needs:{iron_ingot:3,wood:1},gives:{iron_sword:1},desc:"Uma arma mais forte e durável."},
  {id:"iron_armor",name:"Armadura de ferro",station:"forge",module:"engineering",needs:{iron_ingot:5,hide:2},gives:{iron_armor:1},desc:"Reduz o dano recebido."}
];
const modules=[
  {id:"bestiary",name:"Bestiário",desc:"Registra criaturas, hábitos, fraquezas e materiais.",unlock:"Disponível desde o início."},
  {id:"alchemy",name:"Alquimia",desc:"Libera poções e receitas de cura.",unlock:"Derrote uma Gosma do Vale e obtenha gel."},
  {id:"engineering",name:"Engenharia",desc:"Libera fundição e equipamentos de ferro.",unlock:"Fabrique três itens diferentes."},
  {id:"colony",name:"Colônia",desc:"O assentamento produz refeições periodicamente.",unlock:"Restaure o transmissor principal."}
];
const achievements=[
  {id:"first_kill",name:"Primeiro confronto",desc:"Derrote sua primeira criatura."},
  {id:"first_craft",name:"Mãos habilidosas",desc:"Fabrique seu primeiro objeto."},
  {id:"first_potion",name:"Um gole de esperança",desc:"Prepare sua primeira poção."},
  {id:"iron_age",name:"A idade do ferro",desc:"Fabrique uma espada de ferro."},
  {id:"explorer",name:"Além da clareira",descubra:"Explore a região distante do Vale.",desc:"Chegue à região oriental do mapa."},
  {id:"guardian",name:"Protetor do Vale",desc:"Derrote o Lobo Sombrio."},
  {id:"builder",name:"Pequena comunidade",desc:"Ative o módulo Colônia."},
  {id:"signal_guardian",name:"O sinal não ficará sozinho",desc:"Fabrique uma espada de madeira e derrote uma Gosma do Vale; a estação ganha proteção."},
  {id:"living_valley",name:"O Vale voltou a lembrar",desc:"Restaure as variáveis e devolva memória, irrigação e vida à região oriental."}
];
function hasModule(id){return state.active.includes(id)&&state.unlocked.includes(id)}
function unlockModule(id){if(!state.unlocked.includes(id)){state.unlocked.push(id);api.log("Módulo descoberto: "+modules.find(m=>m.id===id).name);api.toast("NOVO MÓDULO: "+modules.find(m=>m.id===id).name);if(id==="colony")award("builder");api.save(true)}}
function award(id){if(state.achievements.includes(id))return;const a=achievements.find(x=>x.id===id);if(!a)return;state.achievements.push(id);api.log("Conquista desbloqueada: "+a.name);api.toast("CONQUISTA: "+a.name);api.save(true)}
function addLoot(id,n){api.addItem(id,n)}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function nearestEnemy(range){return state.enemies.filter(e=>e.hp>0&&distance(e,api.player)<=range).sort((a,b)=>distance(a,api.player)-distance(b,api.player))[0]}
function enemyInFront(range){const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[api.player.dir]||[0,1];return state.enemies.filter(e=>e.hp>0&&distance(e,api.player)<=range).map(e=>{const dx=e.x-api.player.x,dy=e.y-api.player.y,d=Math.max(1,Math.hypot(dx,dy));return {e,d,dot:(dx*v[0]+dy*v[1])/d}}).filter(x=>x.dot>=.25&&api.lineOfSight(api.player.x,api.player.y,x.e.x,x.e.y)).sort((a,b)=>a.d-b.d)[0]?.e}
function attack(){
  if(state.attackCooldown>0)return;
  state.attackCooldown=.42;state.attackFlash=.16;
  const target=enemyInFront(58);
  if(!target){api.toast("Vire-se para a criatura e aproxime-se sem obstáculos.");return}
  const weapon=state.equipment.weapon;
  const damage=weapon==="iron_sword"?16:weapon==="wood_sword"?10:4;
  target.hp=Math.max(0,target.hp-damage);target.flash=.2;
  api.log("Golpe confirmado: "+target.type+" recebeu "+damage+" de dano ("+target.hp+"/"+target.maxHp+").");
  api.toast("ACERTOU · -"+damage+" VIDA");
  if(target.hp<=0)defeat(target);
}
function dodge(){
  if(state.dodgeCooldown>0){api.toast("ESQUIVA EM RECARGA");return}
  const dir={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[api.player.dir]||[0,1];
  const distance=46,dx=dir[0]*distance,dy=dir[1]*distance;
  let moved=false;
  if(!api.blockedAtPosition(api.player.x+dx,api.player.y)){api.player.x+=dx;moved=true}
  if(!api.blockedAtPosition(api.player.x,api.player.y+dy)){api.player.y+=dy;moved=true}
  if(!moved){api.toast("SEM ESPAÇO PARA ESQUIVAR");return}
  state.dodgeCooldown=1.15;state.dodgeTimer=.18;state.invulnerable=Math.max(state.invulnerable,.38);
  api.log("Esquiva executada · janela defensiva de 0,38 s.");
  api.toast("ESQUIVA");
  api.save(true);
}
function moveEnemy(e,dx,dy){
  const nx=e.x+dx,ny=e.y+dy;let moved=false;
  if(!api.blockedAtPosition(nx,e.y)){e.x=nx;moved=true}
  if(!api.blockedAtPosition(e.x,ny)){e.y=ny;moved=true}
  return moved;
}
function updateEnemy(e,dt){
  if(e.hp<=0){
    e.respawnTimer=Math.max(0,(e.respawnTimer||0)-dt);
    if(e.respawnTimer===0){e.hp=e.maxHp;e.x=e.spawnX??e.x;e.y=e.spawnY??e.y;e.attack=0;e.flash=0;e.combatState="idle";e.stateTimer=0;e.attackCooldown=0;api.log("Uma criatura retornou à região onde vivia: "+e.type)}
    return;
  }
  e.flash=Math.max(0,(e.flash||0)-dt);
  e.attackCooldown=Math.max(0,(e.attackCooldown||0)-dt);
  const d=distance(e,api.player),range=e.type==="slime"?138:198;
  const visible=d<range&&api.lineOfSight(e.x,e.y,api.player.x,api.player.y);
  if(!visible){
    e.combatState="idle";e.stateTimer=0;e.didHit=false;e.wander=(e.wander||0)-dt;
    if(e.wander<=0){e.wander=1.3+((state.kills+e.phase)%2);e.dir=e.dir===undefined?1:-e.dir}
    const moved=moveEnemy(e,(e.dir||1)*e.speed*.18*dt,0);
    if(!moved)e.dir=-(e.dir||1);
    return;
  }
  const slime=e.type==="slime",preferred=slime?48:70;
  if(!e.combatState)e.combatState="idle";
  if(e.combatState==="idle"||e.combatState==="chase"){
    if(d>preferred){
      e.combatState="chase";
      const dx=(api.player.x-e.x)/Math.max(1,d),dy=(api.player.y-e.y)/Math.max(1,d);
      if(!moveEnemy(e,dx*e.speed*dt,dy*e.speed*dt))moveEnemy(e,-dy*e.speed*dt,dx*e.speed*dt);
    }else if(e.attackCooldown<=0){
      e.combatState="windup";e.stateTimer=slime?.62:.82;e.didHit=false;
      e.attackDirX=(api.player.x-e.x)/Math.max(1,d);e.attackDirY=(api.player.y-e.y)/Math.max(1,d);
    }
  }else if(e.combatState==="windup"){
    e.stateTimer-=dt;
    if(e.stateTimer<=0){e.combatState="dash";e.stateTimer=slime?.22:.3}
  }else if(e.combatState==="dash"){
    const speed=slime?142:188;
    moveEnemy(e,e.attackDirX*speed*dt,e.attackDirY*speed*dt);
    if(!e.didHit&&distance(e,api.player)<=27&&api.lineOfSight(e.x,e.y,api.player.x,api.player.y)){
      e.didHit=true;damagePlayer(e.damage);
    }
    e.stateTimer-=dt;
    if(e.stateTimer<=0){e.combatState="recover";e.stateTimer=slime?.72:1.05;e.attackCooldown=slime?1.05:1.35}
  }else if(e.combatState==="recover"){
    e.stateTimer-=dt;
    if(e.stateTimer<=0)e.combatState="chase";
  }
}
function npcSlot(){
  const hour=Math.floor(api.getDay()/60);
  return hour<6||hour>=20?0:hour<12?1:hour<18?2:3;
}
function updateNPCs(dt){
  const slot=npcSlot();
  const schedules={
    ana:[{x:12,y:8},{x:13,y:10},{x:15,y:17},{x:13,y:10}],
    beto:[{x:29,y:15},{x:19,y:8},{x:30,y:14},{x:30,y:14}],
    lia:[{x:45,y:12},{x:44,y:11},{x:45,y:13},{x:44,y:12}]
  };
  if(slot!==state.lastNpcSchedule){
    state.lastNpcSchedule=slot;
    Object.entries(schedules).forEach(([id,points])=>{
      const person=api.npc.find(n=>n.id===id);
      if(person&& (id!=="lia"||api.hasStoryFlag("eastGateOpen"))){
        const p=points[slot];person.targetX=p.x*api.T+16;person.targetY=p.y*api.T+16;
      }
    });
  }
  Object.keys(schedules).forEach(id=>{
    const person=api.npc.find(n=>n.id===id);
    if(!person||!Number.isFinite(person.targetX)||!Number.isFinite(person.targetY))return;
    if(distance(person,api.player)<30)return;
    let dx=person.targetX-person.x,dy=person.targetY-person.y;
    if(Math.hypot(dx,dy)<2){person.x=person.targetX;person.y=person.targetY;return}
    const step=34*dt,moveX=Math.sign(dx)*Math.min(Math.abs(dx),step);
    if(!api.blockedAtPosition(person.x+moveX,person.y)){person.x+=moveX;dx=person.targetX-person.x}
    const moveY=Math.sign(dy)*Math.min(Math.abs(dy),Math.max(0,step-Math.abs(moveX)));
    if(!api.blockedAtPosition(person.x,person.y+moveY))person.y+=moveY;
    if(Math.hypot(person.targetX-person.x,person.targetY-person.y)<2){person.x=person.targetX;person.y=person.targetY}
  });
}
function talkToNpc(id){
  const rel=state.npcRelationships[id];
  if(!rel||!state.npcMet.includes(id))return false;
  if(id==="ana"&&!api.hasStoryFlag("anaGreeting"))return false;
  if(id==="beto"&&!api.hasStoryFlag("betoAnalogy"))return false;
  if(id==="lia"&&!api.hasStoryFlag("eastGateOpen"))return false;
  const names={ana:"ANA // VIAJANTE",beto:"BETO // CONSTRUTOR",lia:"LIA // CARTÓGRAFA"};
  const nearbyThreat=state.enemies.find(enemy=>enemy.hp>0&&distance(enemy,api.npc.find(person=>person.id===id)||api.player)<125);
  const context=id==="ana"?(nearbyThreat?"Tem uma criatura rondando por perto. Não quero que ninguém se machuque.":api.hasStoryFlag("memoryCoreRestored")?"O Núcleo de Memória voltou a funcionar; agora o Vale consegue guardar o que aconteceu.":api.hasStoryFlag("eastGateOpen")?"O portão oriental abriu e Lia já está mapeando a margem.":api.hasStoryFlag("lighthouseLit")?"O farol iluminou a passagem sobre a água.":api.hasStoryFlag("relayPowered")?"O transmissor voltou a enviar sinais.": "A clareira ainda precisa de cuidado."):id==="beto"?(nearbyThreat?"Fique atento: ouvi movimento de criatura perto da oficina.":api.hasStoryFlag("signalLabComplete")?"O Laboratório de Sinais restaurou as máquinas e os alarmes.":api.hasStoryFlag("memoryCoreRestored")?"O Núcleo agora guarda valores; isso evita perder informações entre operações.":api.hasStoryFlag("eastGateOpen")?"O portão abriu a margem oriental e trouxe trabalho novo para o mapa.":api.hasStoryFlag("lighthouseLit")?"O farol aceso confirmou que o sinal atravessa a água.":api.hasStoryFlag("relayPowered")?"O transmissor voltou a funcionar. Agora precisamos testar cada saída.":"A bancada está pronta. Ainda há muito para construir."):(nearbyThreat?"Estou mantendo distância dessa criatura e registrando onde ela aparece.":api.hasStoryFlag("memoryCoreRestored")?"O Núcleo de Memória foi restaurado; o mapa agora registra a história do Vale.":api.hasStoryFlag("memoryCell7")?"A irrigação alcançou sete canteiros. A margem está mudando.":api.hasStoryFlag("memoryCell5")?"Cinco canteiros já recebem água. O jardim está se recuperando.":api.hasStoryFlag("memoryCell2")?"As primeiras células de irrigação voltaram a funcionar.":"O portão abriu uma margem que eu ainda não conhecia.");
  const slot=npcSlot(),canGrow=rel.lastCycle!==state.dayCycle||rel.lastSlot!==slot;
  const choices=[{label:canGrow?"Conversar um pouco":"Continuar a conversa",run:()=>{
    if(canGrow){rel.trust=Math.min(3,rel.trust+1);rel.talks++;rel.lastSlot=slot;rel.lastCycle=state.dayCycle;api.log(names[id]+" · vínculo "+rel.trust+"/3");}
    if(rel.trust>=2&&!rel.rewarded){
      rel.rewarded=true;
      const reward=id==="ana"?["herb",1]:id==="beto"?["wood",2]:["paper",1];
      api.addItem(reward[0],reward[1]);
      api.log(names[id]+" compartilhou recursos após criar confiança.");
      api.toast("CONFIANÇA AUMENTOU · PRESENTE RECEBIDO");
    }else api.toast(canGrow?"A conversa fortaleceu a confiança.":"Vocês já conversaram neste período.");
    api.save(true);
  }},{label:"Perguntar sobre o Vale",run:()=>api.showDialog(names[id],"O que mudou",context,[{label:"Obrigado por contar",run:()=>{}}])}];
  api.showDialog(names[id],rel.trust>=2?"Uma conversa familiar":"Entre conhecidos",context+"\n\nConversas constroem confiança aos poucos. Cada período do dia permite uma conversa significativa.",choices);
  return true;
}
function defeat(enemy){
  state.kills++;
  if(enemy.type==="slime"){addLoot("slime_gel",1);addLoot("herb",1);unlockModule("alchemy")}
  else if(enemy.type==="wolf"){addLoot("wolf_fang",1);addLoot("hide",2);award("guardian")}
  if(enemy.type==="slime"&&!state.worldFlags.includes("slimeDefeated"))state.worldFlags.push("slimeDefeated");
  if(state.kills===1)award("first_kill");
  api.log("Criatura derrotada: "+enemy.type+" · ela retornará após um período de descanso.");
  enemy.hp=0;enemy.respawnTimer=45;enemy.attack=0;
  checkSignalQuest();api.save(true);
}
function checkSignalQuest(){
 if(state.worldFlags.includes("signalQuestAccepted")&&state.worldFlags.includes("woodSwordCrafted")&&state.worldFlags.includes("slimeDefeated")&&!state.worldFlags.includes("signalSecured")){state.worldFlags.push("signalSecured");award("signal_guardian");api.addItem("herb",2);api.log("Missão paralela concluída: a clareira está protegida. Ana e Beto podem trabalhar sem a ameaça das gosmas.");api.toast("CLAREIRA PROTEGIDA · +2 ERVAS");}
}
function damagePlayer(amount){
  if(state.invulnerable>0)return;
  const armor=state.equipment.armor==="iron_armor"?Math.ceil(amount*.55):0;
  const actual=Math.max(1,amount-armor);
  state.hp=Math.max(0,state.hp-actual);state.invulnerable=1;
  api.log("O jogador recebeu "+actual+" de dano.");
  if(state.hp<=0){
    state.hp=state.maxHp;api.player.x=7*api.T+16;api.player.y=7*api.T+16;
    api.toast("VOCÊ DESMAIOU. Foi levado de volta ao marco; seus itens foram preservados.");
    api.log("Retorno ao marco inicial após desmaio.");
  }else api.toast("VIDA -"+actual);
  renderHUD();api.save(true);
}
function updateEnemy(e,dt){
  if(e.hp<=0){
    e.respawnTimer=Math.max(0,(e.respawnTimer||0)-dt);
    if(e.respawnTimer===0){e.hp=e.maxHp;e.x=e.spawnX??e.x;e.y=e.spawnY??e.y;e.attack=0;e.flash=0;e.combatState="idle";e.stateTimer=0;e.attackCooldown=0;api.log("Uma criatura retornou à região onde vivia: "+e.type)}
    return;
  }
  e.flash=Math.max(0,(e.flash||0)-dt);
  e.attackCooldown=Math.max(0,(e.attackCooldown||0)-dt);
  const d=distance(e,api.player),range=e.type==="slime"?138:198;
  const visible=d<range&&api.lineOfSight(e.x,e.y,api.player.x,api.player.y);
  if(!visible){
    e.combatState="idle";e.stateTimer=0;e.didHit=false;e.wander=(e.wander||0)-dt;
    if(e.wander<=0){e.wander=1.3+((state.kills+e.phase)%2);e.dir=e.dir===undefined?1:-e.dir}
    const moved=moveEnemy(e,(e.dir||1)*e.speed*.18*dt,0);
    if(!moved)e.dir=-(e.dir||1);
    return;
  }
  const slime=e.type==="slime",preferred=slime?48:70;
  if(!e.combatState)e.combatState="idle";
  if(e.combatState==="idle"||e.combatState==="chase"){
    if(d>preferred){
      e.combatState="chase";
      const dx=(api.player.x-e.x)/Math.max(1,d),dy=(api.player.y-e.y)/Math.max(1,d);
      moveEnemy(e,dx*e.speed*dt,dy*e.speed*dt);
    }else if(e.attackCooldown<=0){
      e.combatState="windup";e.stateTimer=slime?0.62:0.82;e.didHit=false;
      e.attackDirX=(api.player.x-e.x)/Math.max(1,d);e.attackDirY=(api.player.y-e.y)/Math.max(1,d);
    }
  }else if(e.combatState==="windup"){
    e.stateTimer-=dt;
    if(e.stateTimer<=0){e.combatState="dash";e.stateTimer=slime?0.22:0.3}
  }else if(e.combatState==="dash"){
    const speed=slime?142:188;
    moveEnemy(e,e.attackDirX*speed*dt,e.attackDirY*speed*dt);
    if(!e.didHit&&distance(e,api.player)<=27&&api.lineOfSight(e.x,e.y,api.player.x,api.player.y)){
      e.didHit=true;damagePlayer(e.damage);
    }
    e.stateTimer-=dt;
    if(e.stateTimer<=0){e.combatState="recover";e.stateTimer=slime?0.72:1.05;e.attackCooldown=slime?1.05:1.35}
  }else if(e.combatState==="recover"){
    e.stateTimer-=dt;
    if(e.stateTimer<=0)e.combatState="chase";
  }
}
function findNpcPath(person,targetX,targetY){
  const width=api.W||48,height=api.H||32,T=api.T;
  const sx=Math.max(0,Math.min(width-1,Math.floor(person.x/T))),sy=Math.max(0,Math.min(height-1,Math.floor(person.y/T)));
  const tx=Math.max(0,Math.min(width-1,Math.floor(targetX/T))),ty=Math.max(0,Math.min(height-1,Math.floor(targetY/T)));
  const start=sy*width+sx,goal=ty*width+tx,total=width*height;
  if(start===goal)return [];
  const parent=new Int32Array(total);parent.fill(-1);parent[start]=start;
  const queue=new Int32Array(total);let head=0,tail=0;queue[tail++]=start;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  while(head<tail&&parent[goal]===-1){
    const current=queue[head++],x=current%width,y=Math.floor(current/width);
    for(const [dx,dy] of dirs){
      const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=width||ny>=height)continue;
      const next=ny*width+nx;if(parent[next]!==-1)continue;
      if(next!==goal&&api.blockedAtPosition(nx*T+16,ny*T+16))continue;
      if(next===goal&&api.blockedAtPosition(nx*T+16,ny*T+16))continue;
      parent[next]=current;queue[tail++]=next;
    }
  }
  if(parent[goal]===-1)return [];
  const path=[];let cursor=goal;
  while(cursor!==start){path.push({x:(cursor%width)*T+16,y:Math.floor(cursor/width)*T+16});cursor=parent[cursor]}
  path.reverse();return path;
}
function updateNPCs(dt){
  const slot=npcSlot();
  const schedules={
    ana:[{x:12,y:8},{x:13,y:10},{x:15,y:17},{x:13,y:10}],
    beto:[{x:29,y:15},{x:15,y:11},{x:30,y:14},{x:30,y:14}],
    lia:[{x:45,y:12},{x:44,y:11},{x:45,y:13},{x:44,y:12}]
  };
  if(slot!==state.lastNpcSchedule){
    state.lastNpcSchedule=slot;
    Object.entries(schedules).forEach(([id,points])=>{
      const person=api.npc.find(n=>n.id===id);
      if(person&&(id!=="lia"||api.hasStoryFlag("eastGateOpen"))){
        const p=points[slot];person.targetX=p.x*api.T+16;person.targetY=p.y*api.T+16;
        person.routePath=findNpcPath(person,person.targetX,person.targetY);person.routeIndex=0;
      }
    });
  }
  Object.keys(schedules).forEach(id=>{
    const person=api.npc.find(n=>n.id===id);
    if(!person||!Number.isFinite(person.targetX)||!Number.isFinite(person.targetY))return;
    if(distance(person,api.player)<30)return;
    if(!Array.isArray(person.routePath))person.routePath=findNpcPath(person,person.targetX,person.targetY);
    while(person.routeIndex<(person.routePath||[]).length&&distance(person,person.routePath[person.routeIndex])<4)person.routeIndex++;
    const waypoint=person.routePath[person.routeIndex];
    if(!waypoint){
      if(distance(person,{x:person.targetX,y:person.targetY})<3){person.x=person.targetX;person.y=person.targetY}
      else person.routePath=findNpcPath(person,person.targetX,person.targetY),person.routeIndex=0;
      return;
    }
    const dx=waypoint.x-person.x,dy=waypoint.y-person.y,d=Math.max(1,Math.hypot(dx,dy)),step=Math.min(d,34*dt);
    if(!moveEnemy(person,dx/d*step,dy/d*step)){
      person.routePath=findNpcPath(person,person.targetX,person.targetY);person.routeIndex=0;
    }
  });
}
function updateNpcScenes(){
  if(!api.hasStoryFlag("relayPowered"))return;
  const ana=api.npc.find(n=>n.id==="ana"),beto=api.npc.find(n=>n.id==="beto");
  if(!ana||!beto||distance(ana,beto)>82||distance(api.player,ana)>190)return;
  const scene=api.hasStoryFlag("memoryCoreRestored")?"memory":api.hasStoryFlag("lighthouseLit")?"lighthouse":"relay";
  if(state.npcScenes.includes(scene))return;
  state.npcScenes.push(scene);
  const lines={
    relay:"ANA: O transmissor voltou. Como sabemos que a mensagem chegou inteira?\nBETO: Primeiro observamos a saída; depois confiamos no resultado.",
    lighthouse:"ANA: A luz alcançou a outra margem.\nBETO: E agora precisamos garantir que o caminho continue seguro.",
    memory:"ANA: O Vale voltou a guardar o que aconteceu.\nBETO: Então não precisamos começar do zero toda vez."
  };
  api.log("Cena entre Ana e Beto · "+scene+"\n"+lines[scene]);
  api.toast("ANA E BETO · "+(scene==="relay"?"A ESTAÇÃO RESPONDE":scene==="lighthouse"?"A LUZ ALCANÇOU A MARGEM":"O VALE LEMBRA"));
  api.save(true);
}
function update(dt){
  if(api.isPaused())return;
  if(api.hasStoryFlag("memoryCoreRestored")){if(!state.wildlife.some(w=>w.id==="rabbit-east"))state.wildlife.push({id:"rabbit-east",x:45*api.T+16,y:13*api.T+16,phase:1});award("living_valley")}
  const currentMinute=api.getDay();
  if(state.lastMinute>=0&&currentMinute<state.lastMinute-120)state.dayCycle++;
  state.lastMinute=currentMinute;
  state.attackCooldown=Math.max(0,state.attackCooldown-dt);
  state.invulnerable=Math.max(0,state.invulnerable-dt);
  state.dodgeCooldown=Math.max(0,state.dodgeCooldown-dt);
  state.dodgeTimer=Math.max(0,state.dodgeTimer-dt);
  state.attackFlash=Math.max(0,state.attackFlash-dt);
  state.hudTimer+=dt;
  state.enemies.forEach(e=>updateEnemy(e,dt));
  state.wildlife.forEach((w,i)=>{w.phase+=dt;w.x+=Math.sin(w.phase*.7+i)*4*dt;w.y+=Math.cos(w.phase*.6+i)*3*dt});
  updateNPCs(dt);
  updateNpcScenes();
  if(hasModule("colony")){
    state.colonyTimer+=dt;
    if(state.colonyTimer>=90){state.colonyTimer=0;addLoot("food",1);api.log("A comunidade produziu uma refeição.");}
  }
  const tx=Math.floor(api.player.x/api.T);
  if(tx>35)award("explorer");
  if(state.crafts>=1)award("first_craft");
  if(state.craftedRecipes.length>=3)unlockModule("engineering");
  if(api.questProgress()>=3)unlockModule("colony");
  if(api.inventory.get("potion")>0)award("first_potion");
  if(state.hudTimer>=.25){state.hudTimer=0;renderHUD()}
}
function slimeRadius(e){return e.type==="slime"?17:22}
function drawEnemy(ctx,e){
  const x=e.x,y=e.y;ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#0006";ctx.fillRect(-10,9,20,4);
  if(e.type==="slime"){
    ctx.fillStyle=e.flash>0?"#fff":"#65b96a";ctx.fillRect(-11,-7,22,16);ctx.fillStyle="#b8ed9b";ctx.fillRect(-7,-10,14,5);ctx.fillStyle="#183d2c";ctx.fillRect(-5,-2,3,3);ctx.fillRect(3,-2,3,3);
  }else{
    ctx.fillStyle=e.flash>0?"#fff":"#65545c";ctx.fillRect(-10,-8,20,17);ctx.fillStyle="#493a43";ctx.fillRect(-7,-15,14,9);ctx.fillStyle="#d9c0a2";ctx.fillRect(-10,-14,4,7);ctx.fillRect(6,-14,4,7);ctx.fillStyle="#f07b69";ctx.fillRect(-5,-3,3,3);ctx.fillRect(3,-3,3,3);
  }
  if(e.combatState==="windup"||e.combatState==="dash"){
    ctx.strokeStyle=e.combatState==="windup"?"#ffcf70":"#ff6b5f";ctx.lineWidth=2;
    ctx.globalAlpha=e.combatState==="windup"?.9:.65;
    ctx.beginPath();ctx.ellipse(0,4,slimeRadius(e),7,0,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo((e.attackDirX||0)*25,(e.attackDirY||1)*25);ctx.stroke();
    if(e.combatState==="windup"){ctx.fillStyle="#fff0c2";ctx.font="bold 11px monospace";ctx.textAlign="center";ctx.fillText("!",0,-25)}
  }
  ctx.fillStyle="#281d22";ctx.fillRect(-12,-19,24,4);ctx.fillStyle="#e36d65";ctx.fillRect(-12,-19,24*(e.hp/e.maxHp),4);
  ctx.restore();
}
function drawStation(ctx,s){
  const x=s.x*api.T,y=s.y*api.T;ctx.save();
  if(s.kind==="workbench"){
    ctx.fillStyle="#493322";ctx.fillRect(x+3,y+11,26,13);ctx.fillStyle="#9b7044";ctx.fillRect(x+2,y+7,28,7);ctx.fillStyle="#d6b17b";ctx.fillRect(x+6,y+8,9,4);ctx.fillStyle="#5b412b";ctx.fillRect(x+7,y+23,4,8);ctx.fillRect(x+22,y+23,4,8);
  }else{
    ctx.fillStyle="#48545a";ctx.fillRect(x+4,y+12,24,18);ctx.fillStyle="#b65e3f";ctx.fillRect(x+8,y+17,16,9);ctx.fillStyle="#ffbd69";ctx.fillRect(x+11,y+19,10,5);ctx.fillStyle="#a8aaa0";ctx.fillRect(x+9,y+5,14,8);
  }
  ctx.fillStyle="#f2edda";ctx.font="9px monospace";ctx.textAlign="center";ctx.fillText(s.name,x+16,y+3);ctx.restore();
}
function render(ctx,camera){
  ctx.save();ctx.translate(-camera.camX,-camera.camY);
  stations.forEach(s=>drawStation(ctx,s));
  state.wildlife.forEach(w=>{ctx.fillStyle="#d5c5a0";ctx.fillRect(w.x-4,w.y-3,8,7);ctx.fillStyle="#594a3c";ctx.fillRect(w.x-2,w.y-1,2,2)});
  state.enemies.forEach(e=>{if(e.hp>0)drawEnemy(ctx,e)});
  ctx.restore();
}
function renderHUD(){
  const hearts=document.getElementById("hearts");if(hearts){const full=Math.ceil(state.hp/10),total=3;hearts.textContent="♥ ".repeat(full)+"♡ ".repeat(Math.max(0,total-full));hearts.title="Vida: "+state.hp+"/"+state.maxHp}
  const hp=document.getElementById("rpgHealth");if(hp)hp.textContent=state.hp+"/"+state.maxHp;
  const weapon=document.getElementById("rpgWeapon");if(weapon)weapon.textContent=state.equipment.weapon==="iron_sword"?"Espada de ferro":state.equipment.weapon==="wood_sword"?"Espada de madeira":"Mãos";
  const kills=document.getElementById("rpgKills");if(kills)kills.textContent=String(state.kills);
  const objective=document.getElementById("rpgObjective");if(objective){
    objective.textContent=api.hasStoryFlag("memoryCoreRestored")?"O Vale lembra: a região oriental floresceu, Lia registra o assentamento e a fauna voltou.":api.hasStoryFlag("eastGateOpen")?"O portão oriental está aberto. Explore a nova margem, encontre Lia e restaure o Núcleo de Memória.":api.hasStoryFlag("lighthouseLit")?"O farol está aceso e a ponte de sinal atravessa a água. Conclua a sequência para abrir a margem oriental.":api.hasStoryFlag("relayPowered")?"O transmissor voltou a funcionar. Corrija a estrutura do farol para revelar a passagem.":api.questProgress()===0?"Encontre Ana. A clareira está viva, mas as gosmas rondam os recursos.":api.questProgress()===1?"Encontre Beto. A bancada transforma madeira e pedra em ferramentas.":"A programação está alterando o Vale: cada etapa concluída modifica uma estrutura real do mapa.";
  }
}
function nearStation(){
  return stations.map(s=>({station:s,d:Math.hypot((s.x+.5)*api.T-api.player.x,(s.y+.5)*api.T-api.player.y)})).filter(x=>x.d<76).sort((a,b)=>a.d-b.d)[0];
}
function onInteract(){
  const found=nearStation();if(!found)return false;
  openCrafting(found.station.kind);return true;
}
function onAction(){
  if(nearestEnemy(58)){attack();return true}
  return false;
}
function canCraft(r){
  if(r.module&&!hasModule(r.module))return false;
  return Object.entries(r.needs).every(([id,n])=>(api.inventory.get(id)||0)>=n);
}
function openCrafting(kind){
  const station=stations.find(s=>s.kind===kind);if(!station)return;
  const modal=document.getElementById("craftModal"),list=document.getElementById("craftList");
  document.getElementById("craftTitle").textContent=station.name+" // RECEITAS";
  list.replaceChildren();
  const available=recipes.filter(r=>r.station===kind&&(!r.module||hasModule(r.module)));
  available.forEach(r=>{
    const card=document.createElement("article");card.className="craft-recipe";
    const title=document.createElement("b");title.textContent=r.name;
    const desc=document.createElement("p");desc.textContent=r.desc;
    const needs=document.createElement("small");needs.textContent="Materiais: "+Object.entries(r.needs).map(([id,n])=>n+"× "+(api.itemData[id]?.[1]||id)).join(" · ");
    const btn=document.createElement("button");btn.textContent=canCraft(r)?"FABRICAR":"MATERIAIS INSUFICIENTES";btn.disabled=!canCraft(r);
    btn.onclick=()=>craft(r.id,kind);
    card.append(title,desc,needs,btn);list.append(card);
  });
  if(!available.length){const p=document.createElement("p");p.textContent="Nenhuma receita disponível nesta estação.";list.append(p)}
  modal.classList.remove("hidden");
}
function craft(id,kind){
  const r=recipes.find(x=>x.id===id),near=nearStation();if(!r||r.station!==kind||!near||near.station.kind!==kind||near.d>=76||!canCraft(r)){api.toast("Aproxime-se da estação e confira os materiais.");return}
  Object.entries(r.needs).forEach(([item,n])=>{const left=(api.inventory.get(item)||0)-n;if(left>0)api.inventory.set(item,left);else api.inventory.delete(item)});
  Object.entries(r.gives).forEach(([item,n])=>api.addItem(item,n));
  state.crafts++;if(!state.craftedRecipes.includes(id))state.craftedRecipes.push(id);
  if(id==="wood_sword"&&!state.worldFlags.includes("woodSwordCrafted")){state.worldFlags.push("woodSwordCrafted");checkSignalQuest()}
  if(id==="wood_sword")state.equipment.weapon="wood_sword";if(id==="iron_sword")state.equipment.weapon="iron_sword";if(id==="iron_armor")state.equipment.armor="iron_armor";
  api.log("Receita fabricada: "+r.name);api.toast("FABRICADO: "+r.name);
  if(id==="potion")award("first_potion");
  if(id==="iron_sword")award("iron_age");
  api.save(true);api.updateHUD();openCrafting(kind);
}
function useFood(){
 const count=api.inventory.get("food")||0;if(!count){api.toast("A Colônia ainda não produziu refeições.");return}if(state.hp>=state.maxHp){api.toast("Sua vida já está completa.");return}if(count===1)api.inventory.delete("food");else api.inventory.set("food",count-1);state.hp=Math.min(state.maxHp,state.hp+5);api.toast("REFEIÇÃO CONSUMIDA · +5 VIDA");api.log("Refeição consumida; vida "+state.hp+"/"+state.maxHp);api.save(true);api.updateHUD();
}
function usePotion(){
  const count=api.inventory.get("potion")||0;
  if(!count){api.toast("Você não tem poções.");return}
  if(state.hp>=state.maxHp){api.toast("Sua vida já está completa.");return}
  if(count===1)api.inventory.delete("potion");else api.inventory.set("potion",count-1);
  state.hp=Math.min(state.maxHp,state.hp+12);api.toast("POÇÃO USADA · +12 VIDA");api.log("Poção consumida; vida "+state.hp+"/"+state.maxHp);api.save(true);api.updateHUD();
}
function renderModules(){
  const box=document.getElementById("modsList");box.replaceChildren();
  modules.forEach(m=>{
    const card=document.createElement("article");card.className="mod-card";
    const title=document.createElement("b");title.textContent=m.name;
    const desc=document.createElement("p");desc.textContent=m.desc;
    const status=document.createElement("small");
    const unlocked=state.unlocked.includes(m.id),active=state.active.includes(m.id);
    status.textContent=unlocked?(active?"ATIVO":"DESATIVADO"):"BLOQUEADO · "+m.unlock;
    const btn=document.createElement("button");btn.textContent=unlocked?(active?"DESATIVAR":"ATIVAR"):"AINDA NÃO DESCOBERTO";btn.disabled=!unlocked;
    btn.onclick=()=>{if(active)state.active=state.active.filter(x=>x!==m.id);else state.active.push(m.id);api.save(true);renderModules();api.updateHUD()};
    card.append(title,desc,status,btn);box.append(card);
  });
}
function openMods(){renderModules();document.getElementById("modsModal").classList.remove("hidden")}
function renderAchievements(){
  const box=document.getElementById("achievementsList");box.replaceChildren();
  achievements.forEach(a=>{
    const unlocked=state.achievements.includes(a.id),card=document.createElement("article");card.className="achievement "+(unlocked?"unlocked":"");
    const title=document.createElement("b");title.textContent=(unlocked?"🏆 ":"◇ ")+a.name;
    const desc=document.createElement("p");desc.textContent=a.desc;
    const status=document.createElement("small");status.textContent=unlocked?"CONQUISTADA":"AINDA NÃO CONQUISTADA";
    card.append(title,desc,status);box.append(card);
  });
  document.getElementById("achievementCount").textContent=state.achievements.length+"/"+achievements.length;
}
function openAchievements(){renderAchievements();document.getElementById("achievementsModal").classList.remove("hidden")}
function openCharacter(){
  document.getElementById("characterText").textContent="Vida: "+state.hp+"/"+state.maxHp+"\nArma: "+(api.inventory.get("iron_sword")>0?"Espada de ferro":api.inventory.get("wood_sword")>0?"Espada de madeira":"Mãos")+"\nCriaturas derrotadas: "+state.kills+"\nObjetos fabricados: "+state.crafts+"\nEquipamento: "+(api.inventory.get("iron_armor")>0?"Armadura de ferro":"Sem armadura");
  document.getElementById("characterModal").classList.remove("hidden");
}
function serialize(){return JSON.parse(JSON.stringify(state))}
function load(data){
  if(!data||data.version!==1){
    const extra=[[33,24],[36,24],[39,24],[42,24],[34,27],[40,27]];
    extra.forEach(([x,y])=>{if(!api.props.some(p=>p.x===x&&p.y===y))api.props.push({x,y,k:"rock"})});
    return;
  }
  state.hp=Math.max(1,Math.min(state.maxHp,Number(data.hp)||state.maxHp));
  state.craftedRecipes=Array.isArray(data.craftedRecipes)?data.craftedRecipes.filter(id=>recipes.some(r=>r.id===id)):[];
  state.worldFlags=Array.isArray(data.worldFlags)?data.worldFlags.filter(id=>["signalQuestAccepted","slimeDefeated","woodSwordCrafted","signalSecured"].includes(id)):[];
  state.kills=Math.max(0,Number(data.kills)||0);state.crafts=Math.max(0,Number(data.crafts)||0);state.rocksMined=Math.max(0,Number(data.rocksMined)||0);
  state.attackCooldown=0;state.invulnerable=0;state.dodgeCooldown=0;state.dodgeTimer=0;state.attackFlash=0;state.hudTimer=0;
  if(Array.isArray(data.enemies))state.enemies=data.enemies.filter(e=>["slime","wolf"].includes(e.type)&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.hp)).map(e=>({...e,spawnX:Number.isFinite(e.spawnX)?e.spawnX:e.x,spawnY:Number.isFinite(e.spawnY)?e.spawnY:e.y,respawnTimer:Math.max(0,Number(e.respawnTimer)||0),combatState:["idle","chase","windup","dash","recover"].includes(e.combatState)?e.combatState:"idle",stateTimer:Math.max(0,Number(e.stateTimer)||0),attackCooldown:Math.max(0,Number(e.attackCooldown)||0),attackDirX:Number.isFinite(e.attackDirX)?e.attackDirX:0,attackDirY:Number.isFinite(e.attackDirY)?e.attackDirY:1,didHit:!!e.didHit}));
  if(Array.isArray(data.wildlife))state.wildlife=data.wildlife.filter(w=>Number.isFinite(w.x)&&Number.isFinite(w.y)).map(w=>({...w}));
  if(data.equipment&&typeof data.equipment==="object")state.equipment={weapon:["wood_sword","iron_sword"].includes(data.equipment.weapon)?data.equipment.weapon:null,armor:data.equipment.armor==="iron_armor"?"iron_armor":null};
  if(!state.equipment.weapon)state.equipment.weapon=api.inventory.get("iron_sword")>0?"iron_sword":api.inventory.get("wood_sword")>0?"wood_sword":null;
  if(!state.equipment.armor&&api.inventory.get("iron_armor")>0)state.equipment.armor="iron_armor";
  state.unlocked=Array.isArray(data.unlocked)?data.unlocked.filter(id=>modules.some(m=>m.id===id)):["bestiary"];
  if(!state.unlocked.includes("bestiary"))state.unlocked.push("bestiary");
  state.active=Array.isArray(data.active)?data.active.filter(id=>state.unlocked.includes(id)):["bestiary"];
  state.achievements=Array.isArray(data.achievements)?data.achievements.filter(id=>achievements.some(a=>a.id===id)):[];
  state.colonyTimer=Math.max(0,Number(data.colonyTimer)||0);
  state.npcMet=Array.isArray(data.npcMet)?data.npcMet.filter(id=>["ana","beto","lia"].includes(id)):[];
  state.npcScenes=Array.isArray(data.npcScenes)?data.npcScenes.filter(id=>["relay","lighthouse","memory"].includes(id)):[];
  state.npcRelationships={ana:{trust:0,talks:0,lastSlot:-1,lastCycle:-1,rewarded:false},beto:{trust:0,talks:0,lastSlot:-1,lastCycle:-1,rewarded:false},lia:{trust:0,talks:0,lastSlot:-1,lastCycle:-1,rewarded:false}};
  if(data.npcRelationships&&typeof data.npcRelationships==="object"){
    Object.keys(state.npcRelationships).forEach(id=>{
      const rel=data.npcRelationships[id];if(!rel||typeof rel!=="object")return;
      state.npcRelationships[id]={trust:Math.max(0,Math.min(3,Number(rel.trust)||0)),talks:Math.max(0,Number(rel.talks)||0),lastSlot:Number.isInteger(rel.lastSlot)?rel.lastSlot:-1,lastCycle:Number.isInteger(rel.lastCycle)?rel.lastCycle:-1,rewarded:!!rel.rewarded};
    });
  }
  state.dayCycle=Math.max(0,Number(data.dayCycle)||0);state.lastMinute=Number.isFinite(data.lastMinute)?data.lastMinute:-1;
  state.lastNpcSchedule=-1;
}
api.acceptSignalQuest=()=>{if(!state.worldFlags.includes("signalQuestAccepted")){state.worldFlags.push("signalQuestAccepted");api.log("Missão paralela aceita: proteger a clareira.");api.save(true);checkSignalQuest()}};
api.registerSystem("rpg", {serialize,load});
api.registerHook("update",update);
api.registerHook("npcMet",id=>{if(["ana","beto","lia"].includes(id)&&!state.npcMet.includes(id)){state.npcMet.push(id);api.save(true)}return false});
api.registerHook("npcTalk",talkToNpc);
window.addEventListener("keydown",event=>{if(event.key==="Shift"&&!event.repeat){event.preventDefault();dodge()}});
api.registerHook("render",render);
api.registerHook("hud",renderHUD);
api.registerHook("interact",onInteract);
api.registerHook("action",onAction);
api.registerHook("resource",target=>{if(target.type==="flower"){addLoot("herb",1)}else if(target.type==="prop"&&target.prop&&target.prop.k==="rock"&&(api.inventory.get("wood_pickaxe")||0)>0){state.rocksMined++;addLoot("iron_ore",2);api.log("Picareta extraiu minério de ferro.");}return false;});
api.registerHook("solid",(tx,ty)=>stations.some(s=>s.x===tx&&s.y===ty));
api.registerHook("report",()=>({health:state.hp,maxHealth:state.maxHp,kills:state.kills,crafts:state.crafts,uniqueRecipes:state.craftedRecipes,enemies:state.enemies.length,respawningEnemies:state.enemies.filter(e=>e.hp<=0).length,unlockedModules:state.unlocked,activeModules:state.active,achievements:state.achievements,worldFlags:state.worldFlags,equipment:state.equipment,food:api.inventory.get("food")||0,paused:api.isPaused(),dodgeCooldown:state.dodgeCooldown,npcMet:state.npcMet,npcRelationships:state.npcRelationships,enemiesState:state.enemies.map(e=>({id:e.id,state:e.combatState,windup:e.stateTimer}))}));
document.getElementById("craftClose").onclick=()=>document.getElementById("craftModal").classList.add("hidden");
document.getElementById("modsClose").onclick=()=>document.getElementById("modsModal").classList.add("hidden");
document.getElementById("achievementsClose").onclick=()=>document.getElementById("achievementsModal").classList.add("hidden");
document.getElementById("characterClose").onclick=()=>document.getElementById("characterModal").classList.add("hidden");
document.getElementById("craftBtn").onclick=()=>{const s=nearStation();if(!s){api.toast("Aproxime-se da bancada ou da forja para fabricar.");return}openCrafting(s.station.kind)};
document.getElementById("modsBtn").onclick=openMods;
document.getElementById("achievementsBtn").onclick=openAchievements;
document.getElementById("characterBtn").onclick=openCharacter;
document.getElementById("potionBtn").onclick=usePotion;
document.getElementById("foodBtn").onclick=useFood;
renderHUD();
api.log("RPG sandbox carregado · combate, crafting, conquistas, módulos e rotinas de NPC.");
})();