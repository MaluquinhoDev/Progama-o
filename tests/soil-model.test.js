const test=require("node:test");
const assert=require("node:assert/strict");
const soil=require("../assets/js/soil-model.js");
test("umidade cai cinco pontos a cada 120 minutos do jogo",()=>{
 const r=soil.advanceMoisture(45,100,220,0);
 assert.equal(r.moisture,40);assert.equal(r.remainder,0);assert.equal(r.elapsedMinutes,120);
});
test("decadência preserva minutos parciais entre leituras",()=>{
 const a=soil.advanceMoisture(45,100,160,0);
 const b=soil.advanceMoisture(a.moisture,a.lastMinute,220,a.remainder);
 assert.equal(a.moisture,45);assert.equal(b.moisture,40);
});
test("relógio atravessa meia-noite sem inverter umidade",()=>{
 const r=soil.advanceMoisture(40,1400,80,0);
 assert.equal(r.elapsedMinutes,120);assert.equal(r.moisture,35);
});
test("irrigação recupera umidade sem ultrapassar cem",()=>{
 assert.equal(soil.waterSoil(20),65);assert.equal(soil.waterSoil(90),100);
});
test("irrigação transforma apenas parcelas cultiváveis e identifica todas regadas",()=>{
 const world=Array.from({length:3},()=>Array(4).fill("sand"));
 world[0][0]="grass";world[0][1]="flower";world[0][2]="water";
 const result=soil.irrigatePlots(world,[[0,0],[1,0],[2,0],[3,0]]);
 assert.equal(world[0][0],"flower");assert.equal(world[0][1],"flower");assert.equal(world[0][2],"water");
 assert.equal(result.grown.length,1);assert.equal(result.watered.length,2);
});
