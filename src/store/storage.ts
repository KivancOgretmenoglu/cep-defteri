/**
 * Kalıcı saklama: tarayıcının localStorage alanı (bu cihaz, bu tarayıcı).
 * Cihazlar arası eşitleme yoktur; taşıma için yedek dosyası kullanılır.
 * Okunamayan veri asla sessizce silinmez: ayrı bir anahtara kopyalanır.
 * Tam doğrulamayı geçmeyen ama bu uygulamaya ait veri yine de yüklenir (parseStored); okurken bir kayıt ayıklandıysa
 * ham hâli ayrı bir kopyada kalır. 1.0.181–184'ün (yanlış hattan derlenen sürümler) okurken düşürdüğü, 1.1 döneminden
 * kalan kopyadan bir kez geri konur (src/domain/crossVersion.ts); kopya cihazda yoksa otomatik yedek dosyalarına
 * bakılır (src/store/crossRepair.ts).
 */
import type { Data } from '../domain/types';
import { emptyData } from '../domain/defaults';
import { parseStored, serializeBackup, type StoredResult } from '../domain/backup';
import { absentSettingKeys, peekStored, restoreDropped, writtenBefore10, writtenBy10 } from '../domain/crossVersion';
import type { Key } from '../i18n/core';

const PREFIX = 'cep-defteri:v1:';
export type Mode = 'real' | 'demo';
const key = (m: Mode) => PREFIX + m;
const MODE_KEY = PREFIX + 'mode';
const PRE_RESTORE_KEY = PREFIX + 'pre-restore';
/** Okunamayan ham kayıtlar: unreadable-<zaman> (1.0.181–183 de 1.1 verisini böyle ayırdı). */
const UNREADABLE = PREFIX + 'unreadable-';
/** 1.0.184'ün kendiliğinden geri getirdiği kopyalar (içinde 1.1'in yazdığı asıl kayıt). */
const RECOVERED = PREFIX + 'recovered-';
/** 1.0.184'ün onararak açtığı kaydın ham hâli (ilk açılışta 1.1'in yazdığı asıl kayıt). */
const LOADED_RAW = PREFIX + 'loaded-with-issue';
/** 1.0.181–184'ün yazdığı ham kayıt, bu sürümün onarımından önceki hâli. */
const FROM10 = PREFIX + 'from-1.0-';
/** Okunurken bir şey ayıklanan ham kayıt. */
const SALVAGED = PREFIX + 'salvaged-';
/** Kullanıcıya gösterilmiş son ayıklama: aynısı her açılışta yeniden gösterilmez. */
const ISSUE_SEEN = PREFIX + 'issue-seen';
/** 1.0.x onarımının durumu (CrossRepair, JSON). Bir kez yapılır. */
const REPAIR = PREFIX + 'repair-1.0';

function get(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function set(k: string, v: string): boolean {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}
function del(k: string) {
  try {
    localStorage.removeItem(k);
  } catch {
    /* yok say */
  }
}

export interface Loaded {
  data: Data;
  /** Kullanıcıya gösterilecek uyarının sözlük anahtarı (okunamadı, onarıldı, geri getirildi…) */
  warning: Key | null;
  isNew: boolean;
}

export function loadMode(): Mode {
  return get(MODE_KEY) === 'demo' ? 'demo' : 'real';
}
export function saveMode(m: Mode) {
  set(MODE_KEY, m);
}

/** Hiç kayıt yok mu (hesaplar olabilir: ilk açılışta oluşturulmuş boş hesaplar). */
export function isBlank(d: Data): boolean {
  return d.txs.length === 0 && d.valuations.length === 0 && d.plans.length === 0 && d.goals.length === 0;
}

function keysWith(prefix: string): string[] {
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) out.push(k);
    }
  } catch {
    /* depolama erişilemiyor */
  }
  return out;
}
const stamp = (k: string) => Number(k.slice(k.lastIndexOf('-') + 1)) || 0;
const copyKeys = () => [LOADED_RAW, ...keysWith(RECOVERED), ...keysWith(UNREADABLE), ...keysWith(FROM10), ...keysWith(SALVAGED)];

