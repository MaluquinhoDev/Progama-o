const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
function setup(flags,player={x:0,y:0}){
 const hooks={};const logs=[];
 const game={T:32,player,hasStoryFlag:id=>flags.has(id),registerHook:(name,fn)=>(hooks[name]||(hooks[name]=[])).push(fn),log:message=>logs.push(message)};
 const window={GameAPI:game,MechanicalWorkshop:{open(){logs.push("mechanical")}},ComputerWorkshop:{open(){logs.push("computer")}},ValeSensors:{open(){logs.push("sensors")}}};
 const source=fs.readFileSync(require.resolve("../assets/js/workshop-stations.js"),"utf8");
 vm.runInNewContext(source,{window,Math});
 return {window,hooks,logs,game};
}
test("estações só aparecem e são interativas após desbloqueio",()=>{
 const {window,hooks}=setup(new Set());
 assert.equal(window.WorkshopStations.nearest(),null);
 assert.equal(hooks.render.length,1);
 assert.equal(hooks.interact[0](),false);
});
test("estação mecânica abre ao aproximar depois da tradução",()=>{
 const {window,hooks,logs}=setup(new Set(["logicTransferComplete"]),{x:28*32+16,y:17*32+16});
 assert.equal(window.WorkshopStations.nearest().station.id,"mechanical");
 assert.equal(hooks.interact[0](),true);
 assert.ok(logs.includes("mechanical"));
});
test("computador e sensores respeitam a progressão",()=>{
 const flags=new Set(["mechanicalWorkshopComplete","oldComputerRestored"]);
 const {window,hooks,logs}=setup(flags,{x:35*32+16,y:19*32+16});
 assert.equal(window.WorkshopStations.nearest().station.id,"computer");
 assert.equal(hooks.interact[0](),true);
 assert.ok(logs.includes("computer"));
 const sensor=setup(flags,{x:39*32+16,y:21*32+16});
 assert.equal(sensor.window.WorkshopStations.nearest().station.id,"sensors");
 assert.equal(sensor.hooks.interact[0](),true);
 assert.ok(sensor.logs.includes("sensors"));
});
test("estações distantes não interceptam interação",()=>{
 const {hooks}=setup(new Set(["logicTransferComplete","mechanicalWorkshopComplete","oldComputerRestored"]),{x:8*32,y:8*32});
 assert.equal(hooks.interact[0](),false);
});
