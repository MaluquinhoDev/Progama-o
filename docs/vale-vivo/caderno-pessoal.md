# Caderno pessoal — acompanhamento e análise assistida

**Status:** protótipo funcional inicial; não é um sistema clínico nem uma implementação completa da issue #15.  
**Interface:** [caderno-pessoal.html](../../caderno-pessoal.html).

## Finalidade

O caderno permite registrar acontecimentos do cotidiano e usar o ChatGPT como apoio de organização e interpretação. O usuário registra; o software preserva e organiza; o ChatGPT analisa apenas o conteúdo que o usuário decide compartilhar.

## Campos do protótipo

- Data.
- Duração aproximada do sono e qualidade percebida do descanso.
- Energia percebida.
- Fome/saciedade.
- Relato livre de alimentação e doces, sem contagem calórica obrigatória.
- Movimento/atividade.
- Humor.
- Contexto e sensação posterior.

Os campos são opcionais, exceto a data. Não preencher um campo não significa falha. O protótipo não define metas alimentares, não classifica alimentos como bons ou ruins, não calcula calorias e não gera diagnósticos.

## Fluxo com ChatGPT

1. Os registros são salvos no IndexedDB do navegador.
2. O usuário escolhe “Copiar resumo para análise” ou baixa um TXT.
3. O resumo reúne os registros dos últimos sete dias e inclui instruções para separar observações de hipóteses.
4. O usuário revisa e cola o conteúdo na conversa.
5. A análise deve considerar ausência de registro como dado ausente, não como zero, e não inferir causalidade ou diagnóstico.

Não há integração automática, API, chave, conta, telemetria ou envio de registros para o ChatGPT. A transferência é manual e controlada pelo usuário.

## Dados e privacidade

- Os registros não são incluídos no código-fonte, commits, issues ou GitHub Actions.
- O repositório publica apenas o código da aplicação. Os dados ficam no armazenamento local do navegador.
- O IndexedDB não é criptografado por este protótipo. Scripts executados na mesma origem e pessoas com acesso ao perfil do navegador podem representar risco.
- Limpar dados do site, trocar de navegador ou dispositivo pode causar perda dos registros.
- O backup JSON contém dados pessoais em texto legível; deve ser guardado em local protegido.
- A importação valida versão, formato, quantidade e campos antes de substituir os dados existentes.
- O usuário pode exportar ou apagar os registros.

**Importante:** “local” não significa “criptografado” nem garante segurança em dispositivo compartilhado. A página é hospedada no GitHub Pages, mas não envia os registros ao repositório.

## Arquitetura e limites

- HTML, CSS e JavaScript nativos, sem dependências externas.
- IndexedDB, banco vale-vivo-private-journal, esquema inicial versão 1.
- Histórico por data, edição e exclusão individual.
- Resumo descritivo dos últimos sete dias e média simples apenas dos valores de sono informados.
- Backup e restauração JSON.
- Protótipo ainda não inclui autenticação local, criptografia, sincronização, migrações IndexedDB além da versão inicial, gráficos avançados, lembretes ou integração automática com Health Connect/Apple Health.
- A aplicação não substitui avaliação médica, nutricional ou psicológica.

## Fundamento e limites da evidência

Revisões sistemáticas sugerem que autorregistro e feedback podem apoiar mudanças comportamentais, mas os efeitos observados são modestos e heterogêneos. Revisões recentes também alertam que rastreamento alimentar pode prejudicar a relação com a alimentação em algumas pessoas. Por isso, o projeto prioriza contexto, sinais percebidos e controle do usuário, não vigilância alimentar.

Referências:
- [Revisão sistemática e meta-análise sobre autorregistro e feedback alimentar](https://pubmed.ncbi.nlm.nih.gov/29529158/).
- [Revisão sobre tecnologias de acompanhamento e atitudes alimentares](https://pubmed.ncbi.nlm.nih.gov/40667816/).
- [OWASP — HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html).
- [OWASP — Protect Data Everywhere](https://devguide.owasp.org/en/04-design/02-web-app-checklist/08-protect-data/).

## Critério de evolução

Antes de ampliar o módulo, verificar a experiência real no Android e desktop, validar recuperação de backups, avaliar acessibilidade e revisar o modelo de ameaça. Não marcar a Fase 2 da issue #15 como concluída com base neste protótipo isolado.
