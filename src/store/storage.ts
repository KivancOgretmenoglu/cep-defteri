/**
 * Kalıcı saklama: tarayıcının localStorage alanı (bu cihaz, bu tarayıcı).
 * Cihazlar arası eşitleme yoktur; taşıma için yedek dosyası kullanılır.
 * Okunamayan veri asla sessizce silinmez: ayrı bir anahtara kopyalanır.
 * Tam doğrulamayı geçmeyen ama bu uygulamaya ait veri yine de yüklenir (parseStored); eski sürümlerin
 * "okunamadı" diye ayırdığı kopyalar, şimdiki veri boşsa kendiliğinden geri getirilir (recoverUnreadable).
 */
import type { Data } from '../domain/types';
import { emptyData } from '../domain/defaults';
import { parseStored, serializeBackup } from '../domain/backup';
import type { Key } from '../i18n/core';

const PREFIX = 'cep-defteri:v1:';
export type Mode = 'real' | 'demo';
const key = (m: Mode) => PREFIX + m;
const MODE_KEY = PREFIX + 'mode';
const PRE_RESTORE_KEY = PREFIX + 'pre-restore';
/** Eski sürümlerin okuyamayıp ayırdığı ham kopyalar: unreadable-<zaman>. Geri getirilince recovered-<zaman> olur. */
const UNREADABLE = PREFIX + 'unreadable-';
const RECOVERED = PREFIX + 'recovered-';
/** Tam doğrulamayı geçmeyip yine de yüklenen kaydın ham hâli (her seferinde üzerine yazılır). */
const LOADED_RAW = PREFIX + 'loaded-with-issue';
/** Kullanıcıya gösterilmiş son tutarsızlık metni: aynısı her açılışta yeniden gösterilmez. */
const ISSUE_SEEN = PREFIX + 'issue-seen';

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
  /** Kayıtlı veri okunamadıysa / onarılarak yüklendiyse uyarı metninin sözlük anahtarı */
  warning: Key | null;
  /** Uyarının ayrıntısı (doğrulamanın hata metni); sebebi bulmak için gösterilir. */
  detail: string | null;
  isNew: boolean;
}

export function loadMode(): Mode {
  return get(MODE_KEY) === 'demo' ? 'demo' : 'real';
}
export function saveMode(m: Mode) {
  set(MODE_KEY, m);
}

/** Hiç kayıt yok mu (hesaplar olabilir: ilk açılışta oluşturulmuş boş hesaplar). */
function isBlank(d: Data): boolean {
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

/**
 * Şimdiki veri boşken, eski sürümün "okunamadı" diye ayırdığı en yeni kopyayı geri getirir. Şimdiki (boş) veri
 * geri alınabilsin diye saklanır; kullanılan kopya recovered-* olarak kalır (bir daha kendiliğinden kullanılmaz),
 * aynı içerikteki diğer kopyalar silinir.
 */
function recoverUnreadable(current: Data): Loaded | null {
  // Her başarısız açılış aynı veriyi yeniden ayırmış olabilir: yer açmak için aynı içerikli eskiler silinir.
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
    set(PRE_RESTORE_KEY, serializeBackup(current));
    if (!set(key('real'), serializeBackup(p.data))) return null;
    if (set(RECOVERED + stamp(k), raw)) del(k);
    if (p.issue) set(ISSUE_SEEN, p.issue);
    return { data: p.data, warning: 'storage.restored', detail: p.issue, isNew: false };
  }
  return null;
}

export function load(mode: Mode): Loaded {
  const raw = get(key(mode));
  if (raw === null) {
    const fresh = emptyData();
    return (mode === 'real' && recoverUnreadable(fresh)) || { data: fresh, warning: null, detail: null, isNew: true };
  }
  const parsed = parseStored(raw);
  if (parsed.ok) {
    if (mode === 'real' && isBlank(parsed.data)) {
      const rec = recoverUnreadable(parsed.data);
      if (rec) return rec;
    }
    if (!parsed.issue) return { data: parsed.data, warning: null, detail: null, isNew: false };
    // Tam doğrulamayı geçmedi ama yüklendi: ham hâli bir kopya olarak kalsın (onarım bir şey ayıkladıysa);
    // eski sürümün aynı veriden ayırdığı kopyalar artık gereksiz. Aynı tutarsızlık bir kez gösterilir.
    set(LOADED_RAW, raw);
    for (const k of keysWith(UNREADABLE)) if (get(k) === raw) del(k);
    const seen = get(ISSUE_SEEN) === parsed.issue;
    set(ISSUE_SEEN, parsed.issue);
    return { data: parsed.data, warning: seen ? null : 'storage.recovered', detail: seen ? null : parsed.issue, isNew: false };
  }
  set(`${UNREADABLE}${Date.now()}`, raw);
  return {
    data: emptyData(),
    warning: 'storage.unreadable',
    detail: parsed.error,
    isNew: true,
  };
}

/**
 * Ayarlar'daki elle kurtarma için: eski sürümün "okunamadı" diye ayırdığı en yeni, içinde kayıt olan kopya.
 * Şimdiki veride kayıt varken kendiliğinden geri getirilmez; kullanıcı isterse buradan geri yükler.
 */
export function unreadableCopy(): { key: string; at: number; data: Data } | null {
  for (const k of keysWith(UNREADABLE).sort((a, b) => stamp(b) - stamp(a))) {
    const raw = get(k);
    if (raw === null) continue;
    const p = parseStored(raw);
    if (p.ok && !isBlank(p.data)) return { key: k, at: stamp(k), data: p.data };
  }
  return null;
}
/** Elle geri yüklenen kopya recovered-* olarak kalır, bir daha önerilmez. */
export function markCopyRecovered(k: string) {
  const raw = get(k);
  if (raw !== null && set(RECOVERED + stamp(k), raw)) del(k);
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
