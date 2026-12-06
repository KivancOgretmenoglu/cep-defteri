package io.github.kivancogretmenoglu.cepdefteri;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Uygulamaya özel yerel eklentiler, köprü kurulmadan önce kaydedilmeli.
        registerPlugin(WidgetBridgePlugin.class);
        registerPlugin(AppIconPlugin.class);
        registerPlugin(ShortcutsPlugin.class);
        super.onCreate(savedInstanceState);
        // Başlatıcıda hiç simge kalmadıysa (tüm simge takma adları kapalı) son seçileni geri aç. Ekrandayken
        // yalnız açılır, hiçbir takma ad kapatılmaz: açılan takma ad kapanırsa Android uygulamayı kapatır.
        final Context app = getApplicationContext();
        new Thread(() -> AppIconPlugin.ensureLauncher(app), "icon-repair").start();
    }

    private final Handler main = new Handler(Looper.getMainLooper());
    /** onStart ile onStop arası: uygulama ekranda. */
    private volatile boolean shown;
    private long stoppedAt;

    @Override
    public void onStart() {
        super.onStart();
        shown = true;
        main.removeCallbacks(settleIcon);
    }

    /**
     * Kullanıcı uygulamadan çıkınca bekleyen simge değişimi (maskot ya da "simge maskotu izlesin" değişti) ve
     * fazladan açık kalmış simgeler burada düzeltilir (AppIconPlugin.settle). Ekran döndürmede, ekran
     * kapatılınca ya da uygulamanın açtığı başka bir ekran (dosya seçici, paylaşım) sırasında yapılmaz.
     * Uygulamanın arka plana geçerken yaptığı işler (araç, otomatik yedek) bitsin diye bir saniye beklenir.
     */
    @Override
    public void onStop() {
        super.onStop();
        shown = false;
        main.removeCallbacks(settleIcon);
        if (isChangingConfigurations()) return;
        stoppedAt = SystemClock.elapsedRealtime();
        main.postDelayed(settleIcon, 1000);
    }

    private final Runnable settleIcon = () -> {
        // Uygulama geri geldiyse ya da süreç uzun süre bekletilip (telefon arka plandaki uygulamayı dondurur)
        // kullanıcı dönerken uyandıysa şimdi yapılmaz; sonraki çıkışa kalır.
        if (shown || SystemClock.elapsedRealtime() - stoppedAt > 5000) return;
        final Context app = getApplicationContext();
        final int taskId = getTaskId();
        new Thread(() -> {
            if (!AppIconPlugin.pendingChange(app)) return;
            AppIconPlugin.TaskView t = AppIconPlugin.taskView(app, taskId);
            if (!t.userLeft) return;
            if (!AppIconPlugin.closesTask(app, t)) {
                AppIconPlugin.settle(app);
                return;
            }
            // Görev kapanacak simgeden açılmış: Android takma ad kapanınca görevi zaten kaldırır, ama "son
            // uygulamalar"da dokununca açılmayan bir kart bırakabilir. Görevi önce biz kapatırız.
            main.post(() -> {
                if (shown) return;
                if (!isFinishing()) finishAndRemoveTask();
                new Thread(() -> AppIconPlugin.settle(app), "icon-settle").start();
            });
        }, "icon-settle").start();
    };

    /**
     * BridgeActivity açılıştaki niyeti de buradan geçirir (load → onNewIntent(getIntent())).
     * "://add" derin bağlantısıyla (araçtaki Gider/Gelir, + Ekle ya da hızlı ayarlar kutucuğu) gelindiyse
     * araçtaki maskot "yazmaya gidiyorum" pozuna geçer. Bağlantının kendisini JS tarafı (appUrlOpen) işler.
     */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        try {
            if (intent != null && Intent.ACTION_VIEW.equals(intent.getAction())) {
                Uri data = intent.getData();
                if (data != null && getString(R.string.custom_url_scheme).equalsIgnoreCase(data.getScheme()) && "add".equalsIgnoreCase(data.getHost())) {
                    CepWidgetProvider.markWriting(this);
                }
            }
        } catch (RuntimeException ignored) {
            // Araç güncellenemese de uygulama açılmaya devam eder.
        }
    }
}
