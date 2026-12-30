(() => {
"use strict";
function compile(source){
 if(typeof source!=="string"||source.length>6000)return {ok:false,line:1,message:"O programa excede o limite de 6.000 caracteres.",instructions:[],variables:{}};
 const lines=source.split(/\r?\n/),clean=source.replace(/"(?:\\.|[^"\\])*"/g,match=>" ".repeat(match.length));
 const fail=(line,message)=>({ok:false,line,message,instructions:[],variables:{}});
 if(!/^\s*programa\s*$/m.test(source)||!/funcao\s+inicio\s*\(\s*\)/.test(source))return fail(1,"Use programa e funcao inicio() para iniciar o código.");
 if((clean.match(/\{/g)||[]).length!==2||(clean.match(/\}/g)||[]).length!==2)return fail(lines.length,"O programa precisa abrir e fechar os blocos programa e inicio().");
 const variables={},instructions=[];
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim(),n=i+1;if(!line||line==="programa"||line==="{"||line==="}"||/^funcao\s+inicio\s*\(\s*\)$/.test(line))continue;
  let m;
  if((m=line.match(/^(inteiro|logico)\s+([A-Za-z_]\w*)$/))){if(variables[m[2]])return fail(n,"A variável "+m[2]+" já foi declarada.");variables[m[2]]=m[1];continue;}
  if((m=line.match(/^([A-Za-z_]\w*)\s*=\s*(-?\d+|verdadeiro|falso)$/))){const type=variables[m[1]];if(!type)return fail(n,"Declare "+m[1]+" antes de atribuir um valor.");const isBool=m[2]==="verdadeiro"||m[2]==="falso";if((type==="logico")!==isBool)return fail(n,"Tipo incompatível na atribuição de "+m[1]+".");instructions.push({op:"LOAD",dest:m[1],value:isBool?m[2]==="verdadeiro":Number(m[2]),type,sourceLine:n,source:line});continue;}
  if((m=line.match(/^([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\s*([+\-*/]|e|ou)\s*([A-Za-z_]\w*|-?\d+)$/))){const [,dest,left,operator,right]=m;if(!variables[dest])return fail(n,"Declare "+dest+" antes de usar a atribuição.");const logical=operator==="e"||operator==="ou";if((variables[dest]==="logico")!==logical)return fail(n,"O operador não corresponde ao tipo da variável "+dest+".");if(!variables[left])return fail(n,"A variável "+left+" não foi declarada.");if(logical&&variables[left]!=="logico"||!logical&&variables[left]!=="inteiro")return fail(n,"Tipo incompatível para o operando "+left+".");const rightType=/^-?\d+$/.test(right)?"inteiro":variables[right];if(!rightType)return fail(n,"A variável "+right+" não foi declarada.");if(rightType!==variables[left])return fail(n,"Os dois operandos precisam ter o mesmo tipo.");const op=({"+":"ADD","-":"SUB","*":"MUL","/":"DIV","e":"AND","ou":"OR"})[operator];instructions.push({op,dest,left,right:/^-?\d+$/.test(right)?Number(right):right,type:variables[dest],sourceLine:n,source:line});continue;}
  if((m=line.match(/^([A-Za-z_]\w*)\s*=\s*nao\s+([A-Za-z_]\w*)$/))){if(variables[m[1]]!=="logico"||variables[m[2]]!=="logico")return fail(n,"NOT exige variáveis do tipo logico declaradas.");instructions.push({op:"NOT",dest:m[1],left:m[2],type:"logico",sourceLine:n,source:line});continue;}
  if((m=line.match(/^escreva\s*\(\s*([A-Za-z_]\w*)\s*\)$/))){if(!variables[m[1]])return fail(n,"A variável "+m[1]+" não foi declarada.");instructions.push({op:"OUT",sourceVar:m[1],type:variables[m[1]],sourceLine:n,source:line});continue;}
  return fail(n,"Instrução não reconhecida. Use declaração inteiro/logico, atribuição simples, operação ou escreva(variável).");
 }
 if(!instructions.length)return fail(1,"O programa não contém instruções para executar.");
 if(instructions.length>50)return fail(lines.length,"O programa excede o limite de 50 instruções.");
 if(Object.keys(variables).length>32)return fail(lines.length,"O programa excede o limite de 32 variáveis.");
 return {ok:true,instructions,variables};
}
function reset(program){
 return {pc:0,stageIndex:0,stage:"PRONTO",activeModule:null,ir:null,control:null,operands:null,alu:null,registers:{},memory:{program:program.instructions.map(i=>i.source)},output:[],trace:[],done:false,error:null,lastStepDurationMs:0,executionDurationMs:0};
}
function phases(op){return op==="OUT"?["FETCH","DECODE","READ","OUTPUT"]:["FETCH","DECODE","READ","EXECUTE","STORE"];}
const moduleFor={FETCH:"MEMÓRIA",DECODE:"CONTROLE",READ:"REGISTRADORES",EXECUTE:"ULA",STORE:"MEMÓRIA / REGISTRADORES",OUTPUT:"SAÍDA"};
function step(program,state){
 const started=Date.now();if(state.done||state.error)return state;
 const instruction=program.instructions[state.pc];if(!instruction){state.done=true;return state;}
 const phase=phases(instruction.op)[state.stageIndex];if(!phase){state.error="Estado de ciclo inválido.";return state;}
 let detail="";
 if(phase==="FETCH"){state.ir=instruction;detail="Instrução buscada na memória: "+instruction.source;}
 else if(phase==="DECODE"){state.control={opcode:instruction.op,destination:instruction.dest||null};detail="Unidade de controle decodificou "+instruction.op+".";}
 else if(phase==="READ"){
  if(instruction.op==="LOAD")state.operands={value:instruction.value};
  else if(instruction.op==="OUT"){if(!(instruction.sourceVar in state.registers))throw new Error("A variável "+instruction.sourceVar+" ainda não tem valor.");state.operands={value:state.registers[instruction.sourceVar]};}
  else if(instruction.op==="NOT"){const left=state.registers[instruction.left];if(left===undefined)throw new Error("O operando "+instruction.left+" ainda não foi carregado nos registradores.");state.operands={left};}
  else{const left=state.registers[instruction.left];const right=typeof instruction.right==="number"?instruction.right:state.registers[instruction.right];if(left===undefined||right===undefined)throw new Error("Um operando ainda não foi carregado nos registradores.");state.operands={left,right};}
  detail="Operandos lidos: "+JSON.stringify(state.operands)+".";
 }else if(phase==="EXECUTE"){
  const {left,right,value}=state.operands;
  if(instruction.op==="LOAD")state.alu={result:value,operation:"CARGA"};
  else if(instruction.op==="ADD")state.alu={result:left+right,operation:"SOMA"};
  else if(instruction.op==="SUB")state.alu={result:left-right,operation:"SUBTRAÇÃO"};
  else if(instruction.op==="MUL")state.alu={result:left*right,operation:"MULTIPLICAÇÃO"};
  else if(instruction.op==="DIV"){if(right===0)throw new Error("Divisão por zero.");state.alu={result:left/right,operation:"DIVISÃO"};}
  else if(instruction.op==="AND")state.alu={result:!!left&&!!right,operation:"AND"};
  else if(instruction.op==="OR")state.alu={result:!!left||!!right,operation:"OR"};
  else if(instruction.op==="NOT")state.alu={result:!state.registers[instruction.left],operation:"NOT"};
  detail=state.alu.operation+" → "+String(state.alu.result)+".";
 }else if(phase==="STORE"){
  state.registers[instruction.dest]=state.alu.result;state.memory[instruction.dest]=state.alu.result;detail="Valor "+String(state.alu.result)+" armazenado em "+instruction.dest+".";
 }else if(phase==="OUTPUT"){state.output.push(String(state.operands.value));detail="Saída apresentada: "+String(state.operands.value)+".";}
 state.stage=phase;state.activeModule=phase==="READ"&&instruction.op==="LOAD"?"ENTRADA":moduleFor[phase];state.trace.push({pc:state.pc,stage:phase,module:state.activeModule,instruction:instruction.source,detail,registers:{...state.registers},output:state.output.slice()});
 state.stageIndex++;if(state.stageIndex>=phases(instruction.op).length){state.pc++;state.stageIndex=0;if(state.pc>=program.instructions.length)state.done=true;}state.lastStepDurationMs=Math.max(0,Date.now()-started);
 return state;
}
function runAll(program,state=reset(program),limit=200){const started=Date.now();let count=0;while(!state.done&&!state.error&&count<limit){try{step(program,state);}catch(error){state.error=error.message;break;}count++;}if(count>=limit&&!state.done)state.error="Limite de microetapas excedido.";state.executionDurationMs=Math.max(0,Date.now()-started);return state;}
const api={compile,reset,step,runAll};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.ComputerEngine=api;
})();