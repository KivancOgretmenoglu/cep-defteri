package io.github.kivancogretmenoglu.cepdefteri;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.util.Log;

/**
 * Simge değişiminin yedeği. Kullanıcı uygulamadan çıkınca MainActivity değişimi çok kısa bir beklemeyle yapar; bazı
 * telefonlar (Xiaomi/HyperOS) arka plana geçen uygulamayı hemen dondurabildiğinden bu bekleme hiç sona ermeyebilir.
 * Sistemin iş zamanlayıcısı işi birkaç saniye sonra çalıştırır ve bunun için süreci uyandırır (gerekirse başlatır).
 * Uygulama yeniden ekrana gelince iş iptal edilir; yine de çalışırsa AppIconPlugin.applyAway ekrandaki uygulamanın
 * görevine dokunmaz.
 */
public class IconJobService extends JobService {
    /** Uygulamanın başka işi yok; sabit kimlik (yeniden planlamak öncekinin yerine geçer). */
    static final int JOB_ID = 41870;
    private static final String TAG = "AppIcon";

    @Override
    public boolean onStartJob(final JobParameters params) {
        final Context app = getApplicationContext();
        new Thread(() -> {
            try {
                AppIconPlugin.applyAway(app);
            } catch (RuntimeException e) {
                Log.w(TAG, "simge işi çalışamadı", e);
            } finally {
                jobFinished(params, false);
            }
        }, "icon-job").start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return false;
    }

    static void schedule(Context ctx, long delayMs) {
        try {
            JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            JobInfo job = new JobInfo.Builder(JOB_ID, new ComponentName(ctx, IconJobService.class))
                .setMinimumLatency(delayMs)
                .setOverrideDeadline(delayMs + 10_000)
                .build();
            js.schedule(job);
        } catch (RuntimeException e) {
            Log.w(TAG, "simge işi planlanamadı", e);
        }
    }

    static void cancel(Context ctx) {
        try {
            JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js != null) js.cancel(JOB_ID);
        } catch (RuntimeException e) {
            Log.w(TAG, "simge işi iptal edilemedi", e);
        }
    }
}
