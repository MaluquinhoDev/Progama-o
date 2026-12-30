const test=require("node:test");
const assert=require("node:assert/strict");
const {execute}=require("../assets/js/input-engine.js");
const nameProgram=`programa
{
    funcao inicio()
    {
        cadeia nome
        escreva("Digite seu nome: ")
        leia(nome)
        escreva("Olá, ", nome, "!\\n")
    }
}`;
const ageProgram=`programa
{
    funcao inicio()
    {
        inteiro idade
        escreva("Digite sua idade: ")
        leia(idade)
        escreva("A idade digitada foi: ", idade, "\\n")
    }
}`;
test("cadeia: pergunta, leitura, armazenamento e saudação",()=>{
 const r=execute(nameProgram,"Lia");
 assert.equal(r.memory.nome.type,"cadeia");assert.equal(r.memory.nome.value,"Lia");
 assert.equal(r.output,"Digite seu nome: Olá, Lia!\n");
 assert.deepEqual(r.trace.map(x=>x.kind),["declaration","output","input","output"]);
});
test("inteiro: lê número e preserva tipo numérico",()=>{
 const r=execute(ageProgram,"24");
 assert.equal(r.memory.idade.type,"inteiro");assert.equal(r.memory.idade.value,24);
 assert.equal(r.output,"Digite sua idade: A idade digitada foi: 24\n");
});
test("rejeita texto quando a variável é inteiro",()=>assert.throws(()=>execute(ageProgram,"vinte"),/inteiro/i));
test("rejeita leia antes de declarar variável",()=>assert.throws(()=>execute(nameProgram.replace("cadeia nome","").replace("leia(nome)","leia(nome)"),"Lia"),/declare nome/i));
test("rejeita variável exibida antes de receber valor",()=>assert.throws(()=>execute(nameProgram.replace('escreva("Digite seu nome: ")',"escreva(nome)"),"Lia"),/ainda não recebeu/i));
test("rejeita ausência de leia",()=>assert.throws(()=>execute(nameProgram.replace("leia(nome)",""),"Lia"),/ainda não recebeu|leia\(\)/i));
test("rejeita duas leituras na mesma execução",()=>assert.throws(()=>execute(nameProgram.replace("leia(nome)","leia(nome)\n        leia(nome)"),"Lia"),/uma entrada por execução/i));
test("aceita ponto e vírgula opcional",()=>assert.equal(execute(nameProgram.replace("cadeia nome","cadeia nome;").replace("leia(nome)","leia(nome);"),"Lia").memory.nome.value,"Lia"));
test("rejeita código acima do limite",()=>assert.throws(()=>execute(nameProgram+" ".repeat(6001),"Lia"),/6.000 caracteres/i));
