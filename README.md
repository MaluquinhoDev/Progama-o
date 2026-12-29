# Programação — Jogos de aprendizagem

Projeto de jogos didáticos interativos para acompanhar o curso de Lógica de Programação.

## Conteúdo atual

- **Mensagens de Erro (Moodle 1.12.1):** investigação de erros de identificação de variáveis, escrita de comandos, atribuição e incompatibilidade de tipos.
- Interface responsiva, sem bibliotecas externas.
- Código organizado em HTML, CSS e JavaScript.
- Material original do Moodle preservado dentro da própria página.

## Executar localmente

Abra `index.html` no navegador. Não é necessário instalar dependências, servidor ou ferramentas de build.

## GitHub Pages

O workflow `.github/workflows/pages.yml` publica o conteúdo da branch `main` automaticamente:
- em cada push na branch `main`;
- manualmente pela aba **Actions**, usando **Run workflow**.

Depois da primeira execução bem-sucedida, habilite/verifique em **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Estrutura

```
.
├── .github/
│   └── workflows/
│       └── pages.yml
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── games/
│   └── mensagens-de-erro.html
├── .nojekyll
├── index.html
└── README.md
```

## Precisão didática

As mensagens exibidas no jogo são exemplos pedagógicos inspirados no conteúdo do curso, não transcrições garantidas das mensagens literais de todas as versões do Portugol Studio. A página não executa o Portugol Studio: ela simula situações para ensinar a interpretar os diagnósticos.
