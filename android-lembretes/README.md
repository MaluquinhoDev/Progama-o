# Vale Vivo — Lembretes Android

Aplicativo Android nativo e independente para lembretes locais de rotina. Ele complementa o Vale Vivo e o Caderno pessoal; não substitui nem altera os dados desses módulos.

## Recursos
- Lembretes configuráveis para começo do dia, refeições, água/movimento, estudos, autocuidado e desaceleração.
- Três lembretes iniciais ativados, com horários editáveis.
- Horário de silêncio configurável (padrão: 22h–7h).
- Ações na notificação: concluir ou adiar por 30 minutos.
- Reagendamento diário e restauração após reinicialização do aparelho.
- Preferências armazenadas localmente, sem conta, servidor, anúncios ou telemetria.
- Notificações aproximadas com AlarmManager.setAndAllowWhileIdle; não solicita permissão de alarmes exatos.

## Princípios
Notificações ignoradas não geram penalidade, perda de progresso ou sequência quebrada. O app não monitora atividade, alimentação, sono ou localização. Os lembretes são avisos genéricos, não dados registrados no Caderno pessoal.

## Compatibilidade
- Android 8.0 (API 26) ou superior.
- Android 13+ exige autorização de notificações.
- Economia de bateria e políticas do fabricante podem atrasar avisos. Os horários não são garantidos ao minuto.

## Compilar
O workflow Android APK — Vale Vivo Lembretes compila o APK de depuração e publica o arquivo como artefato do GitHub Actions.
