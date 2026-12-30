(() => {
"use strict";
const PORTS={input:0,wire:1,not:1,and:2,or:2,output:1};
const TYPES=new Set(Object.keys(PORTS));
function evaluate(graph){
 const started=Date.now(),finish=result=>({...result,durationMs:Math.max(0,Date.now()-started)});
 const nodes=Array.isArray(graph?.nodes)?graph.nodes:[];
 const edges=Array.isArray(graph?.edges)?graph.edges:[];
 if(nodes.length>20||edges.length>40)return finish({status:"invalid",errors:[{code:"limit",message:"Circuito excede o limite de 20 nós ou 40 conexões."}],warnings:[],values:{},outputs:{},visited:[],evaluations:0});
 const errors=[],warnings=[],byId=new Map(),incoming=new Map(),outgoing=new Map();
 for(const node of nodes){
  if(!node||typeof node.id!=="string"||!node.id){errors.push({code:"invalid-node",message:"Componente sem identificador válido."});continue;}
  if(byId.has(node.id)){errors.push({code:"duplicate-node",node:node.id,message:"Identificador de componente duplicado."});continue;}
  if(!TYPES.has(node.type)){errors.push({code:"unknown-type",node:node.id,message:"Tipo de componente desconhecido."});continue;}
  byId.set(node.id,node);incoming.set(node.id,[]);outgoing.set(node.id,[]);
 }
 for(const edge of edges){
  const from=byId.get(edge?.from),to=byId.get(edge?.to);
  if(!from||!to){errors.push({code:"missing-node",message:"Conexão aponta para componente inexistente."});continue;}
  if(from.type==="output"||to.type==="input"){errors.push({code:"direction",from:edge.from,to:edge.to,message:"Direção de conexão incompatível."});continue;}
  const port=Number.isInteger(edge.toPort)?edge.toPort:0;
  if(port<0||port>=PORTS[to.type]){errors.push({code:"invalid-port",node:to.id,message:"Pino de entrada inexistente."});continue;}
  if(incoming.get(to.id).some(item=>item.toPort===port)){errors.push({code:"occupied-port",node:to.id,message:"Pino já possui uma conexão."});continue;}
  const link={from:from.id,to:to.id,toPort:port};incoming.get(to.id).push(link);outgoing.get(from.id).push(link);
 }
 if(errors.length)return finish({status:"invalid",errors,warnings,values:{},outputs:{},visited:[],evaluations:0});
 const indegree=new Map(nodes.map(n=>[n.id,incoming.get(n.id).length]));
 const queue=nodes.filter(n=>indegree.get(n.id)===0).map(n=>n.id),order=[];
 while(queue.length){const id=queue.shift();order.push(id);for(const edge of outgoing.get(id)){const next=indegree.get(edge.to)-1;indegree.set(edge.to,next);if(next===0)queue.push(edge.to);}}
 if(order.length!==nodes.length){const cycle=nodes.filter(n=>!order.includes(n.id)).map(n=>n.id);return finish({status:"invalid",errors:[{code:"cycle",nodes:cycle,message:"Circuito contém um ciclo; a avaliação foi interrompida."}],warnings,values:{},outputs:{},visited:order,evaluations:order.length});}
 const values={},outputs={};
 for(const id of order){
  const node=byId.get(id),links=incoming.get(id).slice().sort((a,b)=>a.toPort-b.toPort);
  const args=Array.from({length:PORTS[node.type]},(_,i)=>{const link=links.find(item=>item.toPort===i);return link?values[link.from]:null;});
  let value=null;
  if(node.type==="input")value=typeof node.value==="boolean"?node.value:null;
  else if(node.type==="wire")value=args[0];
  else if(node.type==="not")value=typeof args[0]==="boolean"?!args[0]:null;
  else if(node.type==="and")value=args.every(v=>typeof v==="boolean")?args.every(Boolean):null;
  else if(node.type==="or")value=args.every(v=>typeof v==="boolean")?args.some(Boolean):null;
  else if(node.type==="output")value=args[0];
  values[id]=value;if(node.type==="output")outputs[id]=value;
  if(value===null)warnings.push({code:"no-signal",node:id,message:"Componente sem sinal em todos os pinos necessários."});
 }
 const orphan=nodes.filter(n=>(!incoming.get(n.id).length&&n.type!=="input")||(!outgoing.get(n.id).length&&n.type!=="output"));
 for(const node of orphan)warnings.push({code:"orphan",node:node.id,message:"Componente sem ligação em um dos lados."});
 return finish({status:Object.values(outputs).some(v=>v===null)?"no-signal":"ok",errors,warnings,values,outputs,visited:order,evaluations:order.length});
}
const api={evaluate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.SignalEngine=api;
})();