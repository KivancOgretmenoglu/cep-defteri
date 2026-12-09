/**
 * Uygulama simgesini seçili maskota çevirir (yalnız Android uygulaması).
 * Yerel eklenti: android/.../AppIconPlugin.java; AndroidManifest.xml'deki ".Icon_<anahtar>" activity-alias'larından
 * yalnız birini etkin bırakır. Tarayıcıda (PWA) simge değiştirilemez: fonksiyonlar hiçbir şey yapmaz.
 * Uygulama bir simgeden açıldıysa o simge ekrandayken kapatılamaz (Android uygulamayı kapatır; Xiaomi/HyperOS'ta
 * "uygulama açılmıyor" olarak görüldü): simge kullanıcı uygulamadan çıkınca değişir ('pending'). Araçtan ya da
 * bildirimden açıldıysa hemen değişir ('changed'). Bazı başlatıcılar yeni simgeyi birkaç saniye sonra gösterir ya da
 * başka bir sayfaya koyar (ANDROID.md).
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { ANDROID_KEYS, type MascotKey } from '../mascot/characters';
import { showToast } from '../store/store';
import { t } from '../i18n';

interface AppIconPlugin {
  /** Seçimi kaydeder; pending: başlatıcı henüz bu simgeyi göstermiyor (uygulamadan çıkınca değişir). */
  setIcon(options: { key: MascotKey }): Promise<{ key: MascotKey; pending?: boolean }>;
  getIcon(): Promise<{ key: string }>;
}

const AppIcon = registerPlugin<AppIconPlugin>('AppIcon');

/** Simge değiştirme bu ortamda destekleniyor mu (yalnız yerel Android). */
export function appIconSupported(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

/** changed: simge şimdi değişti; pending: kullanıcı uygulamadan çıkınca değişecek; failed: tarayıcı / hata. */
export type IconResult = 'changed' | 'pending' | 'failed';

/** Simgeyi seçer (güvenliyse hemen, değilse uygulamadan çıkınca değişir). */
export async function setAppIcon(key: MascotKey): Promise<IconResult> {
  if (!appIconSupported() || !ANDROID_KEYS.includes(key)) return 'failed';
  try {
    const r = await AppIcon.setIcon({ key });
    if (r.key !== key) return 'failed';
    return r.pending ? 'pending' : 'changed';
  } catch {
    // Eski APK'da eklenti yoksa ya da sistem reddederse.
    return 'failed';
  }
}

/**
 * Kullanıcının seçimiyle (maskot değişti, "simge maskotu izlesin" açıldı/kapandı) simgeyi değiştirir; değişim
 * uygulamadan çıkışa kaldıysa bunu kısa bir bildirimle söyler (kullanıcı simgenin neden değişmediğini sanmasın).
 */
export async function followIcon(key: MascotKey): Promise<IconResult> {
  const r = await setAppIcon(key);
  if (r === 'pending') showToast(t('icon.pending'), { ms: 5000 });
  return r;
}

/** Etkin simgenin maskot anahtarı; tarayıcıda / bilinmiyorsa null. */
export async function getAppIcon(): Promise<MascotKey | null> {
  if (!appIconSupported()) return null;
  try {
    const { key } = await AppIcon.getIcon();
    return (ANDROID_KEYS as string[]).includes(key) ? (key as MascotKey) : null;
  } catch {
    return null;
  }
}
