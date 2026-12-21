/**
 * Google Play bağlantıları (yalnız Play'den kurulmuş Android uygulamasında çalışır):
 *  - Uygulama içi güncelleme: uygulamaya her girişte (açılışta ve en az RETURN_MIN_AWAY_MS arka planda kalıp
 *    dönünce) Play'e yeni sürüm var mı diye sorulur; varsa Google'ın tam ekran "Güncelle" penceresi açılır
 *    (immediate update). Kullanıcı vazgeçerse pencere o girişte yeniden açılmaz; bir sonraki girişte yine sorulur.
 *    Tam ekran güncelleme izinli değilse arka planda indirip bitince "Yeniden başlat" bildirimi gösterilir
 *    (flexible update). Play yeni sürümü telefona birkaç saat geç bildirebilir; Ayarlar > Geri bildirim'deki
 *    "Güncellemeleri denetle" Play'e hemen sorar, yeni sürüm görünmüyorsa Play Store sayfasını açmayı önerir.
 *    (1.1.187'ye kadar dönüşlerde en fazla 6 saatte bir soruluyordu; güncelleme penceresi çoğu girişte çıkmıyordu.)
 *  - Puanlama isteği: en az 2 gündür kullanılan, en az 5 kaydı olan gerçek veride ve iyi bir anda
 *    (kayıt kaydedildi, maskot keyifli; ya da ay karnesi açıldı) Google'ın uygulama içi puanlama penceresi.
 *    En fazla 120 günde bir istenir; pencerenin gerçekten gösterilip gösterilmeyeceğine Google karar verir
 *    (kota). Google'ın kuralı gereği önce "beğendin mi?" diye sorulmaz.
 * Tarayıcıda ve Play dışından kurulan APK'da hiçbir şey yapmaz (hatalar sessizce yutulur).
 */
import type { Data } from '../domain/types';
import { isNative } from '../platform';
import { showToast } from '../store/store';
import { t } from '../i18n';
import { PLAY_STORE_URL } from '../domain/feedback';

const KEY = 'cep-defteri:play';
const DAY = 86_400_000;
export const REVIEW_MIN_DAYS = 2;
export const REVIEW_MIN_TXS = 5;
export const REVIEW_COOLDOWN_DAYS = 120;

interface PlayState {
  reviewAskedAt: number | null;
}

function read(): PlayState {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<PlayState>;
    return { reviewAskedAt: typeof o.reviewAskedAt === 'number' ? o.reviewAskedAt : null };
  } catch {
    return { reviewAskedAt: null };
  }
}
function write(patch: Partial<PlayState>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
  } catch {
    /* yok say */
  }
}

/**
 * Puanlama istemenin sırası geldi mi (saf). Kullanım başlangıcı: ilk hesabın açıldığı an (sürüm
 * yükselten eski kullanıcılar için de doğru).
 */
export function reviewDue(data: Data, mode: 'real' | 'demo', askedAt: number | null, now: number): boolean {
  if (mode !== 'real' || data.accounts.length === 0) return false;
  const since = Math.min(...data.accounts.map((a) => a.createdAt));
  if (now - since < REVIEW_MIN_DAYS * DAY) return false;
  if (data.txs.length < REVIEW_MIN_TXS) return false;
  return askedAt === null || now - askedAt >= REVIEW_COOLDOWN_DAYS * DAY;
}

/** İyi bir anda çağrılır; koşullar uygunsa Google'ın puanlama penceresini ister. */
export async function maybeAskReview(data: Data, mode: 'real' | 'demo', now = Date.now()): Promise<void> {
  if (!isNative() || !reviewDue(data, mode, read().reviewAskedAt, now)) return;
  write({ reviewAskedAt: now });
  try {
    const { AppReview } = await import('@capawesome/capacitor-app-review');
    // Kayıt sayfası kapanırken araya girmesin diye kısa bir gecikme.
    await new Promise((r) => setTimeout(r, 1200));
    await AppReview.requestReview();
  } catch {
    // Play Hizmetleri yok / kota doldu: sessiz.
  }
}

/*
 * Maskotun puanlama kartı (ana ekran). Google'ın penceresini kota ya da kurulum kaynağı yüzünden hiç görmeyen
 * kullanıcı için: kullanımın 2. gününden sonra (en az bir kayıt varsa) maskot tarafsız bir dille Play'de yorum ister.
 * Kart geldiği sürümde uygulamayı zaten kullanan herkese ilk girişte bir kez çıkar; yeni kuranlar 2 gün bekler.
 * Düğme Play Store
 * sayfasını açar (her zaman çalışır). Google'ın kuralı gereği "beğendin mi / 5 yıldız verir misin" diye sorulmaz,
 * yalnız mutlu kullanıcıya yönlendirme yapılmaz. "Sonra" bir hafta susturur; üç "Sonra"dan sonra bir daha çıkmaz.
 * Durum veri dışında ayrı bir anahtarda tutulur (cep-defteri:v1:* kayıtlarına dokunmaz).
 */
