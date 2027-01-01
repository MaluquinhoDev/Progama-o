# Vale Vivo — Documentação de identidade, governança e evolução

**Status:** documentação normativa e propostas de engenharia.  
**Versão:** 1.0 — 2027-01-01.  
**Escopo:** orientar decisões futuras; não comprova implementação dos controles descritos.

> **Tese central:** O Vale Vivo é um mundo de desenvolvimento, no qual aprender, experimentar, construir e cuidar são expressões de um mesmo processo.

## Por que este conjunto existe

O repositório já reúne um laboratório educacional de programação, um mundo persistente, sistemas de RPG, práticas de aprendizagem e propostas de gestão pessoal. A expansão aumenta as possibilidades, mas também amplia riscos: perda de identidade, acoplamento, complexidade, pressão gamificada, exposição de dados pessoais e regressões nos sistemas existentes.

Esta documentação transforma os fundamentos já discutidos em regras verificáveis, decisões arquiteturais e critérios de qualidade. Ela distingue explicitamente o que é princípio, proposta, requisito e implementação comprovada.

## Documentos

1. [Carta de Identidade e Princípios](carta-de-identidade.md) — finalidade, limites, princípios e hierarquia de valores.
2. [Governança e processo de decisão](governanca.md) — classificação de mudanças, avaliação de propostas, ADRs e controle de escopo.
3. [Arquitetura conceitual e técnica](arquitetura.md) — camadas, módulos, contratos, dados, integração e reversibilidade.
4. [Privacidade e segurança](privacidade-seguranca.md) — minimização, armazenamento local, ameaças, backups e resposta a incidentes.
5. [Aprendizagem, autonomia e gamificação](aprendizagem-e-gamificacao.md) — critérios pedagógicos e proteção contra mecânicas prejudiciais.
6. [Qualidade, riscos e verificação](qualidade-e-riscos.md) — matriz de riscos, controles, testes e critérios de aceite.
7. [Roadmap de implantação documental e técnica](roadmap.md) — sequência incremental e dependências.
8. [Referências e evidências](referencias.md) — fontes técnicas, científicas e limites de interpretação.
9. [Caderno pessoal](caderno-pessoal.md) — acompanhamento opcional e exportação seletiva para análise no ChatGPT.

## Relação com a especificação existente

A [issue #15 — Sistema de gestão da vida, rotina, saúde, estudos e reflexão](https://github.com/MaluquinhoDev/Progama-o/issues/15) continua sendo a especificação funcional de referência para esse sistema. Os documentos desta pasta estabelecem as regras transversais que devem orientar a issue e futuras implementações.

A consolidação conceitual e o plano de riscos já registrados nos comentários da issue permanecem como histórico:
- [Unidade conceitual do Vale Vivo](https://github.com/MaluquinhoDev/Progama-o/issues/15#issuecomment-8285860997)
- [Plano de prevenção e redução dos riscos críticos](https://github.com/MaluquinhoDev/Progama-o/issues/15#issuecomment-8286015997)

## Estado de implementação

| Elemento | Situação documental |
|---|---|
| Mundo 2D, oficinas educacionais, RPG e salvamento local | Descritos no README do projeto como sistemas existentes |
| Sistema de gestão pessoal da issue #15 | Especificação; o caderno pessoal tem um protótipo independente, não é o sistema completo |
| Carta, governança, arquitetura transversal e critérios deste conjunto | Formalizados aqui; ainda precisam ser aplicados ao código |
| Caderno pessoal (sono, alimentação, saciedade, energia, humor e reflexão) | Protótipo em caderno-pessoal.html; IndexedDB local, exportação JSON e resumo manual para ChatGPT; sem criptografia nem envio automático |
| Controles de privacidade, segurança e qualidade aqui propostos | Requisitos e verificações futuras; não presumir conformidade |

## Regra de leitura

- **Princípio:** valor que orienta decisões.
- **Requisito:** condição que uma implementação deve satisfazer.
- **Proposta:** solução recomendada, ainda sujeita a validação.
- **Implementado:** somente quando houver código correspondente e evidência de teste.
- **Verificado:** somente quando a evidência, o ambiente e o resultado estiverem registrados.

Nenhum documento substitui testes, revisão de código ou validação com usuários. A documentação deve evoluir junto com o sistema e nunca descrever como existente algo que ainda esteja apenas planejado.
