# Vale Vivo — APK com Hub central

**Versão de desenvolvimento:** 1.1.0  
**Estado:** primeira versão do lobby Android; integração web online.

## O que esta versão contém

- Hub como primeira tela do APK.
- Catálogo com estados verdadeiros: disponível, experimental, planejado.
- Acesso ao Mundo/RPG, protótipo Minha Vida, Caderno Pessoal e Aprendizagem.
- Área nativa de Lembretes e Rotina preservada.
- Botão de retorno ao Hub e navegação Voltar dentro do WebView.
- Links externos saem para o navegador do Android.

## Limitação desta primeira versão

Os módulos web são carregados do GitHub Pages e exigem conexão com a internet. Eles ainda não estão empacotados no APK para uso offline. O Caderno usa o armazenamento próprio do WebView e não compartilha banco com os lembretes Android. O protótipo Minha Vida é parcial; o Gestor Pessoal completo da issue #15 ainda não está implementado. A área Projetos é apresentada como planejada, não como funcionalidade pronta.

## Biometria

A tela Android usa AndroidX Biometric e a Activity principal herda de FragmentActivity. O registro biométrico depende de aparelho compatível e ainda requer validação física. O APK gerado pelo Actions é debug, não uma versão assinada para distribuição.

## Dados e privacidade

- Lembretes e hábitos: SQLite/SharedPreferences privados do app.
- Páginas web: conteúdo e armazenamento do WebView, isolados do banco Android.
- Não há sincronização automática entre módulos.
- Páginas web exigem rede e acessam o domínio GitHub Pages do projeto.
- Não enviar dados pessoais ao repositório.

## Build

O workflow `.github/workflows/android-apk.yml` executa `gradle assembleDebug` e publica `app-debug.apk` como artefato do GitHub Actions.
