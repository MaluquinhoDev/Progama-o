# Vale Vivo — Lembretes Android

Aplicativo Android nativo e independente para lembretes e acompanhamento leve de práticas diárias. Complementa o Vale Vivo e o Caderno pessoal; não substitui nem altera os dados desses módulos.

## Práticas diárias iniciais
1. **Começar com intenção:** pausar antes do consumo automático de feeds e escolher uma prioridade possível.
2. **Alimentação com atenção:** perceber fome e saciedade sem contagem de calorias, restrições ou julgamento.
3. **Água e movimento:** lembrar da hidratação e incluir movimento confortável, mesmo breve.
4. **Estudo focado:** escolher um assunto e realizar um bloco possível de estudo, com atenção especial à programação.
5. **Atenção e reflexão:** registrar uma prática de atenção; “Som de uma Mão”, do LeveMente, é uma referência já utilizada pelo usuário.
6. **Desacelerar para descansar:** reduzir estímulos e preparar o encerramento do dia, sem impor uma duração ideal de sono.

Esses itens são pontos de partida, não diagnóstico nem prescrição. O app não transforma dias sem marcação em falha.

## Dados e privacidade
- Marcações diárias gravadas em SQLite privado no armazenamento interno do aplicativo.
- Registro pontual de pausa protegido por AES-GCM, com chave mantida no Android Keystore e autenticação biométrica forte para autorizar a criptografia.
- A digital não é armazenada nem enviada. O registro protegido permanece local; esta primeira versão guarda apenas o registro de pausa mais recente.
- Nenhum registro pessoal é enviado ao GitHub, a servidores ou à internet. O GitHub recebe somente o código-fonte genérico.
- O resumo dos últimos sete dias só é copiado para a área de transferência após ação explícita do usuário.
- Desinstalar ou limpar os dados do aplicativo remove os dados locais. A chave criptográfica é vinculada ao aparelho e à biometria cadastrada; não há recuperação em outro aparelho. Alterações na biometria podem invalidar a chave.
- O código público contém apenas a estrutura e os nomes genéricos das práticas, nunca os registros diários.

## Lembretes
- Horários configuráveis para começo do dia, alimentação, água/movimento, estudo, atenção e desaceleração.
- Horário de silêncio configurável (padrão: 22h–7h).
- Ações na notificação: concluir ou adiar por 30 minutos.
- Reagendamento diário e restauração após reinicialização do aparelho.
- Notificações aproximadas com AlarmManager.setAndAllowWhileIdle; não solicita permissão de alarmes exatos.

## Compatibilidade
- Android 8.0 (API 26) ou superior.
- Android 13+ exige autorização de notificações.
- Economia de bateria e políticas do fabricante podem atrasar avisos.

## Compilar
O workflow Android APK — Vale Vivo Lembretes compila o APK de depuração e publica o arquivo como artefato do GitHub Actions.
