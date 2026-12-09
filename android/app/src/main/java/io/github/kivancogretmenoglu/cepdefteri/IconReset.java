package io.github.kivancogretmenoglu.cepdefteri;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;

/**
 * Uygulama simgesini kalıcı olarak varsayılan girişe (Fıstık, ".Icon_fistik") sabitler.
 *
 * Eskiden simge seçilen maskotu izliyordu: her maskot için bir activity-alias vardı ve yalnız biri açık
 * tutuluyordu. Samsung One UI gibi başlatıcılar, giriş kapanınca ana ekrandaki eski kısayolu silmiyor;
 * kısayol kapalı girişe bağlı kalıyor ve dokununca uygulama yerine "Uygulama bilgileri" açılıyor.
 * Bu yüzden özellik kaldırıldı. Takma adlar manifest'te duruyor (eski kısayollar ve kayıtlı açık/kapalı
 * durumları geçerli bir bileşene işaret etsin); burada varsayılan açılır, diğerleri kapatılır.
 *
 * Ne zaman çalışır: güncelleme kurulur kurulmaz (IconResetReceiver, uygulama açılmadan) ve her açılışta
 * (MainActivity, yedek). Durum zaten doğruysa hiçbir şey yazmaz.
 */
final class IconReset {

    /** Manifest'teki takma adların anahtarları; ilki varsayılan (manifest'te android:enabled="true"). */
    static final String[] KEYS = { "fistik", "bilge", "ceviz", "diken", "karamel", "pamuk" };

    private IconReset() {}

    static ComponentName alias(Context ctx, String key) {
        // Sınıf adı manifest'teki ad alanına göre çözülür; paket adı ise uygulama kimliğidir.
        return new ComponentName(ctx.getPackageName(), MainActivity.class.getPackage().getName() + ".Icon_" + key);
    }

    static void apply(Context ctx) {
        try {
            PackageManager pm = ctx.getPackageManager();
            // Önce varsayılanı aç: arada başlatıcıda hiç giriş kalmaması önlenir.
            ComponentName def = alias(ctx, KEYS[0]);
            int s = pm.getComponentEnabledSetting(def);
            if (s != PackageManager.COMPONENT_ENABLED_STATE_ENABLED && s != PackageManager.COMPONENT_ENABLED_STATE_DEFAULT) {
                pm.setComponentEnabledSetting(def, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            }
            // Diğerleri manifest'te kapalı; elle açılmış olanlar manifest durumuna (kapalı) döner.
            for (int i = 1; i < KEYS.length; i++) {
                ComponentName other = alias(ctx, KEYS[i]);
                if (pm.getComponentEnabledSetting(other) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
                    pm.setComponentEnabledSetting(other, PackageManager.COMPONENT_ENABLED_STATE_DEFAULT, PackageManager.DONT_KILL_APP);
                }
            }
        } catch (RuntimeException ignored) {
            // Sistem reddederse uygulama yine açılır; bir sonraki açılışta yeniden denenir.
        }
    }
}
