package com.alban.programmeski;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/** Replanifie l'alarme après un redémarrage, une mise à jour ou un changement d'heure. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        AlarmScheduler.scheduleNext(c);
        SharedPreferences p = AlarmScheduler.prefs(c);
        boolean ringingToday = AlarmScheduler.today().equals(p.getString("ringingDate", ""));
        if (p.getBoolean("enabled", false) && ringingToday && !AlarmScheduler.isAcked(c)) {
            AlarmScheduler.scheduleRepeat(c, 60_000L);
        }
    }
}
