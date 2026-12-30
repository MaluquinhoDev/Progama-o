(() => {
"use strict";
function parseArgs(raw,line){
 const out=[];let cur="",quoted=false,escaped=false;
 for(const ch of raw){
  if(quoted){cur+=ch;if(escaped)escaped=false;else if(ch==="\\")escaped=true;else if(ch==='"')quoted=false;}
  else if(ch==='"'){quoted=true;cur+=ch;}
  else if(ch===","){if(!cur.trim())throw new Error("Linha "+line+": argumento vazio em escreva().");out.push(cur.trim());cur="";}
  else cur+=ch;
 }
 if(quoted)throw new Error("Linha "+line+": faltou fechar aspas.");
 if(!cur.trim())throw new Error("Linha "+line+": escreva() precisa de argumento.");
 out.push(cur.trim());return out;
}
function execute(source,input){
 if(typeof source!=="string"||source.length>6000)throw new Error("O código excede o limite de 6.000 caracteres.");
 if(typeof input!=="string"||input.length>120)throw new Error("A entrada deve conter até 120 caracteres.");
 const lines=source.split(/\r?\n/),clean=source.replace(/"(?:\\.|[^"\\])*"/g,'""');
 if(!/^\s*programa\s*$/m.test(source)||! /funcao\s+inicio\s*\(\s*\)/.test(source))throw new Error("Estrutura ausente: use programa e funcao inicio().");
 if((clean.match(/\{/g)||[]).length!==2||(clean.match(/\}/g)||[]).length!==2)throw new Error("A estrutura precisa fechar os dois blocos com duas chaves }.");
 const memory={},output=[],trace=[];let readCount=0;
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim(),n=i+1;if(!line||line==="programa"||line==="{"||line==="}"||/^funcao\s+inicio\s*\(\s*\)$/.test(line))continue;
  let m;
  if((m=line.match(/^(cadeia|inteiro)\s+([A-Za-z_]\w*)\s*;?$/))){
   if(memory[m[2]])throw new Error("Linha "+n+": variável já declarada.");
   memory[m[2]]={type:m[1],value:null,ready:false};
   trace.push({kind:"declaration",line:n,code:line,detail:"Variável "+m[2]+" declarada como "+m[1]+".",memory:JSON.parse(JSON.stringify(memory))});
  }else if((m=line.match(/^escreva\s*\((.*)\)\s*;?$/))){
   const before=output.length;
   for(const arg of parseArgs(m[1],n)){
    if(/^"(?:\\.|[^"\\])*"$/.test(arg)){try{output.push(JSON.parse(arg));}catch(e){throw new Error("Linha "+n+": texto inválido em escreva().");}}
    else if(/^[A-Za-z_]\w*$/.test(arg)){const v=memory[arg];if(!v)throw new Error("Linha "+n+": a variável "+arg+" não foi declarada.");if(!v.ready)throw new Error("Linha "+n+": a variável "+arg+" ainda não recebeu um valor.");output.push(String(v.value));}
    else throw new Error("Linha "+n+": use texto entre aspas ou uma variável em escreva().");
   }
   trace.push({kind:"output",line:n,code:line,detail:"O programa apresentou: "+output.slice(before).join(""),memory:JSON.parse(JSON.stringify(memory))});
  }else if((m=line.match(/^leia\s*\(\s*([A-Za-z_]\w*)\s*\)\s*;?$/))){
   const v=memory[m[1]];if(!v)throw new Error("Linha "+n+": declare "+m[1]+" antes de usar leia().");
   if(readCount>0)throw new Error("Linha "+n+": esta oficina simula uma entrada por execução.");
   const val=input.trim();if(!val)throw new Error("Digite um valor fictício no campo de entrada antes de executar.");
   if(v.type==="inteiro"&&!/^-?\d+$/.test(val))throw new Error("Entrada inválida: "+m[1]+" é inteiro; digite apenas um número inteiro.");
   const numeric=Number(val);if(v.type==="inteiro"&&!Number.isSafeInteger(numeric))throw new Error("O número está fora do intervalo seguro de inteiros.");
   v.value=v.type==="inteiro"?numeric:val;v.ready=true;readCount++;
   trace.push({kind:"input",line:n,code:line,detail:"leia("+m[1]+") recebeu "+String(v.value)+" e armazenou o valor.",memory:JSON.parse(JSON.stringify(memory))});
  }else throw new Error("Linha "+n+": instrução não reconhecida. Use cadeia/inteiro, leia() ou escreva().");
 }
 if(readCount!==1)throw new Error("O programa precisa executar leia() uma vez para receber o dado.");
 return {memory,output:output.join(""),trace};
}
const api={execute};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.InputDataEngine=api;
})();