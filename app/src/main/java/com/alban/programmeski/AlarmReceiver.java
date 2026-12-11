package com.alban.programmeski;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;

/** Reçoit les déclenchements d'alarme et affiche la notification sonore. */
public class AlarmReceiver extends BroadcastReceiver {
    static final String CHANNEL = "alarme_seance_v1";
    static final int NOTIF_ID = 42;

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent.getAction();
        if (a == null) return;
        switch (a) {
            case AlarmScheduler.ACTION_SKIP:
                AlarmScheduler.ack(c);
                break;
            case AlarmScheduler.ACTION_DAILY:
                AlarmScheduler.scheduleNextAfter(c, System.currentTimeMillis() + 60_000L);
                if (AlarmScheduler.isAcked(c)) return;
                AlarmScheduler.prefs(c).edit().putString("ringingDate", AlarmScheduler.today()).apply();
                ring(c, false);
                AlarmScheduler.scheduleRepeat(c, AlarmScheduler.REPEAT_MS);
                break;
            case AlarmScheduler.ACTION_REPEAT:
                if (AlarmScheduler.isAcked(c)) return;
                String ringing = AlarmScheduler.prefs(c).getString("ringingDate", "");
                if (!AlarmScheduler.today().equals(ringing)) return;
                ring(c, false);
                AlarmScheduler.scheduleRepeat(c, AlarmScheduler.REPEAT_MS);
                break;
            case AlarmScheduler.ACTION_TEST:
                ring(c, true);
                break;
            default:
                break;
        }
    }

    static void ensureChannel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Alarme de séance",
                NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Sonne toutes les 5 minutes jusqu'à ce que tu commences la séance");
        Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        ch.setSound(sound, new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[]{0, 700, 400, 700, 400, 700});
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        ch.setBypassDnd(true);
        nm.createNotificationChannel(ch);
    }

    static void ring(Context c, boolean test) {
        ensureChannel(c);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;

        Intent start = new Intent(c, MainActivity.class)
                .setAction(MainActivity.ACTION_START)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent piStart = PendingIntent.getActivity(c, 20, start, flags);

        Intent open = new Intent(c, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent piOpen = PendingIntent.getActivity(c, 21, open, flags);

        Intent skip = new Intent(c, AlarmReceiver.class).setAction(AlarmScheduler.ACTION_SKIP);
        PendingIntent piSkip = PendingIntent.getBroadcast(c, 22, skip, flags);

        String[] info = Plan.describeToday(c);
        String title = test ? "Test de l'alarme" : info[0];
        String text = test ? "L'alarme fonctionne. Elle sonnera toutes les 5 minutes jusqu'à « Je commence »." : info[1];

        Notification n = new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_notif)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setCategory(Notification.CATEGORY_ALARM)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setWhen(System.currentTimeMillis())
                .setShowWhen(true)
                .setContentIntent(piOpen)
                .setAutoCancel(false)
                .addAction(new Notification.Action.Builder((Icon) null, "Je commence", piStart).build())
                .addAction(new Notification.Action.Builder((Icon) null, "Repos aujourd'hui", piSkip).build())
                .build();

        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.cancel(NOTIF_ID);
        nm.notify(NOTIF_ID, n);
    }

    static void cancelNotification(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.cancel(NOTIF_ID);
    }
}
