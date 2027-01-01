package br.com.valevivo.lembretes;

import android.Manifest;
import android.app.Activity;
import android.app.TimePickerDialog;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import android.content.SharedPreferences;
import java.util.Locale;

public class MainActivity extends Activity {
    private SharedPreferences prefs;
    private TextView permissionStatus;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences(ReminderData.PREFS, Context.MODE_PRIVATE);
        NotificationHelper.createChannel(this);
        ReminderScheduler.scheduleAll(this);
        buildScreen();
        requestNotificationPermissionIfNeeded();
    }

    @Override protected void onResume() {
        super.onResume();
        refreshPermissionStatus();
        ReminderScheduler.scheduleAll(this);
    }

    private void buildScreen() {
        int bg = 0xFF101815, panel = 0xFF1B2A21, text = 0xFFF0F4EC;
        int muted = 0xFFB4C1B3, accent = 0xFFB9D7A8;

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(20), dp(24), dp(20), dp(30));
        root.setBackgroundColor(bg);
        scroll.addView(root);

        TextView eyebrow = label("VALE VIVO  /  APOIO À ROTINA", 11, accent);
        eyebrow.setLetterSpacing(0.12f);
        root.addView(eyebrow);
        TextView title = label("Lembretes que ajudam", 27, text);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams titleParams = params(); titleParams.topMargin = dp(7);
        root.addView(title, titleParams);
        TextView intro = label("Pequenos avisos para cuidar do que importa. Sem cobrança, sequência ou punição.", 14, muted);
        LinearLayout.LayoutParams introParams = params(); introParams.topMargin = dp(7);
        root.addView(intro, introParams);

        LinearLayout permissionCard = card(panel);
        permissionStatus = label("", 13, muted);
        permissionCard.addView(permissionStatus);
        Button permissionButton = button("Ativar notificações", accent);
        permissionButton.setOnClickListener(v -> requestNotificationPermissionIfNeeded());
        LinearLayout.LayoutParams pButton = params(); pButton.topMargin = dp(10);
        permissionCard.addView(permissionButton, pButton);
        root.addView(permissionCard, spaced());

        TextView section = label("SEUS LEMBRETES", 12, accent);
        section.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams sectionParams = params(); sectionParams.topMargin = dp(12);
        root.addView(section, sectionParams);

        for (ReminderData.Item item : ReminderData.ITEMS) {
            LinearLayout row = card(panel);
            LinearLayout header = new LinearLayout(this);
            header.setGravity(Gravity.CENTER_VERTICAL);
            header.setOrientation(LinearLayout.HORIZONTAL);
            CheckBox enabled = new CheckBox(this);
            enabled.setText(item.title);
            enabled.setTextColor(text);
            enabled.setTextSize(15);
            enabled.setButtonTintList(android.content.res.ColorStateList.valueOf(accent));
            enabled.setChecked(prefs.getBoolean("enabled_" + item.id, item.enabledByDefault));
            enabled.setOnCheckedChangeListener((button, checked) -> {
                prefs.edit().putBoolean("enabled_" + item.id, checked).apply();
                ReminderScheduler.schedule(this, item.id);
            });
            header.addView(enabled, new LinearLayout.LayoutParams(0, -2, 1));
            Button time = button(timeLabel(item.id), accent);
            time.setOnClickListener(v -> chooseTime(item.id));
            header.addView(time);
            row.addView(header);
            TextView description = label(item.message, 12, muted);
            LinearLayout.LayoutParams d = params(); d.topMargin = dp(4);
            row.addView(description, d);
            root.addView(row, spaced());
        }

        TextView quietTitle = label("HORÁRIO DE SILÊNCIO", 12, accent);
        quietTitle.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams qTitle = params(); qTitle.topMargin = dp(20);
        root.addView(quietTitle, qTitle);
        TextView quietDescription = label("Nenhum lembrete será disparado dentro deste intervalo.", 12, muted);
        LinearLayout.LayoutParams qDesc = params(); qDesc.topMargin = dp(5);
        root.addView(quietDescription, qDesc);

        LinearLayout quietRow = card(panel);
        quietRow.setOrientation(LinearLayout.HORIZONTAL);
        Button quietStart = button("Início: " + quietLabel(true), accent);
        Button quietEnd = button("Fim: " + quietLabel(false), accent);
        quietStart.setOnClickListener(v -> chooseQuietTime(true));
        quietEnd.setOnClickListener(v -> chooseQuietTime(false));
        quietRow.addView(quietStart, new LinearLayout.LayoutParams(0, dp(48), 1));
        quietRow.addView(quietEnd, new LinearLayout.LayoutParams(0, dp(48), 1));
        root.addView(quietRow, spaced());

        Button test = button("Enviar notificação de teste", accent);
        test.setOnClickListener(v -> {
            if (notificationsAllowed()) {
                NotificationHelper.showTest(this);
                Toast.makeText(this, "Notificação de teste enviada.", Toast.LENGTH_SHORT).show();
            } else requestNotificationPermissionIfNeeded();
        });
        LinearLayout.LayoutParams testParams = params(); testParams.topMargin = dp(15);
        root.addView(test, testParams);

        TextView footer = label("Os horários ficam salvos neste aparelho. O Android pode atrasar avisos em economia de bateria. Os horários são aproximados, não alarmes de precisão.", 11, muted);
        LinearLayout.LayoutParams footerParams = params(); footerParams.topMargin = dp(18);
        root.addView(footer, footerParams);
        TextView privacy = label("Sem conta, servidor, anúncios, rastreamento ou envio de dados. Desativar um lembrete não apaga registros do Caderno pessoal.", 11, muted);
        LinearLayout.LayoutParams privacyParams = params(); privacyParams.topMargin = dp(10);
        root.addView(privacy, privacyParams);

        setContentView(scroll);
        refreshPermissionStatus();
    }

    private void chooseTime(int id) {
        int current = prefs.getInt("time_" + id, ReminderData.get(id).defaultMinute);
        new TimePickerDialog(this, (view, hour, minute) -> {
            prefs.edit().putInt("time_" + id, hour * 60 + minute).apply();
            ReminderScheduler.schedule(this, id);
            buildScreen();
        }, current / 60, current % 60, true).show();
    }

    private void chooseQuietTime(boolean start) {
        String key = start ? "quiet_start" : "quiet_end";
        int fallback = start ? ReminderData.QUIET_START_DEFAULT : ReminderData.QUIET_END_DEFAULT;
        int current = prefs.getInt(key, fallback);
        new TimePickerDialog(this, (view, hour, minute) -> {
            prefs.edit().putInt(key, hour * 60 + minute).apply();
            ReminderScheduler.scheduleAll(this);
            buildScreen();
        }, current / 60, current % 60, true).show();
    }

    private String timeLabel(int id) {
        int minute = prefs.getInt("time_" + id, ReminderData.get(id).defaultMinute);
        return String.format(Locale.getDefault(), "%02d:%02d", minute / 60, minute % 60);
    }
    private String quietLabel(boolean start) {
        String key = start ? "quiet_start" : "quiet_end";
        int fallback = start ? ReminderData.QUIET_START_DEFAULT : ReminderData.QUIET_END_DEFAULT;
        int minute = prefs.getInt(key, fallback);
        return String.format(Locale.getDefault(), "%02d:%02d", minute / 60, minute % 60);
    }
    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 42);
        }
        refreshPermissionStatus();
    }
    private boolean notificationsAllowed() {
        return Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }
    private void refreshPermissionStatus() {
        if (permissionStatus != null) permissionStatus.setText(notificationsAllowed()
            ? "Notificações autorizadas neste aparelho."
            : "O Android ainda não autorizou as notificações. Ative a permissão para receber os avisos.");
    }
    private TextView label(String value, int size, int color) {
        TextView view = new TextView(this);
        view.setText(value); view.setTextSize(size); view.setTextColor(color);
        view.setLineSpacing(dp(2), 1.05f);
        return view;
    }
    private LinearLayout card(int color) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(14), dp(12), dp(14), dp(12));
        box.setBackgroundColor(color);
        return box;
    }
    private Button button(String value, int color) {
        Button button = new Button(this);
        button.setText(value); button.setTextSize(12); button.setAllCaps(false);
        button.setTextColor(0xFF142018);
        button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(color));
        return button;
    }
    private LinearLayout.LayoutParams params() { return new LinearLayout.LayoutParams(-1, -2); }
    private LinearLayout.LayoutParams spaced() {
        LinearLayout.LayoutParams p = params(); p.topMargin = dp(9); return p;
    }
    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }
}
