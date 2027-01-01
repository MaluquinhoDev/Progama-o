# Arquitetura conceitual e técnica do Vale Vivo

**Status:** arquitetura de referência proposta; não descreve integralmente a implementação atual.  
**Versão:** 1.0 — 2027-01-01.

## 1. Diagnóstico arquitetural

O repositório já possui um jogo em JavaScript nativo/Canvas, sistemas de campanha e RPG, persistência local com formatos de save versionados e documentação específica de Engenharia Viva e backup. A issue #15 propõe uma aplicação de gestão pessoal offline, com IndexedDB, exportação JSON e integração opcional com o RPG.

O risco principal é transformar essa expansão em um monólito: tarefas, hábitos, saúde, estudos, mundo e RPG compartilhando estado interno sem contratos. A solução é separar responsabilidades e integrar apenas por eventos explícitos.

## 2. Camadas conceituais

1. **Mundo:** mapa, entidades, ambiente, construções, recursos e narrativa.
2. **Conhecimento:** conteúdo, oficinas, exercícios, revisão, tentativas e evidências de aprendizagem.
3. **Vida:** planejamento, compromissos, hábitos, registros pessoais e reflexão.
4. **Memória e evolução:** histórico, saves, versões, conquistas e relatórios.

Essas camadas são conceitos de domínio, não exigência de quatro aplicações ou quatro bancos. A implementação deve permanecer simples.

## 3. Fronteiras dos módulos

| Módulo | Responsabilidade | Não deve controlar |
|---|---|---|
| Mundo/RPG | Simulação, narrativa, inventário e progressão lúdica | Registros pessoais e decisões da vida real |
| Aprendizagem | Exercícios, feedback, revisão e evidências | Saúde, autoestima ou valor pessoal |
| Gestão pessoal | Metas, tarefas, rotinas, calendário e registros opcionais | Campanha principal e acesso ao conteúdo do jogo |
| Persistência | Salvar, validar, migrar, exportar e restaurar | Regras de domínio de cada módulo |
| Ponte de integração | Traduzir eventos permitidos entre módulos | Dados pessoais detalhados ou dependência circular |

## 4. Integração orientada a eventos

A ponte com o RPG deve receber eventos mínimos, versionados e sem dados sensíveis. Exemplos conceituais:

- `learning.concept_applied`
- `world.structure_restored`
- `project.milestone_reached`

Não enviar para o jogo: humor, sono, alimentação, saúde, finanças, diário ou conteúdo de reflexão.

Contrato recomendado:

```json
{
  "eventVersion": 1,
  "eventId": "identificador-unico",
  "type": "learning.concept_applied",
  "occurredAt": "2027-01-01T12:00:00Z",
  "source": "learning",
  "payload": {
    "conceptId": "variaveis-basicas",
    "evidence": "challenge-completed"
  }
}
```

O exemplo é ilustrativo. IDs reais, validação, política de retenção e compatibilidade precisam ser definidos na implementação. Eventos devem ser idempotentes: processar o mesmo evento repetido não pode duplicar recompensa ou progresso.

## 5. Persistência e propriedade dos dados

A issue #15 propõe:
- IndexedDB para dados estruturados;
- localStorage apenas para preferências pequenas;
- backup e restauração JSON validados;
- migrações versionadas;
- operação offline;
- exportação e exclusão.

Diretrizes:
- cada módulo é dono de seu modelo de dados;
- evitar múltiplas fontes de verdade para o mesmo registro;
- definir identificadores estáveis e datas com fuso explícito;
- validar entrada, versão e integridade antes de restaurar backup;
- nunca substituir o save atual antes de validar o arquivo importado;
- manter backup anterior ou mecanismo de recuperação para operações destrutivas;
- testar migrações com fixtures de todas as versões suportadas;
- documentar limites do armazenamento do navegador e risco de limpeza de dados do site.

## 6. Migrações e compatibilidade

Cada conjunto de dados deve ter versão explícita. Uma migração:
1. lê uma versão conhecida;
2. valida estrutura e invariantes;
3. transforma para a versão seguinte;
4. grava em transação ou estratégia recuperável;
5. verifica o resultado;
6. preserva cópia anterior até confirmação.

Migrações devem ser determinísticas e testadas. Não presumir que uma mudança de campo é segura apenas por ser pequena.

## 7. Estratégia de implantação

Não criar infraestrutura remota para resolver um problema que o armazenamento local atende. Começar com módulos nativos e isolados. Adicionar bibliotecas apenas quando benefício, tamanho, manutenção, licença e superfície de risco estiverem justificados.

Compatibilidade deve considerar Android e desktop modestos: evitar processamento contínuo desnecessário, dependências pesadas e animações que prejudiquem desempenho.

## 8. Falhas e degradação

- Se a ponte do RPG falhar, o gestor continua funcionando.
- Se o gestor não estiver disponível, o jogo continua funcionando.
- Se a importação falhar, o save atual permanece intacto.
- Se uma métrica não puder ser calculada, mostrar “indisponível”, não inventar zero.
- Se um módulo experimental for removido, dados de outros módulos não podem ser corrompidos.
- Se um evento for desconhecido, ignorar com segurança e registrar diagnóstico sem conteúdo pessoal.

## 9. Reversibilidade

Toda integração deve ter:
- contrato e versão;
- caminho de desativação;
- política para dados já gravados;
- comportamento em ausência do módulo;
- teste de compatibilidade;
- procedimento de rollback.

A arquitetura final deve ser escolhida por evidência do código e testes, não por preferência abstrata por padrões complexos.