const NUDGE_KEY = 'cep-defteri:rate';
export const NUDGE_LATER_DAYS = 7;
export const NUDGE_MAX_LATER = 3;
/** Kart için en az kayıt: uygulamayı kullanan herkes (Google penceresinin 5 kayıt şartı burada yok). */
export const NUDGE_MIN_TXS = 1;

export interface NudgeState {
  done: boolean;
  laterUntil: number | null;
  laters: number;
}

export function readNudge(): NudgeState {
  try {
    const o = JSON.parse(localStorage.getItem(NUDGE_KEY) ?? '{}') as Partial<NudgeState>;
    return {
      done: o.done === true,
      laterUntil: typeof o.laterUntil === 'number' ? o.laterUntil : null,
      laters: typeof o.laters === 'number' ? o.laters : 0,
    };
  } catch {
    return { done: false, laterUntil: null, laters: 0 };
  }
}
function writeNudge(st: NudgeState) {
  try {
    localStorage.setItem(NUDGE_KEY, JSON.stringify(st));
  } catch {
    /* depo yoksa yalnız bu oturumda gizlenir */
  }
}

/** Maskotun puanlama kartı gösterilmeli mi (saf). */
export function rateNudgeDue(data: Data, mode: 'real' | 'demo', native: boolean, st: NudgeState, askedAt: number | null, now: number): boolean {
  if (!native || mode !== 'real' || data.accounts.length === 0) return false;
  if (st.done || st.laters >= NUDGE_MAX_LATER) return false;
  if (st.laterUntil !== null && now < st.laterUntil) return false;
  const since = Math.min(...data.accounts.map((a) => a.createdAt));
  if (now - since < REVIEW_MIN_DAYS * DAY || data.txs.length < NUDGE_MIN_TXS) return false;
  // Google'ın penceresi son bir gün içinde istendiyse aynı gün ikinci kez sorulmaz.
  return askedAt === null || now - askedAt >= DAY;
}

/** Kartın o anki durumu (yerel depodan). */
export function rateNudgeSnapshot(): { st: NudgeState; askedAt: number | null } {
  return { st: readNudge(), askedAt: read().reviewAskedAt };
}

/** "Sonra": bir hafta sus. */
export function rateNudgeLater(now = Date.now()): void {
  const st = readNudge();
  writeNudge({ ...st, laters: st.laters + 1, laterUntil: now + NUDGE_LATER_DAYS * DAY });
}

/** "Play'de puanla": kart bir daha çıkmaz, Google'ın penceresi de 120 gün sorulmaz; Play Store sayfası açılır. */
export async function rateNudgeGo(now = Date.now()): Promise<void> {
  writeNudge({ ...readNudge(), done: true });
  write({ reviewAskedAt: now });
  await openStorePage();
}

/** Arka plandan dönüşte Play'e yeniden sormak için en az bu kadar uzak kalınmış olmalı (dosya seçici gibi kısa ayrılışlar sayılmaz). */
export const RETURN_MIN_AWAY_MS = 20_000;
/** Play'in güncelleme penceresinden sonuç bu sürede gelmezse kaybolmuş sayılır (yeni denetimler engellenmesin). */
export const FLOW_STALE_MS = 10 * 60_000;
/** Play'e soru en fazla bu kadar beklenir. */
const ASK_TIMEOUT_MS = 15_000;

/**
 * started: güncelleme penceresi açıldı ya da indirme sürüyor; downloaded: indirildi, yeniden başlatılmayı bekliyor;
 * none: yeni sürüm yok (Play'in bildiği kadarıyla); busy: zaten bir denetim ya da pencere açık;
 * unavailable: Play'e sorulamadı (tarayıcı, Play'den kurulmamış APK, Play Hizmetleri yok).
 */
export type UpdateCheck = 'started' | 'downloaded' | 'none' | 'busy' | 'unavailable';

let checking = false;
/** Play'in güncelleme penceresi açık (sonucu bekleniyor); açıldığı an. */
let flowSince: number | null = null;
/** Uygulama arka plana geçtiği an (güncelleme penceresinin örtmesi sayılmaz); dönünce null. */
let awaySince: number | null = null;
/** Yeni sürüm bulundu ama kullanıcı o arada uygulamadan çıkmıştı: pencere dönüşte (ne kadar kısa olursa olsun) açılır. */
let promptOnReturn = false;
let flexListening = false;

const flowOpen = (now: number) => flowSince !== null && now - flowSince < FLOW_STALE_MS;

/** Uygulama arka plana geçti. Güncelleme penceresi açıkken (uygulamayı pencerenin kendisi örttü) sayılmaz. */
export function noteAway(now = Date.now()): void {
  if (!flowOpen(now)) awaySince = now;
}

