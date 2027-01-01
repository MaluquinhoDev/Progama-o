# Roadmap de implantação — Vale Vivo

**Status:** sequência recomendada, não cronograma comprometido.  
**Versão:** 1.0 — 2027-01-01.

## Objetivo

Transformar princípios em controles práticos sem interromper o desenvolvimento do jogo nem tentar construir todos os módulos ao mesmo tempo.

## Fase 0 — Alinhamento documental

- [x] Consolidar identidade e fundamentos em documento.
- [x] Definir governança e critérios de decisão.
- [x] Registrar arquitetura de referência e fronteiras.
- [x] Documentar requisitos de privacidade e segurança.
- [x] Definir diretrizes pedagógicas e de gamificação.
- [x] Definir riscos e estratégia de verificação.
- [ ] Revisar os documentos junto ao código e ajustar divergências.

**Saída:** base normativa versionada. Esta fase não significa que os controles técnicos estejam implementados.

## Fase 1 — Inventário e linha de base

- [ ] Mapear módulos e arquivos reais.
- [ ] Registrar formatos de save e versões aceitas.
- [ ] Inventariar eventos, dependências e pontos de acoplamento.
- [ ] Identificar dados persistidos e fluxos de exportação.
- [ ] Criar testes de regressão para os sistemas existentes.
- [ ] Registrar limitações conhecidas e dispositivos de teste.

**Saída:** mapa verificável do sistema atual.

## Fase 2 — Fundação de dados do gestor pessoal

Conforme issue #15:
- [ ] Aplicação independente e navegação responsiva.
- [ ] IndexedDB e camada de repositório.
- [ ] Migrações versionadas e fixtures.
- [ ] Backup/restore com validação.
- [ ] Metas, projetos, tarefas, hábitos e rotinas.
- [ ] Calendário e painel Hoje.
- [ ] Testes de datas, recorrências e recuperação.

**Bloqueio:** não adicionar dados sensíveis antes de demonstrar exportação, exclusão, validação e privacidade.

## Fase 3 — Registros pessoais e reflexão

- [ ] Adicionar registros opcionais com minimização.
- [ ] Separar saúde e reflexão de telemetria e RPG.
- [ ] Criar histórico sem pontuação moral.
- [ ] Integrar links externos sem copiar conteúdo protegido.
- [ ] Validar exportação e exclusão de dados sensíveis.

## Fase 4 — Aprendizagem e desenvolvimento

- [ ] Organizar disciplinas, trabalhos, provas e sessões de estudo.
- [ ] Implementar revisão espaçada com parâmetros transparentes.
- [ ] Criar evidências de aplicação e transferência.
- [ ] Avaliar acessibilidade e qualidade do feedback.
- [ ] Evitar alegações de domínio sem evidência.

## Fase 5 — Integração opcional com o mundo

- [ ] Definir contrato de eventos versionado.
- [ ] Implementar ponte isolada e idempotente.
- [ ] Enviar somente eventos de aprendizagem/projeto permitidos.
- [ ] Não enviar dados pessoais ou de saúde.
- [ ] Testar funcionamento independente dos dois sistemas.
- [ ] Criar recompensas narrativas/cosméticas opcionais sem punição.

## Fase 6 — Revisão e expansão

- [ ] Avaliar utilidade real e custo de manutenção.
- [ ] Revisar riscos e métricas.
- [ ] Remover ou simplificar funcionalidades sem benefício.
- [ ] Planejar módulos opcionais restantes.
- [ ] Atualizar ADRs, documentos e issue #15.

## Ordem de prioridade

1. Preservar saves e sistemas existentes.
2. Garantir integridade de dados e recuperação.
3. Estabelecer fronteiras entre jogo e gestor.
4. Entregar funcionalidades essenciais pequenas.
5. Testar em dispositivos reais.
6. Ampliar somente com evidência de utilidade.

## Critério de passagem entre fases

Uma fase só avança quando sua saída está documentada, os critérios de aceite foram verificados e riscos críticos possuem mitigação. A existência de uma tela ou commit não equivale a uma fase concluída.
