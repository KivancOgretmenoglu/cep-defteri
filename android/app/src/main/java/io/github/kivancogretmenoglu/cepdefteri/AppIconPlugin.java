package io.github.kivancogretmenoglu.cepdefteri;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.PowerManager;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/**
 * Uygulama simgesi seçilen maskotu izler. AndroidManifest.xml'de her maskot için bir
 * activity-alias (".Icon_<anahtar>") vardır; yalnız biri etkin olur ve başlatıcıda o görünür.
 * setIcon({ key }) : seçimi kaydeder; güvenliyse simgeyi hemen değiştirir. Sonuç: { key, pending }
 *                    (pending: simge kullanıcı uygulamadan çıkınca değişecek).
 * getIcon()        : başlatıcıda etkin olanın anahtarı { key }.
 *
 * Kural: uygulamanın açıldığı takma ad (görevin kökü) uygulama ekrandayken kapatılmaz. Kapatılırsa Android o görevi
 * kaldırır (DONT_KILL_APP olsa da) ve uygulama kendiliğinden kapanır; Xiaomi/HyperOS gibi bazı başlatıcılar ayrıca
 * ana ekranda işe yaramayan bir kısayol bırakabilir. Buna göre:
 *  - Görevin kökü istenen simge ya da hiçbir takma ad değilse (araçtan, bildirimden, Play'deki "Aç"tan açıldıysa)
 *    değişim hemen yapılır (settleIfSafe: setIcon ve açılış).
 *  - Değilse kullanıcı uygulamadan çıkınca (MainActivity.onStop → planLeave): görev kapanmayacaksa hemen; kapanacaksa
 *    çok kısa bir beklemeyle görev kaldırılır ve simge değişir. Bazı telefonlar (Xiaomi/HyperOS) arka plana geçen
 *    uygulamayı hemen dondurabildiğinden IconJobService aynı işi birkaç saniye sonra yeniden dener (applyAway).
 *  - Güncelleme ve yeniden başlatma sonrasında IconRepairReceiver (applyAway).
 *  - ensureLauncher (her an güvenli): hiçbir takma ad etkin değilse istenen simgeyi açar, başka bir şey yapmaz.
 * Hiçbir takma ad etkin değilse Android başlatıcıda yalnız "Uygulama bilgileri"ni açan yapay bir simge gösterir;
 * MainActivity'deki MAIN/INFO girişi sayesinde uygulama yine de Play Store'daki "Aç" düğmesiyle açılabilir.
 *
 * Geçmiş: Aralık 2026'da eski koddan derlenen 1.0.181–184, Hamamcan (karafatma) ve Dora takma adlarını içermiyordu;
 * simgesi bunlardan biri olan kullanıcıda başlatıcıda hiç giriş kalmadı, bu takma adlar geri gelince iki simge birden
 * açık kalabildi. 1.1.187 değişimi çıkıştan bir saniye sonra yapıyordu ve Redmi Note 14'te (HyperOS) simge hiç
 * değişmedi; en olası neden sürecin bu sürede dondurulmasıydı (cihazda doğrulanmadı). 1.1.188: çok kısa bekleme +
 * iş zamanlayıcısı yedeği.
 */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {

    static final String[] KEYS = { "fistik", "bilge", "ceviz", "diken", "karamel", "pamuk", "karafatma", "dora", "kartopu", "bambu", "tarcin", "tospik" };
    /** Manifest'te varsayılan olarak etkin olan takma ad */
    static final String DEFAULT_KEY = "fistik";
    /** Kullanıcının son seçtiği simge (istenen simge). */
    static final String PREFS = "app_icon";
    static final String PREF_KEY = "key";
    private static final String TAG = "AppIcon";

    static ComponentName alias(Context ctx, String key) {
        // Sınıf adı manifest'teki ad alanına (namespace) göre çözülür; paket adı ise uygulama kimliğidir.
        return new ComponentName(ctx.getPackageName(), MainActivity.class.getPackage().getName() + ".Icon_" + key);
    }

    static boolean isKnown(String key) {
        if (key == null) return false;
        for (String k : KEYS) if (k.equals(key)) return true;
        return false;
    }

    static boolean isEnabled(PackageManager pm, ComponentName cn, String key) {
        int s = pm.getComponentEnabledSetting(cn);
        if (s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) return true;
        if (s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT) return DEFAULT_KEY.equals(key);
        return false;
    }

    /** Başlatıcıda etkin takma adlar (KEYS sırasıyla). */
    static List<String> enabledKeys(Context ctx, PackageManager pm) {
        List<String> on = new ArrayList<>();
        for (String k : KEYS) if (isEnabled(pm, alias(ctx, k), k)) on.add(k);
        return on;
    }

    static String savedKey(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(PREF_KEY, null);
    }

    /**
     * Başlatıcıda kalması gereken simge: son seçilen (tercih); seçim kaydı yoksa şimdi etkin olan (birden çoksa
     * varsayılan dışındaki ilki: kullanıcının seçtiği maskot simgesi; varsayılanı yalnız onarım açmış olabilir);
     * hiçbiri yoksa varsayılan.
     */
    static String wanted(Context ctx, List<String> on) {
        String pref = savedKey(ctx);
        if (isKnown(pref)) return pref;
        for (String k : on) if (!DEFAULT_KEY.equals(k)) return k;
        return DEFAULT_KEY;
    }

    static String activeKey(Context ctx) {
        List<String> on = enabledKeys(ctx, ctx.getPackageManager());
        if (on.isEmpty()) return DEFAULT_KEY;
        String want = wanted(ctx, on);
        return on.contains(want) ? want : on.get(0);
    }

    private static void set(PackageManager pm, ComponentName cn, boolean on) {
        pm.setComponentEnabledSetting(
            cn,
            on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
            PackageManager.DONT_KILL_APP
        );
    }

    /**
     * Her an güvenli onarım: başlatıcıda hiç simge yoksa istenen simgeyi açar. Hiçbir takma adı kapatmaz
     * (fazlalığı settle giderir). true: bir şey değişti. Hata fırlatmaz.
     */
    static synchronized boolean ensureLauncher(Context ctx) {
        try {
            PackageManager pm = ctx.getPackageManager();
            List<String> on = enabledKeys(ctx, pm);
            if (!on.isEmpty()) return false;
            String keep = wanted(ctx, on);
            set(pm, alias(ctx, keep), true);
            Log.w(TAG, "başlatıcıda simge yoktu; '" + keep + "' açıldı");
            return true;
        } catch (RuntimeException e) {
            Log.w(TAG, "başlatıcı girişi onarılamadı", e);
            return false;
        }
    }

    /**
     * Başlatıcıda yalnız istenen simge kalsın (önce aç, sonra diğerlerini kapat; böylece hiçbir an simgesiz
     * kalınmaz). Çağıran, ekrandaki görevin açıldığı simgenin kapanmayacağından emin olmalı (settleIfSafe,
     * planLeave, applyAway). true: bir şey değişti. Hata fırlatmaz.
     */
    static synchronized boolean settle(Context ctx) {
        try {
            PackageManager pm = ctx.getPackageManager();
            List<String> on = enabledKeys(ctx, pm);
            String keep = wanted(ctx, on);
            if (on.size() == 1 && on.get(0).equals(keep)) return false;
            ComponentName target = alias(ctx, keep);
            if (!on.contains(keep)) set(pm, target, true);
            for (String k : on) {
                if (!k.equals(keep)) set(pm, alias(ctx, k), false);
            }
            // Son denetim: istenen hâlâ kapalı görünüyorsa (sistem bir adımı uygulamadıysa) yeniden aç.
            if (!isEnabled(pm, target, keep)) set(pm, target, true);
            Log.i(TAG, "simge '" + keep + "' oldu (önce: " + on + ")");
            return true;
        } catch (RuntimeException e) {
            Log.w(TAG, "simge değiştirilemedi", e);
            ensureLauncher(ctx);
            return false;
        }
    }

    /** Başlatıcı istenen simgeyi mi gösteriyor (tek ve doğru takma ad etkin). */
    static boolean settled(Context ctx) {
        List<String> on = enabledKeys(ctx, ctx.getPackageManager());
        return on.size() == 1 && on.get(0).equals(wanted(ctx, on));
    }

    /** Ekran açık mı: ekran kapatılınca durdurulan uygulamanın simgesi değiştirilmez (sonraki çıkışa kalır). */
    static boolean interactive(Context ctx) {
        try {
            PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
            return pm == null || pm.isInteractive();
        } catch (RuntimeException e) {
            return true;
        }
    }

    /** Bir görevin simge açısından durumu. */
    static final class TaskView {
        /** Görev bulundu ve okundu (bulunamazsa diğer alanlar varsayılandır). */
        final boolean known;
        /** Görevin en üstünde hâlâ bu uygulama var (kullanıcı çıktı; uygulama başka bir ekran açmadı). */
        final boolean userLeft;
        /** Görev hangi simgeden (takma addan) açıldı; doğrudan açıldıysa (araç, bildirim, Play'deki "Aç") null. */
        final String rootKey;

        TaskView(boolean known, boolean userLeft, String rootKey) {
            this.known = known;
            this.userLeft = userLeft;
            this.rootKey = rootKey;
        }
    }

    static TaskView view(Context ctx, ActivityManager.RecentTaskInfo info) {
        ComponentName top = info.topActivity;
        boolean left = top == null || ctx.getPackageName().equals(top.getPackageName());
        return new TaskView(true, left, keyOf(info.baseIntent));
    }

    @SuppressWarnings("deprecation")
    static int idOf(ActivityManager.RecentTaskInfo info) {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? info.taskId : info.persistentId;
    }

    /** Uygulamanın görevleri; okunamazsa null. */
    static List<ActivityManager.AppTask> appTasks(Context ctx) {
        try {
            ActivityManager am = (ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE);
            return am == null ? null : am.getAppTasks();
        } catch (RuntimeException e) {
            Log.w(TAG, "görevler okunamadı", e);
            return null;
        }
    }

    /**
     * Verilen görevin durumu: kullanıcı uygulamadan mı çıktı (görevin en üstünde hâlâ bu uygulama), yoksa uygulama
     * başka bir uygulamanın ekranını mı açtı (dosya seçici, paylaşım, Play'in güncelleme penceresi)? İkincisinde
     * görev kaldırılırsa o ekran da kapanırdı. Bulunamazsa known=false (çıktı sayılır, kökü bilinmez).
     */
    static TaskView taskView(Context ctx, int taskId) {
        List<ActivityManager.AppTask> tasks = appTasks(ctx);
        if (tasks != null) {
            try {
                for (ActivityManager.AppTask t : tasks) {
                    ActivityManager.RecentTaskInfo info = t.getTaskInfo();
                    if (info != null && idOf(info) == taskId) return view(ctx, info);
                }
            } catch (RuntimeException e) {
                Log.w(TAG, "görev bilgisi okunamadı", e);
            }
        }
        return new TaskView(false, true, null);
    }

    /** Niyet bir simge takma adını açıyorsa onun anahtarı. */
    static String keyOf(Intent intent) {
        ComponentName cn = intent == null ? null : intent.getComponent();
        if (cn == null) return null;
        String prefix = MainActivity.class.getPackage().getName() + ".Icon_";
        String c = cn.getClassName();
        if (c == null || !c.startsWith(prefix)) return null;
        String k = c.substring(prefix.length());
        return isKnown(k) ? k : null;
    }

    /** Bu görevin açıldığı simge, değişimde kapanacak mı (o zaman Android görevi kaldırır). */
    static boolean closesTask(Context ctx, TaskView t) {
        if (t.rootKey == null) return false;
        try {
            return !t.rootKey.equals(wanted(ctx, enabledKeys(ctx, ctx.getPackageManager())));
        } catch (RuntimeException e) {
            return true;
        }
    }

    /**
     * Ekrandayken de güvenli değişim: görevin açıldığı simge kapanmayacaksa (kök istenen simge ya da hiçbir takma ad
     * değil) simgeyi şimdi değiştirir. Görev okunamazsa dokunmaz. true: başlatıcı şimdi istenen simgeyi gösteriyor.
     */
    static synchronized boolean settleIfSafe(Context ctx, int taskId) {
        try {
            if (settled(ctx)) return true;
            TaskView t = taskView(ctx, taskId);
            if (!t.known || closesTask(ctx, t)) return false;
            settle(ctx);
            return settled(ctx);
        } catch (RuntimeException e) {
            Log.w(TAG, "simge denetlenemedi", e);
            return false;
        }
    }

    /** Kullanıcı uygulamadan çıkınca (MainActivity.onStop) yapılacak iş. */
    static final int LEAVE_NOTHING = 0;
    /** Görev etkilenmez: simge hemen değişir. */
    static final int LEAVE_SETTLE = 1;
    /** Görev simgeyle birlikte kapanacak: önce görev kaldırılır, sonra simge değişir. */
    static final int LEAVE_CLOSE = 2;
    /** Şimdi olmaz (ekran kapatıldı ya da uygulamanın açtığı başka bir ekran açık): sonraki çıkışa kalır. */
    static final int LEAVE_LATER = 3;

    static int planLeave(Context ctx, int taskId) {
        try {
            if (settled(ctx)) return LEAVE_NOTHING;
            TaskView t = taskView(ctx, taskId);
            // Görev okunamadı: kökü bilinmez; ekran açıksa çıkılmış sayılır ve simge değişir (görevi Android kaldırır).
            if (!t.known) return interactive(ctx) ? LEAVE_SETTLE : LEAVE_LATER;
            if (!closesTask(ctx, t)) return LEAVE_SETTLE;
            if (!t.userLeft || !interactive(ctx)) return LEAVE_LATER;
            return LEAVE_CLOSE;
        } catch (RuntimeException e) {
            Log.w(TAG, "çıkış denetlenemedi", e);
            return LEAVE_NOTHING;
        }
    }

    /**
     * Uygulama ekranda mı (ya da ekrana geliyor mu): sistemin bu süreç için bildirdiği önem düzeyi "görünür" ya da
     * üstü. Donmuş süreç kullanıcı dönerken uyandığında MainActivity.onStart'tan önce çalışan işler bunu görür.
     * Bilinemezse null.
     */
    static Boolean appVisible() {
        try {
            ActivityManager.RunningAppProcessInfo i = new ActivityManager.RunningAppProcessInfo();
            ActivityManager.getMyMemoryState(i);
            return i.importance <= ActivityManager.RunningAppProcessInfo.IMPORTANCE_VISIBLE;
        } catch (RuntimeException e) {
            return null;
        }
    }

    /**
     * Uygulama ekranda değilken (IconJobService, IconRepairReceiver): istenen simgeye geçer; kapanacak simgeden
     * açılmış görevleri önce kaldırır (yoksa "son uygulamalar"da dokununca açılmayan bir kart kalabilir). Uygulama
     * ekrandaysa, bilinemiyorsa ya da görevin üstünde uygulamanın açtığı başka bir ekran varsa (dosya seçici) yalnız
     * güvenli kısmı yapar. true: bir şey değişti. Hata fırlatmaz.
     */
    static synchronized boolean applyAway(Context ctx) {
        try {
            if (settled(ctx)) return false;
            Boolean visible = appVisible();
            boolean away = !MainActivity.onScreen && Boolean.FALSE.equals(visible);
            List<ActivityManager.AppTask> tasks = appTasks(ctx);
            if (tasks == null) {
                if (away) return settle(ctx);
                return ensureLauncher(ctx);
            }
            List<ActivityManager.AppTask> close = new ArrayList<>();
            for (ActivityManager.AppTask t : tasks) {
                ActivityManager.RecentTaskInfo info = t.getTaskInfo();
                if (info == null) continue;
                TaskView v = view(ctx, info);
                if (!closesTask(ctx, v)) continue;
                if (!away || !v.userLeft) return ensureLauncher(ctx);
                close.add(t);
            }
            for (ActivityManager.AppTask t : close) {
                try {
                    t.finishAndRemoveTask();
                } catch (RuntimeException e) {
                    Log.w(TAG, "görev kaldırılamadı", e);
                }
            }
            return settle(ctx);
        } catch (RuntimeException e) {
            Log.w(TAG, "simge değiştirilemedi", e);
            return ensureLauncher(ctx);
        }
    }

    @PluginMethod
    public void getIcon(PluginCall call) {
        try {
            JSObject ret = new JSObject();
            ret.put("key", activeKey(getContext()));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("simge okunamadı", e);
        }
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        String key = call.getString("key");
        if (!isKnown(key)) {
            call.reject("bilinmeyen simge: " + key);
            return;
        }
        try {
            Context ctx = getContext();
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(PREF_KEY, key).apply();
            // Başlatıcı simgesizse beklemeden aç (açmak ekrandaki uygulamayı etkilemez).
            ensureLauncher(ctx);
            // Görev bu simgeye bağlı değilse (ör. araçtan açıldı) simge hemen değişir; değilse çıkınca.
            Activity act = getActivity();
            boolean now = act != null && settleIfSafe(ctx, act.getTaskId());
            JSObject ret = new JSObject();
            ret.put("key", key);
            ret.put("pending", !now && !settled(ctx));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("simge seçilemedi", e);
        }
    }
}
