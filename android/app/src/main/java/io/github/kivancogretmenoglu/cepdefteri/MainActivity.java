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
    /** onStart ile onStop arası: uygulama ekranda (AppIconPlugin.applyAway buna da bakar). */
    static volatile boolean onScreen;

    /**
     * Görev simgeyle birlikte kapanacaksa çıkıştan sonra bu kadar beklenir: uygulamanın arka plana geçerken yaptığı
     * işler (ana ekran aracı, otomatik yedek; JS tarafında "pause" ile başlar) bitsin.
     */
    static final long CLOSE_DELAY_MS = 300;
    /** Yedek iş (IconJobService) çıkıştan bu kadar sonra çalışır: süreç o arada dondurulduysa sistem uyandırır. */
    static final long JOB_DELAY_MS = 1500;
    /** Çıkıştaki gecikmeli iş bundan geç çalışırsa (süreç donup kullanıcı dönerken uyandı) yapılmaz. */
    static final long STALE_MS = 5000;

    private final Handler main = new Handler(Looper.getMainLooper());
    private long stoppedAt;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Uygulamaya özel yerel eklentiler, köprü kurulmadan önce kaydedilmeli.
        registerPlugin(WidgetBridgePlugin.class);
        registerPlugin(AppIconPlugin.class);
        registerPlugin(ShortcutsPlugin.class);
        super.onCreate(savedInstanceState);
        // Başlatıcıda hiç simge kalmadıysa (tüm simge takma adları kapalı) son seçileni geri aç. Bekleyen simge
        // değişimi bu görevi kapatmayacaksa (uygulama araçtan, bildirimden ya da yeni simgeden açıldıysa) şimdi yapılır;
        // kapatacaksa çıkışa kalır: açılan takma ad ekrandayken kapanırsa Android uygulamayı kapatır.
        final Context app = getApplicationContext();
        final int taskId = getTaskId();
        new Thread(() -> {
            AppIconPlugin.ensureLauncher(app);
            AppIconPlugin.settleIfSafe(app, taskId);
        }, "icon-repair").start();
    }

    @Override
    public void onStart() {
        super.onStart();
        onScreen = true;
        main.removeCallbacks(closeAndSettle);
        IconJobService.cancel(getApplicationContext());
    }

    /**
     * Kullanıcı uygulamadan çıkınca bekleyen simge değişimi (maskot ya da "simge maskotu izlesin" değişti) ve
     * fazladan açık kalmış simgeler burada düzeltilir. Ekran döndürmede, ekran kapatılınca ya da uygulamanın açtığı
     * başka bir ekran (dosya seçici, paylaşım, Play'in güncelleme penceresi) sırasında yapılmaz (sonraki çıkışa kalır).
     * Bekleme yok denecek kadar kısadır: Xiaomi/HyperOS arka plana geçen uygulamayı hemen dondurabilir (1.1.187'deki
     * bir saniyelik beklemenin Redmi Note 14'te hiç sona ermemesinin en olası nedeni). Donma olursa IconJobService
     * işi birkaç saniye sonra yapar.
     */
    @Override
    public void onStop() {
        super.onStop();
        onScreen = false;
        main.removeCallbacks(closeAndSettle);
        if (isChangingConfigurations()) return;
        stoppedAt = SystemClock.elapsedRealtime();
        final Context app = getApplicationContext();
        switch (AppIconPlugin.planLeave(app, getTaskId())) {
            case AppIconPlugin.LEAVE_SETTLE:
                // Görev etkilenmez: hemen.
                new Thread(() -> AppIconPlugin.settle(app), "icon-settle").start();
                break;
            case AppIconPlugin.LEAVE_CLOSE:
                main.postDelayed(closeAndSettle, CLOSE_DELAY_MS);
                IconJobService.schedule(app, JOB_DELAY_MS);
                break;
            default:
                break;
        }
    }

    /**
     * Görev kapanacak simgeden açılmış: Android takma ad kapanınca görevi zaten kaldırır, ama "son uygulamalar"da
     * dokununca açılmayan bir kart bırakabilir. Görevi önce biz kapatırız, sonra simge değişir.
     */
    private final Runnable closeAndSettle = () -> {
        // Uygulama geri geldiyse ya da süreç bekletilip (telefon arka plandaki uygulamayı dondurur) kullanıcı
        // dönerken uyandıysa şimdi yapılmaz; IconJobService ya da sonraki çıkış yapar.
        if (onScreen || SystemClock.elapsedRealtime() - stoppedAt > STALE_MS) return;
        if (Boolean.TRUE.equals(AppIconPlugin.appVisible())) return;
        final Context app = getApplicationContext();
        int plan = AppIconPlugin.planLeave(app, getTaskId());
        if (plan == AppIconPlugin.LEAVE_CLOSE && !isFinishing()) finishAndRemoveTask();
        if (plan == AppIconPlugin.LEAVE_CLOSE || plan == AppIconPlugin.LEAVE_SETTLE) AppIconPlugin.settle(app);
        if (plan != AppIconPlugin.LEAVE_LATER) IconJobService.cancel(app);
    };

    @Override
    public void onDestroy() {
        main.removeCallbacks(closeAndSettle);
        super.onDestroy();
    }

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
