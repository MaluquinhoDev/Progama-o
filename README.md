# Programação — Laboratório de aprendizagem

Jogos didáticos interativos para acompanhar o curso de Lógica de Programação.

## Jogo disponível

### A Fronteira das Linguagens — Moodle 1.1, 1.2, 1.4, 1.6, 1.7 e 1.8

Um pequeno mundo explorável em blocos, inspirado na sensação de exploração de jogos sandbox. O jogador caminha pelo vale, encontra personagens, conversa, consulta placas e constrói uma sequência de instruções em Portugol.

**Conteúdos trabalhados:**
- Linguagens de programação como formas de comunicação com o computador.
- Semelhanças de estrutura entre idiomas e linguagens de programação.
- Estrutura geral de uma conversa: cumprimento, desenvolvimento e despedida.
- Diferenças entre palavras/comandos de idiomas e linguagens.
- Portugol como linguagem didática baseada em comandos em português.
- Tradução de conceitos e comandos para outras linguagens, preservando a estrutura geral e aprendendo particularidades.
- Aula 1.2: diferença prática entre algoritmo, código-fonte e programa; função do Portugol Studio como ambiente de aprendizagem.
- Arquivo opcional com quatro desafios de classificação conceitual, registro persistente de descobertas e consulta sobre a versão instalada e o Portugol Webstudio.

- **Engenharia Viva — Laboratório de Sinais:** grade de montagem 5×3 com fontes, portas FIO/AND/NOT/OR, encaixes de fios, simulação das entradas e validação pela tabela-verdade. Os quatro circuitos registram reparos independentes (lâmpada, comporta, iluminação noturna e alarme) no cenário e persistem no save; o manual é entregue após a conclusão dos quatro.
- **Limite atual da Engenharia Viva:** a grade usa encaixes de conexão definidos por missão. Ainda não é um editor livre de circuitos nem possui roteamento arbitrário, repetidores, ciclos ou depuração temporal passo a passo.

- **Navegador móvel:** viewport dinâmico com `visualViewport`, áreas seguras, bloqueio de gestos do navegador somente sobre a área jogável, liberação de teclas ao perder foco/aba e botão de tela cheia condicionado ao suporte do navegador. Os controles touch podem ser ocultados sem perder o teclado.

**Sistemas do jogo:**
- Mundo 2D em blocos com movimentação, colisões, personagens, recursos e exploração.
- Inventário, coleta de recursos por proximidade, objetivos, diálogos com escolhas e progressão vinculada às respostas corretas.
- Salvamento automático local de posição, mapa alterado, inventário, missões e progresso da oficina; sem conta, servidor ou conexão externa.
- Oficina narrativa da aula 1.4 com editor de código-fonte, reconstrução de instrução, correção de erro de sintaxe, execução simulada e comparação da saída com o objetivo.
- Aula 1.6: oficina do Núcleo de Memória, com declaração, atribuição, reatribuição, operações aritméticas simples e tipos `inteiro`, `real`, `logico`, `caracter` e `cadeia`.
- Aula 1.7: oficina de saída de dados com texto literal, exibição do conteúdo de variável e observação da mudança de valor; simulador restrito a `cadeia`, atribuição textual e `escreva()`.\n- Aula 1.8: oficina de entrada de dados com `leia()`, recebimento de texto (`cadeia`) e número (`inteiro`), validação simples da entrada, armazenamento em variável e apresentação posterior com `escreva()`.
- Aula 1.7: oficina de saída de dados com texto literal, exibição do conteúdo de variável e observação da mudança de valor; simulador restrito a `cadeia`, atribuição textual e `escreva()`.
- Interpretador didático restrito, sem `eval()`, com tabela de memória, rastreamento por instrução, saída, validação de tipos e erros explicados.
- Quatro desafios progressivos: guardar um valor, substituir um valor, usar o valor anterior numa operação e combinar tipos.
- Desafios progressivos: inserir `escreva()` dentro de `funcao inicio()`, corrigir uma chave ausente e completar um programa com múltiplas mensagens.
- Pistas graduais, feedback imediato, console de saída e persistência do estágio da oficina.
- Oficina de Portugol com montagem de uma sequência de instruções, validação da ordem e dicas adaptativas após erros.
- Restauração da estação altera o cenário; iluminação muda suavemente conforme o horário do mundo.
- Mapa do mundo.
- Painel F3 com FPS, tempos médios, mínimos e máximos calculados sobre a mesma janela, percentis P95/P99 da mesma amostra, quadros lentos, tiles visíveis e chamadas de desenho.\n- Diagnóstico automático na inicialização: integridade do mapa, jogador, entidades, interface, Canvas, inventário, progressão, colisões e região de restauração.\n- Contadores de bloqueio distinguem tentativas de movimento barradas nos eixos horizontal e vertical; não são apresentados como colisões físicas independentes.\n- Restauração idempotente do canteiro: o registro separa flores novas, já existentes e total, evitando relatar zero flores quando o terreno já foi restaurado.\n- Relatório JSON schemaVersion 3 com janela e quantidade de amostras, métricas coerentes e definição explícita dos contadores de bloqueio.
- Renderização otimizada: desenha apenas os tiles dentro da câmera, em vez do mapa inteiro.
- Relatório JSON com dados do equipamento/navegador, telemetria de desempenho e tarefas longas quando suportadas.
- Visualização de grade e hitboxes.
- Testes rápidos de renderização e colisão.
- Console de diagnóstico com comandos `ajuda`, `status`, `mapa`, `voltar` e `limpar`.
- Sem bibliotecas externas ou servidor obrigatório.

