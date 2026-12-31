package tn.thabat.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.ArrayList;
import java.util.List;

/* 3.227: the launcher icon in the theme colour. Each colour is an activity-alias (Ic_<colour>, manifest) with its own icon;
   exactly one is enabled. The app asks for a colour (Bridge.appIcon); the switch is made only when the app goes to the
   background (MainActivity.onStop), because some launchers close the task or move the home-screen icon when it happens.
   3.237.2: all 15 theme colours (the six added later were refused silently), and what is on now is read from the system:
   a saved note of it could be wrong after a reinstall that brings the settings back, and the icon then never changed. */
final class IconSw {
    static final String[] K = {"yellow", "gold", "orange", "red", "pink", "purple", "darkblue", "lightblue", "green",
        "masjid", "desert", "night", "ivory", "ink", "mgold"};

    static void want(Context c, String k) {
        for (String x : K) if (x.equals(k)) { c.getSharedPreferences("thabat", 0).edit().putString("icon", k).apply(); return; }
    }

    private static ComponentName cn(Context c, String k) { return new ComponentName(c.getPackageName(), "tn.thabat.app.Ic_" + k); }

    private static boolean on(PackageManager pm, Context c, String k) {
        int s = pm.getComponentEnabledSetting(cn(c, k));
        return s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? k.equals("yellow") : s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
    }

    static void apply(Context c) {
        try {
            String want = c.getSharedPreferences("thabat", 0).getString("icon", null);
            if (want == null) return;
            PackageManager pm = c.getPackageManager();
            List<String> off = new ArrayList<>();
            for (String k : K) if (!k.equals(want) && on(pm, c, k)) off.add(k);
            boolean add = !on(pm, c, want);
            if (!add && off.isEmpty()) return;
            int yes = PackageManager.COMPONENT_ENABLED_STATE_ENABLED, no = PackageManager.COMPONENT_ENABLED_STATE_DISABLED, f = PackageManager.DONT_KILL_APP;
            if (Build.VERSION.SDK_INT >= 33) {   /* all in one step: the launcher hears of it once */
                List<PackageManager.ComponentEnabledSetting> L = new ArrayList<>();
                if (add) L.add(new PackageManager.ComponentEnabledSetting(cn(c, want), yes, f));
                for (String k : off) L.add(new PackageManager.ComponentEnabledSetting(cn(c, k), no, f));
                pm.setComponentEnabledSettings(L);
                return;
            }
            /* the new one first, so there is never a moment with no launcher entry */
            if (add) pm.setComponentEnabledSetting(cn(c, want), yes, f);
            for (String k : off) pm.setComponentEnabledSetting(cn(c, k), no, f);
        } catch (Throwable t) { android.util.Log.w("Thabat", "launcher icon", t); }
    }
}
