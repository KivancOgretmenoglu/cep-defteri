package io.github.kivancogretmenoglu.cepdefteri;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Uygulama güncellendiği anda (kullanıcı açmadan) simgeyi varsayılana sabitler: ana ekranda kapalı
 * bir girişe bağlı kalmış eski kısayol, güncellemeyle birlikte kendiliğinden yeniden çalışır.
 */
public class IconResetReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent != null && Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) {
            IconReset.apply(context);
        }
    }
}
