package com.alban.programmeski;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/** Planification de l'alarme quotidienne et de sa répétition toutes les 5 minutes. */
public final class AlarmScheduler {
    static final String PREFS = "alarm";
    static final String ACTION_DAILY = "com.alban.programmeski.DAILY";
    static final String ACTION_REPEAT = "com.alban.programmeski.REPEAT";
    static final String ACTION_SKIP = "com.alban.programmeski.SKIP";
    static final String ACTION_TEST = "com.alban.programmeski.TEST";
    static final int RC_DAILY = 1;
    static final int RC_REPEAT = 2;
    static final int RC_TEST = 3;
    static final long REPEAT_MS = 5 * 60 * 1000L;

    private AlarmScheduler() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static String day(Calendar c) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
    }

    static String today() {
        return day(Calendar.getInstance());
    }

    static boolean isAcked(Context c) {
        return today().equals(prefs(c).getString("ackDate", ""));
    }

    /** La séance du jour est validée : plus de sonnerie aujourd'hui. */
    static void ack(Context c) {
        prefs(c).edit().putString("ackDate", today()).apply();
        cancel(c, ACTION_REPEAT, RC_REPEAT);
        AlarmReceiver.cancelNotification(c);
        scheduleNext(c);
    }

    /** Masque des jours : bit 0 = lundi ... bit 6 = dimanche. */
    static boolean dayAllowed(Context c, Calendar cal) {
        int mask = prefs(c).getInt("days", 0x3F);
        int idx = (cal.get(Calendar.DAY_OF_WEEK) + 5) % 7;
        return (mask & (1 << idx)) != 0;
    }

    static void scheduleNext(Context c) {
        scheduleNextAfter(c, System.currentTimeMillis());
    }

    static void scheduleNextAfter(Context c, long after) {
        SharedPreferences p = prefs(c);
        cancel(c, ACTION_DAILY, RC_DAILY);
        if (!p.getBoolean("enabled", false)) {
            p.edit().putLong("nextAt", 0).apply();
            return;
        }
        int h = p.getInt("hour", 18);
        int m = p.getInt("minute", 0);
        String acked = p.getString("ackDate", "");
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, h);
        cal.set(Calendar.MINUTE, m);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        for (int i = 0; i < 9; i++) {
            if (cal.getTimeInMillis() > after && dayAllowed(c, cal) && !day(cal).equals(acked)) {
                set(c, cal.getTimeInMillis(), ACTION_DAILY, RC_DAILY);
                p.edit().putLong("nextAt", cal.getTimeInMillis()).apply();
                return;
            }
            cal.add(Calendar.DAY_OF_MONTH, 1);
        }
        p.edit().putLong("nextAt", 0).apply();
    }

    static void scheduleRepeat(Context c, long delayMs) {
        set(c, System.currentTimeMillis() + delayMs, ACTION_REPEAT, RC_REPEAT);
    }

    static void scheduleTest(Context c, long delayMs) {
        set(c, System.currentTimeMillis() + delayMs, ACTION_TEST, RC_TEST);
    }

    static PendingIntent operation(Context c, String action, int rc) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(action);
        return PendingIntent.getBroadcast(c, rc, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void set(Context c, long at, String action, int rc) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent op = operation(c, action, rc);
        if (canExact(c)) {
            Intent show = new Intent(c, MainActivity.class);
            PendingIntent showPi = PendingIntent.getActivity(c, 10, show,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, showPi), op);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, op);
        }
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return am.canScheduleExactAlarms();
    }

    static void cancel(Context c, String action, int rc) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(operation(c, action, rc));
    }
}
