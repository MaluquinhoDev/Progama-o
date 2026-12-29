(() => {
"use strict";

const missions = [
  { id: "intro", name: "01 — A Central", sub: "O processo de compilação" },
  { id: "variable", name: "02 — Identidade falsa", sub: "Nome de variável" },
  { id: "command", name: "03 — Comando perdido", sub: "Erro de digitação" },
  { id: "language", name: "04 — Idioma trocado", sub: "Atribuição" },
  { id: "type", name: "05 — Incompatibilidade", sub: "Tipos de dados" },
  { id: "final", name: "06 — Relatório", sub: "Conclusão da investigação" }
];

const screen = document.getElementById("screen");
const nav = document.getElementById("nav");
const bar = document.getElementById("bar");
const progress = document.getElementById("progress");
const progressText = document.getElementById("progressText");

if (!screen || !nav || !bar || !progress || !progressText) return;

let current = "intro";
const solved = new Set();

function update() {
  nav.replaceChildren();
  missions.forEach((mission, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mission";
    if (current === mission.id) button.classList.add("active");
    if (solved.has(mission.id)) button.classList.add("done");
    button.disabled = index > 0 && !solved.has(missions[index - 1].id);
    button.innerHTML = (solved.has(mission.id) ? "✓ " : "") +
      mission.name + "<span>" + mission.sub + "</span>";
    button.addEventListener("click", () => go(mission.id));
    nav.appendChild(button);
  });

  const count = solved.size;
  bar.style.width = (count / 5 * 100) + "%";
  progress.setAttribute("aria-valuenow", String(count));
  progressText.textContent = count + " / 5 INVESTIGAÇÕES";
}

function go(id) {
  const pages = { intro, variable, command, language, type, final: finalReport };
  if (!pages[id]) return;
  if (id !== "intro" && id !== "final") {
    const index = missions.findIndex(item => item.id === id);
    if (index > 0 && !solved.has(missions[index - 1].id)) return;
  }
  if (id === "final" && !["variable", "command", "language", "type"].every(x => solved.has(x))) return;
  current = id;
  update();
  pages[id]();
  screen.focus({ preventScroll: true });
}

function complete(id) {
  solved.add(id);
  update();
}

function layout(kicker, title, description, body) {
  screen.innerHTML =
    '<div class="eyebrow">' + kicker + '</div>' +
    '<h1>' + title + '</h1>' +
    '<p>' + description + '</p>' + body;
}

function showFeedback(id, good, message) {
  const element = document.getElementById(id);
  if (!element) return;
  element.className = "feedback show " + (good ? "good" : "bad");
  element.textContent = message;
}

function bindChoice(containerId, feedbackId, answer, correctMessage, wrongMessage) {
  const buttons = screen.querySelectorAll("#" + containerId + " .option");
  buttons.forEach(button => {
    button.addEventListener("click", () => {
      if (button.disabled) return;
      if (button.dataset.answer === answer) {
        button.classList.add("correct");
        buttons.forEach(item => { item.disabled = true; });
        showFeedback(feedbackId, true, correctMessage);
        complete(current);
        const next = document.getElementById("next");
        if (next) next.disabled = false;
      } else {
        button.classList.add("wrong");
        showFeedback(feedbackId, false, wrongMessage);
        window.setTimeout(() => button.classList.remove("wrong"), 650);
      }
    });
  });
}

function intro() {
  layout("PRÓLOGO // TRANSMISSÃO RECEBIDA", "A Central parou.",
    "Uma falha interrompeu o funcionamento de uma estação que controla programas de treinamento. A equipe anterior deixou o código-fonte incompleto e uma série de mensagens de erro.",
    `<div class="story">
      <strong>TRANSMISSÃO DE LIA — ENGENHEIRA DE SISTEMAS</strong>
      <p>“Não tente executar o programa imediatamente. Primeiro precisamos entender o que o computador faz com o código. Uma falha na compilação pode impedir tudo. E uma mensagem pode apontar para o lugar errado da nossa suspeita.”</p>
    </div>
    <h2>O caminho de um programa</h2>
    <div class="grid2">
      <div class="card"><h3>01. Código-fonte</h3><p>O programador escreve as instruções que formam o programa.</p></div>
      <div class="card"><h3>02. Compilação</h3><p>A ferramenta verifica o código e procura problemas.</p></div>
      <div class="card"><h3>03. Execução</h3><p>Com o programa compilado corretamente, ele pode ser executado.</p></div>
      <div class="card"><h3>Seu trabalho</h3><p>Interpretar os avisos e corrigir os problemas encontrados.</p></div>
    </div>
    <div class="terminal"><span class="cyan">CENTRAL &gt;</span> Análise do sistema iniciada...<br>
      <span class="green">COMPILAÇÃO</span> verifica o código.<br>
      <span class="yellow">MENSAGENS</span> registram pistas.<br>
      <span class="red">ERROS</span> aguardam investigação.</div>
    <p>O Portugol Studio detecta boa parte dos erros. Mas ele não consegue adivinhar todas as intenções de quem programou.</p>
    <button class="action" id="start">INICIAR INVESTIGAÇÃO →</button>`);
  document.getElementById("start").addEventListener("click", () => { complete("intro"); go("variable"); });
}

function variable() {
  layout("INVESTIGAÇÃO 01 // IDENTIDADE", "Quem é essa variável?",
    "O programa foi compilado e a central encontrou duas mensagens. A primeira diz que uma variável não foi declarada. A segunda informa que outra variável não foi inicializada.",
    `<div class="terminal"><span class="cyan">CÓDIGO RECEBIDO</span><br>
      <span class="green">cadeia nome</span><br>
      escreva("Digite seu nome: ")<br>
      leia(name)<br>
      escreva(nome)<hr style="border-color:#26364d">
      <span class="red">ERRO:</span> variável 'name' não declarada.<br>
      <span class="yellow">AVISO:</span> variável 'nome' não inicializada.</div>
    <p>Observe: o programador declarou <b>nome</b>, mas tentou ler <b>name</b>. Para o computador, esses são identificadores diferentes.</p>
    <h2>Qual é a causa principal?</h2>
    <div class="options" id="varOptions">
      <button class="option" data-answer="a">A) A variável nome foi declarada como cadeia, mas deveria ser inteiro.</button>
      <button class="option" data-answer="b">B) O código usa name, mas a variável declarada se chama nome.</button>
      <button class="option" data-answer="c">C) O comando escreva não aceita variáveis.</button>
    </div>
    <div id="varFeedback" class="feedback" aria-live="polite"></div>
    <button class="action" id="next" disabled>PRÓXIMA INVESTIGAÇÃO →</button>`);
  bindChoice("varOptions", "varFeedback", "b",
    "Diagnóstico correto. 'nome' e 'name' são nomes diferentes. A ferramenta não sabe se foi um erro de digitação ou se o programador pretendia criar outra variável. A mensagem também informa que 'nome' não recebeu valor.",
    "Observe os identificadores com atenção. A variável declarada e a variável utilizada possuem exatamente o mesmo nome?");
  document.getElementById("next").addEventListener("click", () => go("command"));
}

function command() {
  layout("INVESTIGAÇÃO 02 // COMANDO DESAPARECIDO", "O comando que sumiu",
    "O sistema encontrou uma instrução desconhecida. O programador queria receber um dado do usuário, mas escreveu apenas parte do comando.",
    `<div class="terminal"><span class="cyan">CÓDIGO RECEBIDO</span><br>
      cadeia nome<br>escreva("Digite seu nome: ")<br>
      <span class="red">le(nome)</span><br>
      <span class="red">ERRO:</span> função 'le' não declarada.</div>
    <p>O comando de entrada de dados utilizado neste curso é <b>leia</b>. Uma letra ausente muda o identificador e impede que a ferramenta reconheça a instrução.</p>
    <h2>Qual correção resolve o problema?</h2>
    <div class="options" id="cmdOptions">
      <button class="option" data-answer="a">A) Trocar le(nome) por leia(nome).</button>
      <button class="option" data-answer="b">B) Trocar le(nome) por escreva(nome).</button>
      <button class="option" data-answer="c">C) Apagar a declaração da variável nome.</button>
    </div>
    <div id="cmdFeedback" class="feedback" aria-live="polite"></div>
    <button class="action" id="next" disabled>PRÓXIMA INVESTIGAÇÃO →</button>`);
  bindChoice("cmdOptions", "cmdFeedback", "a",
    "Correto. O comando completo é leia(nome). O erro estava na escrita do comando, não no tipo da variável.",
    "Qual comando recebe dados digitados pelo usuário? Lembre-se da diferença entre entrada e saída.");
  document.getElementById("next").addEventListener("click", () => go("language"));
}

function language() {
  layout("INVESTIGAÇÃO 03 // CONFLITO DE SINTAXE", "O idioma errado",
    "A equipe recebeu um código escrito por alguém que estudou outra representação de Portugol. O programador utilizou uma seta para atribuir um valor, mas o Portugol Studio deste curso utiliza o sinal de igual.",
    `<div class="terminal"><span class="cyan">CÓDIGO RECEBIDO</span><br>
      cadeia nome<br>escreva("Digite seu nome: ")<br>leia(nome)<br>
      <span class="red">nome &lt;- "Roger"</span><br>
      <span class="red">MENSAGEM:</span> expressão incompatível com o contexto.</div>
    <p>O sinal <b>&lt;-</b> aparece em algumas formas de Portugol. No Portugol Studio utilizado neste curso, a atribuição é feita com <b>=</b>.</p>
    <p>Uma mensagem pode apontar incompatibilidade, inicialização ou expressão lógica. Ela pode não dizer explicitamente que houve confusão entre linguagens.</p>
    <h2>Como corrigir a atribuição?</h2>
    <div class="options" id="langOptions">
      <button class="option" data-answer="a">A) nome == "Roger"</button>
      <button class="option" data-answer="b">B) nome = "Roger"</button>
      <button class="option" data-answer="c">C) nome -&gt; "Roger"</button>
    </div>
    <div id="langFeedback" class="feedback" aria-live="polite"></div>
    <button class="action" id="next" disabled>PRÓXIMA INVESTIGAÇÃO →</button>`);
  bindChoice("langOptions", "langFeedback", "b",
    "Exatamente. No Portugol Studio, usamos = para atribuir um valor. O operador == é utilizado em comparações de igualdade, não para atribuir.",
    "Não confunda atribuição com comparação. Neste curso, qual símbolo coloca um valor dentro da variável?");
  document.getElementById("next").addEventListener("click", () => go("type"));
}

function type() {
  layout("INVESTIGAÇÃO 04 // INCOMPATIBILIDADE", "Uma variável, dois tipos",
    "A última falha envolve o tipo de dado. O programa declarou uma variável para armazenar texto, mas tentou colocar nela um número inteiro.",
    `<div class="terminal"><span class="cyan">CÓDIGO RECEBIDO</span><br>
      <span class="green">cadeia idade</span><br>
      idade = <span class="yellow">21</span><br>
      <span class="red">ERRO:</span> incompatibilidade entre valor e variável.</div>
    <p>A variável foi declarada como <b>cadeia</b>, destinada a armazenar texto. O valor 21 é inteiro. O tipo declarado e o valor atribuído precisam ser compatíveis.</p>
    <h2>Qual correção mantém a intenção de armazenar a idade como número inteiro?</h2>
    <div class="options" id="typeOptions">
      <button class="option" data-answer="a">A) Trocar cadeia idade por inteiro idade.</button>
      <button class="option" data-answer="b">B) Trocar 21 por "idade".</button>
      <button class="option" data-answer="c">C) Manter cadeia idade e apagar o valor.</button>
    </div>
    <div id="typeFeedback" class="feedback" aria-live="polite"></div>
    <button class="action" id="next" disabled>ABRIR RELATÓRIO FINAL →</button>`);
  bindChoice("typeOptions", "typeFeedback", "a",
    "Correto. A variável deve ser declarada como inteiro idade para armazenar o valor numérico 21. O tipo da variável precisa corresponder ao dado que será guardado.",
    "Observe a intenção: queremos armazenar uma idade como número inteiro. Qual tipo de variável representa esse dado?");
  document.getElementById("next").addEventListener("click", () => go("final"));
}

function finalReport() {
  layout("RELATÓRIO FINAL // CENTRAL RESTAURADA", "Você encontrou as falhas.",
    "A central voltou a funcionar. Antes de encerrar, organize os quatro diagnósticos. Uma boa investigação não depende apenas de reconhecer palavras: depende de compreender o que o código tentou fazer.",
    `<div class="grid2">
      <div class="card"><span class="tag">CASO 01</span><h3>Nome diferente</h3><p>Verificar se a variável utilizada possui o mesmo nome da variável declarada e se recebeu um valor.</p></div>
      <div class="card"><span class="tag">CASO 02</span><h3>Comando incorreto</h3><p>Verificar a escrita dos comandos, como leia e escreva.</p></div>
      <div class="card"><span class="tag">CASO 03</span><h3>Confusão de linguagem</h3><p>Verificar a sintaxe de atribuição utilizada no Portugol Studio: =.</p></div>
      <div class="card"><span class="tag">CASO 04</span><h3>Tipo incompatível</h3><p>Conferir se o tipo da variável é adequado ao valor atribuído.</p></div>
    </div>
    <div class="story"><strong>ÚLTIMA TRANSMISSÃO — LIA</strong>
      <p>“Uma mensagem de erro não é uma sentença. É uma pista. O computador aponta onde encontrou um problema, mas compreender a intenção do código e encontrar a verdadeira causa continua sendo trabalho do programador.”</p>
    </div>
    <div class="terminal"><span class="green">STATUS: RESTAURADO</span><br>
      Investigações concluídas: 5/5<br>Central de Diagnósticos: ONLINE<br>
      <span class="cyan">FIM DO PROTOCOLO.</span></div>
    <button class="action secondary" id="restart">REINICIAR MISSÃO ↻</button>`);
  document.getElementById("restart").addEventListener("click", () => {
    solved.clear();
    go("intro");
  });
}

update();
go("intro");
})();