/** Ham kaydı `prefix<zaman>` anahtarında saklar (aynı içerik bir kopyada zaten varsa yeniden yazmaz); en fazla `max` tane. */
function keepCopy(prefix: string, raw: string, max: number) {
  if (copyKeys().some((k) => get(k) === raw)) return;
  if (!set(prefix + Date.now(), raw)) return; // depolama doluysa kopya alınamaz; ana kayıt yine de okunur
  const ks = keysWith(prefix).sort((a, b) => stamp(a) - stamp(b));
  while (ks.length > max) del(ks.shift()!);
}

/**
 * Şimdiki veri boşken (ör. eski bir sürüm kaydı okuyamayıp boş başlattı), "okunamadı" diye ayrılmış en yeni dolu
 * kopyayı geri getirir. Kullanılan kopya recovered-* olarak kalır; aynı içerikteki diğer kopyalar silinir.
 */
function recoverCopy(current: Data): Loaded | null {
  const contents = new Set<string>();
  const keys: string[] = [];
  for (const k of keysWith(UNREADABLE).sort((a, b) => stamp(b) - stamp(a))) {
    const raw = get(k);
    if (raw === null) continue;
    if (contents.has(raw)) del(k);
    else {
      contents.add(raw);
      keys.push(k);
    }
  }
  for (const k of keys) {
    const raw = get(k)!;
    const p = parseStored(raw);
    if (!p.ok || isBlank(p.data)) continue;
    if (!isBlank(current)) set(PRE_RESTORE_KEY, serializeBackup(current));
    if (!set(key('real'), raw)) return null;
    if (set(RECOVERED + stamp(k), raw)) del(k);
    return { data: p.data, warning: 'storage.restored', isNew: false };
  }
  return null;
}

/** 1.0.184'ün otomatik geri getirmesinden kalan boş "geri yüklemeden önceki hâl": Ayarlar'da "geri al" önerilmesin. */
function dropBlankPreRestore() {
  const raw = get(PRE_RESTORE_KEY);
  if (raw === null) return;
  const p = parseStored(raw);
  if (!p.ok || isBlank(p.data)) del(PRE_RESTORE_KEY);
}

export interface CrossRepair {
  state: 'pending' | 'done';
  /** 1.0.x'in yazdığı ham ayarların alanları (onların neyi sildiğini asıl kayıtla karşılaştırıp bulmak için) */
  rawKeys: string[];
  /** Asıl kayıt nereden bulundu: cihazdaki kopya, otomatik yedek dosyası, hiçbiri */
  source?: 'copy' | 'file' | 'none';
  /** Geri konan hisse/fon açılış kalemi sayısı */
  lots?: number;
  at: number;
}

export function crossRepair(): CrossRepair | null {
  try {
    const v = JSON.parse(get(REPAIR) ?? 'null');
    return v && (v.state === 'pending' || v.state === 'done') && Array.isArray(v.rawKeys) ? (v as CrossRepair) : null;
  } catch {
    return null;
  }
}
export function setCrossRepair(r: CrossRepair) {
  set(REPAIR, JSON.stringify(r));
}

/** Asıl (1.1 döneminde yazılmış, dolu) kayıt mı? Öyleyse okunmuş hâli ve dışa aktarma zamanı. */
export function originalOf(raw: string): { data: Data; at: string } | null {
  const pk = peekStored(raw);
  if (!pk || !writtenBefore10(pk.settings)) return null;
  const p = parseStored(raw);
  if (!p.ok || isBlank(p.data)) return null;
  return { data: p.data, at: pk.exportedAt ?? '' };
}

/** Cihazdaki kopyalardan en yeni asıl kayıt (1.0.181–184'ün ayırdığı/sakladığı). */
function originalFromCopies(): { data: Data; at: string } | null {
  let best: { data: Data; at: string } | null = null;
  for (const k of [LOADED_RAW, ...keysWith(RECOVERED), ...keysWith(UNREADABLE)]) {
    const raw = get(k);
    const o = raw === null ? null : originalOf(raw);
    if (o && (!best || o.at > best.at)) best = o;
  }
  return best;
}

/**
 * 1.0.181–184'ün yazdığı kayıt: bir kez onarılır. Asıl kayıt cihazdaki kopyalarda varsa düşürülenler hemen geri
 * konur ve kaydedilir; yoksa onarım "bekliyor" olarak işaretlenir (otomatik yedeklere crossRepair.ts bakar).
 */
