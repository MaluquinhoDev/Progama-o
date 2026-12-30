# Visão de design: Redstone, Create, hardware e software

> Documento de pesquisa e proposta de evolução para **A Fronteira das Linguagens**.  
> **Status:** proposta de design; as mecânicas descritas aqui não estão implementadas apenas por este documento.

## 1. Objetivo

Integrar aprendizagem de programação, lógica, engenharia e arquitetura de computadores à exploração do Vale. A inspiração vem de três referências complementares:

- **Minecraft Redstone:** sinais, estados, condições, circuitos e depuração.
- **Create:** geração e transmissão de energia mecânica, transporte de materiais, máquinas e automação.
- **Arquitetura de computadores:** entrada, memória, unidade de controle, ULA, registradores e saída.

A intenção não é copiar Minecraft nem simular física industrial real. O objetivo é criar modelos didáticos legíveis, manipuláveis e leves, adequados ao Canvas 2D e a computadores modestos.

## 2. Princípios de design

1. **Problema antes do termo:** apresentar uma situação concreta; nomear o conceito depois que o jogador observar o comportamento.
2. **Experimentação observável:** mostrar sinais, estados, valores e consequências.
3. **Feedback diagnóstico:** explicar o que falhou e onde investigar, em vez de apenas exibir “incorreto”.
4. **Progressão gradual:** introduzir um conceito novo por vez e reutilizar os anteriores.
5. **Transferência:** depois da manipulação visual, pedir que o jogador represente a mesma regra em Portugol.
6. **Consequência no mundo:** as soluções devem reparar, ativar ou transformar partes do Vale.
7. **Sistemas pequenos e combináveis:** evitar uma simulação monolítica.

## 3. Referências conceituais

### 3.1 Redstone — lógica e sinal

| Elemento inspirado em Redstone | Modelo didático | Conceito |
|---|---|---|
| Alavanca | Entrada persistente ligada/desligada | Estado booleano |
| Botão | Entrada temporária | Evento/pulso |
| Fio | Conexão entre componentes | Propagação de sinal |
| Tocha/inversor | Inverte o sinal | NOT |
| Circuito AND | Exige duas entradas verdadeiras | Conjunção |
| Circuito OR | Exige pelo menos uma entrada verdadeira | Disjunção |
| Repetidor | Propaga com atraso configurável | Temporização |
| Observador | Detecta mudança de estado | Evento/monitoramento |
| Lâmpada/porta | Exibe ou executa resultado | Saída |

O principal valor pedagógico não é montar um circuito decorativo: é poder investigar por que uma saída não foi ativada, qual entrada faltou e em que conexão o sinal foi interrompido.

### 3.2 Create — movimento, energia e produção

| Sistema inspirado em Create | Modelo didático | Conceito |
|---|---|---|
| Roda d'água | Fonte de capacidade mecânica | Geração |
| Eixo | Transmite rotação | Transmissão |
| Engrenagem | Modifica relação de velocidade | Transformação |
| Correia | Transporta itens | Fluxo de materiais |
| Prensa | Processa recurso | Transformação de entrada em saída |
| Funil | Insere/retira materiais | Entrada e saída |
| Braço mecânico | Move/seleciona itens | Roteamento e automação |

O sistema de capacidade deve ser simplificado: fontes fornecem capacidade; máquinas consomem capacidade. Uma rede para quando a demanda ultrapassa a oferta. Os números usados no jogo serão didáticos, não uma reprodução fiel do cálculo interno do Create.

### 3.3 Hardware e software

Representar uma arquitetura didática de computador:

- **Entrada:** sensores, botões e dados.
- **Memória:** guarda instruções e valores em uso.
- **Unidade de controle:** busca e coordena instruções.
- **ULA:** executa operações aritméticas e lógicas.
- **Registradores:** armazenam valores temporários.
- **Saída:** apresenta resultados ou aciona mecanismos.

Ciclo simplificado: buscar instrução → decodificar → executar → armazenar/produzir saída.

A analogia entre componentes mecânicos e computacionais deve ser apresentada com cuidado: um eixo transmite movimento, enquanto um barramento transmite informação. Eles se parecem na função abstrata de conectar partes, mas não são fisicamente equivalentes.

## 4. Propostas de sistemas

### A. Laboratório de Sinais — prioridade muito alta

Uma oficina de circuitos com componentes colocados em uma grade:

