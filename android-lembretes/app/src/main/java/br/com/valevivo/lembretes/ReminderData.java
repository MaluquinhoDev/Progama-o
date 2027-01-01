package br.com.valevivo.lembretes;

final class ReminderData {
    static final String PREFS = "vale_vivo_reminders";
    static final int QUIET_START_DEFAULT = 22 * 60;
    static final int QUIET_END_DEFAULT = 7 * 60;
    static final int[] IDS = {1, 2, 3, 4, 5, 6};

    static final class Item {
        final int id;
        final String title;
        final String message;
        final int defaultMinute;
        final boolean enabledByDefault;
        Item(int id, String title, String message, int defaultMinute, boolean enabledByDefault) {
            this.id = id; this.title = title; this.message = message;
            this.defaultMinute = defaultMinute; this.enabledByDefault = enabledByDefault;
        }
    }

    static final Item[] ITEMS = {
        new Item(1, "Começar com intenção", "Antes de entrar no feed, faça uma pausa e escolha uma prioridade possível.", 9 * 60, true),
        new Item(2, "Alimentação com atenção", "Perceba fome e saciedade com tranquilidade, sem contar ou julgar alimentos.", 12 * 60 + 30, false),
        new Item(3, "Água e movimento", "Uma pausa breve: água, alongamento ou alguns passos.", 15 * 60, true),
        new Item(4, "Estudo focado", "Escolha um assunto e faça um bloco possível de estudo.", 19 * 60, false),
        new Item(5, "Atenção e reflexão", "Reserve um momento para sua prática de atenção, como “Som de uma Mão”.", 20 * 60 + 30, false),
        new Item(6, "Desacelerar", "Comece a encerrar o dia. Descanso também faz parte do desenvolvimento.", 21 * 60 + 30, true)
    };

    static Item get(int id) {
        for (Item item : ITEMS) if (item.id == id) return item;
        return ITEMS[0];
    }
    private ReminderData() {}
}
