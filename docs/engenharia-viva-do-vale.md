# Engenharia Viva do Vale
## Proposta de expansão para A Fronteira das Linguagens

> **Status:** proposta de design e arquitetura. A primeira fatia jogável — Laboratório de Sinais — foi integrada ao jogo após a restauração do Núcleo de Memória. Oficina Mecânica, Computador Antigo, sensores avançados e autômatos permanecem planejados.
>
> **Repositório:** [Maluquinhodev/Progama-o](https://github.com/Maluquinhodev/Progama-o)

## 1. Visão geral

A proposta é transformar a engenharia em uma parte central da exploração do Vale. O jogador encontra máquinas antigas, descobre como funcionam, repara circuitos, constrói mecanismos e, gradualmente, aprende a controlar esses sistemas por programação.

A expansão conecta três áreas:

1. **Sinais e lógica:** entradas, fios, sensores, portas lógicas e saídas.
2. **Máquinas e energia:** geração e transmissão de movimento, processamento e transporte de materiais.
3. **Computação e programação:** entrada de dados, memória, processamento, saída e controle por Portugol.

A inspiração vem de Minecraft Redstone, Minecraft Education: Redstone Vault, Create, Factorio, Human Resource Machine, Autonauts e Turing Complete. A intenção não é reproduzir esses jogos, mas combinar seus princípios em uma experiência própria: fantasia, exploração, RPG, construção e aprendizagem.

A identidade central é:

**O Vale é uma civilização tecnológica esquecida. O jogador reconstrói o conhecimento necessário para fazer essa civilização funcionar novamente.**

## 2. Diagnóstico do projeto atual

O jogo já possui uma base que favorece essa expansão:

- Canvas 2D e mundo organizado em tiles;
- grade espacial e colisões;
- NPCs, diálogos, inventário, coleta e fabricação;
- combate, recursos e estações de trabalho;
- sistemas modulares registrados por \`GameAPI\`;
- hooks de atualização, desenho, interação, HUD, recursos e diagnóstico;
- persistência de dados das extensões;
- diagnóstico F3 e painel de estado do Vale;
- oficinas de aprendizagem ligadas ao conteúdo de Portugol.

Essa arquitetura permite adicionar engenharia como módulos independentes, sem reescrever o núcleo do jogo.

### Lacunas técnicas identificadas

O projeto ainda precisa de uma camada específica para:

- registrar componentes de circuito;
- criar e validar conexões;
- calcular propagação de sinais;
- representar fontes e consumidores de energia mecânica;
- administrar máquinas e processamento de itens;
- integrar sensores ao estado do mundo;
- conectar mecanismos ao interpretador didático;
- persistir e validar projetos de engenharia.

A recomendação é não espalhar essas regras por \`mundo.js\` ou \`rpg.js\`. A engenharia deve ter seu próprio núcleo e comunicar-se com o jogo pelas interfaces existentes.

## 3. Pesquisa comparativa de jogos

### 3.1 Minecraft Redstone

**Experiência central:** construir circuitos, observar sinais e descobrir o comportamento dos componentes.

Elementos relevantes:

- alavancas: entradas persistentes;
- botões: pulsos temporários;
- condutores: propagação;
- tochas: inversão;
- repetidores: propagação com atraso;
- comparadores: análise de sinais;
- observadores: detecção de mudanças;
- pistões e lâmpadas: saídas que produzem consequências no mundo.

**Aprendizado para o Vale:** o jogador deve investigar por que uma saída não foi ativada, qual entrada faltou e onde a conexão foi interrompida. O circuito precisa ser observável e depurável.

### 3.2 Minecraft Education: Redstone Vault

**Experiência central:** resolver um problema narrativo construindo mecanismos com portas lógicas.

O cofre oferece um modelo particularmente útil: a lógica não é um exercício desconectado; ela protege algo dentro do mundo.

**Aprendizado para o Vale:** cada circuito deve ter uma finalidade compreensível, como abrir uma comporta, proteger um depósito ou ativar uma estação.

### 3.3 Create

**Experiência central:** construir máquinas conectadas por movimento e fluxo de materiais.

Elementos relevantes:

- rodas d'água e outras fontes de rotação;
- eixos e engrenagens;
- correias transportadoras;
- prensas e máquinas de processamento;
- braços mecânicos;
- capacidade de geração e consumo da rede.

O sistema de capacidade do Create é uma inspiração importante: fontes fornecem capacidade e máquinas consomem capacidade. Uma rede pode parar quando a demanda supera a oferta. O modelo do Vale deve ser didático e simplificado, sem alegar reproduzir exatamente a física ou as fórmulas do mod.

**Aprendizado para o Vale:** uma máquina precisa de fonte, transmissão, capacidade suficiente e material de entrada.

### 3.4 Factorio

**Experiência central:** automatizar produção e utilizar redes de circuitos para controlar processos.

O diferencial é trabalhar com sinais quantitativos, estoques e condições, não apenas com estados ligados e desligados.

**Aprendizado para o Vale:** em uma fase posterior, sensores e circuitos podem informar quantidades de materiais e controlar máquinas conforme o estoque.

### 3.5 Human Resource Machine

**Experiência central:** receber valores, manipular dados, armazenar informações e produzir resultados por instruções.

O jogo torna visível o fluxo entre entrada, memória, processamento e saída.

**Aprendizado para o Vale:** a oficina de computador deve permitir acompanhar a execução passo a passo, observar os valores armazenados e entender de onde veio o resultado.

### 3.6 Autonauts

**Experiência central:** programar robôs para realizar tarefas repetitivas dentro de uma comunidade.

**Aprendizado para o Vale:** a automação deve transformar a rotina do mundo. Robôs podem transportar recursos, abastecer máquinas e auxiliar na manutenção.

### 3.7 Turing Complete

**Experiência central:** construir componentes de computação a partir de elementos lógicos, avançando para memória, arquitetura e instruções.

**Aprendizado para o Vale:** o jogador deve perceber como sistemas complexos são formados por partes menores já compreendidas.

### 3.8 Síntese comparativa

| Jogo | Principal contribuição | Aplicação no Vale |
|---|---|---|
| Minecraft Redstone | Experimentação com sinais | Laboratório de Sinais |
| Redstone Vault | Lógica a serviço de uma missão | Cofres, comportas e mecanismos |
| Create | Energia, movimento e processamento | Oficina Mecânica |
| Factorio | Automação e sinais quantitativos | Estoques e sensores |
| Human Resource Machine | Fluxo de informação | Computador Antigo |
| Autonauts | Robôs programáveis | Autômatos auxiliares |
| Turing Complete | Construção progressiva de computadores | Núcleo Computacional |

O diferencial do projeto será combinar esses princípios com exploração, NPCs, missões e consequências persistentes no Vale.

## 4. Princípios de design

1. **Problema antes do termo:** apresentar uma situação concreta antes de nomear o conceito.
2. **Experimentação observável:** mostrar sinais, estados, valores e consequências.
3. **Feedback diagnóstico:** indicar o que falhou e onde investigar, não apenas dizer que está errado.
4. **Progressão gradual:** introduzir poucos componentes por missão.
5. **Transferência:** depois da manipulação visual, pedir que o jogador represente a mesma regra em Portugol, no momento curricular adequado.
6. **Consequência no mundo:** soluções devem reparar, ativar ou transformar partes do Vale.
7. **Sistemas combináveis:** permitir diferentes soluções sem exigir uma fábrica gigantesca.
8. **Compreensão separada da conclusão:** terminar uma missão não prova, por si só, que o jogador compreendeu o conceito.

## 5. Camada 1 — Laboratório de Sinais

Uma oficina antiga perto da estação de Beto. O jogador constrói circuitos em um tabuleiro compacto, conecta componentes e observa o comportamento das entradas e saídas.

### Componentes por progressão

| Componente | Comportamento | Conceito |
|---|---|---|
| Alavanca | Mantém ligado ou desligado | Estado booleano |
| Botão | Produz um pulso temporário | Evento |
| Condutor | Conecta componentes | Propagação |
| Lâmpada | Mostra a saída | Saída |
| Inversor | Inverte o sinal | NOT |
| Porta AND | Exige todas as entradas verdadeiras | Conjunção |
| Porta OR | Exige pelo menos uma entrada verdadeira | Disjunção |
| Repetidor | Propaga com atraso | Temporização |
| Sensor | Converte estado do mundo em sinal | Entrada ambiental |
| Comparador | Compara valores | Relações entre quantidades |

AND e OR devem ser introduzidas depois de o jogador compreender entradas e saídas. Comparadores e sinais quantitativos pertencem a uma etapa posterior.

### Desafio 1 — A luz esquecida

Uma lâmpada da oficina não acende. O jogador precisa conectar uma alavanca à lâmpada.

**Aprendizado:** entrada, conexão e saída.

### Desafio 2 — A comporta de duas chaves

A comporta só abre quando o transmissor está ligado e o reservatório contém água.

| Transmissor | Reservatório | Comporta |
|---|---|---|
| Desligado | Vazio | Fechada |
| Desligado | Cheio | Fechada |
| Ligado | Vazio | Fechada |
| Ligado | Cheio | Aberta |

**Aprendizado:** AND e tabela-verdade.

### Desafio 3 — A iluminação noturna

O sensor de luminosidade informa quando há claridade. O jogador precisa inverter o sinal para acender a iluminação quando estiver escuro.

**Aprendizado:** NOT.

### Desafio 4 — O alarme da estação

O alarme deve tocar quando o botão de emergência for pressionado OU quando o sensor detectar uma invasão.

**Aprendizado:** OR e múltiplas entradas.

### Modo de investigação

Além do modo de construção, a oficina deve ter um modo de investigação:

- ativar entradas individualmente;
- observar o caminho percorrido pelo sinal;
- ver o estado de cada componente;
- identificar conexões interrompidas;
- comparar saída esperada e saída real;
- avançar a simulação passo a passo.

O objetivo é reduzir tentativa aleatória e incentivar previsão, observação e explicação.

## 6. Camada 2 — Oficina Mecânica do Vale

Uma oficina que transforma recursos coletados em materiais úteis para a comunidade.

### Componentes

| Componente | Função | Conceito |
|---|---|---|
| Roda d'água | Gera movimento | Geração |
| Eixo | Transmite rotação | Transmissão |
| Engrenagem | Modifica velocidade e sentido | Relação mecânica |
| Correia | Transporta materiais | Fluxo |
| Prensa | Processa materiais | Transformação |
| Funil | Insere e retira itens | Entrada e saída |
| Braço mecânico | Transfere objetos | Automação |

### Missão 1 — O moinho adormecido

A comunidade precisa processar grãos, mas o moinho está parado.

O jogador recupera uma roda d'água, conecta um eixo e verifica se o movimento chega ao moinho. Depois, insere o material para processamento.

**Aprendizado:** geração, transmissão, entrada, processamento e saída.

### Missão 2 — A prensa do ferreiro

O ferreiro precisa de placas metálicas para reparar o farol.

O jogador conecta um depósito, uma correia e uma prensa. Os lingotes são transportados e transformados em placas.

**Aprendizado:** fluxo de materiais e cadeia de processamento.

### Missão 3 — Energia insuficiente

A rede possui:

- roda d'água: capacidade 10;
- prensa: consumo 6;
- moinho: consumo 5.

O consumo total é 11, superior à capacidade 10. O jogador deve ampliar a geração ou desligar uma máquina.

Os números são unidades didáticas do jogo, não valores físicos reais.

**Aprendizado:** capacidade, consumo e restrições de recursos.

## 7. Camada 3 — Computador Antigo

Uma instalação subterrânea dividida em módulos:

| Módulo | Função |
|---|---|
| Entrada | Receber dados de sensores e controles |
| Memória | Guardar instruções e valores |
| Unidade de controle | Coordenar a execução |
| ULA | Executar operações aritméticas e lógicas |
| Registradores | Guardar valores temporários |
| Saída | Apresentar resultados ou acionar mecanismos |

### Missão — A máquina que pensa

O computador precisa somar dois valores, 5 e 2.

1. Receber os valores.
2. Armazená-los.
3. Buscar e decodificar a instrução.
4. Executar a soma na ULA.
5. Guardar o resultado 7.
6. Apresentar 7 no painel.

A interface deve permitir avançar uma instrução por vez e observar as alterações na memória e nos registradores.

**Aprendizado:** ciclo de execução, memória, processamento e saída.

## 8. Integração — Estação Autônoma

A estação é o projeto que conecta as três camadas.

Ela possui:

- sensor de nível de água;
- sensor de luminosidade;
- comporta;
- roda d'água;
- moinho;
- correia transportadora;
- prensa;
- lâmpadas;
- terminal de controle.

Fluxo de funcionamento:

1. O sensor informa o nível do reservatório.
2. O circuito verifica o estado da água e do transmissor.
3. A comporta abre quando as condições são atendidas.
4. A água movimenta a roda d'água.
5. O eixo transmite movimento ao moinho.
6. O moinho processa materiais.
7. A correia transporta os materiais até a prensa.
8. O sensor de luminosidade controla a iluminação.
9. O computador registra e apresenta o estado da estação.

A simulação deve reproduzir regras consistentes, não fluidos ou física industrial real.

## 9. Programação das máquinas

A programação deve conectar as oficinas ao currículo de Portugol. Não deve exigir conceitos antes de serem ensinados.

| Conteúdo curricular | Aplicação |
|---|---|
| Algoritmo e sequência | Planejar a operação das máquinas |
| Variáveis | Guardar quantidade de água e materiais |
| Saída de dados | Apresentar o estado da máquina |
| Entrada de dados | Receber valores dos sensores |
| Operadores aritméticos | Calcular quantidades e consumo |
| Condições | Decidir quando ativar mecanismos |
| Repetição | Automatizar ciclos |
| Funções | Organizar operações reutilizáveis |

A oficina visual pode apresentar uma porta AND antes de o jogador estudar condições em Portugol, mas a tradução para código deve aguardar o conteúdo correspondente.

Exemplo de transferência, após o estudo de condições:

\`\`\`portugol
se (transmissorLigado e reservatorioCheio)
{
    escreva("Abrir comporta")
}
\`\`\`

A transferência precisa ser praticada explicitamente. Montar um circuito não garante que o jogador consiga explicar ou programar a mesma regra.

## 10. Sistemas adicionais

### 10.1 Caderno de projetos

Lia mantém desenhos e registros das máquinas descobertas. Cada projeto contém:

- esquema da montagem;
- componentes necessários;
- funcionamento;
- problemas conhecidos;
- conceitos relacionados.

Os projetos são desbloqueados pela experimentação.

### 10.2 Diagnóstico de defeitos

As máquinas podem apresentar sintomas diferentes:

- ausência de energia;
- capacidade insuficiente;
- conexão interrompida;
- material de entrada incorreto;
- sinal recebido sem ação;
- sequência de operação incorreta.

O jogador deve investigar o defeito, não apenas apertar um botão de reparo.

### 10.3 Robôs auxiliares

Em uma fase posterior, pequenos autômatos podem:

- coletar materiais;
- transportar itens;
- abastecer máquinas;
- inspecionar estruturas.

A programação dos robôs deve começar com sequências curtas e tarefas observáveis.

### 10.4 Eficiência opcional

Duas soluções funcionais podem ser comparadas por:

- quantidade de componentes;
- consumo de energia;
- etapas de execução;
- facilidade de diagnóstico.

A otimização deve vir depois da compreensão básica, sem impedir soluções alternativas.

## 11. Arquitetura técnica proposta

Manter JavaScript vanilla, Canvas 2D e módulos independentes integrados pela GameAPI.

### Estrutura sugerida

\`\`\`text
assets/
└── js/
    ├── engineering/
    │   ├── engineering-core.js
    │   ├── circuits.js
    │   ├── mechanical.js
    │   ├── machines.js
    │   ├── sensors.js
    │   ├── computer.js
    │   ├── engineering-ui.js
    │   └── engineering-save.js
    ├── mundo.js
    ├── rpg.js
    ├── output.js
    ├── input.js
    └── learning.js
\`\`\`

| Módulo | Responsabilidade |
|---|---|
| engineering-core.js | Registro de componentes e integração com GameAPI |
| circuits.js | Nós, conexões, portas lógicas e propagação |
| mechanical.js | Fontes de movimento, eixos, engrenagens e capacidade |
| machines.js | Prensas, moinhos, processamento e transporte |
| sensors.js | Leitura de estados do mundo |
| computer.js | Memória, registradores, ULA e execução |
| engineering-ui.js | Interface das oficinas |
| engineering-save.js | Validação e persistência |

### Circuitos como grafos

Componentes são nós e conexões são arestas. A rede deve ser recalculada quando uma entrada ou conexão mudar, não em todos os quadros.

Exemplo conceitual:

\`\`\`js
const circuit = {
  nodes: [
    { id: "switch_a", type: "input", value: true },
    { id: "switch_b", type: "input", value: true },
    { id: "and_1", type: "and" },
    { id: "lamp_1", type: "output" }
  ],
  connections: [
    ["switch_a", "and_1"],
    ["switch_b", "and_1"],
    ["and_1", "lamp_1"]
  ]
};
\`\`\`

Esse exemplo ilustra o modelo de dados; não é um módulo funcional nem define sozinho o formato final do salvamento.

Na primeira versão:

- valores booleanos;
- conexões direcionadas;
- portas AND, OR e NOT;
- prevenção de ciclos combinacionais;
- recálculo sob demanda.

Atrasos, pulsos e sinais quantitativos entram em versões posteriores.

### Máquinas como estados discretos

Uma máquina pode manter:

- identificador;
- tipo;
- estado ativo/inativo;
- capacidade e consumo;
- entrada e saída;
- progresso de processamento.

O motor verifica energia, transmissão, material de entrada e estado de ativação. Quando as condições são satisfeitas, o progresso avança e o produto é gerado.

Não é necessário simular física contínua.

### Desempenho

Considerando o hardware modesto como alvo:

- não introduzir física 3D;
- não atualizar todas as máquinas a cada frame;
- recalcular circuitos apenas após mudanças;
- limitar máquinas e animações ativas por região;
- usar animações simples no Canvas;
- atualizar HUD apenas quando os valores mudarem;
- salvar somente o estado necessário;
- versionar e validar dados de projetos;
- registrar no F3 quantidade de nós, conexões, máquinas ativas e tempo de atualização.

## 12. Persistência e segurança dos dados

Projetos de engenharia devem ser armazenados como dados declarativos, nunca como código JavaScript executável fornecido pelo save.

A validação deve verificar:

- identificadores permitidos;
- tipos de componentes conhecidos;
- quantidade máxima de nós e conexões;
- referências de conexão existentes;
- limites de coordenadas;
- valores numéricos finitos e dentro de limites;
- versão do schema;
- compatibilidade com saves antigos.

A restauração deve reconstruir o estado do mundo a partir dos dados validados. Não confiar cegamente em objetos importados.

## 13. Ordem de desenvolvimento

| Fase | Sistema | Critério de conclusão |
|---|---|---|
| 1 | Laboratório de Sinais | Construir e depurar AND, OR e NOT |
| 2 | Oficina Mecânica | Gerar e transmitir movimento a uma máquina |
| 3 | Processamento | Produzir itens por entrada, processamento e saída |
| 4 | Computador Antigo | Acompanhar instruções e memória |
| 5 | Sensores | Transformar estados do mundo em sinais |
| 6 | Programação das Máquinas | Controlar mecanismos com Portugol |
| 7 | Estação Autônoma | Integrar circuitos, energia, máquinas e programas |
| 8 | Autômatos | Automatizar tarefas de produção e exploração |

A ordem reduz dependências e permite validar cada sistema antes de ampliar o escopo.

## 14. Critérios pedagógicos de qualidade

Uma oficina deve avaliar mais do que a conclusão da missão. O jogador deve conseguir:

1. prever o resultado antes de executar;
2. identificar o papel de cada entrada;
3. explicar por que a saída foi ativada;
4. localizar pelo menos um erro de montagem;
5. reproduzir o princípio em outro contexto;
6. transferir o conceito para código quando o currículo permitir.

O caderno de aprendizagem pode registrar a compreensão separadamente da conclusão da missão.

## 15. Riscos e tratamentos

| Risco | Tratamento |
|---|---|
| Complexidade excessiva | Poucos componentes por missão |
| Decoração de soluções | Variar entradas e pedir previsão |
| Falta de transferência para código | Praticar representação equivalente em Portugol |
| Circuitos difíceis de depurar | Exibir fluxo e estado dos nós |
| Sobrecarga de desempenho | Simulação discreta e atualização sob demanda |
| Sistemas desconectados da narrativa | Cada máquina resolve uma necessidade do Vale |
| Save inconsistente | Versionamento, validação e reconstrução |
| Escopo grande demais | Entregar e testar uma camada por vez |

## 16. Fundamentação e referências

As referências abaixo orientam o design; não significam que os resultados de um estudo possam ser generalizados automaticamente para esta implementação.

### Jogos e ferramentas

- [Minecraft — Redstone](https://minecraft.wiki/w/Redstone): componentes e comportamento de sinais.
- [Minecraft Education — Redstone](https://education.minecraft.net/): recursos educacionais e desafios de circuitos.
- [Create Mod](https://createmod.net/): geração, transmissão e processamento mecânico.
- [Factorio — Circuit network](https://wiki.factorio.com/Circuit_network): sinais e automação.
- [Human Resource Machine](https://tomorrowcorporation.com/humanresourcemachine): entrada, processamento e saída de dados.
- [Autonauts](https://www.autonauts.game/): robôs programáveis e automação.
- [Turing Complete](https://turingcomplete.game/): construção progressiva de sistemas computacionais.

### Pesquisa e fundamentos educacionais

- Scherer, R.; Siddiq, F.; Sánchez Viveros, B. (2020). *A meta-analysis of teaching and learning computer programming: Effective instructional approaches and conditions*. Computers & Education, 147, 103786. [DOI](https://doi.org/10.1016/j.compedu.2019.103786).
- Weintrop, D.; Wilensky, U. (2014). *Situating Programming Abstractions in a Constructionist Video Game*. Constructionism 2014.
- [OpenStax](https://openstax.org/): material didático para fundamentos de sistemas computacionais.

Revisões sobre jogos e pensamento computacional destacam elementos como objetivos claros, progressão, feedback e narrativa, mas os resultados dependem da intervenção, do público e do conteúdo. As oficinas devem ser testadas com jogadores e avaliadas por compreensão, retenção, transferência e desempenho, não apenas por tempo de jogo ou missões concluídas.

## 17. Decisão de design

A direção recomendada é desenvolver a engenharia como uma rede de sistemas interdependentes:

- Redstone ensina a controlar sinais.
- Create inspira a construção e a transmissão de movimento.
- A arquitetura de computadores explica como informações são processadas.
- Portugol permite expressar instruções para controlar os sistemas.

O diferencial de A Fronteira das Linguagens será fazer o jogador encontrar um problema no Vale, investigar seu funcionamento, construir uma solução e compreender o princípio que tornou essa solução possível.

**Este documento é uma especificação de design. Nenhuma das fases listadas deve ser considerada implementada até existir código correspondente e testes funcionais no repositório.**
