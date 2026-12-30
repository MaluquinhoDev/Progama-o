(() => {
"use strict";
const logic=typeof module!=="undefined"&&module.exports?require("./signal-engine.js"):window.SignalEngine;
function evaluate(readings,automation={},signalEngine=logic){
 const started=Date.now();const rules={
  lights:{enabled:!!automation.lights,nodes:[{id:"bright",type:"input",value:!!readings.bright},{id:"invert",type:"not"},{id:"out",type:"output"}],edges:[{from:"bright",to:"invert"},{from:"invert",to:"out"}]},
  irrigation:{enabled:!!automation.irrigation,nodes:[{id:"soilDry",type:"input",value:!!readings.soilDry},{id:"water",type:"input",value:!!readings.reservoirAdequate},{id:"and",type:"and"},{id:"out",type:"output"}],edges:[{from:"soilDry",to:"and",toPort:0},{from:"water",to:"and",toPort:1},{from:"and",to:"out"}]},
  alarm:{enabled:!!automation.alarm,nodes:[{id:"presence",type:"input",value:!!readings.presence},{id:"emergency",type:"input",value:!!readings.emergency},{id:"or",type:"or"},{id:"out",type:"output"}],edges:[{from:"presence",to:"or",toPort:0},{from:"emergency",to:"or",toPort:1},{from:"or",to:"out"}]},
  pressStop:{enabled:!!automation.pressGuard,nodes:[{id:"water",type:"input",value:!!readings.reservoirAdequate},{id:"notWater",type:"not"},{id:"running",type:"input",value:!!readings.machineRunning},{id:"and",type:"and"},{id:"out",type:"output"}],edges:[{from:"water",to:"notWater"},{from:"notWater",to:"and",toPort:0},{from:"running",to:"and",toPort:1},{from:"and",to:"out"}]}
 };
 const outputs={},diagnostics={};
 for(const [name,rule] of Object.entries(rules)){
  if(!rule.enabled){outputs[name]=false;diagnostics[name]={enabled:false,status:"disabled",output:false,visited:[]};continue;}
  const result=signalEngine.evaluate({nodes:rule.nodes,edges:rule.edges});
  outputs[name]=result.status==="ok"&&result.warnings.length===0&&result.outputs.out===true;
  diagnostics[name]={enabled:true,status:result.status,output:outputs[name],visited:result.visited,values:result.values,errors:result.errors,warnings:result.warnings};
 }
 return {outputs,diagnostics,durationMs:Math.max(0,Date.now()-started),evaluations:Object.values(diagnostics).reduce((sum,d)=>sum+(d.visited?.length||0),0)};
}
const api={evaluate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.SensorEngine=api;
})();