- interruptor;
- botão;
- fio;
- inversor;
- portas AND e OR;
- lâmpada;
- porta ou comporta acionável.

**Missão-exemplo: A comporta esquecida**

A comporta só abre quando o transmissor está ligado E o reservatório contém água.

| Transmissor | Água | Comporta |
|---:|---:|---|
| 0 | 0 | Fechada |
| 0 | 1 | Fechada |
| 1 | 0 | Fechada |
| 1 | 1 | Aberta |

Depois de construir e testar o circuito, o jogador identifica a regra como conjunção lógica e a representa em Portugol.

**Feedback desejado:** destacar conexões sem sinal, entradas falsas e componentes incompatíveis. Permitir teste passo a passo e visualização do caminho do sinal.

### B. Oficina Mecânica do Vale — prioridade muito alta

Uma oficina de máquinas em grade, com fontes, eixos, engrenagens, correias e máquinas de processamento.

**Missão-exemplo: O moinho que parou**

O jogador coleta minério, constrói uma fonte de movimento, conecta a prensa e transporta materiais para produzir placas necessárias ao reparo do farol.

Uma etapa posterior introduz capacidade e consumo. Exemplo didático:

- roda d'água: capacidade 10;
- prensa: consumo 6;
- moinho: consumo 5.

A rede não funciona porque 10 < 6 + 5. O jogador deve ampliar a capacidade ou desligar uma máquina.

### C. Computador Antigo — prioridade alta

Uma instalação subterrânea dividida em módulos:

- entrada;
- memória;
- unidade de controle;
- ULA;
- registradores;
- saída.

O jogador acompanha instruções e valores etapa por etapa. Exemplo:

1. buscar a instrução de somar 5 + 2;
2. decodificar a operação;
3. obter os valores;
4. executar na ULA;
5. guardar 7;
6. exibir 7.

A oficina conecta diretamente o conceito de execução de programas ao interpretador didático já existente.

### D. Programação das Máquinas — prioridade alta, dependente das anteriores

Permitir que programas controlem máquinas e sensores, respeitando os conceitos já ensinados no curso.

Progressão possível:

| Conteúdo | Aplicação |
|---|---|
| Sequência | Ligar máquinas na ordem correta |
| Variáveis | Armazenar água, energia e materiais |
| Entrada | Ler sensores |
| Saída | Acionar luzes e mecanismos |
| Condições | Decidir quando operar |
| Repetição | Repetir tarefas |
| Funções | Reutilizar operações |

Não implementar uma linguagem irrestrita. A oficina deve acompanhar o currículo e a capacidade real do interpretador.

### E. Rede de Sensores — prioridade média

Sensores de presença, luminosidade, nível de água e atividade de máquinas. Eles fornecem valores para circuitos e programas.

Exemplos de desafios:
- ligar iluminação durante a noite;
- irrigar quando o solo estiver seco e houver água;
- interromper uma máquina quando o reservatório estiver vazio.

## 5. Integração pedagógica

Cada oficina deve seguir três momentos:

1. **Experimentação:** manipular componentes e observar o comportamento.
2. **Compreensão:** nomear o conceito, explicar a regra e mostrar sua representação.
3. **Transferência:** resolver um problema equivalente em Portugol ou em outra representação.

Exemplo de transferência:

- montar uma porta AND;
- observar que ambas as entradas precisam estar ativas;
- estudar a tabela-verdade;
- representar a regra em código:

```portugol
se (transmissorLigado e reservatorioCheio)
{
    escreva("Abrir comporta")
}
```

A atividade visual não garante, por si só, que o estudante consiga transferir o conceito para código. A transferência precisa ser praticada explicitamente.

## 6. Arquitetura técnica recomendada

Manter a arquitetura existente: Canvas 2D, JavaScript vanilla e sistemas modulares por GameAPI.

### Circuitos como grafo

Representar componentes como nós e conexões como arestas. Recalcular a rede quando uma entrada mudar, em vez de simular tudo a cada quadro.

Exemplo conceitual:

```js
const circuit = {
  nodes: [
    { id: "switch", type: "input", value: true },
    { id: "gate", type: "and" },
    { id: "lamp", type: "output" }
  ],
  connections: [
    ["switch", "gate"],
    ["gate", "lamp"]
  ]
};
```

