package io.github.kivancogretmenoglu.cepdefteri;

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
 * setIcon({ key }) : seçimi kaydeder; simge uygulama arka plana geçince değişir. Sonuç: { key, pending }.
 * getIcon()        : başlatıcıda etkin olanın anahtarı { key }.
 *
 * Neden arka planda: uygulamanın açıldığı takma ad, uygulama ekrandayken kapatılırsa Android o görevi kaldırır
 * (DONT_KILL_APP olsa da); uygulama kendiliğinden kapanır. Xiaomi/HyperOS gibi bazı başlatıcılar ayrıca ana
 * ekranda işe yaramayan bir kısayol bırakabilir. Bu yüzden ön planda hiçbir takma ad kapatılmaz:
 *  - ensureLauncher (ön planda güvenli): hiçbir takma ad etkin değilse istenen simgeyi açar, başka bir şey yapmaz.
 *    Uygulama açılınca (MainActivity) ve ana ekran aracı bir yayın alınca (CepWidgetProvider) çağrılır.
 *  - settle (yalnız arka planda): istenen simgeyi açar, diğerlerini kapatır. Kullanıcı uygulamadan çıkınca
 *    (MainActivity.onStop), güncelleme ve yeniden başlatma sonrasında (IconRepairReceiver) çağrılır.
 * Hiçbir takma ad etkin değilse Android başlatıcıda yalnız "Uygulama bilgileri"ni açan yapay bir simge gösterir;
 * MainActivity'deki MAIN/INFO girişi sayesinde uygulama yine de Play Store'daki "Aç" düğmesiyle açılabilir.
 *
 * Geçmiş: Aralık 2026'da eski koddan derlenen 1.0.181–184, Hamamcan (karafatma) ve Dora takma adlarını içermiyordu;
 * simgesi bunlardan biri olan kullanıcıda başlatıcıda hiç giriş kalmadı, bu takma adlar geri gelince iki simge birden
 * açık kalabildi.
 */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {

    static final String[] KEYS = { "fistik", "bilge", "ceviz", "diken", "karamel", "pamuk", "karafatma", "dora" };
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
     * Ön planda güvenli onarım: başlatıcıda hiç simge yoksa istenen simgeyi açar. Hiçbir takma adı kapatmaz
     * (fazlalık varsa settle arka planda giderir). true: bir şey değişti. Hata fırlatmaz.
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
     * Yalnız uygulama ekranda değilken: başlatıcıda yalnız istenen simge kalsın (önce aç, sonra diğerlerini kapat;
     * böylece hiçbir an simgesiz kalınmaz). true: bir şey değişti. Hata fırlatmaz.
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

    /** Kullanıcı uygulamadan çıkınca bakılan görev bilgisi. */
    static final class TaskView {
        /** Görevin en üstünde hâlâ bu uygulama var (kullanıcı çıktı; uygulama başka bir ekran açmadı). */
        final boolean userLeft;
        /** Görev hangi simgeden (takma addan) açıldı; doğrudan açıldıysa (araç, bildirim, Play'deki "Aç") null. */
        final String rootKey;

        TaskView(boolean userLeft, String rootKey) {
            this.userLeft = userLeft;
            this.rootKey = rootKey;
        }
    }

    /**
     * Etkinlik durduğunda: kullanıcı uygulamadan mı çıktı (görevin en üstünde hâlâ bu uygulama), yoksa uygulama
     * başka bir uygulamanın ekranını mı açtı (dosya seçici, paylaşım)? İkincisinde görev kaldırılırsa o ekran da
     * kapanırdı; simge değişimi sonraki çıkışa kalır. Bilinemezse çıktı sayılır.
     */
    static TaskView taskView(Context ctx, int taskId) {
        try {
            ActivityManager am = (ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE);
            if (am != null) {
                for (ActivityManager.AppTask t : am.getAppTasks()) {
                    ActivityManager.RecentTaskInfo info = t.getTaskInfo();
                    if (info == null) continue;
                    @SuppressWarnings("deprecation")
                    int id = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? info.taskId : info.persistentId;
                    if (id != taskId) continue;
                    ComponentName top = info.topActivity;
                    boolean left = top == null || ctx.getPackageName().equals(top.getPackageName());
                    return new TaskView(left, keyOf(info.baseIntent));
                }
            }
        } catch (RuntimeException e) {
            Log.w(TAG, "görev bilgisi okunamadı", e);
        }
        return new TaskView(true, null);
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

    /**
     * Simge değişimi şu an yapılmalı mı: başlatıcı istenen simgeyi göstermiyor ve ekran açık. Değişimin kendisi
     * MainActivity.onStop'ta, görev bilgisine (taskView) göre yapılır.
     */
    static boolean pendingChange(Context ctx) {
        try {
            return !settled(ctx) && interactive(ctx);
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** Bu görevin açıldığı simge, değişimde kapanacak mı (o zaman Android görevi kaldırır). */
    static boolean closesTask(Context ctx, TaskView t) {
        if (t.rootKey == null) return false;
        try {
            return !t.rootKey.equals(wanted(ctx, enabledKeys(ctx, ctx.getPackageManager())));
        } catch (RuntimeException e) {
            return false;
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
            // Başlatıcı simgesizse beklemeden aç (açmak ekrandaki uygulamayı etkilemez); değişim arka planda.
            ensureLauncher(ctx);
            JSObject ret = new JSObject();
            ret.put("key", key);
            ret.put("pending", !settled(ctx));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("simge seçilemedi", e);
        }
    }
}
