package io.github.kivancogretmenoglu.cepdefteri;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Güncelleme (MY_PACKAGE_REPLACED) ve yeniden başlatma (BOOT_COMPLETED) sonrasında başlatıcı girişini düzeltir:
 * hiçbir simge takma adı etkin değilse son seçileni açar, birden çoğu açıksa ya da seçilen simge değilse yalnız
 * seçileni bırakır (AppIconPlugin.applyAway; uygulama o an ekrandaysa, ör. Play güncellemeden sonra yeniden açtıysa,
 * açık görevini kapatacak adım çıkışa kalır). Böylece simgesi bozulan biri uygulamayı açamasa bile güncelleyince ya
 * da telefonu yeniden başlatınca simgesine kavuşur. (Bazı telefonlar, ör. Xiaomi, "otomatik başlatma" izni olmayan
 * uygulamaya bu yayınları iletmez; o zaman Play Store'daki "Aç" düğmesi kalır.)
 */
public class IconRepairReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(action) || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            AppIconPlugin.applyAway(context);
        }
    }
}
