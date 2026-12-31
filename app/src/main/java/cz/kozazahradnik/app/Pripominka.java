package cz.kozazahradnik.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Ranni pripominka kolem sedme. Stranka preda texty na 14 dni dopredu,
 * tady se jen ukaze ten dnesni. Kdyz na den nic neni, telefon mlci.
 */
public class Pripominka extends BroadcastReceiver {

    private static final String BUDIK = "cz.kozazahradnik.RANO";
    private static final String KANAL = "prace";
    private static final int HODINA = 7;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("pripominky", Context.MODE_PRIVATE);
    }

    static void uloz(Context c, String json) {
        prefs(c).edit().putString("plan", json == null ? "{}" : json).apply();
        naplanuj(c);
    }

    private static PendingIntent zamer(Context c) {
        return PendingIntent.getBroadcast(c, 7,
                new Intent(c, Pripominka.class).setAction(BUDIK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void naplanuj(Context c) {
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (a == null) return;
        if (prefs(c).getString("plan", "{}").length() < 5) {
            a.cancel(zamer(c));
            return;
        }
        Calendar k = Calendar.getInstance();
        k.set(Calendar.HOUR_OF_DAY, HODINA);
        k.set(Calendar.MINUTE, 0);
        k.set(Calendar.SECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(Calendar.DAY_OF_YEAR, 1);
        a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), zamer(c));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (BUDIK.equals(i.getAction())) {
            try {
                String dnes = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                String t = new JSONObject(prefs(c).getString("plan", "{}")).optString(dnes, "");
                if (t.length() > 0) ukaz(c, t);
            } catch (Exception ignored) {
            }
        }
        naplanuj(c);
    }

    private static void ukaz(Context c, String text) {
        NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (n == null) return;
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            n.createNotificationChannel(new NotificationChannel(KANAL, "Práce na zahradě",
                    NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, KANAL);
        } else {
            b = new Notification.Builder(c);
        }
        PendingIntent otevri = PendingIntent.getActivity(c, 8,
                new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        b.setSmallIcon(R.drawable.ic_pripominka)
                .setContentTitle("Dnes na zahradě")
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(otevri)
                .setAutoCancel(true);
        n.notify(1, b.build());
    }
}