## Progressão da campanha

A campanha principal tem quatro marcos que só avançam após ações corretas: reconhecer a estrutura de uma conversa com Ana; compreender a relação entre idioma, função e linguagem com Beto; construir, executar e depurar três etapas do programa; e concluir quatro desafios de variáveis no Núcleo de Memória. O diário acompanha as subetapas das oficinas. A campanha não é concluída ao terminar o primeiro programa: o quarto marco só é liberado após restaurar a memória.

As oficinas de variáveis começam com estruturas incompletas, não com as respostas preenchidas. O jogador precisa declarar, atribuir, operar e exibir os valores. As pistas são graduais e revelam primeiro o princípio, depois uma orientação mais concreta.

O salvamento foi atualizado para schemaVersion 2. Salvamentos anteriores (schemaVersion 1) continuam aceitos e são reconciliados com a progressão revisada; os dados de posição, mundo, inventário e oficinas são preservados. O relatório de diagnóstico agora usa schemaVersion 4 e registra os marcos narrativos.

## Mundo reativo às missões de programação

As oficinas agora alteram o território de forma persistente, em vez de apenas entregar recompensas:

- **Programa / instruções:** a primeira execução reacende visualmente o transmissor; a segunda ilumina o farol e cria uma ponte de sinal sobre a água; a sequência final abre o portão oriental, revela uma nova margem, recursos e a cartógrafa Lia.
- **Variáveis / memória:** guardar o valor 2 ativa dois canteiros; substituir por 5 amplia a irrigação para cinco; somar 2 ao valor anterior expande para sete; declarar e atribuir tipos diferentes restaura a memória comunitária.
- O painel **Estado do Vale** registra transmissor, farol, região oriental, irrigação e memória. As mudanças de terreno, personagens e estruturas são salvas localmente e reconstruídas ao carregar o jogo.
- A nova região também participa do RPG: contém recursos coletáveis, uma personagem com diálogo próprio e fauna que retorna após a restauração da memória.
- As missões permanecem ligadas aos conceitos: saída de programa aciona sistemas, estrutura sintática permite o funcionamento do farol, sequência controla o portão, variáveis controlam a irrigação e tipos de dados restauram o registro da comunidade.
- **Saída de dados (Moodle 1.7):** a primeira mensagem acende o painel público; a saída de uma variável apresenta Azul; a reatribuição da mesma variável para Verde atualiza o painel. A oficina diferencia texto literal (entre aspas) de identificador de variável (sem aspas), concatena argumentos por vírgula e interpreta `\n` como quebra de linha.
- **Saída de dados (Moodle 1.7):** a primeira mensagem acende o painel público; a saída de uma variável apresenta Azul; a reatribuição da mesma variável para Verde atualiza o painel. A oficina diferencia texto literal (entre aspas) de identificador de variável (sem aspas), concatena argumentos por vírgula e interpreta `\n` como quebra de linha.

- **Entrada de dados (Moodle 1.8):** a primeira missão recebe um nome e a segunda recebe uma idade; o campo simula a digitação do usuário, `leia()` transfere o conteúdo para a variável e o programa apresenta o valor recebido. A oficina valida o tipo inteiro e exige a sequência de declaração, solicitação, leitura e saída.\n\n## Salvamento e proteção de progresso\n\nO jogo mantém o salvamento principal no armazenamento local do navegador, preservando o formato legado `fronteira-linguagens-save-v1` e a compatibilidade com saves schema 1–4. Cada gravação também é espelhada, de forma assíncrona, em um banco IndexedDB do próprio navegador, com cópia atual e cópia anterior. O jogo solicita armazenamento persistente pela Storage API quando o navegador oferece esse recurso; a decisão final é do navegador.\n\nNo painel **Proteção dos dados**, o jogador pode exportar um arquivo JSON portátil, importar um arquivo de save validado ou restaurar a última cópia IndexedDB. A importação substitui o progresso atual e recarrega o jogo. **NOVO JOGO** apaga o save principal e as cópias locais. O arquivo exportado deve ser guardado fora do perfil do navegador para servir como backup independente.\n\nO navegador não permite que um site grave silenciosamente em qualquer pasta do computador. A exportação gera um arquivo baixável, e a gravação direta em pastas exige seleção e permissão explícitas em navegadores compatíveis. IndexedDB e localStorage permanecem vinculados à origem e ao perfil do navegador; limpar os dados do site ou perder o perfil pode removê-los. Portanto, nenhum armazenamento local isolado garante perda zero.\n\n## Executar

Abra `index.html` no navegador. O jogo usa Canvas 2D e JavaScript nativo.

