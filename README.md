# Programação — Laboratório de aprendizagem

Jogos didáticos interativos para acompanhar o curso de Lógica de Programação.

## Jogo disponível

### A Fronteira das Linguagens — Moodle 1.1 e 1.2

Um pequeno mundo explorável em blocos, inspirado na sensação de exploração de jogos sandbox. O jogador caminha pelo vale, encontra personagens, conversa, consulta placas e constrói uma sequência de instruções em Portugol.

**Conteúdos trabalhados:**
- Linguagens de programação como formas de comunicação com o computador.
- Semelhanças de estrutura entre idiomas e linguagens de programação.
- Estrutura geral de uma conversa: cumprimento, desenvolvimento e despedida.
- Diferenças entre palavras/comandos de idiomas e linguagens.
- Portugol como linguagem didática baseada em comandos em português.
- Tradução de conceitos e comandos para outras linguagens, preservando a estrutura geral e aprendendo particularidades.\n- Aula 1.2: diferença prática entre algoritmo, código-fonte e programa; função do Portugol Studio como ambiente de aprendizagem.\n- Arquivo opcional com quatro desafios de classificação conceitual, registro persistente de descobertas e consulta sobre a versão instalada e o Portugol Webstudio.

**Sistemas do jogo:**
- Mundo 2D em blocos com movimentação, colisões, personagens, recursos e exploração.
- Inventário, coleta de recursos por proximidade, objetivos, diálogos com escolhas e progressão vinculada às respostas corretas.
- Salvamento automático local de posição, mapa alterado, inventário, missões e progresso da oficina; sem conta, servidor ou conexão externa.
- Oficina com editor sequencial, execução simulada dos comandos, saída do programa e depuração com indicação da linha problemática.
- Oficina de Portugol com montagem de uma sequência de instruções, validação da ordem e dicas adaptativas após erros.
- Restauração da estação altera o cenário; iluminação muda suavemente conforme o horário do mundo.
- Mapa do mundo.
- Painel F3 com FPS, intervalo entre quadros, percentis P95/P99, tempos de atualização e renderização, quadros lentos, tiles visíveis e chamadas de desenho.
- Renderização otimizada: desenha apenas os tiles dentro da câmera, em vez do mapa inteiro.
- Relatório JSON com dados do equipamento/navegador, telemetria de desempenho e tarefas longas quando suportadas.
- Visualização de grade e hitboxes.
- Testes rápidos de renderização e colisão.
- Console de diagnóstico com comandos `ajuda`, `status`, `mapa`, `voltar` e `limpar`.
- Sem bibliotecas externas ou servidor obrigatório.

## Executar

Abra `index.html` no navegador. O jogo usa Canvas 2D e JavaScript nativo.

## Estrutura

```
.
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── mundo.css
│   └── js/
│       └── mundo.js
├── games/
│   └── a-fronteira-das-linguagens.html
├── .nojekyll
├── index.html
└── README.md
```

## Precisão didática

O jogo transforma a analogia do material do Moodle em exploração e diálogo. A sequência de Portugol é uma representação didática de saída de texto; o jogo não executa o Portugol Studio nem afirma que todas as linguagens possuem sintaxe idêntica. A estrutura geral pode ser semelhante, mas cada linguagem possui regras e particularidades próprias.
