package br.com.valevivo.lembretes;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

final class HabitStore extends SQLiteOpenHelper {
    private static final String DB_NAME = "vale_vivo_habits.db";
    private static final int DB_VERSION = 1;

    static final class Habit {
        final String id;
        final String title;
        final String description;
        Habit(String id, String title, String description) {
            this.id = id; this.title = title; this.description = description;
        }
    }

    static final Habit[] HABITS = {
        new Habit("intentional_start", "Começar com intenção",
            "Antes de entrar no feed, faça uma pausa e escolha uma prioridade possível para o dia."),
        new Habit("mindful_meal", "Alimentação com atenção",
            "Faça uma pausa para perceber fome e saciedade. Sem contar calorias ou classificar alimentos."),
        new Habit("movement", "Água e movimento",
            "Lembre-se de beber água e incluir algum movimento confortável, mesmo que breve."),
        new Habit("focused_study", "Estudo focado",
            "Escolha um assunto e faça um bloco possível de estudo, especialmente programação."),
        new Habit("attention_practice", "Atenção e reflexão",
            "Registre uma prática de atenção. O exercício “Som de uma Mão”, do LeveMente, é uma referência que você já utiliza."),
        new Habit("wind_down", "Desacelerar para descansar",
            "Reduza estímulos antes de dormir e prepare o encerramento do dia, sem cobrar uma duração perfeita de sono.")
    };

    HabitStore(Context context) { super(context, DB_NAME, null, DB_VERSION); }

    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE habit_logs (" +
            "day TEXT NOT NULL, habit_id TEXT NOT NULL, completed INTEGER NOT NULL, " +
            "updated_at INTEGER NOT NULL, PRIMARY KEY(day, habit_id))");
    }

    @Override public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        // Versões futuras devem migrar os registros sem apagar o histórico.
    }

    boolean isCompleted(String day, String habitId) {
        SQLiteDatabase db = getReadableDatabase();
        try (Cursor c = db.rawQuery(
            "SELECT completed FROM habit_logs WHERE day=? AND habit_id=?",
            new String[]{day, habitId})) {
            return c.moveToFirst() && c.getInt(0) == 1;
        }
    }

    void setCompleted(String day, String habitId, boolean completed) {
        ContentValues values = new ContentValues();
        values.put("day", day);
        values.put("habit_id", habitId);
        values.put("completed", completed ? 1 : 0);
        values.put("updated_at", System.currentTimeMillis());
        getWritableDatabase().insertWithOnConflict(
            "habit_logs", null, values, SQLiteDatabase.CONFLICT_REPLACE);
    }

    int completedCount(String day) {
        try (Cursor c = getReadableDatabase().rawQuery(
            "SELECT COUNT(*) FROM habit_logs WHERE day=? AND completed=1",
            new String[]{day})) {
            return c.moveToFirst() ? c.getInt(0) : 0;
        }
    }

    boolean hasRecords(String day) {
        try (Cursor c = getReadableDatabase().rawQuery(
            "SELECT COUNT(*) FROM habit_logs WHERE day=?",
            new String[]{day})) {
            return c.moveToFirst() && c.getInt(0) > 0;
        }
    }

    String buildSevenDaySummary() {
        StringBuilder out = new StringBuilder("VALE VIVO — RESUMO DE HÁBITOS\n");
        out.append("Registros locais; dias sem registro não significam hábitos não realizados.\n\n");
        Calendar day = Calendar.getInstance();
        day.add(Calendar.DAY_OF_YEAR, -6);
        SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
        for (int i = 0; i < 7; i++) {
            String key = fmt.format(day.getTime());
            out.append(key).append(": ");
            if (!hasRecords(key)) {
                out.append("Sem registro\n");
            } else {
                out.append(completedCount(key)).append("/").append(HABITS.length).append(" práticas marcadas\n");
                for (Habit habit : HABITS) {
                    if (isCompleted(key, habit.id)) out.append("  - ").append(habit.title).append("\n");
                }
            }
            day.add(Calendar.DAY_OF_YEAR, 1);
        }
        return out.toString();
    }

    static String todayKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date());
    }
}
