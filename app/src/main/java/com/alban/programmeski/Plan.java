package com.alban.programmeski;

import android.content.Context;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/** Version minimale du planning, pour le texte de la notification. */
final class Plan {
    /** Index = Calendar.DAY_OF_WEEK - 1 (0 = dimanche). */
    private static final String[] SESSION = {
            "Repos",
            "Séance A : jambes et mollet",
            "Séance B : dos, gainage, équilibre + vélo",
            "Séance A : jambes et mollet",
            "Séance B : dos, gainage, équilibre + vélo",
            "Séance A : jambes et mollet",
            "Vélo ou marche longue"
    };

    private Plan() {}

    private static void zero(Calendar c) {
        c.set(Calendar.HOUR_OF_DAY, 0);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
    }

    static long daysSinceStart(Context c) {
        String s = AlarmScheduler.prefs(c).getString("startDate", "");
        if (s.isEmpty()) return Long.MIN_VALUE;
        try {
            Date d = new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(s);
            if (d == null) return Long.MIN_VALUE;
            Calendar a = Calendar.getInstance();
            a.setTime(d);
            zero(a);
            Calendar b = Calendar.getInstance();
            zero(b);
            return Math.round((b.getTimeInMillis() - a.getTimeInMillis()) / 86400000.0);
        } catch (ParseException e) {
            return Long.MIN_VALUE;
        }
    }

    static String[] describeToday(Context c) {
        Calendar now = Calendar.getInstance();
        String title = SESSION[now.get(Calendar.DAY_OF_WEEK) - 1];
        String text = "Appuie sur « Je commence » pour arrêter l'alarme.";
        long d = daysSinceStart(c);
        if (d != Long.MIN_VALUE && d >= 0) {
            long week = d / 7 + 1;
            title = title + (week <= 4 ? " · semaine " + week : " · maintien");
            if (d % 14 == 0) text = "Jour de test (tous les 14 jours). " + text;
        }
        return new String[]{title, text};
    }
}
