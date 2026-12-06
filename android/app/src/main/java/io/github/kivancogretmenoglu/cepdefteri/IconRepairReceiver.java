package io.github.kivancogretmenoglu.cepdefteri;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Güncelleme (MY_PACKAGE_REPLACED) ve yeniden başlatma (BOOT_COMPLETED) sonrasında başlatıcı girişini denetler:
 * hiçbir simge takma adı etkin değilse son seçileni geri açar (AppIconPlugin.ensureLauncher). Böylece simgesi
 * bozulan biri uygulamayı açamasa bile güncelleyince ya da telefonu yeniden başlatınca simgesine kavuşur.
 */
public class IconRepairReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(action) || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            AppIconPlugin.ensureLauncher(context);
        }
    }
}
