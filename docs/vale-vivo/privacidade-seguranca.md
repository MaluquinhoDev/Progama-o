# Privacidade, segurança e proteção de dados

**Status:** requisitos e controles propostos. Não constitui auditoria nem certificação de segurança.  
**Versão:** 1.0 — 2027-01-01.

## 1. Objetivo e contexto

A proposta de gestão pessoal pode armazenar informações de rotina, saúde, humor, estudos, relações, finanças e reflexão. Parte desses dados pode ser altamente sensível. A decisão preferencial é manter o processamento local e evitar contas, servidores e transmissões externas no núcleo.

## 2. Princípios

- **Minimização:** não coletar informação sem finalidade necessária.
- **Privacidade por padrão:** registros pessoais são privados e opcionais.
- **Local-first:** dados permanecem no dispositivo por padrão.
- **Transparência:** informar o que é salvo, onde e por quanto tempo.
- **Controle:** permitir visualizar, corrigir, exportar e excluir.
- **Segurança proporcional:** controles coerentes com sensibilidade e ameaça.
- **Sem telemetria pessoal automática:** diagnósticos técnicos não devem incluir conteúdo de diário, saúde ou finanças.

## 3. Classificação dos dados

| Classe | Exemplos | Tratamento |
|---|---|---|
| Público | documentação e conteúdo geral do jogo | Pode ser publicado |
| Operacional | preferências de interface, configurações | Coletar o mínimo |
| Pessoal | tarefas, metas, calendário, estudos | Local e sob controle do usuário |
| Sensível | saúde, humor, relações, finanças, diário | Opcional, local, acesso restrito e exclusão clara |

Não usar dados sensíveis para gerar recompensas, rankings, publicidade, perfil comportamental ou inferências clínicas.

## 4. Modelo de ameaça mínimo

Considerar:
- dispositivo compartilhado ou desbloqueado;
- script malicioso ou dependência comprometida;
- XSS e injeção de conteúdo;
- arquivo de backup adulterado;
- corrupção ou interrupção durante gravação;
- perda, roubo ou limpeza do perfil do navegador;
- sincronização futura mal projetada;
- vazamento acidental em logs, relatórios ou screenshots.

A avaliação deve ser refeita quando houver sincronização, conta, API, importação de arquivos ou novos módulos com dados sensíveis.

## 5. Controles técnicos

### Armazenamento
- Preferir IndexedDB para registros estruturados.
- Usar localStorage apenas para preferências não sensíveis e pequenas.
- Não guardar segredos, tokens ou credenciais no frontend.
- Não assumir que armazenamento local é criptografado ou protegido contra alguém com acesso ao perfil do dispositivo.
- Explicar que limpar dados do navegador pode apagar registros; backup externo é responsabilidade adicional do usuário.

### Entrada e saída
- Validar tipos, tamanhos, datas, enumerações e campos obrigatórios.
- Tratar texto importado como dado não confiável.
- Evitar inserir conteúdo do usuário via `innerHTML`; preferir APIs seguras de texto e DOM.
- Não executar código vindo de backups, plugins ou conteúdo externo.
- Limitar tamanho e profundidade de arquivos importados para reduzir abuso e travamentos.

### Backup e restauração
- Exportar apenas dados necessários e incluir versão do esquema.
- Validar completamente antes de aplicar.
- Mostrar resumo do que será substituído.
- Não sobrescrever o estado atual antes de concluir a validação.
- Tratar falha de importação como operação sem efeito.
- Testar arquivo truncado, versão desconhecida, campos extras, campos ausentes e dados malformados.
- Permitir exclusão explícita e explicar o alcance da exclusão.

### Dependências e publicação
- Manter dependências mínimas e atualizadas.
- Revisar origem, licença e manutenção antes de adicionar biblioteca.
- Não incluir tokens em código, logs ou arquivos versionados.
- Usar permissões mínimas nos workflows e fixar ações externas em versões confiáveis.
- Não executar scripts de terceiros com privilégios desnecessários.

## 6. Logs e diagnósticos

Logs devem conter apenas o necessário para depurar o software: versão, módulo, tipo de falha e identificador técnico não sensível. Não registrar texto de diário, dados de saúde, finanças, nomes de pessoas ou conteúdo de tarefas.

Relatórios exportáveis devem permitir inspeção prévia e excluir dados pessoais por padrão. Um relatório técnico não deve misturar diagnóstico de desempenho com registros de vida.

## 7. Sincronização futura

Sincronização não faz parte do requisito básico. Antes de adicioná-la, exigir:
- modelo de ameaça e fluxo de dados;
- autenticação e autorização;
- criptografia em trânsito e em repouso no serviço;
- política de retenção, exclusão e restauração;
- tratamento de conflitos e versões;
- controles de acesso e auditoria;
- avaliação jurídica e de conformidade aplicável;
- opção clara de não sincronizar.

Não anunciar “criptografia ponta a ponta” sem desenho, implementação e auditoria que sustentem a afirmação.

## 8. Resposta a incidentes

1. Interromper a operação que pode ampliar o dano.
2. Preservar evidências técnicas sem copiar conteúdo sensível desnecessariamente.
3. Identificar dados, versões e usuários potencialmente afetados.
4. Corrigir a causa e testar a correção.
5. Comunicar com clareza o que ocorreu, o que é conhecido e o que permanece incerto.
6. Documentar medidas preventivas e acompanhar regressões.

## 9. Checklist antes de lançar módulo com dados pessoais

- [ ] Finalidade específica e necessária.
- [ ] Campos mínimos e opcionais.
- [ ] Armazenamento e fluxo documentados.
- [ ] Sem envio externo não informado.
- [ ] Exportação e exclusão testadas.
- [ ] Logs sem conteúdo pessoal.
- [ ] Backup validado e recuperável.
- [ ] Testes de entrada malformada e falhas.
- [ ] Interface explica limites e riscos.
- [ ] Revisão de privacidade registrada.

## 10. Limites legais e de interpretação

Esta documentação não declara conformidade automática com a LGPD ou qualquer norma. A aplicabilidade legal depende do contexto real, dos dados tratados, dos responsáveis e das operações implementadas. O projeto deve evitar coletar dados sensíveis desnecessários e não realizar diagnóstico médico, psicológico ou financeiro.