O exemplo é ilustrativo; ainda não constitui um módulo funcional nem define o formato final do save.

### Máquinas como estados discretos

```js
const machine = {
  powerCapacity: 10,
  powerUsed: 6,
  active: true,
  input: "iron_ore",
  output: "iron_plate"
};
```

Usar estados discretos para energia, itens, velocidade e operação. Não simular fluidos ou física real.

### Cuidados de desempenho

- Não introduzir física 3D.
- Não atualizar todas as máquinas a cada frame.
- Recalcular circuitos apenas quando entradas/conexões mudarem.
- Limitar máquinas e animações ativas por região.
- Usar animações simples no Canvas 2D.
- Salvar apenas estado necessário, com versão de schema e validação.
- Manter os sistemas isolados e integrados pelos hooks da GameAPI.
- Expor contadores de nós, conexões, máquinas ativas e tempo de atualização no diagnóstico F3.

## 7. Sequência recomendada de desenvolvimento

1. **Laboratório de Sinais:** pequeno conjunto de componentes, circuito AND/OR/NOT, visualização do sinal e depuração.
2. **Oficina Mecânica:** fonte de energia, transmissão, uma máquina e fluxo simples de itens.
3. **Computador Antigo:** ciclo de execução visual conectado ao conteúdo de Portugol.
4. **Rede de Sensores:** sensores como entradas para circuitos e programas.
5. **Programação das Máquinas:** integração final com variáveis, condições, repetições e funções.

Essa ordem reduz dependências e permite validar cada sistema antes de ampliar o escopo.

## 8. Riscos e critérios de qualidade

| Risco | Tratamento |
|---|---|
| Complexidade excessiva | Introduzir poucos componentes por missão |
| Jogador decorar soluções | Variar estados e pedir previsão antes do teste |
| Não transferir para programação | Exigir representação equivalente em Portugol |
| Circuitos difíceis de depurar | Exibir fluxo de sinal e estado dos nós |
| Sobrecarga no computador | Simulação discreta e atualização sob demanda |
| Sistemas desconectados da narrativa | Cada máquina deve resolver uma necessidade do Vale |
| Save inconsistente | Versionamento, validação e reconstrução do estado |

Critérios para considerar uma oficina bem-sucedida:
- o jogador consegue prever o resultado antes de executar;
- consegue explicar por que a solução funciona;
- consegue identificar pelo menos um erro de montagem;
- consegue aplicar o conceito em uma representação diferente;
- a oficina mantém desempenho aceitável no hardware-alvo.

## 9. Fundamentação e leituras

Referências conceituais e acadêmicas que orientam a proposta:

- Scherer, R.; Siddiq, F.; Sánchez Viveros, B. (2020). *A meta-analysis of teaching and learning computer programming: Effective instructional approaches and conditions*. Computers & Education, 147, 103786. DOI: https://doi.org/10.1016/j.compedu.2019.103786
- Weintrop, D.; Wilensky, U. (2014). *Situating Programming Abstractions in a Constructionist Video Game*. Constructionism 2014. A proposta destaca a relação entre abstrações de programação e resolução de problemas em ambiente construcionista.
- Thangaraj, J.; Ward, R.; O’Riordan, F. (2023). Revisão sistemática sobre avaliação formativa no ensino de programação. Usar a revisão para orientar feedback, scaffolding e avaliação formativa; conferir metadados bibliográficos antes de citação acadêmica formal.
- Wang, Cheng e Li (2023). Revisão sistemática sobre jogos e pensamento computacional. Usar como referência para desenho de desafios, objetivos, feedback e progressão; conferir metadados bibliográficos antes de citação acadêmica formal.
- OpenStax, *Computer Science / Computer Systems*: https://openstax.org/ — referência didática para organização e funcionamento de sistemas computacionais.
- Minecraft, documentação oficial de Redstone: https://minecraft.wiki/w/Redstone — referência de componentes e comportamento de sinais.
- Create Mod, documentação: https://createmod.net/ — referência para sistemas mecânicos, geração, transmissão e processamento.

**Nota de rigor:** os estudos citados investigam intervenções e contextos específicos. Seus resultados não provam que qualquer implementação dessas ideias produzirá o mesmo efeito. As mecânicas propostas precisam ser testadas com jogadores e avaliadas por aprendizagem, compreensão, retenção e desempenho, não apenas por tempo de jogo ou conclusão de missões.
