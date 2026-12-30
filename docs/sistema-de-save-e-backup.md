# Sistema de salvamento, backup e recuperação — A Fronteira das Linguagens

> **Status:** primeira implementação integrada ao jogo. O código foi enviado para a branch `main`; a execução real nos navegadores ainda precisa ser validada manualmente.

## 1. Problema encontrado no projeto

A versão anterior já tinha um sistema funcional de salvamento versionado:

- chave localStorage: `fronteira-linguagens-save-v1`;
- schema do jogo: 4, com leitura compatível dos schemas 1 a 4;
- gravação automática com intervalo mínimo de aproximadamente 1,8 segundo, além de gravações forçadas em eventos importantes;
- serialização dos módulos internos;
- reconstrução do mundo e das extensões no carregamento.

Isso evita perder o progresso ao fechar e reabrir a página normalmente. Porém, havia uma única cópia principal, no armazenamento do perfil do navegador. Limpar os dados do site, apagar o perfil, usar outro navegador/dispositivo ou sofrer corrupção podia eliminar o progresso. O botão NOVO JOGO também removia essa única cópia.

## 2. Comparação com jogos instalados

| Jogo | Modelo de armazenamento | Proteção/portabilidade | O que ensina ao projeto |
|---|---|---|---|
| Minecraft Java | Cada mundo é uma pasta local com dados distribuídos em arquivos e diretórios | O jogo oferece criação de backup ZIP; a cópia pode ser transferida para outro computador | Mundo como unidade independente e backup exportável |
| Stardew Valley | Saves em arquivos XML, organizados por pasta/slot e separados da instalação do jogo | Os arquivos podem sobreviver à reinstalação do jogo e ser copiados entre instalações compatíveis | Separar dados do progresso da versão executável e manter formato identificável |
| A Fronteira (web) | Armazenamento isolado pela origem do site no perfil do navegador | Autosave local, cópia redundante IndexedDB e arquivo JSON que o jogador pode guardar fora do navegador | Combinar conveniência automática de jogo web com backup portátil explícito |

Minecraft documenta um fluxo de backup por mundo em arquivo ZIP datado e uma pasta de backups que pode ser aberta pelo jogo. Stardew Valley documenta saves XML separados do jogo e organizados em diretórios. São aplicações instaladas e têm acesso ao sistema de arquivos por meio do próprio jogo; um site executado em navegador não recebe esse mesmo acesso irrestrito.

## 3. Limite técnico importante: site não é jogo nativo

O jogo é publicado como site HTTPS. Por segurança, o navegador não permite que uma página grave silenciosamente em qualquer pasta do computador.

Há três mecanismos diferentes:

1. **localStorage:** simples e amplamente compatível, mas síncrono e adequado a dados pequenos. É mantido pelo navegador por origem.
2. **IndexedDB:** banco local assíncrono, transacional e apropriado para objetos estruturados. Também pertence à origem e ao perfil do navegador; não é uma pasta de arquivos visível ao usuário.
3. **File System Access API:** permite trabalhar com arquivos/pastas escolhidos pelo usuário em navegadores compatíveis, mediante seleção e permissão. Não é uma solução universal e não deve ser presumida em todos os navegadores.

Por isso, o projeto não promete gravação invisível em `Documentos` ou em uma pasta arbitrária. A solução implementada grava automaticamente no armazenamento do navegador e disponibiliza exportação/importação de um arquivo JSON. Esse arquivo pode ser guardado em qualquer pasta, pendrive ou serviço de backup escolhido pelo usuário.

## 4. Arquitetura implementada

### Camada A — save principal legado

O formato original foi preservado:

- chave: `fronteira-linguagens-save-v1`;
- schema 4;
- leitura de schemas 1, 2, 3 e 4;
- posição, direção, mapa, objetos, inventário, missões, flags narrativas, tempo do mundo, oficinas, conceitos e extensões.

A preservação evita uma migração destrutiva e mantém a compatibilidade com os saves existentes.

### Camada B — espelho automático em IndexedDB

Novo arquivo: `assets/js/save-manager.js`.

- banco: `fronteira-linguagens-backups`;
- object store: `snapshots`;
- chave `latest`: cópia mais recente;
- chave `previous`: cópia anterior;
- espelhamento assíncrono após cada gravação do save principal;
- fila de gravação para manter a ordem dos backups;
- cópia serializada no momento da solicitação, evitando que alterações posteriores do mundo modifiquem uma fotografia ainda pendente;
- validação de mapa, posição e objetos antes de aceitar um save importado ou restaurar um backup.

A gravação principal em localStorage continua sendo imediata e compatível com o carregamento atual. O espelho IndexedDB é redundância, não substituição do save principal.

### Camada C — persistência solicitada ao navegador

O módulo chama `navigator.storage.persist()` quando disponível. O navegador decide se concede a persistência. Uma resposta positiva reduz o risco de despejo automático por pressão de armazenamento, mas não impede que o usuário apague os dados do site, que o perfil seja perdido ou que o disco falhe.

### Camada D — backup portátil

O painel **PROTEÇÃO DOS DADOS** oferece:

