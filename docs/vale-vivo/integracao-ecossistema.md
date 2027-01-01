# Integração do ecossistema Vale Vivo

**Status:** arquitetura proposta; integração ainda não implementada.  
**Escopo:** relação entre Vale Vivo — Lembretes (Android), Caderno Pessoal, Gestor Pessoal, protótipo web e mundo educacional/RPG.

## 1. Objetivo

O Vale Vivo deve funcionar como um ecossistema de módulos independentes que compartilham princípios e, mediante autorização, informações. Não deve ser um aplicativo monolítico nem exigir sincronização para que cada módulo funcione.

A vida cotidiana é a referência. Os módulos ajudam a lembrar, registrar, organizar e aprender, sem transformar toda experiência em produtividade, pontuação ou obrigação.

## 2. Responsabilidades dos módulos

| Módulo | Responsabilidade | Situação conhecida |
|---|---|---|
| Vale Vivo — Lembretes (Android) | Notificações, práticas diárias e marcações de hábitos | Implementação inicial; dados locais em SQLite |
| Caderno Pessoal | Registros contextuais de sono, energia, alimentação, movimento, humor e observações | Implementado no navegador com IndexedDB |
| Gestor Pessoal | Metas, projetos, tarefas, hábitos, rotinas, calendário, estudos, relações, ambiente, lazer e finanças | Especificação na issue #15; não confundir com implementação concluída |
| Protótipo web | Demonstração da experiência de gestão e indicadores | Publicado; armazenamento local próprio e escopo parcial |
| Mundo educacional/RPG | Exploração, desafios, aprendizagem e progressão narrativa | Em evolução; não deve controlar os registros pessoais |

Cada módulo mantém sua responsabilidade e seu armazenamento local. A existência de uma interface visual comum não implica banco de dados compartilhado.

## 3. Princípios de integração

1. **Independência:** cada módulo continua funcional sem os demais.
2. **Local-first:** o funcionamento essencial não depende de conta, servidor ou conexão.
3. **Consentimento:** exportar, importar ou compartilhar dados exige ação explícita do usuário.
4. **Minimização:** compartilhar apenas os campos necessários para a finalidade declarada.
5. **Rastreabilidade:** preservar a origem e o horário do evento.
6. **Separação semântica:** hábito marcado, tarefa concluída, experiência relatada e desafio de jogo são fatos diferentes.
7. **Sem punição:** ausência de registro não significa falha; descanso não reduz progresso.
8. **Portabilidade:** backups e exportações devem usar formatos documentados e versionados.
9. **Privacidade por padrão:** dados sensíveis não devem ser publicados no repositório ou enviados automaticamente.

## 4. Arquitetura lógica pretendida

A arquitetura futura pode adotar uma camada de interoperabilidade baseada em eventos e formatos versionados. Essa camada não precisa substituir os bancos locais nem centralizar todos os dados.

Fluxo conceitual:

- O usuário realiza uma ação na vida cotidiana.
- Um módulo registra o evento no seu armazenamento local.
- O usuário decide se deseja exportar ou compartilhar uma parte desse registro.
- A camada de integração valida o formato, identifica a origem e preserva o horário original.
- O módulo destinatário importa apenas os dados autorizados e compatíveis.
- A visão consolidada relaciona informações sem apagar seu contexto original.

**Este fluxo é uma proposta arquitetural. Não existe, neste momento, sincronização automática entre Android, Caderno Pessoal, protótipo web, Gestor Pessoal e RPG.**

## 5. Modelo conceitual de evento

Exemplo ilustrativo de um evento não sensível:

```json
{
  "schemaVersion": 1,
  "id": "identificador-unico",
  "type": "rest.completed",
  "source": "android.reminders",
  "occurredAt": "2027-01-01T18:30:00-03:00",
  "data": {
    "activity": "repouso",
    "description": "Fechar os olhos e deixar o tempo passar."
  },
  "privacy": "private"
}
```

O exemplo não representa um formato já implementado. Antes de adotá-lo, será necessário definir catálogo de eventos, validação, identificadores, política de atualização, deduplicação, migrações e tratamento de fusos horários.

Campos conceituais:

- `schemaVersion`: versão do formato.
- `id`: identificador estável do evento.
- `type`: tipo semântico do acontecimento.
- `source`: módulo que produziu o registro.
- `occurredAt`: momento em que ocorreu, com fuso explícito.
- `data`: conteúdo específico do evento.
- `privacy`: classificação e regras de compartilhamento.

O horário do acontecimento deve ser distinguido do horário em que o evento foi importado. Importações repetidas devem ser detectáveis para evitar duplicação.

## 6. Armazenamentos atuais e limites

