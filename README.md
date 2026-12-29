# Programação — Laboratório de aprendizagem

Jogos didáticos interativos para acompanhar o curso de Lógica de Programação.

## Jogo disponível

### A Fronteira das Linguagens — Moodle 1.1

Um pequeno mundo explorável em blocos, inspirado na sensação de exploração de jogos sandbox. O jogador caminha pelo vale, encontra personagens, conversa, consulta placas e constrói uma sequência de instruções em Portugol.

**Conteúdos trabalhados:**
- Linguagens de programação como formas de comunicação com o computador.
- Semelhanças de estrutura entre idiomas e linguagens de programação.
- Estrutura geral de uma conversa: cumprimento, desenvolvimento e despedida.
- Diferenças entre palavras/comandos de idiomas e linguagens.
- Portugol como linguagem didática baseada em comandos em português.
- Tradução de conceitos e comandos para outras linguagens, preservando a estrutura geral e aprendendo particularidades.

**Sistemas do jogo:**
- Mundo 2D em blocos com movimentação, colisões, personagens, recursos e exploração.
- Inventário, objetivos, diálogos com escolhas e progressão.
- Mapa do mundo.
- Painel F3 com FPS, tempo de frame, coordenadas, tile atual, entidades e colisões.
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
