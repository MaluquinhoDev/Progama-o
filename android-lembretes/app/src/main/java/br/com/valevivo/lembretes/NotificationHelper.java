package br.com.valevivo.lembretes;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

final class NotificationHelper {
    static final String CHANNEL_ID = "vale_vivo_daily";

    static void createChannel(Context context) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID, "Lembretes do Vale Vivo", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription("Lembretes pessoais configurados por você.");
        manager.createNotificationChannel(channel);
    }

    static void showReminder(Context context, int id) {
        if (Build.VERSION.SDK_INT >= 33
            && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;

        createChannel(context);
        ReminderData.Item item = ReminderData.get(id);
        Intent open = new Intent(context, MainActivity.class);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 5000 + id, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Intent done = new Intent(context, ReminderReceiver.class);
        done.setAction(ReminderScheduler.ACTION_DONE);
        done.putExtra(ReminderScheduler.EXTRA_ID, id);
        PendingIntent doneIntent = PendingIntent.getBroadcast(context, 6000 + id, done,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Intent snooze = new Intent(context, ReminderReceiver.class);
        snooze.setAction(ReminderScheduler.ACTION_SNOOZE);
        snooze.putExtra(ReminderScheduler.EXTRA_ID, id);
        PendingIntent snoozeIntent = PendingIntent.getBroadcast(context, 7000 + id, snooze,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder = new Notification.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_popup_reminder)
            .setContentTitle(item.title)
            .setContentText(item.message)
            .setStyle(new Notification.BigTextStyle().bigText(item.message))
            .setContentIntent(contentIntent)
            .setAutoCancel(true)
            .setCategory(Notification.CATEGORY_REMINDER)
            .setPriority(Notification.PRIORITY_DEFAULT)
            .addAction(new Notification.Action.Builder(android.R.drawable.checkbox_on_background,
                "Concluído", doneIntent).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_lock_idle_alarm,
                "Adiar 30 min", snoozeIntent).build());

        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.notify(id, builder.build());
    }

    static void dismiss(Context context, int id) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.cancel(id);
    }

    static void showTest(Context context) { showReminder(context, 1); }
    private NotificationHelper() {}
}
