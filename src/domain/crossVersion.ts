/**
 * Sürüm hatları arası veri onarımı.
 *
 * Aralık 2026'da 1.0.181–1.0.184 sürümleri yanlışlıkla bu (1.1) hattan değil eski ana daldan derlendi ve Play'de
 * 1.1.156'nın üzerine kuruldu. O sürümler hisse/fon birimlerini ("BIST:THYAO", "US:AAPL", "FON:GTL") tanımıyordu:
 *  - 1.0.181–183 kaydı "okunamadı" sayıp ham hâlini `unreadable-<zaman>` anahtarına ayırdı,
 *  - 1.0.184 kaydı onararak açtı: ham hâli `loaded-with-issue` ya da `recovered-<zaman>` anahtarında kaldı; açtığı
 *    veride yatırım hesaplarının hisse/fon açılış kalemleri atıldı, ayarlardan dönem modu (periodMode) silindi.
 *    İşlemler, planlar, değerlemeler, hedefler ve diğer ayarlar korundu.
 *
 * Burada (1) bir kaydın hangi hattın sürümünce yazıldığını ayar alanlarından anlarız, (2) 1.0.184'ün düşürdüğünü
 * 1.1 döneminden kalan asıl kopyadan şimdiki veriye geri koyarız. Sonradan girilen, değiştirilen ya da silinen
 * hiçbir şeye dokunulmaz.
 */
import type { Account, Data } from './types';
import { isStockUnit, valueOf, type AssetLot } from './assets';

/** 1.0.181–184'ün ayarlara her kayıtta eklediği alanlar (bu hatta yoklar). */
export const V10_SETTING_KEYS = ['periodStartDay', 'weeklyView', 'simpleHome', 'lifeStage', 'nightPause', 'waitlist'] as const;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Kayıt metninin ayarları ve dışa aktarma zamanı (doğrulama yapmadan). JSON ya da bu uygulamanın kaydı değilse null. */
export function peekStored(text: string): { settings: Record<string, unknown>; exportedAt: string | null } | null {
  try {
    const raw: unknown = JSON.parse(text);
    if (!isObj(raw) || raw.app !== 'cep-defteri' || !isObj(raw.data) || !isObj(raw.data.settings)) return null;
    return { settings: raw.data.settings, exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : null };
  } catch {
    return null;
  }
}

/** 1.0.181–184'ün yazdığı kayıt: onların eklediği alanlar var, sildikleri dönem modu yok. */
export function writtenBy10(settings: Record<string, unknown>): boolean {
  return V10_SETTING_KEYS.some((k) => k in settings) && !('periodMode' in settings);
}

/** 1.0.181–184'ten önce yazılmış kayıt (bu hattın 1.1 sürümleri ya da daha eskisi): onların alanlarından hiçbiri yok. */
export function writtenBefore10(settings: Record<string, unknown>): boolean {
  return !V10_SETTING_KEYS.some((k) => k in settings);
}

/** Asıl kayıtta olup 1.0.x'in yazdığı ham ayarlarda olmayan ayar alanları (ör. periodMode). */
export function absentSettingKeys(original: Data, rawCurrent: Record<string, unknown>): string[] {
  return Object.keys(original.settings).filter((k) => !(k in rawCurrent));
}

export interface Restored {
  data: Data;
  /** Geri konan hisse/fon açılış kalemi sayısı */
  lots: number;
  /** Geri konan ayar alanları */
  settings: string[];
}

/**
 * 1.0.184'ün düşürdüğünü asıl (1.1) kayıttan şimdiki veriye geri koyar:
 *  - yatırım hesaplarında, şimdikinde olmayan hisse/fon açılış kalemleri (asıl sıralarıyla); şimdikinde olan
 *    kalemler (sonradan değiştirilmiş olabilir) olduğu gibi kalır; 1.0.x'te silinen altın/döviz kalemi geri gelmez,
 *  - ayarlarda `absent` alanları (1.0.x'in sildiği; ör. periodMode),
 *  - gizli kodla açılmış maskotlar (birleşim).
 * İşlemler, planlar, hedefler, değerlemeler, hesaplar ve kategoriler şimdiki hâliyle kalır: 1.0.184 bunlardan
 * yalnız uygulamayı bozacak olanları atardı (1.1'in yazdığı geçerli veride yoktu); şimdikinde olmayan biri
 * kullanıcı tarafından silinmiştir.
 */
export function restoreDropped(current: Data, original: Data, absent: readonly string[]): Restored {
  const origById = new Map(original.accounts.map((a) => [a.id, a]));
  let lots = 0;
  const accounts = current.accounts.map((a): Account => {
    const o = origById.get(a.id);
    if (!o?.asset || a.kind !== 'investment' || o.kind !== 'investment') return a;
    const cur: AssetLot[] = a.asset?.opening ?? [];
    const have = new Set<string>(cur.map((l) => l.unit));
    const missing = o.asset.opening.filter((l) => isStockUnit(l.unit) && !have.has(l.unit));
    if (missing.length === 0) return a;
    lots += missing.length;
    const byUnit = new Map<string, AssetLot>(cur.map((l) => [l.unit, l]));
    const inOrig = new Set<string>(o.asset.opening.map((l) => l.unit));
    const opening = [
      ...o.asset.opening.flatMap((l) => {
        const now = byUnit.get(l.unit);
        if (now) return [now];
        return missing.includes(l) ? [l] : [];
      }),
      ...cur.filter((l) => !inOrig.has(l.unit)),
    ];
    return { ...a, asset: { ...(a.asset ?? o.asset), opening } };
  });

  const settings: Record<string, unknown> = { ...current.settings };
  const restoredKeys: string[] = [];
  const os = original.settings as unknown as Record<string, unknown>;
  for (const k of absent) {
    if (!(k in os) || k === 'unlockedMascots') continue;
    if (settings[k] === os[k]) continue;
    settings[k] = os[k];
    restoredKeys.push(k);
  }
  const unlocked = [...new Set([...(current.settings.unlockedMascots ?? []), ...(original.settings.unlockedMascots ?? [])])];
  if (unlocked.length > (current.settings.unlockedMascots ?? []).length) {
    settings.unlockedMascots = unlocked;
    restoredKeys.push('unlockedMascots');
  }

  if (lots === 0 && restoredKeys.length === 0) return { data: current, lots: 0, settings: [] };
  return { data: { ...current, accounts, settings: settings as unknown as Data['settings'] }, lots, settings: restoredKeys };
}

/**
 * Açılış kalemi eksik görünen varlık hesapları: 1.1'de hesabın açılış tutarı kalemlerinin toplamıdır; 1.0.184 hisse/fon
 * kalemlerini atıp tutarı bıraktı. Asıl kayıt hiçbir yerde bulunamazsa kullanıcıya bu hesaplara bakması söylenir.
 */
export function accountsMissingLots(d: Data): string[] {
  return d.accounts
    .filter((a) => a.kind === 'investment' && a.asset && !a.archived)
    .filter((a) => a.openingBalance - a.asset!.opening.reduce((s, l) => s + valueOf(l.qty, l.price), 0) > 100)
    .map((a) => a.name);
}
