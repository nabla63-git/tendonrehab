package com.alban.programmeski;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONException;
import org.json.JSONObject;

/** Écran unique : une WebView qui affiche l'interface (assets/index.html). */
public class MainActivity extends Activity {
    static final String ACTION_START = "com.alban.programmeski.START";

    private WebView web;
    private boolean pageReady = false;
    private boolean pendingStart = false;
    private final Handler main = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.setBackgroundColor(0xFF111418);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                pageReady = true;
                flushStart();
            }
        });
        setContentView(web);
        handleIntent(getIntent());
        web.loadUrl("file:///android_asset/index.html");

        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
        flushStart();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (pageReady) web.evaluateJavascript("window.onResume && window.onResume()", null);
    }

    @Override
    public void onBackPressed() {
        if (!pageReady) {
            exitBack();
            return;
        }
        web.evaluateJavascript("window.handleBack ? String(window.handleBack()) : 'false'", value -> {
            if (value == null || !value.contains("true")) exitBack();
        });
    }

    private void exitBack() {
        super.onBackPressed();
    }

    private void handleIntent(Intent intent) {
        if (intent != null && ACTION_START.equals(intent.getAction())) {
            AlarmScheduler.ack(this);
            pendingStart = true;
            intent.setAction(null);
        }
    }

    private void flushStart() {
        if (pageReady && pendingStart) {
            pendingStart = false;
            web.evaluateJavascript("window.onAlarmStart && window.onAlarmStart()", null);
        }
    }

    private SharedPreferences data() {
        return getSharedPreferences("data", Context.MODE_PRIVATE);
    }

    private void startSafely(Intent i) {
        try {
            startActivity(i);
        } catch (ActivityNotFoundException | SecurityException e) {
            startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + getPackageName())));
        }
    }

    /** Méthodes appelées depuis le JavaScript (objet window.Android). */
    final class Bridge {
        @JavascriptInterface
        public String load() {
            return data().getString("json", "");
        }

        @JavascriptInterface
        public void save(String json) {
            data().edit().putString("json", json).apply();
        }

        @JavascriptInterface
        public void setStartDate(String isoDate) {
            AlarmScheduler.prefs(MainActivity.this).edit().putString("startDate", isoDate).apply();
        }

        @JavascriptInterface
        public void setAlarm(boolean enabled, int hour, int minute, int daysMask) {
            AlarmScheduler.prefs(MainActivity.this).edit()
                    .putBoolean("enabled", enabled)
                    .putInt("hour", hour)
                    .putInt("minute", minute)
                    .putInt("days", daysMask)
                    .apply();
            AlarmScheduler.scheduleNext(MainActivity.this);
        }

        @JavascriptInterface
        public void ack() {
            AlarmScheduler.ack(MainActivity.this);
        }

        @JavascriptInterface
        public boolean isAcked() {
            return AlarmScheduler.isAcked(MainActivity.this);
        }

        @JavascriptInterface
        public void testAlarm() {
            AlarmScheduler.scheduleTest(MainActivity.this, 10_000L);
        }

        @JavascriptInterface
        public String status() {
            JSONObject o = new JSONObject();
            try {
                boolean notif = Build.VERSION.SDK_INT < 33
                        || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                o.put("notif", notif);
                o.put("exact", AlarmScheduler.canExact(MainActivity.this));
                o.put("battery", pm.isIgnoringBatteryOptimizations(getPackageName()));
                o.put("nextAt", AlarmScheduler.prefs(MainActivity.this).getLong("nextAt", 0));
                o.put("acked", AlarmScheduler.isAcked(MainActivity.this));
            } catch (JSONException ignored) {
                // objet partiel renvoyé tel quel
            }
            return o.toString();
        }

        @JavascriptInterface
        public void requestNotifications() {
            main.post(() -> {
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
                } else {
                    startSafely(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                }
            });
        }

        @JavascriptInterface
        public void openExactAlarmSettings() {
            main.post(() -> {
                if (Build.VERSION.SDK_INT >= 31) {
                    startSafely(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + getPackageName())));
                }
            });
        }

        @JavascriptInterface
        public void openBatterySettings() {
            main.post(() -> startSafely(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:" + getPackageName()))));
        }

        @JavascriptInterface
        public void keepScreenOn(boolean on) {
            main.post(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public void beep() {
            main.post(() -> {
                try {
                    ToneGenerator tg = new ToneGenerator(AudioManager.STREAM_ALARM, 100);
                    tg.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 1500);
                    main.postDelayed(tg::release, 1800);
                } catch (RuntimeException ignored) {
                    // pas de son disponible
                }
            });
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) {
                v.vibrate(VibrationEffect.createOneShot(Math.max(50, ms), VibrationEffect.DEFAULT_AMPLITUDE));
            }
        }

        @JavascriptInterface
        public void share(String text) {
            main.post(() -> {
                Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain")
                        .putExtra(Intent.EXTRA_SUBJECT, "Programme ski : sauvegarde")
                        .putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(send, "Exporter les données"));
            });
        }
    }
}