## Estrutura

```
.
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── mundo.css
│   └── js/
│       ├── mundo.js
│       ├── rpg.js
│       └── output.js
├── games/
│   └── a-fronteira-das-linguagens.html
├── .nojekyll
├── index.html
└── README.md
```

## Precisão didática

O jogo transforma a analogia do material do Moodle em exploração e diálogo. As oficinas implementam simuladores didáticos limitados à estrutura básica de Portugol: a oficina inicial aceita `escreva()` com texto; a oficina de variáveis aceita declarações e operações simples; a oficina de saída aceita textos, variáveis `cadeia` e `escreva()` com argumentos separados por vírgula; não executa o Portugol Studio real nem afirma que todas as linguagens possuem sintaxe idêntica. A estrutura geral pode ser semelhante, mas cada linguagem possui regras e particularidades próprias.


## Expansão RPG sandbox — Vale Vivo

A versão sandbox acrescenta uma camada RPG integrada ao mundo original:
- Combate em tempo real com ataque contextual (Espaço), criaturas com perseguição, ataque, patrulha e barra de vida.
- Vida do jogador, dano, invulnerabilidade breve, retorno ao marco após desmaio e preservação dos itens.
- Saque de criaturas, armas fabricáveis, poções, minério, lingotes e armadura.
- Bancada e forja colocadas no mapa; receitas verificam estação e materiais.
- Rotinas simplificadas de Ana e Beto, fauna ambiente e produção comunitária opcional.
- Conquistas registradas por eventos de combate, fabricação e exploração.
- Módulos internos ativáveis: Bestiário, Alquimia, Engenharia e Colônia. São pacotes de conteúdo definidos pelo jogo, não executores de código externo.
- Salvamento de extensão versionado, compatível com os saves anteriores. O relatório de diagnóstico passa a incluir dados da camada RPG.
- O jogo continua em Canvas 2D, sem bibliotecas externas ou servidor.

Controles novos: Espaço ataca uma criatura próxima; E interage com NPCs e estações; os painéis laterais abrem fabricação, personagem, conquistas e módulos. A fabricação também pode ser aberta ao interagir com a bancada ou a forja. Em smartphones Android, um direcional touch com multitoque permite movimento contínuo e diagonal; botões dedicados executam ação/ataque, interação e mapa. Os controles de toque só aparecem em dispositivos com ponteiro de toque, mantendo teclado e computador.


### Estratégias de aprendizagem integradas à narrativa
- **Caderno de aprendizagem:** arquivo de Lia com revisão ativa de conceitos já desbloqueados pela campanha.
- **Recuperação ativa:** o jogador tenta responder antes de consultar pistas ou exemplos.
- **Repetição espaçada:** cada conceito recebe intervalo de revisão próprio; acertos ampliam o intervalo e erros antecipam o retorno.
- **Prática intercalada:** sessões misturam tópicos diferentes para exercitar a distinção entre ideias próximas.
- **Apoio gradual:** pistas e exemplos ficam disponíveis, mas o jogador é incentivado a tentar sem consulta quando demonstra domínio.
- **Metacognição:** o jogador registra confiança antes da resposta e identifica a estratégia usada; o resumo aponta acertos frágeis e erros com excesso de confiança.
- **Caderno de descobertas:** guarda dúvidas e respostas incorretas para que o erro seja tratado como informação de aprendizagem, não como punição.
- O progresso é salvo junto às extensões do jogo. A agenda usa tempo real do dispositivo, não o relógio acelerado do mundo.
- O banco atual cobre fundamentos, estrutura, variáveis, tipos e saída de dados já ensinados nas oficinas. Não substitui o curso nem é um sistema de avaliação validado; é uma ferramenta de prática formativa.


## Engenharia Viva do Vale

Após a restauração do Núcleo de Memória, Beto revela uma instalação antiga de circuitos. A primeira fatia jogável da expansão é o Laboratório de Sinais, com quatro desafios progressivos: conexão direta, porta AND, inversor NOT e porta OR. O progresso é salvo na extensão `engineering`, os resultados aparecem no diagnóstico F3 e a conclusão altera visualmente o mundo. A oficina é acessada conversando com Beto depois de concluir a restauração do Núcleo de Memória.

Arquivo principal: `assets/js/engineering.js`. A Oficina Mecânica, o Computador Antigo, sensores e autômatos permanecem como etapas futuras da proposta, não como sistemas já implementados.


## Governança e documentação do Vale Vivo

A documentação de identidade, princípios, governança, arquitetura, privacidade, aprendizagem, qualidade, riscos e roadmap está em [`docs/vale-vivo/`](docs/vale-vivo/README.md). Ela diferencia sistemas existentes de requisitos e propostas ainda não implementados. A especificação funcional do gestor pessoal permanece na [issue #15](https://github.com/MaluquinhoDev/Progama-o/issues/15). A relação entre os módulos, os limites atuais de armazenamento e a arquitetura futura de interoperabilidade estão descritos em [Integração do ecossistema Vale Vivo](docs/vale-vivo/integracao-ecossistema.md).
