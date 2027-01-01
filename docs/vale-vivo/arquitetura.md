# Arquitetura conceitual e técnica do Vale Vivo

**Status:** arquitetura de referência proposta; não descreve integralmente a implementação atual.  
**Versão:** 1.1 — 2027-01-01.  
**Prioridade de produto:** Hub central Android — [issue #16](https://github.com/MaluquinhoDev/Progama-o/issues/16).

## 1. Diagnóstico arquitetural

O repositório reúne um jogo em JavaScript/Canvas, sistemas de campanha e RPG, persistência local, o protótipo de gestão, o Caderno Pessoal e um aplicativo Android de lembretes. A issue #15 especifica o Gestor Pessoal, mas não representa sua implementação completa.

O APK Android atual abre diretamente a tela de lembretes. Ainda não existe um lobby, catálogo de módulos ou navegação global. O Caderno, o protótipo e o mundo educacional possuem entradas web próprias. A documentação de integração registra que os módulos mantêm armazenamentos separados e não sincronizam automaticamente.

**Decisão arquitetural:** o APK Android passa a ser o contêiner principal e o Hub de acesso ao ecossistema. O Hub unifica a experiência de entrada e navegação, não os bancos de dados.

## 2. Camadas conceituais

1. **Hub e navegação:** identidade, lobby, catálogo de módulos, histórico e retorno.
2. **Mundo:** mapa, entidades, ambiente, construções, recursos e narrativa.
3. **Conhecimento:** conteúdo, oficinas, exercícios, revisão, tentativas e evidências de aprendizagem.
4. **Vida:** planejamento, compromissos, hábitos, registros pessoais e reflexão.
5. **Memória e evolução:** histórico, saves, versões, conquistas e relatórios.
6. **Integração:** contratos e eventos explícitos entre módulos.

Essas camadas são conceitos de domínio, não exigência de aplicações ou bancos separados.

## 3. Arquitetura do aplicativo Android

### Shell nativo

O APK deve manter uma camada Android nativa responsável por:
- Tela inicial/lobby.
- Catálogo e estado dos módulos.
- Navegação global e botão Voltar.
- Notificações e permissões Android.
- Ciclo de vida, retomada e restauração da navegação.
- Abertura controlada de módulos nativos ou web.

A Activity principal não deve conter a implementação de todos os módulos. Deve delegar a telas/componentes próprios e a um controlador de navegação.

### Catálogo de módulos

Cada módulo deve declarar:
- `id` estável.
- Nome e descrição curta.
- Categoria e ícone.
- Tipo de execução: nativo ou web.
- Ponto de entrada.
- Estado: disponível, experimental, planejado ou indisponível.
- Requisitos e política de abertura.

O catálogo é a fonte única para montar os cartões do lobby. Um módulo planejado não deve parecer funcional nem levar a uma tela vazia sem explicação.

### Conteúdo web no APK

Módulos web existentes podem ser apresentados em uma WebView controlada pelo shell nativo. Antes do empacotamento, inventariar scripts, estilos, imagens, fontes, caminhos relativos, armazenamento e dependências.

O conteúdo essencial selecionado deve ser empacotado no APK e funcionar offline. Não depender do GitHub Pages para carregar as telas principais. Recursos externos só podem ser abertos por ação explícita e devem ser identificados como externos.

A WebView deve ter navegação restrita, JavaScript habilitado apenas para conteúdo confiável do próprio app, sem pontes JavaScript genéricas desnecessárias e sem acesso irrestrito a arquivos locais. Downloads, links externos, histórico e botão Voltar precisam de tratamento explícito.

### Independência

- Um erro no WebView não deve encerrar o shell nem apagar o estado do Hub.
- O usuário deve conseguir voltar ao lobby de qualquer módulo.
- O estado da navegação deve sobreviver a recriação da Activity sem duplicar telas.
- Módulos nativos continuam nativos; não converter tudo em páginas web por conveniência.
- A interface deve ser leve e adequada a aparelhos modestos.

## 4. Fronteiras dos módulos

| Módulo | Responsabilidade | Não deve controlar |
|---|---|---|
| Hub | Acesso, navegação, catálogo e estado de disponibilidade | Regras internas ou dados de domínio |
| Mundo/RPG | Simulação, narrativa, inventário e progressão lúdica | Registros pessoais e decisões da vida real |
| Aprendizagem | Exercícios, feedback, revisão e evidências | Saúde, autoestima ou valor pessoal |
| Gestão pessoal | Metas, tarefas, rotinas, calendário e registros opcionais | Campanha principal e acesso ao conteúdo do jogo |
| Caderno | Diário e contexto pessoal | Estado interno do RPG |
| Lembretes Android | Notificações e marcações locais | Dados do caderno ou saves do jogo |
| Persistência | Salvar, validar, migrar, exportar e restaurar | Regras de domínio de cada módulo |
| Ponte de integração | Traduzir eventos permitidos entre módulos | Dados pessoais detalhados ou dependência circular |

## 5. Persistência e propriedade dos dados

Os armazenamentos existentes permanecem independentes até que contratos e migrações sejam testados:
- Hábitos Android: SQLite privado.
- Registro biométrico Android: armazenamento cifrado separado, sujeito a correções e validação.
- Caderno Pessoal: IndexedDB.
- Protótipo de gestão: localStorage.
- RPG: mecanismo próprio de saves e versões.

O Hub não deve copiar dados de um módulo para outro automaticamente nem criar uma segunda fonte de verdade.

Diretrizes:
- cada módulo é dono de seu modelo de dados;
- identificadores estáveis e datas com fuso explícito;
- validar versão e integridade antes de restaurar backup;
- nunca substituir o save atual antes de validar a importação;
- preservar cópia recuperável antes de operações destrutivas;
- testar migrações com fixtures de todas as versões suportadas.

## 6. Integração orientada a eventos

A ponte com o RPG deve receber eventos mínimos, versionados e sem dados sensíveis. Exemplos conceituais:
- `learning.concept_applied`
- `world.structure_restored`
- `project.milestone_reached`

Não enviar ao jogo humor, sono, alimentação, saúde, finanças, diário ou conteúdo de reflexão.

A interoperabilidade vem depois da navegação estável. Na primeira entrega do Hub, cada módulo funciona isoladamente e a troca de dados continua manual e explícita.

## 7. Migrações e compatibilidade

Cada conjunto de dados deve ter versão explícita. Uma migração:
1. lê uma versão conhecida;
2. valida estrutura e invariantes;
3. transforma para a versão seguinte;
4. grava em transação ou estratégia recuperável;
5. verifica o resultado;
6. preserva cópia anterior até confirmação.

Migrações devem ser determinísticas e testadas. Não presumir que uma mudança de campo é segura apenas por ser pequena.

## 8. Falhas e degradação

- Se a ponte falhar, cada módulo continua funcionando.
- Se um módulo web falhar, o Hub permanece acessível.
- Se o gestor não estiver disponível, o RPG continua funcionando.
- Se a importação falhar, o save atual permanece intacto.
- Se uma métrica não puder ser calculada, mostrar “indisponível”, não inventar zero.
- Se um módulo experimental for removido, dados dos demais módulos não podem ser corrompidos.
- Se um evento for desconhecido, ignorar com segurança e registrar diagnóstico sem conteúdo pessoal.

## 9. Estratégia de implantação

Ordem obrigatória:
1. Corrigir o build Android e obter APK verificável.
2. Implementar o shell e o lobby.
3. Levar os lembretes existentes para dentro do Hub.
4. Inventariar e empacotar o mundo/RPG e, depois, as páginas do Caderno e protótipo.
5. Validar navegação, offline, ciclo de vida e preservação de dados.
6. Implementar interoperabilidade seletiva somente após a navegação estável.

Não criar infraestrutura remota para resolver um problema que o armazenamento local atende. Adicionar bibliotecas apenas quando benefício, tamanho, manutenção, licença e superfície de risco estiverem justificados.

## 10. Reversibilidade

Toda integração deve ter contrato e versão, caminho de desativação, política para dados já gravados, comportamento na ausência do módulo, teste de compatibilidade e procedimento de rollback.

A arquitetura final deve ser escolhida por evidência do código e testes, não por preferência abstrata por padrões complexos.