/** Uygulamaya dönüldü: yeniden sorulmalı mı (en az RETURN_MIN_AWAY_MS uzak kalındıysa ya da bekleyen pencere varsa). */
export function returnDue(now = Date.now()): boolean {
  const since = awaySince;
  awaySince = null;
  const due = promptOnReturn || (since !== null && now - since >= RETURN_MIN_AWAY_MS);
  promptOnReturn = false;
  return due;
}

/** Test için: modül durumunu sıfırlar. */
export function resetUpdateState(): void {
  checking = false;
  flowSince = null;
  awaySince = null;
  promptOnReturn = false;
  flexListening = false;
}

/** Esnek güncelleme indirildi: "Yeniden başlat" düğmeli uzun süreli bildirim. */
function updateReady() {
  showToast(t('upd.toastReady'), { ms: 60_000, action: { label: t('upd.restart'), run: () => void completeUpdate() } });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/** Play'in penceresi açıkken yeni denetim yapılmaz; pencere kapanınca (sonuç ne olursa olsun) serbest kalır. */
async function runFlow(start: () => Promise<unknown>): Promise<void> {
  flowSince = Date.now();
  try {
    await start();
  } catch {
    /* yok say */
  } finally {
    flowSince = null;
  }
}

/**
 * Play'de yeni sürüm varsa güncelleme penceresini açar (uygulamaya girişte ve "Güncellemeleri denetle"de).
 * Pencerenin sonucu beklenmez: dönen değer yalnız Play'in yanıtını anlatır.
 */
export async function checkForUpdate(): Promise<UpdateCheck> {
  if (!isNative()) return 'unavailable';
  if (checking || flowOpen(Date.now())) return 'busy';
  checking = true;
  try {
    const { AppUpdate, AppUpdateAvailability, FlexibleUpdateInstallStatus } = await import('@capawesome/capacitor-app-update');
    const info = await withTimeout(AppUpdate.getAppUpdateInfo(), ASK_TIMEOUT_MS);
    if (info.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) {
      updateReady();
      return 'downloaded';
    }
    // Yarıda bırakılmış bir güncelleme Play'de sürüyor (indirme / kurulum); Play kendisi tamamlar.
    if (info.updateAvailability === AppUpdateAvailability.UPDATE_IN_PROGRESS) return 'started';
    if (info.updateAvailability !== AppUpdateAvailability.UPDATE_AVAILABLE) return 'none';
    // Yanıt gelene kadar kullanıcı uygulamadan çıktıysa pencere başka bir uygulamanın üstünde açılmasın: dönüşte.
    if (awaySince !== null) {
      promptOnReturn = true;
      return 'busy';
    }
    if (info.immediateUpdateAllowed) {
      void runFlow(() => AppUpdate.performImmediateUpdate());
      return 'started';
    }
    if (info.flexibleUpdateAllowed) {
      if (!flexListening) {
        flexListening = true;
        await AppUpdate.addListener('onFlexibleUpdateStateChange', (st) => {
          if (st.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) updateReady();
        });
      }
      void runFlow(() => AppUpdate.startFlexibleUpdate());
      return 'started';
    }
    // Yeni sürüm var ama Play uygulama içinden kurmaya izin vermiyor: Play Store sayfasına yönlendir.
    showToast(t('upd.available'), { ms: 10_000, action: { label: t('upd.update'), run: () => void openStorePage() } });
    return 'started';
  } catch {
    // Play'den kurulmamış (APK) ya da Play Hizmetleri yok / yanıt vermedi.
    return 'unavailable';
  } finally {
    checking = false;
  }
}

/** Ayarlar > "Güncellemeleri denetle": Play'e hemen sorar ve sonucu söyler. */
export async function checkForUpdateNow(): Promise<UpdateCheck> {
  const r = await checkForUpdate();
  const store = { label: t('upd.openStore'), run: () => void openStorePage() };
  if (r === 'none') showToast(t('upd.none'), { ms: 8000, action: store });
  else if (r === 'unavailable') showToast(t('upd.unavailable'), { ms: 8000, tone: 'error', action: store });
  return r;
}

/** Uygulamanın Play Store sayfası (Play önbelleğini de tazeler; yeni sürüm orada "Güncelle" olarak görünür). */
export async function openStorePage(): Promise<void> {
  try {
    const { AppUpdate } = await import('@capawesome/capacitor-app-update');
    await AppUpdate.openAppStore();
  } catch {
    try {
      window.open(PLAY_STORE_URL, '_blank', 'noopener');
    } catch {
      /* yok say */
    }
  }
}

/** İndirilen esnek güncellemeyi kurar (uygulama yeniden başlar). */
export async function completeUpdate(): Promise<void> {
  try {
    const { AppUpdate } = await import('@capawesome/capacitor-app-update');
    await AppUpdate.completeFlexibleUpdate();
  } catch {
    /* yok say */
  }
}
