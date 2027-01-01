package br.com.valevivo.lembretes;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;

final class ReminderScheduler {
    static final String ACTION_FIRE = "br.com.valevivo.lembretes.FIRE";
    static final String ACTION_DONE = "br.com.valevivo.lembretes.DONE";
    static final String ACTION_SNOOZE = "br.com.valevivo.lembretes.SNOOZE";
    static final String EXTRA_ID = "reminder_id";
    static final String EXTRA_SNOOZE = "is_snooze";

    static void scheduleAll(Context context) {
        for (int id : ReminderData.IDS) schedule(context, id);
    }

    static void schedule(Context context, int id) {
        SharedPreferences prefs = context.getSharedPreferences(ReminderData.PREFS, Context.MODE_PRIVATE);
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        if (!prefs.getBoolean("enabled_" + id, ReminderData.get(id).enabledByDefault)) {
            alarms.cancel(pending(context, id, false));
            return;
        }
        int minute = prefs.getInt("time_" + id, ReminderData.get(id).defaultMinute);
        int quietStart = prefs.getInt("quiet_start", ReminderData.QUIET_START_DEFAULT);
        int quietEnd = prefs.getInt("quiet_end", ReminderData.QUIET_END_DEFAULT);
        long trigger = nextAllowedTime(minute, quietStart, quietEnd);
        alarms.cancel(pending(context, id, false));
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, trigger, pending(context, id, false));
    }

    static void scheduleSnooze(Context context, int id) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        long trigger = System.currentTimeMillis() + 30L * 60L * 1000L;
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, trigger, pending(context, id, true));
    }

    static void scheduleNextAfterDelivery(Context context, int id) { schedule(context, id); }

    static void cancel(Context context, int id) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms != null) {
            alarms.cancel(pending(context, id, false));
            alarms.cancel(pending(context, id, true));
        }
    }

    private static PendingIntent pending(Context context, int id, boolean snooze) {
        Intent intent = new Intent(context, ReminderReceiver.class);
        intent.setAction(ACTION_FIRE);
        intent.putExtra(EXTRA_ID, id);
        intent.putExtra(EXTRA_SNOOZE, snooze);
        return PendingIntent.getBroadcast(context, snooze ? 1000 + id : id, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static long nextAllowedTime(int targetMinute, int quietStart, int quietEnd) {
        Calendar now = Calendar.getInstance();
        Calendar candidate = (Calendar) now.clone();
        candidate.set(Calendar.HOUR_OF_DAY, targetMinute / 60);
        candidate.set(Calendar.MINUTE, targetMinute % 60);
        candidate.set(Calendar.SECOND, 0);
        candidate.set(Calendar.MILLISECOND, 0);
        if (!candidate.after(now)) candidate.add(Calendar.DAY_OF_YEAR, 1);

        int minute = candidate.get(Calendar.HOUR_OF_DAY) * 60 + candidate.get(Calendar.MINUTE);
        boolean candidateIsToday = candidate.get(Calendar.YEAR) == now.get(Calendar.YEAR)
            && candidate.get(Calendar.DAY_OF_YEAR) == now.get(Calendar.DAY_OF_YEAR);
        if (isQuiet(minute, quietStart, quietEnd)) {
            if (quietStart > quietEnd && minute >= quietStart && candidateIsToday) {
                candidate.add(Calendar.DAY_OF_YEAR, 1);
            }
            candidate.set(Calendar.HOUR_OF_DAY, quietEnd / 60);
            candidate.set(Calendar.MINUTE, quietEnd % 60);
            candidate.set(Calendar.SECOND, 0);
            candidate.set(Calendar.MILLISECOND, 0);
        }
        return candidate.getTimeInMillis();
    }

    private static boolean isQuiet(int minute, int start, int end) {
        if (start == end) return false;
        if (start < end) return minute >= start && minute < end;
        return minute >= start || minute < end;
    }
    private ReminderScheduler() {}
}
