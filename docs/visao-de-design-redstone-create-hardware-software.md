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


---

## 10. Auditoria de implementação e metas verificáveis

**Auditoria do código:** 30/12/2026. Esta seção separa o que foi encontrado implementado do que continua sendo proposta. A presença de uma flag, texto no HUD ou módulo registrado não significa que a mecânica descrita esteja completa.

### 10.1 Estado real encontrado

| Área | O que já existe no código | O que ainda falta |
|---|---|---|
| Integração com a narrativa | Beto introduz o Laboratório após `memoryCoreRestored`; `engineeringIntroduced` registra a conversa | Espaço explorável da antiga casa das comportas, subetapas narrativas e diálogos que reajam a cada reparo |
| Laboratório de Sinais | `assets/js/engineering.js`; quatro desafios: fio, AND, NOT, OR; entradas alternáveis; simulação isolada; tabela-verdade; persistência; relatório F3 | Grade de montagem, posicionamento de componentes, fios e conexões reais, rede de nós, propagação e depuração de caminhos |
| Validação lógica | `evaluate()` calcula as quatro operações básicas; `verify()` compara a tabela de verdade do componente selecionado com a regra esperada | Validar a topologia construída pelo jogador. Hoje a seleção de um rótulo pode satisfazer o desafio sem construir circuito |
| Consequência no mundo | `signalLabComplete`, item `signal_manual`, HUD e duas lâmpadas em `drawWorldSystems()` | Cada missão alterar um objeto/local próprio; comporta, iluminação e alarme reagirem aos sinais e persistirem individualmente |
| Arquitetura modular | `GameAPI.registerSystem`, `registerHook`, serialização de extensões e relatório | Contratos de dados, limites, testes de integração e migrações para redes e máquinas maiores |
| Oficina Mecânica | Recursos, inventário, bancada, forja e receitas no RPG | Fonte mecânica, eixos, engrenagens, capacidade, transporte de itens e máquinas conectadas |
| Computador Antigo | Oficinas didáticas de Portugol, memória/variáveis e interpretador restrito | Módulos visuais de entrada, controle, ULA, registradores, ciclo de instrução e saída |
| Sensores e automação | Flags e estados de mundo usados por missões anteriores | Sensores de ambiente ligados ao motor de sinais e programas controlando máquinas |
| Salvamento | Extensão `engineering` com `schema:1`; progresso dos quatro desafios; validação básica dos IDs | Migração explícita de schema, validação de grafos, limites de tamanho, testes de corrupção e recuperação |
| Diagnóstico | Relatório F3 informa progresso, etapa, tentativas e simulações | Métricas de nós, conexões, máquinas, sensores, falhas e duração da avaliação |

### 10.2 Decisões de escopo e correções de precisão

1. **O Laboratório atual é um protótipo pedagógico, não um editor de Redstone.** Ele permite selecionar uma operação e observar entradas/saída; não simula fios conectados nem uma rede física. A próxima entrega deve corrigir essa diferença.
2. **A conclusão atual é global.** O código acende duas lâmpadas e atualiza o HUD depois dos quatro registros. As metas novas exigem efeitos por missão, sem marcar uma comporta como reparada antes da solução correspondente.
3. **A Oficina Mecânica deve ser independente do motor lógico.** Sinais carregam informação; eixos transmitem movimento. A integração entre ambos deve ocorrer por interfaces explícitas (por exemplo, sinal liga/desliga uma máquina), sem confundir os fenômenos.
4. **Portugol deve respeitar o interpretador real.** Não assumir que condições, operadores ou tipos estão implementados só porque aparecem como exemplo no documento. Implementar e testar o subconjunto necessário antes de exigir código executável; identificar pseudocódigo como pseudocódigo.
5. **Não simular física industrial.** Energia mecânica, velocidade e fluxo de itens serão modelos discretos e didáticos, com limites explícitos.
6. **Narrativa primeiro, nomenclatura depois.** Cada missão começa com uma necessidade concreta do Vale; a explicação técnica vem após a observação e a experimentação.
7. **Persistência é parte da mecânica.** Uma instalação reparada deve permanecer reparada após recarregar, importar ou recuperar o save, sem quebrar os formatos anteriores.