- **Exportar arquivo:** gera um JSON com identificador de formato, versão, data de exportação e save completo.
- **Importar arquivo:** aceita o formato exportado e saves legados compatíveis; valida a estrutura antes de substituir o progresso; depois recarrega o jogo.
- **Recuperar backup:** restaura a cópia `latest` do IndexedDB e recarrega o jogo. Se a cópia principal estiver ausente, tenta `previous`.

O arquivo exportado é a única das três camadas que o jogador pode guardar diretamente fora do perfil do navegador sem depender do armazenamento interno do site.

### Camada E — novo jogo

O comando NOVO JOGO apaga o save principal e as duas cópias locais do IndexedDB, após confirmação. O arquivo JSON que já foi exportado para fora do navegador não é apagado.

## 5. Fluxo de dados

```text
Evento do jogo
    |
    v
saveGame() — formato legado schema 4
    |
    +----> localStorage (gravação principal)
    |
    +----> DurableSave.mirror()
                 |
                 v
             IndexedDB
             latest + previous

Exportar: localStorage -> JSON baixável
Importar: JSON -> validação -> localStorage + IndexedDB -> recarregar
Recuperar: IndexedDB -> validação -> localStorage -> recarregar
```

## 6. Riscos restantes e garantias reais

| Situação | Resultado esperado | Limite |
|---|---|---|
| Fechar e abrir o mesmo site no mesmo perfil | Recuperação pelo localStorage | Depende de os dados do site permanecerem |
| Falha/corrupção do save principal | Recuperação pela cópia IndexedDB | Só existe cópia IndexedDB depois que um espelhamento foi concluído |
| Save principal ausente | Botão de recuperação busca IndexedDB | Não restaura automaticamente antes do carregamento inicial |
| Limpeza dos dados do site | Arquivo exportado permanece fora do navegador | localStorage e IndexedDB podem ser apagados juntos |
| Outro navegador ou computador | Importar o JSON exportado | O IndexedDB não sincroniza entre dispositivos |
| Falha física do disco/perfil | Arquivo exportado em outro local pode sobreviver | Cópias no mesmo disco não são backup externo |
| Arquivo incompatível ou corrompido | Validação recusa a importação | Validação estrutural não é prova matemática de integridade |

**Não existe garantia de perda zero.** A estratégia correta é redundância em locais diferentes: autosave, backup local independente e cópia exportada fora do navegador.

## 7. Decisões de engenharia

- Manter JavaScript vanilla, sem biblioteca externa ou servidor pago.
- Não converter o save principal para IndexedDB nesta etapa, pois o carregamento do jogo é síncrono e já depende do formato legado.
- Não usar `localStorage` para grandes bases de dados; ele permanece apenas como compatibilidade e estado principal compacto.
- Não adicionar sincronização em nuvem: exigiria serviço, autenticação, política de conflito e custo operacional.
- Não escrever automaticamente em caminhos arbitrários do computador.
- Manter os backups pequenos: o jogo salva estado lógico do mundo, não assets gráficos.
- Não tratar a simples existência de IndexedDB como prova de que a gravação foi concluída; erros de backup são exibidos no estado do painel.

## 8. Critérios de teste manual

1. Criar progresso, fechar e reabrir o site no mesmo perfil.
2. Aguardar a confirmação do backup local e verificar o botão de recuperação.
3. Exportar JSON, iniciar um jogo novo e importar o arquivo.
4. Restaurar a cópia IndexedDB depois de remover apenas a chave localStorage via ferramentas de desenvolvimento.
5. Testar arquivo JSON inválido e confirmar que o save atual não é substituído.
6. Testar em Firefox e em um navegador Chromium, verificando diferenças de permissão e disponibilidade.
7. Confirmar que NOVO JOGO apaga localStorage, `latest` e `previous`.
8. Atualizar o jogo e confirmar que saves schema 1–4 continuam sendo lidos.

Os testes automatizados já existentes no painel F3 foram ampliados para verificar a presença do gerenciador e a disponibilidade de IndexedDB. Eles não substituem os testes de recuperação entre sessões nem a validação em navegadores reais.

## 9. Referências técnicas e comparação

- MDN — IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- MDN — características e transações do IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology
- MDN — File System API e permissões explícitas: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API
- MDN — Web Storage API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- web.dev — Storage for the web: https://web.dev/articles/storage-for-the-web
- Minecraft Help — backup de mundos Java: https://help.minecraft.net/hc/en-us/articles/40340122067085
- Minecraft Help — localizar e transferir backups: https://help.minecraft.net/hc/en-us/articles/4409159214605-Mods-for-Minecraft-Java-Edition
- Stardew Valley Wiki — formato e localização dos saves: https://stardewvalleywiki.com/Saves

## 10. Estado desta entrega

**Implementado no código:** espelhamento automático IndexedDB, duas cópias locais rotativas, solicitação de persistência, exportação JSON, importação validada, restauração manual e limpeza no NOVO JOGO.

**Ainda não comprovado por teste de navegador nesta entrega:** restauração após encerramento forçado, limpeza de dados, alternância de navegador e comportamento específico de cada implementação de IndexedDB. O status de código enviado ao GitHub não equivale a teste funcional concluído.
