# Referências e evidências

**Status:** bibliografia de apoio; fontes não substituem validação do projeto.  
**Versão:** 1.0 — 2027-01-01.

## Como interpretar

As referências foram selecionadas para orientar governança, segurança, qualidade, aprendizagem e acessibilidade. Elas não certificam o Vale Vivo nem demonstram que uma prática específica produzirá determinado resultado neste projeto.

## Governança e documentação de decisões

- [CNCF — Principles](https://github.com/cncf/toc/blob/main/PRINCIPLES.md). Referência para governança proporcional, princípios de projeto e prevenção de danos. Aplicação: manter processo simples e centrado no projeto.
- [GitLab — Governed Change](https://handbook.gitlab.com/handbook/engineering/architecture/design-documents/governed_change/). Referência para registrar intenção, avaliar mudanças e controlar expansão de escopo. Aplicação: revisão explícita de mudanças estruturais.
- [Adobe — Open Development Template: Governance](https://github.com/adobe/open-development-template/blob/master/Governance.md). Referência para transparência, responsabilidades e decisões em projetos colaborativos.
- [NIST SSDF — PW.1.2 analysis](https://pages.nist.gov/nccoe-devsecops/appendix-c.html). Discute preservar decisões de projeto relacionadas a requisitos e riscos.

## Segurança e desenvolvimento seguro

- [NIST — Secure Software Development Framework (SSDF)](https://csrc.nist.gov/Projects/ssdf). Práticas para preparar o desenvolvimento, proteger software, produzir software seguro e responder a vulnerabilidades.
- [NIST SP 800-218 — SSDF v1.1](https://csrc.nist.gov/pubs/sp/800/218/final). Publicação base do SSDF.
- [OWASP — Secure by Design Framework](https://owasp.org/projects/secure-by-design-framework). Orientação de arquitetura e decisões de segurança desde o desenho.
- [OWASP — Secure by Design Principles](https://owasp.org/projects/secure-by-design-framework?tab=principles). Princípios como menor privilégio, isolamento, resiliência, proteção de dados e interfaces versionadas.
- [OWASP — Secure by Design Checklist](https://owasp.org/projects/secure-by-design-framework?tab=checklist). Exemplo de controles revisáveis com justificativa e evidência.

Aplicação ao Vale Vivo: modelar fluxos e limites de confiança, validar dados importados, limitar dependências e registrar evidências. A estrutura de checklist foi adaptada à escala de um projeto individual; não é uma certificação OWASP.

## Aprendizagem e motivação

- [Self-Determination Theory — portal de pesquisa](https://selfdeterminationtheory.org/). Base teórica para autonomia, competência e vínculo.
- [Meta-análise 2024 sobre gamificação e motivação intrínseca na educação](https://link.springer.com/article/10.1007/s11423-023-10337-7). Revisão de intervenções educacionais; resultados dependem do desenho e do contexto, não justificam gamificar tudo.
- [Meta-análise 2024 sobre teoria da autodeterminação em contextos educacionais](https://www.sciencedirect.com/science/article/pii/S0023969024000572). Evidência sobre suporte à autonomia e competência; usar como orientação, não como garantia de resultado.
- [Dunlosky et al. — Improving Students’ Learning With Effective Learning Techniques](https://doi.org/10.1111/j.1539-6053.2011.01037.x). Revisão de técnicas de aprendizagem, incluindo prática distribuída e testes de prática.
- [Roediger & Karpicke — Test-enhanced learning](https://doi.org/10.1111/j.1467-9280.2006.01693.x). Pesquisa sobre recuperação ativa e retenção.

Aplicação: combinar recuperação ativa, espaçamento, feedback e transferência; não inferir domínio a partir de conclusão de missão.

## Acessibilidade e qualidade

- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/). Critérios de acessibilidade para conteúdo web. Aplicação: contraste, foco, teclado, alternativas e interfaces responsivas.
- [W3C — Web Sustainability Guidelines](https://www.w3.org/TR/2026/DNOTE-web-sustainability-guidelines-20260720/). Orientações sobre sustentabilidade, governança de código aberto e continuidade.
- [MDN — IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API). Referência técnica para armazenamento estruturado no navegador.
- [MDN — Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Limites e possibilidade de remoção de armazenamento pelo navegador.

## Referências internas do projeto

- [Issue #15 — Sistema de gestão da vida, rotina, saúde, estudos e reflexão](https://github.com/MaluquinhoDev/Progama-o/issues/15).
- [Consolidação conceitual do Vale Vivo](https://github.com/MaluquinhoDev/Progama-o/issues/15#issuecomment-8285860997).
- [Plano de prevenção e redução dos riscos críticos](https://github.com/MaluquinhoDev/Progama-o/issues/15#issuecomment-8286015997).
- [README do repositório](https://github.com/MaluquinhoDev/Progama-o/blob/main/README.md).
- [Documentação da Engenharia Viva](../engenharia-viva-do-vale.md).
- [Documentação do sistema de save e backup](../sistema-de-save-e-backup.md).

## Limitações bibliográficas

1. Parte das referências científicas trata de educação formal ou intervenções específicas, não deste jogo.
2. Estudos de gamificação não autorizam concluir que qualquer recompensa melhora aprendizagem.
3. Diretrizes técnicas devem ser verificadas novamente antes de uma implementação sensível.
4. Normas e recomendações podem mudar; registrar versão e data em decisões futuras.
5. Não declarar conformidade legal, clínica ou de segurança apenas por citar uma fonte.
