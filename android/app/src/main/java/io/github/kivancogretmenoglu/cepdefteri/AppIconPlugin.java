package io.github.kivancogretmenoglu.cepdefteri;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Uygulama simgesi seçilen maskotu izler. AndroidManifest.xml'de her maskot için bir
 * activity-alias (".Icon_<anahtar>") vardır; yalnız biri etkin olur ve başlatıcıda o görünür.
 * setIcon({ key }) : seçileni etkinleştirir, diğerlerini kapatır (önce etkinleştir, sonra kapat:
 *                    başlatıcıda hiç simge kalmaması önlenir). Sonuç: { key, changed }.
 * getIcon()        : etkin olanın anahtarı { key }.
 *
 * Onarım (ensureLauncher): hiçbir takma ad etkin değilse Android başlatıcıda yalnız "Uygulama bilgileri"ni açan
 * yapay bir simge gösterir ve uygulama simgeden açılamaz. Bu durumda son seçilen (yoksa varsayılan) simge yeniden
 * etkinleştirilir. Birden çok takma ad etkinse (başlatıcıda iki simge) biri bırakılır. Uygulama açılınca
 * (MainActivity), ana ekran aracı bir yayın alınca (CepWidgetProvider), güncelleme ve yeniden başlatma sonrasında
 * (IconRepairReceiver) çağrılır.
 *
 * Neden: Aralık 2026'da eski koddan derlenen 1.0.181–184, Hamamcan (karafatma) ve Dora takma adlarını içermiyordu.
 * Simgesi bunlardan biri olan kullanıcıda başlatıcıda hiç giriş kalmadı; 1.0.183 varsayılanı (Fıstık) açtı. Bu
 * sürümle Hamamcan/Dora takma adları geri geldiğinde ikisi birden açık kalabilir.
 */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {

    static final String[] KEYS = { "fistik", "bilge", "ceviz", "diken", "karamel", "pamuk", "karafatma", "dora" };
    /** Manifest'te varsayılan olarak etkin olan takma ad */
    static final String DEFAULT_KEY = "fistik";
    /** Kullanıcının son seçtiği simge; onarımda bu geri getirilir. */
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

    static String activeKey(Context ctx) {
        PackageManager pm = ctx.getPackageManager();
        for (String k : KEYS) {
            if (isEnabled(pm, alias(ctx, k), k)) return k;
        }
        return DEFAULT_KEY;
    }

    @PluginMethod
    public void getIcon(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("key", activeKey(getContext()));
        call.resolve(ret);
    }

    /**
     * Başlatıcıda tam bir giriş kalmasını sağlar:
     *  - hiç etkin takma ad yoksa son seçileni (app_icon tercihi; yoksa varsayılanı) açar,
     *  - birden çoğu etkinse birini bırakır: son seçilen etkinse o; değilse varsayılan dışındaki ilk etkin
     *    (kullanıcının seçtiği maskot simgesi; varsayılanı yalnız onarım açmış olabilir); o da yoksa varsayılan.
     * true: bir şey değişti. Hata fırlatmaz (çağıranlar açılış, araç ve yayın alıcısı).
     */
    static synchronized boolean ensureLauncher(Context ctx) {
        try {
            PackageManager pm = ctx.getPackageManager();
            String pref = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(PREF_KEY, null);
            java.util.List<String> on = new java.util.ArrayList<>();
            for (String k : KEYS) if (isEnabled(pm, alias(ctx, k), k)) on.add(k);
            if (on.size() == 1) return false;
            String keep;
            if (on.isEmpty()) {
                keep = isKnown(pref) ? pref : DEFAULT_KEY;
            } else if (pref != null && on.contains(pref)) {
                keep = pref;
            } else {
                keep = DEFAULT_KEY;
                for (String k : on) {
                    if (!DEFAULT_KEY.equals(k)) {
                        keep = k;
                        break;
                    }
                }
            }
            if (!on.contains(keep)) {
                pm.setComponentEnabledSetting(alias(ctx, keep), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            }
            for (String k : on) {
                if (!k.equals(keep)) {
                    pm.setComponentEnabledSetting(alias(ctx, k), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
                }
            }
            Log.w(TAG, "başlatıcıda " + on.size() + " simge vardı; yalnız '" + keep + "' bırakıldı");
            return true;
        } catch (RuntimeException e) {
            Log.w(TAG, "başlatıcı girişi onarılamadı", e);
            return false;
        }
    }

    /**
     * Seçilen simgeyi etkinleştirir, diğerlerini kapatır (önce aç, sonra kapat). ensureLauncher ile aynı kilidi
     * kullanır: ikisi aynı anda çalışıp iki simgeyi birden açık bırakmasın. true: bir şey değişti.
     */
    static synchronized boolean switchTo(Context ctx, String key) {
        PackageManager pm = ctx.getPackageManager();
        // Önce kaydet: değişiklik yarıda kalırsa onarım istenen simgeyi geri getirir.
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(PREF_KEY, key).apply();
        boolean changed = false;
        ComponentName target = alias(ctx, key);
        if (!isEnabled(pm, target, key)) {
            pm.setComponentEnabledSetting(target, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            changed = true;
        }
        for (String k : KEYS) {
            if (k.equals(key)) continue;
            ComponentName other = alias(ctx, k);
            if (isEnabled(pm, other, k)) {
                pm.setComponentEnabledSetting(other, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
                changed = true;
            }
        }
        // Son denetim: seçilen hâlâ kapalı görünüyorsa (sistem bir adımı uygulamadıysa) yeniden aç.
        if (!isEnabled(pm, target, key)) {
            pm.setComponentEnabledSetting(target, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            changed = true;
        }
        return changed;
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        String key = call.getString("key");
        if (!isKnown(key)) {
            call.reject("bilinmeyen simge: " + key);
            return;
        }
        boolean changed;
        try {
            changed = switchTo(getContext(), key);
        } catch (Exception e) {
            ensureLauncher(getContext());
            call.reject("simge değiştirilemedi", e);
            return;
        }
        JSObject ret = new JSObject();
        ret.put("key", key);
        ret.put("changed", changed);
        call.resolve(ret);
    }
}
