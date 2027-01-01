# Vale Vivo — Documentação de identidade, governança e evolução

**Status:** documentação normativa e propostas de engenharia.  
**Versão:** 1.1 — 2027-01-01.  
**Prioridade atual:** Hub central no APK Android — [issue #16](https://github.com/MaluquinhoDev/Progama-o/issues/16).

> **Tese central:** O Vale Vivo é um mundo de desenvolvimento, no qual aprender, experimentar, construir e cuidar são expressões de um mesmo processo.

## Prioridade de desenvolvimento

O trabalho principal do próximo ciclo é criar um **lobby central no APK Android**. O aplicativo deve ser a porta de entrada única para o ecossistema, com catálogo de módulos, estado real de disponibilidade, navegação consistente e retorno ao Hub.

A prioridade foi formalizada na [issue #16 — Hub central Android](https://github.com/MaluquinhoDev/Progama-o/issues/16). O [roadmap](roadmap.md) e a [arquitetura](arquitetura.md) foram reorganizados em torno dessa entrega.

A unificação é de experiência e navegação: não significa fundir bancos de dados nem tornar os módulos dependentes uns dos outros.

## Por que este conjunto existe

O repositório reúne um laboratório educacional de programação, um mundo persistente, sistemas de RPG, práticas de aprendizagem e propostas de gestão pessoal. A expansão aumenta as possibilidades, mas também amplia riscos: perda de identidade, acoplamento, complexidade, pressão gamificada, exposição de dados pessoais e regressões nos sistemas existentes.

Esta documentação transforma os fundamentos já discutidos em regras verificáveis, decisões arquiteturais e critérios de qualidade. Ela distingue explicitamente o que é princípio, proposta, requisito e implementação comprovada.

## Documentos

1. [Carta de Identidade e Princípios](carta-de-identidade.md) — finalidade, limites, princípios e hierarquia de valores.
2. [Governança e processo de decisão](governanca.md) — classificação de mudanças, avaliação de propostas, ADRs e controle de escopo.
3. [Arquitetura conceitual e técnica](arquitetura.md) — camadas, Hub, módulos, contratos, dados, integração e reversibilidade.
4. [Privacidade e segurança](privacidade-seguranca.md) — minimização, armazenamento local, ameaças, backups e resposta a incidentes.
5. [Aprendizagem, autonomia e gamificação](aprendizagem-e-gamificacao.md) — critérios pedagógicos e proteção contra mecânicas prejudiciais.
6. [Qualidade, riscos e verificação](qualidade-e-riscos.md) — matriz de riscos, controles, testes e critérios de aceite.
7. [Roadmap de implantação](roadmap.md) — prioridades, sequência e dependências.
8. [Referências e evidências](referencias.md) — fontes técnicas, científicas e limites de interpretação.
9. [Caderno pessoal](caderno-pessoal.md) — acompanhamento opcional e exportação seletiva para análise no ChatGPT.
10. [Integração do ecossistema](integracao-ecossistema.md) — responsabilidades, dados e limites de interoperabilidade.

## Relação com a especificação existente

A [issue #15 — Sistema de gestão da vida, rotina, saúde, estudos e reflexão](https://github.com/MaluquinhoDev/Progama-o/issues/15) continua sendo a especificação funcional do Gestor Pessoal. Sua implementação funcional fica depois da casca do Hub e da navegação principal, conforme a prioridade registrada na issue #16.

## Estado de implementação

| Elemento | Situação |
|---|---|
| Mundo 2D, oficinas educacionais, RPG e salvamento local | Sistemas existentes, em evolução |
| Hub central Android | Prioridade formalizada; ainda não implementado |
| APK Android de lembretes | Implementação inicial; build biométrico mais recente falhou |
| Gestor pessoal da issue #15 | Especificação; não é implementação concluída |
| Caderno pessoal | Protótipo em caderno-pessoal.html; IndexedDB local, exportação JSON e resumo manual; sem criptografia nem envio automático |
| Protótipo web de gestão | Publicado; escopo parcial e armazenamento próprio |
| Integração entre módulos | Arquitetura documentada; sincronização automática inexistente |
| Controles transversais de privacidade e qualidade | Requisitos e verificações futuras; não presumir conformidade |

## Regra de leitura

- **Princípio:** valor que orienta decisões.
- **Requisito:** condição que uma implementação deve satisfazer.
- **Proposta:** solução recomendada, ainda sujeita a validação.
- **Implementado:** somente quando houver código correspondente e evidência de teste.
- **Verificado:** somente quando a evidência, o ambiente e o resultado estiverem registrados.

Nenhum documento substitui testes, revisão de código ou validação com usuários. A documentação deve evoluir junto com o sistema e nunca descrever como existente algo que ainda esteja apenas planejado.
