(() => {
"use strict";
function advanceMoisture(moisture,lastMinute,currentMinute,remainder=0){
 const previous=Number.isInteger(lastMinute)?lastMinute:currentMinute;
 const elapsed=(currentMinute-previous+1440)%1440;
 const total=Math.max(0,remainder)+elapsed;
 const periods=Math.floor(total/120);
 return {moisture:Math.max(0,Math.min(100,moisture)-periods*5),lastMinute:currentMinute,remainder:total%120,elapsedMinutes:elapsed};
}
function waterSoil(moisture,amount=45){return Math.min(100,Math.max(0,Number(moisture)||0)+Math.max(0,Number(amount)||0));}
function irrigatePlots(world,plots){
 const grown=[],watered=[];
 for(const [x,y] of plots){const tile=world?.[y]?.[x];if(tile==="grass"||tile==="flower"){if(tile==="grass"){world[y][x]="flower";grown.push({x,y});}watered.push({x,y});}}
 return {grown,watered};
}
const api={advanceMoisture,waterSoil,irrigatePlots};
if(typeof module==="object"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.SoilModel=api;
})();