### 10.3 Metas de produto por etapa

#### Etapa 1 — Laboratório de Sinais jogável
- Montar circuitos em grade, colocar componentes e conectar terminais.
- Propagar estados de forma determinística por uma rede.
- Mostrar ausência de sinal, sinal desligado, sinal ligado e conexão inválida.
- Permitir passo a passo e localizar o primeiro ponto de falha.
- Validar os quatro desafios atuais pela rede construída, não pela escolha de um rótulo.
- Manter a introdução de Beto e transformar a casa das comportas em local reconhecível.

**Pronto quando:** o jogador constrói e depura os quatro circuitos, explica o resultado e vê cada reparo refletido no Vale.

#### Etapa 2 — Transferência para Portugol
- Pedir previsão da saída antes de executar.
- Relacionar AND/NOT/OR às condições equivalentes.
- Usar apenas sintaxe realmente aceita pelo interpretador ou identificar claramente a atividade como pseudocódigo.
- Incluir um caso novo para verificar transferência, em vez de apenas repetir a tabela ensinada.

**Pronto quando:** o jogador resolve uma regra equivalente em circuito e em código e recebe feedback específico para cada erro.

#### Etapa 3 — Oficina Mecânica
- Construir uma fonte de energia, eixos, engrenagens e uma máquina de processamento.
- Modelar capacidade fornecida e consumo.
- Transportar itens de entrada e saída.
- Concluir uma necessidade concreta de manutenção do Vale com o produto da máquina.

**Pronto quando:** uma máquina só opera com conexão, energia e materiais válidos; o jogador identifica gargalos e o resultado persiste.

#### Etapa 4 — Computador Antigo
- Exibir entrada, memória, unidade de controle, ULA, registradores e saída.
- Permitir acompanhar o ciclo de instrução passo a passo.
- Conectar o cálculo a um programa já estudado em Portugol.
- Fazer o computador recuperar um registro necessário à comunidade.

**Pronto quando:** o jogador acompanha operandos e resultado por cada módulo e explica a função de cada etapa.

#### Etapa 5 — Sensores e programação de máquinas
- Introduzir sensores de luminosidade, nível de água, presença e estado de máquina.
- Usar sensores como entradas dos circuitos e, depois, dos programas.
- Automatizar iluminação, irrigação, parada segura e alarme.
- Inspecionar a causa de cada acionamento e testar estados alternativos.

**Pronto quando:** uma automação reage a alterações observáveis no ambiente, pode ser depurada e produz consequência persistente.

### 10.4 Critérios transversais de aceite

- Problema narrativo apresentado antes do termo técnico.
- Uma novidade principal por missão; conceitos anteriores reaparecem em combinações.
- Feedback explica o que ocorreu, onde ocorreu e como investigar.
- Solução visual seguida de explicação e transferência para outra representação.
- Consequência espacial e narrativa verificável.
- Save versionado, validado e compatível com progresso anterior.
- Sistemas isolados via GameAPI; falha de extensão não interrompe o mundo.
- Atualização por evento ou tick limitado, não por simulação pesada a cada frame.
- Limites de componentes, nós, conexões, máquinas e sensores documentados.
- F3 mede desempenho e estado funcional, não apenas presença do módulo.
- Testes cobrem casos corretos, incorretos, bordas, recarga e dados corrompidos.
- Interface utilizável com mouse, teclado e toque Android.

### 10.5 Issues de implementação no GitHub

O acompanhamento executável foi dividido em issues para evitar uma tarefa monolítica:

1. [Plano mestre — Engenharia Viva](https://github.com/MaluquinhoDev/Progama-o/issues/1)
2. [Laboratório de Sinais: montagem real de circuitos](https://github.com/MaluquinhoDev/Progama-o/issues/2)
3. [Motor de sinais: propagação e depuração](https://github.com/MaluquinhoDev/Progama-o/issues/3)
4. [Narrativa: reparos em lugares reais do Vale](https://github.com/MaluquinhoDev/Progama-o/issues/4)
5. [Transferência dos circuitos para Portugol](https://github.com/MaluquinhoDev/Progama-o/issues/5)
6. [Oficina Mecânica: energia e processamento](https://github.com/MaluquinhoDev/Progama-o/issues/6)
7. [Computador Antigo: ciclo de instrução](https://github.com/MaluquinhoDev/Progama-o/issues/7)
8. [Sensores e máquinas programáveis](https://github.com/MaluquinhoDev/Progama-o/issues/8)
9. [Testes, salvamento e diagnóstico](https://github.com/MaluquinhoDev/Progama-o/issues/9)

A ordem recomendada é: issues 2 e 3 em conjunto; issue 4 para amarrar a entrega ao mundo; issue 5 para transferência pedagógica; depois 6, 7 e 8. A issue 9 acompanha todas as etapas e deve ser considerada desde a primeira alteração de dados persistidos.

### 10.6 Primeira entrega implementada — Laboratório de Sinais

**Commit de implementação:** [6db1ba4](https://github.com/MaluquinhoDev/Progama-o/commit/6db1ba4512abb35b42570e890a0da805ff64f666). A entrega substituiu a validação por seleção isolada de porta por uma primeira montagem em grade 5×3:

- fontes de entrada e terminal de saída aparecem em posições definidas pela missão;
- o jogador escolhe FIO, AND, NOT ou OR e instala/remove fios nos encaixes da grade;
- a simulação só transmite sinal quando todos os trechos exigidos estão conectados;
- a verificação percorre todas as combinações da tabela-verdade e rejeita porta incompatível ou rede aberta;
- o estado das quatro montagens, entradas, componente escolhido, tentativas e simulações é salvo na extensão engineering, schema 2, com leitura do progresso antigo schema 1;
- cada conclusão registra uma flag própria: signalLampFixed, sluiceRepaired, nightLightingRestored e stationAlarmRestored; o último circuito também registra signalLabComplete e entrega o manual;
- o mundo desenha as quatro consequências individuais e o HUD informa quantas máquinas foram reparadas;
- o relatório F3 inclui quantidade de nós, encaixes de fio, fios instalados e progresso.

**Limite honesto desta versão:** a grade é um protótipo guiado por encaixes predefinidos por desafio. Ainda não há posicionamento livre de componentes, roteamento arbitrário, grafo de conexões geral, repetidores, ciclos, atraso de sinal ou depuração temporal passo a passo. Portanto, esta entrega cumpre a primeira camada de montagem e validação das issues #2 e #3, mas não encerra essas issues.

**Verificação automatizada:** node --check valida a sintaxe do módulo e node --test tests/engineering-network.test.js cobre fio ausente, porta incompatível, conclusão dos quatro circuitos, flags do mundo, entrega do manual e migração do save. A execução do workflow de publicação continua sendo a confirmação final da publicação no Pages.


### 10.7 Segunda entrega — editor de circuitos com topologia editável

**Entrega técnica:** editor de grade 5×3 com nove posições internas para componentes, entradas fixas e saída fixa. Diferente do protótipo anterior, a solução não depende de encaixes de fio predeterminados nem de uma porta selecionada globalmente.

- O jogador escolhe FIO, NOT, AND ou OR e posiciona cada componente em uma célula livre.
- O modo CONECTAR cria arestas direcionadas: primeiro seleciona a origem, depois o destino. Para portas com mais de uma entrada, o sistema ocupa automaticamente o próximo pino livre.
- O painel de conexões mostra origem, destino e pino usado; cada conexão pode ser removida.
- O modo APAGAR PEÇA remove o componente e suas conexões.
- A simulação e a tabela-verdade usam os nós e as arestas efetivamente montados.
- A validação percorre todas as combinações de entrada e aceita qualquer topologia conectada que produza a tabela exigida, em vez de exigir uma única porta escolhida.
- Componentes isolados, pinos preenchidos, ciclos, rede sem sinal e saída desconectada não são aceitos.
- O limite é de nove componentes por circuito, respeitando a área interna da grade; o motor mantém avaliação sob demanda.
- O save foi elevado para schema 3. Saves schema 1/2 são migrados: componentes e conexões legadas são reconstruídos quando existem dados anteriores; circuitos novos começam vazios.
- O F3 agora expõe componentes colocados, conexões e métricas da última avaliação.

**Validação automatizada:** workflow de 30/12/2026 executou 24 testes, com 24 aprovados e zero falhas. Build concluído; o deploy estava em fila no instante da auditoria. A validação é automatizada em ambiente Node com DOM simulado; não substitui inspeção visual e teste manual em Android/desktop.

**Limite restante:** a grade é editável dentro de uma área pequena e guiada, não um editor de desenho de fios com roteamento visual por célula. A depuração passo a passo já foi adicionada: a trilha avança componente por componente e destaca o nó atual e os anteriores. As conexões agora são desenhadas na grade com setas; durante a depuração, as arestas já percorridas recebem destaque. Ainda faltam diagnóstico preciso do pino sem sinal e teste manual de usabilidade por toque.


### 10.8 Depuração visual e consequências no Vale

**Depuração do circuito**
- Botão PASSO A PASSO percorre a ordem topológica produzida pelo motor.
- O nó atual recebe destaque; os nós anteriores permanecem marcados.
- A interface mostra o valor ligado, desligado ou sem sinal e avisa quando a trilha termina. As arestas são desenhadas na grade com setas e as já percorridas recebem destaque.
- Alterar uma conexão invalida a trilha anterior para impedir que o jogador depure resultados obsoletos.
- O teste automatizado cobre a sequência entrada → NOT → saída.

**Consequências do mundo**
- A antiga casa das comportas já aparece no cenário, próxima ao reservatório e a Beto.
- A comporta restaurada recebe água animada no vão.
- A iluminação automática usa o relógio do mundo: as lanternas acendem no período noturno e ficam em espera durante o dia.
- O alarme tem representação visual própria.
- O HUD informa comporta, iluminação, alarme e quantidade de reparos.
- Ana, Beto e Lia reconhecem o último reparo concluído em suas conversas.

**Validação automatizada:** workflow [52685841600](https://github.com/MaluquinhoDev/Progama-o/actions/runs/52685841600) — build e deploy concluídos; 25 testes aprovados, zero falhas.

**Limites restantes:** o fluxo da água é uma consequência visual, não uma simulação hidráulica nem uma mudança de colisão/passagem no mapa. O alarme ainda não está ligado a eventos reais de emergência/invasão. O laboratório ainda é aberto pela conversa com Beto, não por um terminal físico interativo no local. As conexões agora aparecem como fios/setas na própria grade e também na lista textual. Testes de toque e inspeção visual em dispositivos reais continuam pendentes.


### 10.9 Terceira entrega — transferência de lógica para Portugol

A conclusão dos quatro circuitos agora abre uma oficina separada de tradução. O módulo `assets/js/logic-transfer.js` contém um avaliador didático próprio e não altera o interpretador geral existente.

- O jogador registra uma previsão para um caso concreto antes de testar o código.
- Quatro desafios traduzem FIO, AND, NOT e OR para condições com `se/senao`.
- Um quinto desafio combina duas regras: `(transmissorLigado e reservatorioCheio) ou emergencia`.
- O avaliador verifica todas as combinações de entrada, compara a saída de cada ramo e aponta a primeira divergência.
- O progresso é salvo na extensão `logic-transfer`, separadamente do editor de circuitos.
- A conclusão recebe a flag `logicTransferComplete` e aparece no Estado do Vale e no F3.

**Subconjunto deliberadamente limitado:** declaração `logico`, operadores `e`, `ou`, `nao`, parênteses, um bloco `se/senao` e uma instrução `escreva("texto")` por ramo. Não há atribuição, entrada de dados ou suporte a toda a linguagem. O módulo é um avaliador de transferência, não uma implementação completa de Portugol.

**Validação automatizada:** workflow [52686935551](https://github.com/MaluquinhoDev/Progama-o/actions/runs/52686935551) — build e deploy concluídos; 35 testes aprovados, zero falhas.

**Limites restantes:** teste manual em navegador/Android, avaliação com jogadores e pesquisa de compreensão/transferência continuam pendentes. O avaliador ainda não está integrado ao interpretador geral; a separação é intencional para não fingir suporte a construções que ele não implementa.


### 10.10 Quarta entrega — primeira Oficina Mecânica

A Oficina Mecânica agora abre depois da conclusão da transferência para Portugol. O primeiro modelo é discreto e limitado, sem simulação física contínua.

- Roda d'água fornece capacidade 10.
- Jogador posiciona eixo, engrenagem, correia, prensa e moinho em uma grade 5×3 e cria conexões dirigidas.
- O caminho válido exige roda → eixo → engrenagem → correia → máquina.
- A engrenagem apresenta relação de velocidade ×2 como abstração didática.
- Prensa consome 6 unidades; moinho consome 5.
- Com as duas máquinas conectadas e ativas, a demanda é 11 e a fonte entra em sobrecarga.
- A missão exige observar a sobrecarga e desligar o moinho antes de operar a prensa.
- A prensa exige transmissão estável e 2 minérios de ferro + 1 madeira; produz uma placa de ferro.
- Componentes, conexões, estado das máquinas, sobrecarga observada e quantidade processada são persistidos na extensão `mechanical-workshop`, schema 1.
- O relatório F3 registra componentes, conexões, máquinas ativas, capacidade, demanda e produção.
- A flag `mechanicalWorkshopComplete` atualiza o Estado do Vale.

**Validação automatizada:** workflow [52687975207](https://github.com/MaluquinhoDev/Progama-o/actions/runs/52687975207) — build e deploy concluídos; 41 testes aprovados, zero falhas.

**Limites restantes:** a placa de ferro ainda não é consumida por uma missão posterior; o transporte de itens não tem fila/estoque animado ao longo da correia; falta um ponto de interação físico no local; teste manual em Android/desktop permanece pendente. A capacidade e a velocidade são abstrações didáticas, não uma simulação do Create.


### 10.11 Quinta entrega — Computador Antigo e ciclo de instrução

A Oficina Mecânica produz uma placa de ferro que é consumida para reparar o Computador Antigo. O painel fica disponível após a missão mecânica.

- O jogador escreve um programa curto em Portugol no editor da estação.
- O compilador didático transforma declarações e operações em instruções LOAD, ADD, SUB, MUL, DIV, AND, OR, NOT e OUT.
- O ciclo pode avançar microetapa por microetapa: buscar, decodificar, ler, executar, armazenar e apresentar saída.
- Módulos visíveis: entrada, memória, unidade de controle, ULA, registradores e saída.
- O estado expõe PC, instrução, operandos, valores da ULA, registradores, memória e saída.
- A missão exige executar `a = 5`, `b = 2`, `resultado = a + b`, `escreva(resultado)` e recuperar o registro `7`.
- O ciclo pode ser reiniciado ou executado de uma vez.
- A conclusão consome a placa de ferro, adiciona a flag `oldComputerRestored` e desenha o terminal recuperado no cenário.
- O progresso do ciclo e o programa são salvos na extensão `computer-workshop`, schema 1.
- O F3 informa PC, etapa, microetapas e saída.

**Validação automatizada:** workflow [52688714521](https://github.com/MaluquinhoDev/Progama-o/actions/runs/52688714521) — build concluído; 48 testes aprovados, zero falhas; deploy em andamento no momento desta atualização.

**Limites restantes:** o editor usa um subconjunto didático separado do interpretador geral; não importa diretamente programas da oficina principal. A estação ainda não é uma área subterrânea explorável com terminal físico, e memória/barramento são abstrações visuais, não uma arquitetura completa de CPU. Teste manual em Android/desktop continua pendente.


### 10.12 Quinta entrega — sensores, automações e diagnóstico de desempenho

A bancada de sensores conecta condições do mundo ao motor de sinais. As quatro regras são avaliadas como grafos pequenos e determinísticos:

- Luzes noturnas: NOT sobre luminosidade.
- Irrigação: solo seco AND reservatório adequado.
- Alarme: presença OR emergência.
- Proteção da prensa: reservatório baixo AND prensa operando.

O relógio e a posição do jogador vêm do mundo; o estado da prensa vem da Oficina Mecânica. Nível de reservatório e umidade ainda são controles de bancada, não valores de hidráulica/solo reais. As saídas alteram lanternas, gotas visuais e beacon do alarme; a proteção bloqueia o processamento da prensa. As leituras e automações são salvas e aparecem no F3.

A camada de diagnóstico passou a registrar duração de avaliação e volume de nós percorridos nos motores de sinais, mecânica e sensores; o Computador Antigo informa duração de microetapas e execução completa. O relatório F3 agrega esses dados.

**Validação automatizada:** workflow [52690169901](https://github.com/MaluquinhoDev/Progama-o/actions/runs/52690169901) — build concluído; 62 testes aprovados, zero falhas; publicação do Pages em andamento na atualização desta seção.

**Limites restantes:** nível e umidade ainda são valores de bancada; a irrigação não altera crescimento/estado persistente de canteiros; o alarme não está ligado a eventos reais de invasão; teste manual e medição em hardware modesto permanecem pendentes.


### 10.13 Sexta entrega — estações físicas das oficinas

Foram adicionados três pontos de interação ao mapa, com desbloqueio vinculado à progressão:

- Oficina Mecânica em (28,17), liberada após a tradução lógica.
- Marco de acesso ao Computador Antigo em (35,19), liberado após a placa de ferro e a conclusão da Oficina.
- Central de Sensores em (39,21), liberada após restaurar o Computador Antigo.

A interação usa o mesmo hook do comando de interação do mundo e abre os módulos existentes; os botões de interface permanecem como acesso alternativo. O sensor de presença agora usa a localização da Central de Sensores. As estações são desenhadas no mundo e não adicionam colisão, evitando bloquear caminhos.

**Validação automatizada:** workflow [52760772604](https://github.com/MaluquinhoDev/Progama-o/actions/runs/52760772604) — 66 testes aprovados, zero falhas; publicação do Pages ainda em andamento na atualização desta seção.

**Limite:** o ponto do computador é por enquanto um marco de acesso no mapa, não uma sala subterrânea explorável. A validação de toque e legibilidade em dispositivos reais continua pendente.


### 10.14 Sétima entrega — irrigação persistente dos canteiros

A irrigação deixou de depender de valores manuais da bancada:

- O sensor de reservatório consulta `sluiceRepaired`; a comporta restaurada indica disponibilidade de água.
- A umidade dos canteiros é persistida. Perde cinco pontos a cada 120 minutos do relógio do jogo.
- A regra `solo seco AND água disponível` recupera 45 pontos de umidade, com teto de 100.
- Quando a região oriental está aberta, a execução transforma tiles de grama em flores nos sete canteiros do mapa.
- As coordenadas regadas são persistidas e o F3 registra umidade, ciclos e parcelas.
- O efeito visual de gotas foi reposicionado sobre os canteiros reais.
- O modelo de solo foi separado em módulo puro e ganhou testes determinísticos de tempo, virada do dia, irrigação e mudança de tiles.

**Limites:** a comporta informa disponibilidade binária, não volume ou vazão. A rega é executada sob demanda; não há hidráulica contínua, estágios de crescimento ou colheita. O alarme ainda não está conectado a eventos reais de invasão.


### 10.15 Oitava entrega — alarme conectado a ameaças reais

O sensor de presença deixou de medir a posição do jogador junto ao console. O sistema RPG agora expõe uma consulta limitada de inimigos vivos por posição e raio; a Central consulta criaturas hostis próximas ao beacon do alarme.

- A presença é verdadeira quando existe ao menos um inimigo vivo em até 160 px do beacon.
- O alarme continua usando a regra lógica presença OR emergência.
- O console mostra quantas criaturas hostis foram detectadas.
- A consulta expõe apenas identificador, tipo, posição, vida e estado de combate; não expõe o estado interno completo do RPG.
- O teste automatizado verifica detecção por proximidade e rejeição de inimigos distantes.

**Limites:** o alarme usa distância simples até o beacon, não linha de visão nem zonas poligonais. A emergência continua sendo um interruptor de teste; eventos narrativos de invasão ainda não existem.

### 10.16 Auditoria comparativa do Laboratório de Sinais e interface móvel

A análise comparou o laboratório com três referências de jogos de programação/lógica e inspecionou o HTML/CSS atual. O Laboratório combina problema narrativo, montagem de grafo, validação por tabela-verdade e consequência persistente no Vale. Em relação a **Human Resource Machine**, troca a programação sequencial por conexões explícitas entre componentes; em relação a **Lightbot**, usa espaço visual para representar lógica, mas não controla um avatar por comandos; em relação a **TIS-100**, expõe avaliação e diagnóstico de forma simplificada e narrativa.

**Pontos fortes:** circuito é construído pelo jogador, topologias equivalentes podem ser aceitas, a tabela testa todas as combinações, a depuração destaca nós percorridos e os reparos afetam o mundo. **Limites:** grade fixa 5×3, nove componentes por circuito, quatro desafios guiados, conexão por seleção origem/destino e ausência de sandbox irrestrito.

**Auditoria móvel estática:** em telas até 560 px as células têm altura mínima de 46 px, modos 42 px, texto da célula 8 px, legenda 7 px e depuração 9 px; entradas/peças não definem altura mínima e os botões de remover conexão têm 32 px. A interface também concentra muitas seções num único modal vertical. A Apple recomenda alvos de 44×44 pt como padrão confortável; as diretrizes Xbox recomendam 15×15 mm para alvos em celulares. Assim, os principais riscos são legibilidade, precisão de toque nos controles menores e rolagem longa. Não houve teste manual em dispositivo real.

**Pendências:** aumentar texto e alvos de toque, reduzir a densidade do modal, diferenciar melhor retrato/paisagem, tornar mais claro o estado de conexão e o pino sem sinal, validar mouse/teclado/toque em aparelhos reais. Não expandir a grade antes de medir desempenho em hardware modesto.

Referências: Apple, [Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games) e [WWDC24 — Design advanced games for Apple platforms](https://developer.apple.com/videos/play/wwdc2024/10085/); Microsoft, [Xbox Accessibility Guideline 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107/); Tomorrow Corporation, [Human Resource Machine](https://tomorrowcorporation.com/humanresourcemachine); [Thinky Games — Human Resource Machine](https://thinkygames.com/games/human-resource-machine/).


### 10.17 Correção de ergonomia móvel do Laboratório de Sinais

Após a auditoria, foram aplicadas correções diretamente na interface:

- Células da grade passam a usar 58 px como altura mínima geral e entre 52–66 px em telas móveis, com texto responsivo de 10–12 px.
- Entradas e componentes, ferramentas, ações e botões de remoção usam alvos mínimos de 48 px (com ajustes de 44 px em paisagem muito baixa).
- Legenda, lista de conexões, tabela-verdade e depuração receberam tipografia maior.
- No celular, a paleta usa duas colunas, ferramentas usam três colunas e as ações usam duas colunas; telas muito estreitas empilham as ações.
- O modal usa altura dinâmica, respeita safe areas, mantém rolagem interna e limita a largura em telas grandes.
- O feedback permanece visível na parte inferior durante a rolagem; controles receberam estado de foco visível.
- Tocar novamente na origem selecionada cancela a conexão. A origem é destacada visualmente e exposta com estado ARIA.

**Escopo preservado:** grade 5×3, nove componentes posicionáveis, 40 conexões e os mesmos quatro desafios. Nenhuma expansão de grafo ou física foi adicionada.

**Validação:** alteração inspecionada estaticamente e enviada ao GitHub Actions. Não houve teste manual em dispositivo Android real; retrato, paisagem, zoom do sistema e diferentes navegadores ainda exigem validação física. A interface não deve ser declarada plenamente validada em mobile até essa etapa.
