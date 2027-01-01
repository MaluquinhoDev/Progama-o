package br.com.valevivo.lembretes;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class ReminderReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        int id = intent.getIntExtra(ReminderScheduler.EXTRA_ID, 1);
        if (ReminderScheduler.ACTION_DONE.equals(action)) {
            NotificationHelper.dismiss(context, id);
        } else if (ReminderScheduler.ACTION_SNOOZE.equals(action)) {
            NotificationHelper.dismiss(context, id);
            ReminderScheduler.scheduleSnooze(context, id);
        } else if (ReminderScheduler.ACTION_FIRE.equals(action)) {
            boolean snooze = intent.getBooleanExtra(ReminderScheduler.EXTRA_SNOOZE, false);
            NotificationHelper.showReminder(context, id);
            if (!snooze) ReminderScheduler.scheduleNextAfterDelivery(context, id);
        }
    }
}
