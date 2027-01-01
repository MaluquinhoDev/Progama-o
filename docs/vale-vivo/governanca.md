# Governança e processo de decisão do Vale Vivo

**Status:** processo proposto para adoção.  
**Versão:** 1.0 — 2027-01-01.

## 1. Objetivo

A governança evita expansão sem direção, decisões contraditórias e custos invisíveis. Deve ser leve: registrar decisões importantes, não burocratizar cada ajuste visual ou correção pequena.

## 2. Classes de funcionalidade

| Classe | Definição | Regra |
|---|---|---|
| Núcleo | Essencial à identidade educacional e ao funcionamento do mundo | Proteção máxima contra regressões |
| Complementar | Amplia uma experiência sem alterar o propósito central | Integração opcional e custo justificado |
| Independente | Ferramenta útil sem depender do jogo (ex.: gestão pessoal) | Fronteira técnica e funcional própria |
| Experimental | Hipótese ainda não validada | Isolamento, sinalização e possibilidade de remoção |
| Infraestrutura | Persistência, acessibilidade, testes, desempenho e segurança | Pode servir a vários módulos, sem impor dependências desnecessárias |

A classificação deve constar na issue ou no documento de desenho.

## 3. Fluxo de decisão

1. **Problema:** descrever a necessidade observada, sem começar pela solução.
2. **Evidência:** indicar observações, testes, pesquisa ou hipótese explicitamente marcada.
3. **Encaixe:** relacionar a proposta à Carta de Identidade.
4. **Alternativas:** comparar manter como está, corrigir, integrar, separar ou não construir.
5. **Impacto:** estimar riscos, manutenção, desempenho, acessibilidade e privacidade.
6. **Desenho:** definir fronteiras, dados, estados, contratos e migrações.
7. **Verificação:** estabelecer testes e critérios de aceite antes de implementar.
8. **Decisão:** aprovar, rejeitar, adiar ou executar experimento limitado.
9. **Revisão:** comparar resultado observado com benefício esperado.

Não é obrigatório criar documento longo para mudança pequena. Para alteração estrutural, registrar decisão antes do código.

## 4. Matriz de avaliação

Avaliar cada dimensão como **Atende**, **Parcial**, **Não atende** ou **Não se aplica**, sempre com justificativa:

- Identidade: contribui para descoberta, aprendizagem, construção, cuidado ou evolução?
- Utilidade: resolve um problema real ou apenas adiciona complexidade?
- Autonomia: pode ser ignorada, pausada e configurada?
- Segurança e privacidade: quais dados e superfícies de ataque são introduzidos?
- Integração: depende de módulos existentes? Pode funcionar isoladamente?
- Sustentabilidade: cabe no orçamento de manutenção e nos dispositivos-alvo?
- Verificabilidade: há testes e evidências para confirmar o comportamento?

**Bloqueios:** risco crítico sem mitigação, perda de dados sem recuperação, punição por ausência, coleta desnecessária de dados sensíveis ou quebra não planejada de saves impedem aprovação.

## 5. Registros de decisão (ADR)

Criar um ADR para decisões com impacto duradouro: arquitetura, persistência, dependências, contratos, segurança, migrações ou alteração de identidade.

Modelo:

```md
# ADR-NNN: Título
- Estado: proposto | aceito | rejeitado | substituído
- Data:
- Contexto e problema:
- Restrições:
- Alternativas consideradas:
- Decisão:
- Consequências positivas:
- Consequências negativas e riscos:
- Plano de migração/reversão:
- Evidências e referências:
```

ADRs aceitos não devem ser apagados quando superados; marcar como substituídos e apontar o novo registro.

## 6. Mudanças e revisão

- Correções pequenas podem seguir diretamente para implementação com testes proporcionais.
- Mudanças em persistência, autenticação, dados pessoais, integração entre módulos ou fluxo central exigem revisão explícita.
- Mudanças que alteram o significado de progresso, recompensas, descanso ou saúde exigem revisão de produto e dos riscos humanos.
- Alterações incompatíveis devem documentar migração, backup e comportamento em falha.
- Uma implementação não pode ser considerada concluída apenas porque o commit foi criado.

## 7. Política de escopo

Antes de adicionar um módulo, considerar:
- reutilizar um sistema existente;
- criar uma extensão desacoplada;
- oferecer link ou integração externa em vez de duplicar conteúdo;
- manter como experimento;
- rejeitar por falta de benefício.

A expansão deve ocorrer em fatias pequenas. Cada fatia precisa ter um resultado utilizável, testes e documentação atualizada.

## 8. Transparência de estado

Issues e documentação devem distinguir:
- ideia;
- pesquisa;
- especificação;
- em desenvolvimento;
- implementado;
- testado;
- validado em dispositivo;
- descontinuado.

Não usar “concluído” para trabalho que só foi documentado. Registrar limitações conhecidas e testes ainda não executados.

## 9. Revisão periódica

Revisar a governança após mudanças estruturais e em revisões de marco. A revisão deve identificar princípios contraditos, funcionalidades sem uso, dependências abandonadas, riscos novos e documentação divergente do código.
