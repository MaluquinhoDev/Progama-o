(() => {
"use strict";
const TYPES=new Set(["wheel","shaft","gear","belt","press","mill"]);
const CONSUMPTION={press:6,mill:5};
const CAPACITY={wheel:10};
const ALLOWED={wheel:["shaft"],shaft:["shaft","gear"],gear:["belt"],belt:["belt","press","mill"]};
function evaluate(graph,active={},inventory={}){
 const started=Date.now(),finish=result=>({...result,durationMs:Math.max(0,Date.now()-started)});
 const nodes=Array.isArray(graph?.nodes)?graph.nodes:[],edges=Array.isArray(graph?.edges)?graph.edges:[];
 const errors=[],warnings=[],byId=new Map(),incoming=new Map(),outgoing=new Map();
 if(nodes.length>12||edges.length>40)return finish({status:"invalid",errors:[{code:"limit",message:"A rede excedeu o limite de componentes ou conexões."}],warnings});
 const all=[{id:"wheel",type:"wheel"},...nodes];
 for(const node of all){
  if(!node||typeof node.id!=="string"||!node.id||!TYPES.has(node.type)||byId.has(node.id)){errors.push({code:"invalid-node",message:"Componente inválido ou identificador duplicado."});continue;}
  byId.set(node.id,node);incoming.set(node.id,[]);outgoing.set(node.id,[]);
 }
 for(const edge of edges){
  const from=byId.get(edge?.from),to=byId.get(edge?.to);
  if(!from||!to){errors.push({code:"missing-node",message:"Conexão aponta para componente inexistente."});continue;}
  if(!(ALLOWED[from.type]||[]).includes(to.type)){errors.push({code:"direction",from:from.id,to:to.id,message:"Conexão incompatível: "+from.type+" não transmite para "+to.type+"."});continue;}
  if(incoming.get(to.id).length){errors.push({code:"occupied-port",node:to.id,message:"A entrada desse componente já está ocupada."});continue;}
  const link={from:from.id,to:to.id};incoming.get(to.id).push(link);outgoing.get(from.id).push(link);
 }
 if(errors.length)return finish({status:"invalid",errors,warnings,capacity:10,demand:0,overload:false,machines:{},visited:[],evaluations:0});
 const indegree=new Map(all.map(n=>[n.id,incoming.get(n.id).length]));
 const queue=all.filter(n=>indegree.get(n.id)===0).map(n=>n.id),order=[];
 while(queue.length){const id=queue.shift();order.push(id);for(const edge of outgoing.get(id)){const next=indegree.get(edge.to)-1;indegree.set(edge.to,next);if(next===0)queue.push(edge.to);}}
 if(order.length!==all.length)return finish({status:"invalid",errors:[{code:"cycle",message:"A transmissão contém um ciclo."}],warnings,capacity:10,demand:0,overload:false,machines:{},visited:order,evaluations:order.length});
 const pathToMachine=target=>{
  const queue=[{id:"wheel",stage:0}],seen=new Set();
  while(queue.length){const item=queue.shift(),key=item.id+":"+item.stage;if(seen.has(key))continue;seen.add(key);
   for(const edge of outgoing.get(item.id)){const type=byId.get(edge.to).type;let stage=item.stage;
    if(type==="shaft"&&stage===0)stage=1;
    else if(type==="gear"&&stage===1)stage=2;
    else if(type==="belt"&&stage===2)stage=3;
    else if(type==="belt"&&stage===3)stage=3;
    else if((type==="press"||type==="mill")&&stage===3&&edge.to===target)return true;
    else continue;
    queue.push({id:edge.to,stage});
   }
  }
  return false;
 };
 const machines={};
 for(const node of nodes.filter(n=>n.type==="press"||n.type==="mill")){
  const connected=pathToMachine(node.id),enabled=active[node.id]!==false;
  machines[node.id]={type:node.type,connected,active:enabled,consumption:CONSUMPTION[node.type],speedRatio:connected?2:0,powered:false};
  if(!connected&&enabled)warnings.push({code:"unpowered",node:node.id,message:"A máquina não recebe transmissão completa: roda d'água → eixo → engrenagem → correia."});
 }
 const demand=Object.values(machines).filter(m=>m.connected&&m.active).reduce((sum,m)=>sum+m.consumption,0),capacity=CAPACITY.wheel,overload=demand>capacity;
 for(const machine of Object.values(machines))machine.powered=machine.connected&&machine.active&&!overload;
 if(overload)warnings.push({code:"overload",message:"Demanda de "+demand+" unidades supera a capacidade de "+capacity+". Desative uma máquina ou amplie a fonte."});
 const press=Object.values(machines).find(m=>m.type==="press"&&m.powered);
 const hasMaterials=(Number(inventory.iron_ore)||0)>=2&&(Number(inventory.wood)||0)>=1;
 if(press&&!hasMaterials)warnings.push({code:"materials",message:"Prensa energizada, mas faltam 2 minérios de ferro e 1 madeira."});
 const status=overload?"overload":Object.values(machines).some(m=>m.powered)?"powered":"idle";
 return finish({status,errors,warnings,capacity,demand,overload,machines,canProcess:!!press&&hasMaterials,visited:order,evaluations:order.length});
}
const api={evaluate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.MechanicalEngine=api;
})();