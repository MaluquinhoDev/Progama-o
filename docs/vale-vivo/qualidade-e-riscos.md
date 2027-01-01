# Qualidade, riscos e verificação do Vale Vivo

**Status:** plano de controle e teste; riscos são hipóteses qualitativas, não medições estatísticas.  
**Versão:** 1.0 — 2027-01-01.

## 1. Modelo de qualidade

Uma funcionalidade é aceitável quando:
- resolve o problema declarado;
- respeita a Carta de Identidade;
- não introduz dano desproporcional;
- preserva dados e sistemas existentes;
- funciona no ambiente-alvo;
- tem testes e limitações documentadas;
- pode ser mantida ou revertida.

## 2. Priorização de risco

Escala qualitativa:
- **Probabilidade:** baixa, média, alta.
- **Impacto:** baixo, médio, alto, crítico.
- **Prioridade:** combinação orientativa; não é cálculo estatístico nem medição real.

| Risco | Prob. inicial | Impacto | Prioridade | Controle principal |
|---|---|---|---|---|
| Perda/corrupção de save | Média | Crítico | Alta | Migrações testadas, backup, importação atômica |
| Diluição da identidade | Alta | Alto | Alta | Carta, classificação e revisão de escopo |
| Gamificação punitiva | Média | Alto | Alta | Sem perda por ausência; revisão de mecânicas |
| Vazamento de dados pessoais | Média | Crítico | Alta | Minimização, local-first, logs sanitizados |
| Acoplamento entre módulos | Alta | Alto | Alta | Fronteiras, contratos e testes de isolamento |
| Aprendizagem superficial | Média | Alto | Alta | Recuperação, transferência e evidências |
| Desempenho ruim em dispositivo modesto | Média | Médio | Média | Orçamento de desempenho e testes reais |
| Dependência externa/serviço pago | Média | Alto | Alta | Núcleo offline e dependências justificadas |
| Datas e recorrências incorretas | Média | Alto | Alta | Testes de fuso, horário de verão e bordas |
| Métricas enganosas | Média | Médio | Média | Definições, contexto e ausência de inferência causal |

Reavaliar probabilidade e impacto com dados de falhas e testes reais. Não apresentar esta tabela como auditoria concluída.

## 3. Estratégia de testes

### Testes unitários
- validação de tipos e campos;
- cálculos e estados;
- recorrências;
- idempotência de eventos;
- regras de progressão;
- migrações de dados.

### Testes de integração
- módulo independente sem RPG;
- RPG sem gestor pessoal;
- importação e exportação;
- eventos duplicados e desconhecidos;
- atualização de esquema;
- recuperação após falha.

### Testes de interface
- navegação por teclado;
- leitor de tela e rótulos;
- contraste e foco;
- telas pequenas;
- toque e multitoque;
- mensagens de erro compreensíveis.

### Testes de regressão
- carregar saves antigos suportados;
- manter inventário, posição, mapa e progresso;
- confirmar que oficinas e missões anteriores continuam acessíveis;
- validar comportamento após atualização.

### Testes exploratórios adversos
- fechar a aba durante gravação;
- importar arquivo truncado;
- restaurar versão futura desconhecida;
- alterar relógio/fuso do dispositivo;
- repetir evento;
- ficar offline;
- ficar sem espaço de armazenamento;
- usar dispositivo lento;
- dispensar ou pausar tarefas;
- desativar integração entre módulos.

## 4. Critérios de aceite transversais

- [ ] O objetivo e o estado da funcionalidade estão documentados.
- [ ] Não existe regressão nos sistemas do núcleo.
- [ ] Dados persistem após fechar e reabrir, quando essa persistência é prometida.
- [ ] Falhas de gravação/importação não destroem estado válido.
- [ ] Saves suportados são migrados e testados.
- [ ] A interface comunica erro, indisponibilidade e limitações.
- [ ] A funcionalidade pode ser usada sem conexão, quando declarada offline.
- [ ] Não há transmissão de dados pessoais não informada.
- [ ] Não há punição por descanso, pausa ou ausência.
- [ ] Há testes automatizados relevantes e teste manual no dispositivo-alvo.
- [ ] Desempenho permanece aceitável no hardware modesto de referência.
- [ ] Documentação diferencia implementação, teste automatizado e validação real.

## 5. Definições de métricas

Toda métrica precisa declarar:
- nome e finalidade;
- fórmula;
- origem dos dados;
- janela temporal;
- tratamento de ausência;
- limitações;
- se é dado informado, calculado ou estimado.

Não usar zero para representar dado desconhecido. Não usar taxa de conclusão como medida de valor pessoal. Não afirmar causalidade com base em correlação observada.

## 6. Processo de liberação

1. Revisar requisitos e riscos.
2. Executar testes automatizados.
3. Revisar alterações de persistência e segurança.
4. Testar fluxo principal e cenários adversos.
5. Validar em dispositivos reais compatíveis.
6. Registrar falhas conhecidas e limitações.
7. Publicar apenas com estado de verificação honesto.
8. Monitorar regressões relatadas e corrigir com prioridade proporcional.

## 7. Indicadores de saúde do projeto

Acompanhar:
- regressões abertas no núcleo;
- falhas de migração e restauração;
- defeitos de acessibilidade;
- erros recorrentes por módulo;
- tamanho e custo de dependências;
- funcionalidades sem uso ou manutenção;
- riscos sem mitigação;
- diferença entre estado documentado e comportamento real.

Não otimizar para número de funcionalidades, commits, sessões ou tempo de tela.
