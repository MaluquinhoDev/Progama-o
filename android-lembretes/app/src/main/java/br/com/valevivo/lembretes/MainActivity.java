package br.com.valevivo.lembretes;

import android.Manifest;
import androidx.fragment.app.FragmentActivity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.app.TimePickerDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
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
import androidx.biometric.BiometricPrompt;
import androidx.biometric.BiometricManager;
import androidx.core.content.ContextCompat;
import java.util.concurrent.Executor;
import javax.crypto.Cipher;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class MainActivity extends FragmentActivity {
    private WebView activeWebView;
    private boolean showingHub = true;
    private static final String PAGES_HOST = "maluquinhodev.github.io";
    private static final String URL_WORLD = "https://maluquinhodev.github.io/Progama-o/";
    private static final String URL_NOTEBOOK = "https://maluquinhodev.github.io/Progama-o/caderno-pessoal.html";
    private static final String URL_LIFE = "https://maluquinhodev.github.io/Progama-o/prototipo-vale-vivo.html";
    private SharedPreferences prefs;
    private TextView permissionStatus;
    private TextView habitProgress;
    private HabitStore habitStore;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences(ReminderData.PREFS, Context.MODE_PRIVATE);
        habitStore = new HabitStore(this);
        NotificationHelper.createChannel(this);
        ReminderScheduler.scheduleAll(this);
        buildHubScreen();
        requestNotificationPermissionIfNeeded();
    }

    @Override protected void onResume() {
        super.onResume();
        refreshPermissionStatus();
        ReminderScheduler.scheduleAll(this);
    }

    @Override protected void onDestroy() {
        if (habitStore != null) habitStore.close();
        super.onDestroy();
    }


    private void buildHubScreen() {
        showingHub = true;
        activeWebView = null;
        int bg = 0xFF101815, panel = 0xFF1B2A21, text = 0xFFF0F4EC;
        int muted = 0xFFB4C1B3, accent = 0xFFB9D7A8;
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(20), dp(28), dp(20), dp(30));
        root.setBackgroundColor(bg);
        scroll.addView(root);

        TextView eyebrow = label("VALE VIVO  /  HUB CENTRAL", 11, accent);
        eyebrow.setLetterSpacing(0.14f);
        root.addView(eyebrow);
        TextView title = label("Seu mundo, em um só lugar.", 29, text);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams tp = params(); tp.topMargin = dp(8);
        root.addView(title, tp);
        TextView intro = label("Entre nas áreas do Vale Vivo por uma única tela. Cada módulo mantém suas próprias funções e seus próprios dados.", 14, muted);
        LinearLayout.LayoutParams ip = params(); ip.topMargin = dp(8);
        root.addView(intro, ip);

        TextView section = label("SEU VALE", 12, accent);
        section.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams sp = params(); sp.topMargin = dp(24);
        root.addView(section, sp);

        addModuleCard(root, panel, text, muted, accent, "Mundo / RPG",
            "Mundo interativo, oficinas, desafios e progressão. Abre a versão web publicada; requer internet.",
            "Disponível · online", "Entrar no mundo", () -> openWebModule("Mundo / RPG", URL_WORLD));
        addModuleCard(root, panel, text, muted, accent, "Minha Vida",
            "Protótipo de organização pessoal com tarefas, hábitos e projetos. Ainda não é o gestor completo da issue #15.",
            "Experimental · online", "Abrir protótipo", () -> openWebModule("Minha Vida", URL_LIFE));
        addModuleCard(root, panel, text, muted, accent, "Caderno Pessoal",
            "Registros pessoais guardados no armazenamento do navegador desta página. Não sincroniza com o banco Android.",
            "Experimental · online", "Abrir caderno", () -> openWebModule("Caderno Pessoal", URL_NOTEBOOK));
        addModuleCard(root, panel, text, muted, accent, "Lembretes e Rotina",
            "Práticas diárias, horários, notificações e registros locais do aplicativo.",
            "Disponível · neste aparelho", "Abrir lembretes", () -> buildScreen());
        addModuleCard(root, panel, text, muted, accent, "Aprendizagem",
            "As oficinas e desafios de programação estão dentro do Mundo / RPG nesta versão.",
            "Acesso pelo Mundo", "Abrir oficinas", () -> openWebModule("Aprendizagem", URL_WORLD));
        addModuleCard(root, panel, text, muted, accent, "Projetos",
            "Área própria ainda não implementada. Os projetos aparecem parcialmente no protótipo Minha Vida.",
            "Planejado", "Ainda não disponível", null);

        TextView privacy = label("O Hub não unifica nem sincroniza os bancos dos módulos. As páginas web carregam pela internet e podem manter dados no armazenamento próprio do WebView. Os lembretes continuam armazenados localmente no app.", 11, muted);
        LinearLayout.LayoutParams fp = params(); fp.topMargin = dp(18);
        root.addView(privacy, fp);
        setContentView(scroll);
        refreshPermissionStatus();
    }

    private void addModuleCard(LinearLayout root, int panel, int text, int muted, int accent,
                               String title, String description, String status, String action,
                               Runnable onOpen) {
        LinearLayout tile = card(panel);
        TextView heading = label(title, 18, text);
        heading.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        tile.addView(heading);
        TextView detail = label(description, 12, muted);
        LinearLayout.LayoutParams dp = params(); dp.topMargin = dp(5);
        tile.addView(detail, dp);
        TextView state = label(status, 11, accent);
        LinearLayout.LayoutParams st = params(); st.topMargin = dp(8);
        tile.addView(state, st);
        Button open = button(action, accent);
        open.setEnabled(onOpen != null);
        open.setAlpha(onOpen == null ? 0.55f : 1f);
        if (onOpen != null) open.setOnClickListener(v -> onOpen.run());
        LinearLayout.LayoutParams bp = params(); bp.topMargin = dp(8);
        tile.addView(open, bp);
        root.addView(tile, spaced());
    }

    private void openWebModule(String title, String url) {
        showingHub = false;
        int bg = 0xFF101815, text = 0xFFF0F4EC, accent = 0xFFB9D7A8;
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(bg);
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(10), dp(4), dp(10), dp(4));
        Button home = button("‹  Hub", accent);
        home.setOnClickListener(v -> buildHubScreen());
        header.addView(home);
        TextView heading = label(title, 16, text);
        heading.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams hp = new LinearLayout.LayoutParams(0, -2, 1);
        hp.leftMargin = dp(10);
        header.addView(heading, hp);
        root.addView(header, new LinearLayout.LayoutParams(-1, dp(54)));

        WebView web = new WebView(this);
        activeWebView = web;
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setBackgroundColor(bg);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return routeWebUrl(view, request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String target) {
                return routeWebUrl(view, target);
            }
        });
        root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);
        web.loadUrl(url);
    }

    private boolean routeWebUrl(WebView view, String target) {
        try {
            Uri uri = Uri.parse(target);
            if ("https".equalsIgnoreCase(uri.getScheme()) && PAGES_HOST.equalsIgnoreCase(uri.getHost())) {
                return false;
            }
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
            return true;
        } catch (Exception e) {
            Toast.makeText(this, "Não foi possível abrir este link externo.", Toast.LENGTH_SHORT).show();
            return true;
        }
    }

    @Override public void onBackPressed() {
        if (activeWebView != null && activeWebView.canGoBack()) {
            activeWebView.goBack();
            return;
        }
        if (!showingHub) {
            buildHubScreen();
            return;
        }
        super.onBackPressed();
    }

    private void buildScreen() {
        showingHub = false;
        activeWebView = null;
        int bg = 0xFF101815, panel = 0xFF1B2A21, text = 0xFFF0F4EC;
        int muted = 0xFFB4C1B3, accent = 0xFFB9D7A8;

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(20), dp(24), dp(20), dp(30));
        root.setBackgroundColor(bg);
        scroll.addView(root);

        Button backToHub = button("‹  Voltar ao Hub", accent);
        backToHub.setOnClickListener(v -> buildHubScreen());
        root.addView(backToHub, spaced());

        TextView eyebrow = label("VALE VIVO  /  APOIO À ROTINA", 11, accent);
        eyebrow.setLetterSpacing(0.12f);
        root.addView(eyebrow);
        TextView title = label("Lembretes que ajudam", 27, text);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams titleParams = params(); titleParams.topMargin = dp(7);
        root.addView(title, titleParams);
        TextView intro = label("Pequenas práticas para cuidar do que importa. Sem cobrança, sequência ou punição.", 14, muted);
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

        TextView habitTitle = label("PRÁTICAS DIÁRIAS", 12, accent);
        habitTitle.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams hTitleParams = params(); hTitleParams.topMargin = dp(17);
        root.addView(habitTitle, hTitleParams);
        TextView habitIntro = label("Marque apenas o que aconteceu hoje. Um dia sem marcações não é um fracasso.", 12, muted);
        LinearLayout.LayoutParams hIntroParams = params(); hIntroParams.topMargin = dp(5);
        root.addView(habitIntro, hIntroParams);

        LinearLayout habitCard = card(panel);
        habitProgress = label("", 13, accent);
        habitProgress.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        habitCard.addView(habitProgress);
        String today = HabitStore.todayKey();
        for (HabitStore.Habit habit : HabitStore.HABITS) {
            CheckBox check = new CheckBox(this);
            check.setText(habit.title);
            check.setTextColor(text);
            check.setTextSize(14);
            check.setButtonTintList(android.content.res.ColorStateList.valueOf(accent));
            check.setChecked(habitStore.isCompleted(today, habit.id));
            check.setOnCheckedChangeListener((button, checked) -> {
                habitStore.setCompleted(today, habit.id, checked);
                refreshHabitProgress(today);
            });
            LinearLayout.LayoutParams c = params(); c.topMargin = dp(9);
            habitCard.addView(check, c);
            TextView description = label(habit.description, 11, muted);
            LinearLayout.LayoutParams d = params(); d.leftMargin = dp(34); d.topMargin = dp(1);
            habitCard.addView(description, d);
        }
        refreshHabitProgress(today);
        Button restLog = button("Registrar pausa de descanso com digital", accent);
        restLog.setOnClickListener(v -> registerRestWithBiometrics());
        LinearLayout.LayoutParams restParams = params(); restParams.topMargin = dp(12);
        habitCard.addView(restLog, restParams);

        Button copySummary = button("Copiar resumo dos últimos 7 dias", accent);
        copySummary.setOnClickListener(v -> {
            String summary = habitStore.buildSevenDaySummary();
            ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (clipboard != null) {
                clipboard.setPrimaryClip(ClipData.newPlainText("Resumo de hábitos do Vale Vivo", summary));
                Toast.makeText(this, "Resumo copiado. Os dados continuam neste aparelho.", Toast.LENGTH_LONG).show();
            }
        });
        LinearLayout.LayoutParams copyParams = params(); copyParams.topMargin = dp(12);
        habitCard.addView(copySummary, copyParams);
        root.addView(habitCard, spaced());

        TextView section = label("LEMBRETES", 12, accent);
        section.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        LinearLayout.LayoutParams sectionParams = params(); sectionParams.topMargin = dp(18);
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
        TextView privacy = label("Os registros dos hábitos ficam em um banco privado no aparelho. O resumo só sai do app quando você escolhe copiá-lo. Nada é enviado automaticamente ao GitHub ou à internet.", 11, muted);
        LinearLayout.LayoutParams privacyParams = params(); privacyParams.topMargin = dp(10);
        root.addView(privacy, privacyParams);

        setContentView(scroll);
        refreshPermissionStatus();
    }


    private void registerRestWithBiometrics() {
        int biometricStatus = BiometricManager.from(this)
            .canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG);
        if (biometricStatus != BiometricManager.BIOMETRIC_SUCCESS) {
            Toast.makeText(this,
                "Configure uma biometria forte nas configurações do Android para proteger este registro.",
                Toast.LENGTH_LONG).show();
            return;
        }
        try {
            Cipher cipher = RestLogVault.createEncryptCipher();
            Executor executor = ContextCompat.getMainExecutor(this);
            BiometricPrompt prompt = new BiometricPrompt(this, executor,
                new BiometricPrompt.AuthenticationCallback() {
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                        super.onAuthenticationSucceeded(result);
                        try {
                            Cipher authenticatedCipher = result.getCryptoObject().getCipher();
                            String record = "Pausa para repouso — " +
                                new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault()).format(new Date()) +
                                "\\nAtividade: fechar os olhos e deixar o tempo passar.\\nStatus: registrado.";
                            RestLogVault.saveEncrypted(MainActivity.this, authenticatedCipher, record);
                            Toast.makeText(MainActivity.this,
                                "Pausa registrada e protegida pela criptografia do aparelho.",
                                Toast.LENGTH_LONG).show();
                        } catch (Exception e) {
                            Toast.makeText(MainActivity.this,
                                "Não foi possível proteger o registro. Nenhum dado foi enviado.",
                                Toast.LENGTH_LONG).show();
                        }
                    }
                });
            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                .setTitle("Confirmar registro de descanso")
                .setSubtitle("Use sua digital para criptografar o registro neste aparelho.")
                .setNegativeButtonText("Cancelar")
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
                .build();
            prompt.authenticate(info, new BiometricPrompt.CryptoObject(cipher));
        } catch (Exception e) {
            Toast.makeText(this, "Não foi possível iniciar a proteção biométrica.", Toast.LENGTH_LONG).show();
        }
    }

    private void refreshHabitProgress(String day) {
        if (habitProgress != null) {
            habitProgress.setText("Hoje: " + habitStore.completedCount(day) + " de " + HabitStore.HABITS.length + " práticas marcadas");
        }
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
