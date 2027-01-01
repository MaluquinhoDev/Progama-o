# Roadmap de implantação — Vale Vivo

**Status:** sequência de prioridade; não é cronograma comprometido.  
**Versão:** 1.1 — 2027-01-01.  
**Prioridade principal:** Hub central no APK Android — [issue #16](https://github.com/MaluquinhoDev/Progama-o/issues/16).

## Objetivo

Entregar primeiro uma porta de entrada única e funcional para o ecossistema Vale Vivo no celular. O Hub organiza o acesso; não funde os módulos, bancos de dados ou regras de domínio.

## P0 — Hub Android e navegação unificada

A issue #16 é o trabalho principal do próximo ciclo. O APK atual abre diretamente os lembretes e ainda não tem lobby. O primeiro passo é transformar o app Android no contêiner principal do Vale Vivo.

### P0.1 — Desbloqueio e linha de base Android
- [ ] Corrigir a compilação Android atual, incluindo a incompatibilidade entre `Activity` e `BiometricPrompt`.
- [ ] Obter APK no GitHub Actions e guardar evidência do artefato.
- [ ] Registrar versão mínima, permissões e comportamento em aparelho real.
- [ ] Corrigir regressões críticas dos lembretes antes de ampliar a interface.

### P0.2 — Casca do Hub
- [ ] Criar tela inicial Vale Vivo como primeira tela do APK.
- [ ] Criar catálogo/manifesto central de módulos com identificador, título, descrição, ícone, categoria, tipo e estado real.
- [ ] Mostrar Mundo/RPG, Minha Vida, Caderno, Aprendizagem, Projetos e Lembretes/Rotina.
- [ ] Distinguir módulos disponíveis, experimentais, planejados e indisponíveis.
- [ ] Implementar navegação central, retorno ao Hub e botão Voltar previsível.
- [ ] Manter os lembretes existentes como módulo interno, sem remover funções.

### P0.3 — Entrada dos módulos web
- [ ] Inventariar pontos de entrada, recursos, dependências e caminhos relativos de cada página.
- [ ] Empacotar os módulos selecionados no APK para uso offline, sem depender do GitHub Pages para abrir conteúdo essencial.
- [ ] Abrir conteúdo web em WebView isolada e controlada; manter módulos nativos nativos.
- [ ] Integrar primeiro o mundo/RPG; depois Caderno Pessoal e protótipo de gestão.
- [ ] Tratar links externos, permissões, downloads, navegação e falhas sem perder o estado do Hub.
- [ ] Testar botão Voltar, recriação da Activity, retomada e ausência de rede.

### P0.4 — Verificação do Hub
- [ ] Testar cada entrada e retorno.
- [ ] Testar em Android real e registrar aparelho/versão.
- [ ] Confirmar que falha de um módulo não derruba os demais.
- [ ] Confirmar preservação dos saves existentes e dos dados locais.
- [ ] Publicar APK debug verificável pelo Actions.

**Saída obrigatória:** um APK que abre no lobby, apresenta o estado verdadeiro dos módulos e permite entrar e voltar sem se perder.

## P1 — Estabilização e proteção dos módulos existentes

- [ ] Corrigir integridade da cadeia de salvamento e importação do RPG.
- [ ] Corrigir ações de conclusão de hábitos e agendamento/snooze de lembretes.
- [ ] Corrigir e testar o armazenamento biométrico: histórico, leitura, retenção e falhas da chave.
- [ ] Criar testes automatizados para persistência, datas, recorrência, importação e restauração.
- [ ] Documentar limitações e comportamento de degradação de cada módulo.

**Bloqueio:** não tratar a biometria como concluída enquanto o APK não compilar e o fluxo não for testado em aparelho real.

## P2 — Gestor pessoal (issue #15)

A issue #15 continua como especificação funcional. Sua implementação completa começa depois que o Hub e a navegação principal estiverem estáveis.

- [ ] Aplicação modular e responsiva.
- [ ] IndexedDB, migrações e camada de repositório.
- [ ] Backup/restore JSON com validação e recuperação.
- [ ] Metas, projetos, tarefas, hábitos, rotinas, calendário e painel Hoje.
- [ ] Testes de datas, recorrências, integridade e recuperação.

## P3 — Caderno, saúde e reflexão

- [ ] Preservar o Caderno Pessoal como módulo independente.
- [ ] Evoluir registros opcionais com minimização de dados.
- [ ] Garantir exportação, exclusão e privacidade.
- [ ] Não misturar dados pessoais com telemetria ou progressão do RPG.

## P4 — Aprendizagem, estudos e projetos

- [ ] Organizar disciplinas, trabalhos, provas e sessões de estudo.
- [ ] Implementar revisão espaçada com parâmetros transparentes.
- [ ] Relacionar projetos reais a evidências de aprendizagem.
- [ ] Manter módulos experimentais claramente identificados no Hub.

## P5 — Interoperabilidade seletiva

- [ ] Definir contratos de eventos versionados.
- [ ] Implementar exportação/importação manual, validada e idempotente.
- [ ] Preservar origem, horário e significado dos registros.
- [ ] Não sincronizar automaticamente dados pessoais.
- [ ] Integrar o RPG apenas com eventos de aprendizagem/projetos autorizados.
- [ ] Testar que todos os módulos funcionam independentemente.

## P6 — Revisão e expansão

- [ ] Avaliar utilidade real e custo de manutenção.
- [ ] Revisar riscos e métricas.
- [ ] Remover ou simplificar funcionalidades sem benefício.
- [ ] Atualizar ADRs, documentos e issues.

## Regras de prioridade

1. Hub Android e navegação única.
2. Compilação, estabilidade e preservação de dados.
3. Acesso aos módulos existentes.
4. Implementação do gestor pessoal e evolução do caderno.
5. Interoperabilidade de dados.
6. Expansões do mundo e novos módulos.

Nenhuma expansão isolada deve atrasar a entrega do Hub funcional, salvo correção crítica de segurança, integridade ou regressão.

## Critério de passagem

Uma fase só avança quando sua saída está documentada, os critérios de aceite foram verificados e riscos críticos possuem mitigação. Um commit, uma tela ou uma compilação isolada não equivale a uma fase concluída.