| Área | Armazenamento conhecido | Consequência |
|---|---|---|
| Hábitos Android | SQLite privado do app | Não aparece automaticamente no navegador |
| Pausa biométrica | Preferências privadas com conteúdo cifrado via Android Keystore/AES-GCM, conforme código enviado | Registro separado do histórico SQLite; build e teste físico ainda precisam ser confirmados |
| Caderno Pessoal | IndexedDB | Não sincroniza automaticamente com Android |
| Protótipo web | localStorage | Independente do Caderno e dos demais módulos |
| RPG | Armazenamento local do navegador, com salvamento e versões próprios | Não deve receber dados pessoais automaticamente |

Os armazenamentos locais têm ciclos de vida distintos. Desinstalar o aplicativo, limpar dados do navegador, trocar de dispositivo ou perder o perfil pode causar perda de dados. Backups externos e exportações controladas são necessários para portabilidade.

## 7. Registro biométrico de descanso

A autenticação biométrica deve ser entendida como autorização para usar uma chave criptográfica protegida pelo Android Keystore. A digital não é armazenada no repositório e não deve ser exportada.

O código proposto para a pausa usa AES-GCM e guarda o conteúdo cifrado localmente. Na implementação descrita, esse conteúdo fica em armazenamento separado do banco SQLite de hábitos. Portanto:

- não presumir que a pausa aparece no resumo semanal de hábitos;
- não presumir que o Caderno Pessoal ou o Gestor Pessoal conseguem lê-la;
- não copiar conteúdo descriptografado para outros módulos sem ação autorizada;
- validar build, compatibilidade Android, autenticação, gravação, leitura e comportamento após alteração de biometria antes de considerar o recurso concluído.

A biometria protege o acesso à chave no dispositivo; não substitui backup seguro nem resolve, sozinha, todos os riscos de privacidade.

## 8. Relação com o mundo educacional/RPG

O RPG pode representar aprendizagens e projetos, mas não deve avaliar moralmente a vida do usuário.

Exemplos de relações legítimas:

- estudar programação pode inspirar um desafio de programação;
- construir um projeto real pode se relacionar a uma construção no mundo;
- uma pausa pode ser reconhecida como parte de uma jornada equilibrada;
- uma reflexão pode inspirar conteúdo narrativo, somente quando o usuário decidir compartilhar.

Não são relações legítimas:

- penalizar o jogador por não registrar hábitos;
- remover progresso por descansar;
- tratar ausência de dados como falha;
- inferir saúde, humor ou desempenho a partir de uma marcação isolada;
- converter todo dado pessoal em pontos, ranking ou recompensa.

O jogo deve permanecer uma experiência de aprendizagem e exploração, não um mecanismo de vigilância ou coerção.

## 9. Riscos e decisões ainda pendentes

- **Fragmentação de dados:** vários bancos locais exigem exportação/importação bem definida.
- **Duplicação:** importações repetidas podem criar registros duplicados sem identificadores e regras de deduplicação.
- **Conflitos:** edições em dispositivos diferentes exigem política explícita de resolução.
- **Privacidade:** dados sensíveis podem ser expostos em backups, logs, clipboard ou exportações.
- **Perda de chave:** a proteção via Keystore pode tornar dados cifrados irrecuperáveis após invalidação ou perda do dispositivo.
- **Falsa consolidação:** indicadores podem misturar fatos distintos e produzir conclusões incorretas.
- **Escopo:** tentar integrar todos os módulos antes de estabilizá-los aumenta complexidade e risco.

Decisões necessárias antes da implementação: catálogo inicial de eventos; esquema versionado; formato de backup; regras de importação e deduplicação; política de conflitos; permissões por categoria; tratamento de dados cifrados; estratégia de migração e testes de recuperação.

## 10. Etapas recomendadas de evolução

1. Estabilizar cada módulo e documentar seus dados, limites e backups.
2. Validar o recurso biométrico no build e em aparelho físico.
3. Definir um esquema de eventos pequeno, com poucos tipos realmente necessários.
4. Implementar exportação/importação manual e validada antes de qualquer sincronização automática.
5. Adicionar testes de versão, duplicação, corrupção, restauração e privacidade.
6. Só então avaliar uma visão consolidada opcional.
7. Integrar o RPG apenas por relações de aprendizagem e conteúdo que o usuário autorizar.

## 11. Critério de sucesso

A integração será bem-sucedida quando os módulos conseguirem trocar informações úteis sem perder a origem, o significado, a privacidade e a autonomia dos registros — e quando cada módulo continuar funcionando mesmo que os demais estejam indisponíveis.

## Referências internas

- [Gestor pessoal — issue #15](https://github.com/MaluquinhoDev/Progama-o/issues/15)
- [Documentação do Vale Vivo](README.md)
- [Protótipo web](../../prototipo-vale-vivo.html)
- [Caderno Pessoal](../../caderno-pessoal.html)
- [Código Android](../../android-lembretes/)
