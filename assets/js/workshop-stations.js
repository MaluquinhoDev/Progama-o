(() => {
"use strict";
const game=window.GameAPI;
if(!game)return;
const stations=[
 {id:"mechanical",x:28,y:17,label:"OFICINA MECÂNICA",unlock:"logicTransferComplete",open:()=>window.MechanicalWorkshop?.open?.(),kind:"bench"},
 {id:"computer",x:35,y:19,label:"ESTAÇÃO SUBTERRÂNEA",unlock:"mechanicalWorkshopComplete",open:()=>window.ComputerWorkshop?.open?.(),kind:"hatch"},
 {id:"sensors",x:39,y:21,label:"CENTRAL DE SENSORES",unlock:"oldComputerRestored",open:()=>window.ValeSensors?.open?.(),kind:"console"}
];
function nearestStation(player=game.player){
 let best=null;
 for(const station of stations){
  if(!game.hasStoryFlag(station.unlock))continue;
  const x=(station.x+.5)*game.T,y=(station.y+.5)*game.T;
  const distance=Math.hypot(player.x-x,player.y-y);
  if(distance<=62&&(!best||distance<best.distance))best={station,distance};
 }
 return best;
}
function interact(){
 const found=nearestStation();
 if(!found)return false;
 found.station.open();
 return true;
}
function draw(ctx,camera){
 if(!ctx||!camera)return;
 ctx.save();ctx.translate(-camera.camX,-camera.camY);
 for(const station of stations){
  if(!game.hasStoryFlag(station.unlock))continue;
  const x=station.x*game.T,y=station.y*game.T;
  ctx.fillStyle="#18231e";ctx.fillRect(x+3,y+5,26,23);
  ctx.fillStyle="#526c56";ctx.fillRect(x+5,y+7,22,19);
  ctx.fillStyle=station.kind==="hatch"?"#c1a875":"#9ec8a4";
  if(station.kind==="hatch"){
   ctx.fillRect(x+8,y+9,16,14);ctx.fillStyle="#554832";ctx.fillRect(x+11,y+12,10,8);ctx.fillStyle="#e2d09b";ctx.fillRect(x+15,y+15,2,2);
  }else if(station.kind==="bench"){
   ctx.fillRect(x+7,y+10,18,3);ctx.fillRect(x+9,y+14,3,9);ctx.fillRect(x+20,y+14,3,9);ctx.fillStyle="#263c30";ctx.fillRect(x+12,y+15,8,6);
  }else{
   ctx.fillRect(x+8,y+9,16,13);ctx.fillStyle="#273d35";ctx.fillRect(x+10,y+11,12,8);ctx.fillStyle="#b5ed91";ctx.fillRect(x+13,y+14,6,2);
  }
  ctx.fillStyle="#f4edce";ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText(station.kind==="hatch"?"COMPUTADOR":station.kind==="bench"?"OFICINA":"SENSORES",x+16,y-3);ctx.textAlign="left";
 }
 ctx.restore();
}
game.registerHook("interact",interact);
game.registerHook("render",draw);
window.WorkshopStations={nearest:nearestStation,stations:stations.map(({id,x,y,unlock,kind})=>({id,x,y,unlock,kind}))};
game.log("Estações físicas das oficinas registradas no mapa.");
})();