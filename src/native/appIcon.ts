/**
 * Uygulama simgesini seçili maskota çevirir (yalnız Android uygulaması).
 * Yerel eklenti: android/.../AppIconPlugin.java; AndroidManifest.xml'deki ".Icon_<anahtar>" activity-alias'larından
 * yalnız birini etkin bırakır. Tarayıcıda (PWA) simge değiştirilemez: fonksiyonlar hiçbir şey yapmaz.
 * Simge, kullanıcı uygulamadan çıkınca değişir: uygulamanın açıldığı simge ekrandayken kapatılırsa Android uygulamayı
 * kapatır (Xiaomi/HyperOS'ta "uygulama açılmıyor" olarak görüldü). Bazı başlatıcılar yeni simgeyi birkaç saniye sonra
 * gösterir, ana ekrandaki kısayolu kaldırabilir (ANDROID.md).
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { ANDROID_KEYS, type MascotKey } from '../mascot/characters';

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

/** Simgeyi seçer (uygulamadan çıkınca değişir). true: seçim kaydedildi. Tarayıcıda / hata olursa false. */
export async function setAppIcon(key: MascotKey): Promise<boolean> {
  if (!appIconSupported() || !ANDROID_KEYS.includes(key)) return false;
  try {
    const r = await AppIcon.setIcon({ key });
    return r.key === key;
  } catch {
    // Eski APK'da eklenti yoksa ya da sistem reddederse.
    return false;
  }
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