function repair10(data: Data, rawSettings: Record<string, unknown>, raw: string): Loaded | null {
  keepCopy(FROM10, raw, 2);
  const rawKeys = Object.keys(rawSettings);
  const orig = originalFromCopies();
  if (!orig) {
    setCrossRepair({ state: 'pending', rawKeys, at: Date.now() });
    return null;
  }
  const r = restoreDropped(data, orig.data, absentSettingKeys(orig.data, rawSettings));
  if (r.lots > 0 || r.settings.length > 0) {
    if (!set(key('real'), serializeBackup(r.data))) return null; // yazılamazsa sonraki açılışta yeniden denenir
  }
  setCrossRepair({ state: 'done', rawKeys, source: 'copy', lots: r.lots, at: Date.now() });
  return { data: r.data, warning: r.lots > 0 ? 'storage.repaired' : null, isNew: false };
}

export function load(mode: Mode): Loaded {
  const raw = get(key(mode));
  if (raw === null) {
    const fresh = emptyData();
    return (mode === 'real' && attempt(() => recoverCopy(fresh))) || { data: fresh, warning: null, isNew: true };
  }
  const parsed = parseStored(raw);
  if (!parsed.ok) {
    set(`${UNREADABLE}${Date.now()}`, raw);
    return { data: emptyData(), warning: 'storage.unreadable', isNew: true };
  }
  if (mode !== 'real') return { data: parsed.data, warning: null, isNew: false };
  // Kurtarma ve onarım adımları yardımcıdır: biri beklenmedik biçimde hata verirse veri olduğu gibi açılır.
  return attempt(() => afterParse(raw, parsed)) ?? { data: parsed.data, warning: null, isNew: false };
}

/** Hata verirse null (açılış hiçbir adımda çökmez; hata konsola yazılır). */
function attempt<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch (e) {
    console.error(e);
    return null;
  }
}

function afterParse(raw: string, parsed: Extract<StoredResult, { ok: true }>): Loaded {
  if (isBlank(parsed.data)) {
    const rec = recoverCopy(parsed.data);
    if (rec) return rec;
  }
  dropBlankPreRestore();
  const pk = peekStored(raw);
  if (pk && writtenBy10(pk.settings) && crossRepair() === null) {
    const r = repair10(parsed.data, pk.settings, raw);
    if (r) return r;
  }
  if (parsed.dropped > 0 && parsed.issue) {
    // Bu sürümün gösteremediği kayıtlar ayıklandı: ham hâli saklanır, kullanıcıya bir kez söylenir.
    keepCopy(SALVAGED, raw, 3);
    const seen = get(ISSUE_SEEN) === parsed.issue;
    set(ISSUE_SEEN, parsed.issue);
    return { data: parsed.data, warning: seen ? null : 'storage.recovered', isNew: false };
  }
  return { data: parsed.data, warning: null, isNew: false };
}

/** "Tüm verileri sil" sonrası eski okunamayan kopyalar kendiliğinden geri gelmesin. */
export function dropUnreadableCopies() {
  for (const k of keysWith(UNREADABLE)) del(k);
}

/** Yazar; başarısızsa (depolama dolu/engelli) false döner. */
export function save(mode: Mode, data: Data): boolean {
  return set(key(mode), serializeBackup(data));
}

export function clearDemo() {
  del(key('demo'));
}

/** Geri yüklemeden önceki veriyi saklar; geri yükleme geri alınabilsin. */
export function stashPreRestore(data: Data) {
  set(PRE_RESTORE_KEY, serializeBackup(data));
}
export function takePreRestore(): Data | null {
  const raw = get(PRE_RESTORE_KEY);
  if (!raw) return null;
  const p = parseStored(raw);
  return p.ok ? p.data : null;
}
export function hasPreRestore(): boolean {
  return get(PRE_RESTORE_KEY) !== null;
}
export function dropPreRestore() {
  del(PRE_RESTORE_KEY);
}

export const STORAGE_KEY_PREFIX = PREFIX;

/** Tarayıcıdan, verinin kendiliğinden silinmemesini ister (destekleniyorsa). */
export async function requestPersistence(): Promise<boolean | null> {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    /* desteklenmiyor */
  }
  return null;
}
