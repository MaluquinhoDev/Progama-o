# Vale Vivo — Aplicativo Android

**Direção do produto:** este APK será o ponto de entrada principal do ecossistema Vale Vivo, com um Hub central/lobby.  
**Estado atual:** implementação inicial de lembretes; o Hub ainda não foi implementado.  
**Prioridade:** [issue #16 — Hub central Android](https://github.com/MaluquinhoDev/Progama-o/issues/16).

## Objetivo do aplicativo

O usuário deve abrir um único APK e encontrar as áreas do Vale Vivo em um lobby organizado: Mundo/RPG, Minha Vida, Caderno, Aprendizagem, Projetos e Lembretes/Rotina. Cada módulo deve apresentar seu estado real (disponível, experimental, planejado ou indisponível) e oferecer retorno consistente ao Hub.

O Hub coordena a navegação; não funde bancos de dados, não reescreve os módulos e não exige sincronização automática.

## Estado atual

A versão atual abre diretamente a tela nativa de lembretes. Ela ainda não contém:
- lobby ou catálogo de módulos;
- navegação global;
- WebView para páginas do projeto;
- empacotamento offline do RPG, Caderno ou protótipo.

O build biométrico mais recente falhou porque `MainActivity` estende `android.app.Activity`, enquanto o construtor de `BiometricPrompt` utilizado exige `FragmentActivity` ou `Fragment`. Não considerar o APK atual como build biométrico validado.

## Arquitetura pretendida

- Shell Android nativo para lobby, catálogo, navegação, permissões e notificações.
- Módulos nativos continuam nativos.
- Páginas web selecionadas podem ser carregadas em WebView controlada, com recursos essenciais empacotados no APK para funcionamento offline.
- Catálogo central descreve id, nome, categoria, tipo de execução, ponto de entrada e estado de cada módulo.
- Botão Voltar e retorno ao Hub devem funcionar em todos os módulos.
- Falha de um módulo não deve encerrar o aplicativo nem afetar os dados dos demais.

## Práticas diárias iniciais

1. **Começar com intenção:** pausar antes do consumo automático de feeds e escolher uma prioridade possível.
2. **Alimentação com atenção:** perceber fome e saciedade sem contagem de calorias, restrições ou julgamento.
3. **Água e movimento:** lembrar da hidratação e incluir movimento confortável, mesmo breve.
4. **Estudo focado:** escolher um assunto e realizar um bloco possível de estudo, com atenção especial à programação.
5. **Atenção e reflexão:** registrar uma prática de atenção; “Som de uma Mão”, do LeveMente, é uma referência já utilizada pelo usuário.
6. **Desacelerar para descansar:** reduzir estímulos e preparar o encerramento do dia, sem impor uma duração ideal de sono.

Esses itens são pontos de partida, não diagnóstico nem prescrição. O app não transforma dias sem marcação em falha.

## Dados e privacidade atuais

- Marcações diárias gravadas em SQLite privado no armazenamento interno do aplicativo.
- Registro pontual de pausa proposto com AES-GCM e chave no Android Keystore, sujeito a correção de build e validação em aparelho.
- A digital não é armazenada nem enviada.
- Nenhum registro pessoal é enviado ao GitHub, a servidores ou à internet.
- O resumo dos últimos sete dias só é copiado para a área de transferência após ação explícita do usuário.
- Desinstalar ou limpar os dados do aplicativo remove os dados locais.
- O Hub não deve alterar estes limites nem compartilhar dados entre módulos sem ação explícita.

## Compatibilidade e build

- Android 8.0 (API 26) ou superior.
- Android 13+ exige autorização de notificações.
- Economia de bateria e políticas do fabricante podem atrasar avisos.
- O workflow Android APK compila APK debug e publica o arquivo como artefato quando o build passa.

## Ordem de desenvolvimento

1. Corrigir build Android e validar o APK.
2. Implementar shell e lobby central.
3. Preservar e integrar os lembretes como módulo.
4. Inventariar e empacotar o RPG e páginas web selecionadas.
5. Testar navegação, offline, ciclo de vida e preservação de dados.
6. Implementar interoperabilidade seletiva somente depois da navegação estável.
