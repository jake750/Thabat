package tn.thabat.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;

/* 3.227: the launcher icon in the theme colour. Each colour is an activity-alias (Ic_<colour>, manifest) with its own icon;
   exactly one is enabled. The app asks for a colour (Bridge.appIcon); the switch is made only when the app goes to the
   background (MainActivity.onStop), because some launchers close the task or move the home-screen icon when it happens. */
final class IconSw {
    static final String[] K = {"yellow", "gold", "orange", "red", "pink", "purple", "darkblue", "lightblue", "green"};

    static void want(Context c, String k) {
        for (String x : K) if (x.equals(k)) { c.getSharedPreferences("thabat", 0).edit().putString("icon", k).apply(); return; }
    }

    static void apply(Context c) {
        try {
            SharedPreferences p = c.getSharedPreferences("thabat", 0);
            String want = p.getString("icon", null);
            if (want == null || want.equals(p.getString("iconNow", "yellow"))) return;
            PackageManager pm = c.getPackageManager();
            String pk = c.getPackageName();
            /* the new one first, so there is never a moment with no launcher entry */
            pm.setComponentEnabledSetting(new ComponentName(pk, "tn.thabat.app.Ic_" + want), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            for (String k : K) if (!k.equals(want))
                pm.setComponentEnabledSetting(new ComponentName(pk, "tn.thabat.app.Ic_" + k), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
            p.edit().putString("iconNow", want).apply();
        } catch (Throwable t) {}
    }
}
