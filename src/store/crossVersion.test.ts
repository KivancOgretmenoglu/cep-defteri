/**
 * 1.0.181–184 onarımı, gerçek kayıtlarla. __fixtures__ içindekiler üretilmiş kayıtlar:
 *  - v11-original.json: 1.1 koduyla oluşturulmuş bir kullanıcı verisi (fon "FON:GTL", BIST "BIST:ZPX30",
 *    ABD "US:AAPL" açılış kalemleri, hisse alım/satımı, bütçe dışı gider, gizli maskotlar, "30 gün" dönemi).
 *  - v184-*.json: bu veri 1.0.184'ün kendi koduyla (yükle → kayıt gir → kaydet → yeniden aç) işlendikten sonra
 *    localStorage'ın tam dökümü. pathA1: ana kayıt 1.1 verisiyken açıldı, bir kayıt girildi (asıl kayıt
 *    loaded-with-issue'da). pathA2: bir kez daha açılıp kayıt girildi (1.0.184 asıl kaydın üzerine yazdı; yalnız
 *    otomatik yedekte kaldı). pathB: kullanıcı önce boş başlamıştı, 1.0.184 kopyayı geri getirdi (recovered-*).
 */
// @ts-expect-error -- node:fs vitest altında mevcut (tsconfig yalnız vite/client tiplerini içerir)
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseBackup, parseStored, serializeBackup } from '../domain/backup';
import { accountsMissingLots, peekStored, restoreDropped, writtenBefore10, writtenBy10 } from '../domain/crossVersion';
import type { Data } from '../domain/types';

class MemoryStorage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  keys() {
    return [...this.m.keys()];
  }
}
const mem = new MemoryStorage();
(globalThis as unknown as { localStorage: MemoryStorage }).localStorage = mem;

/** Otomatik yedek dosyaları (Belgeler/CepDefteri) yerine. */
let files: { name: string; day: string; json: string }[] = [];
let permission = true;
vi.mock('../native/autoBackup', () => ({
  listAutoBackups: async () => files.map((f) => ({ name: f.name, day: f.day, at: null, read: async () => f.json })),
  storagePermissionGranted: async () => permission,
}));

const P = 'cep-defteri:v1:';
const fixture = (name: string): string => readFileSync(`src/store/__fixtures__/${name}`, 'utf8');
const ORIGINAL = fixture('v11-original.json');
const dump = (name: string): Record<string, string> => JSON.parse(fixture(name));
const orig = (parseBackup(ORIGINAL) as { ok: true; data: Data }).data;

function fill(state: Record<string, string>) {
  for (const k of mem.keys()) mem.removeItem(k);
  for (const [k, v] of Object.entries(state)) mem.setItem(k, v);
}
const mainData = (): Data => {
  const p = parseStored(mem.getItem(P + 'real')!);
  if (!p.ok) throw new Error(p.error);
  return p.data;
};
const lots = (d: Data, name = 'Yatırım') => d.accounts.find((a) => a.name === name)!.asset!.opening.map((l) => `${l.unit}=${l.qty}`);
const notes = (d: Data) => d.txs.map((t) => t.note).filter(Boolean);

/** Her testte store'u yeniden başlatır (açılışı taklit eder). */
async function launch() {
  vi.resetModules();
  const store = await import('./store');
  const repair = await import('./crossRepair');
  return { store, repair };
}

beforeEach(() => {
  files = [];
  permission = true;
  for (const k of mem.keys()) mem.removeItem(k);
});

describe('kaydı hangi sürüm yazdı', () => {
  it('1.1 kaydı ile 1.0.184 kaydı ayar alanlarından ayrılır', () => {
    const v11 = peekStored(ORIGINAL)!.settings;
    expect(writtenBefore10(v11)).toBe(true);
    expect(writtenBy10(v11)).toBe(false);
    const v184 = peekStored(dump('v184-pathA1.json')[P + 'real'])!.settings;
    expect(writtenBy10(v184)).toBe(true);
    expect(writtenBefore10(v184)).toBe(false);
  });

  it('1.0.184 hisse/fon açılış kalemlerini atmıştı (düzeltilen sorunun kendisi)', () => {
    const d = parseStored(dump('v184-pathA1.json')[P + 'real']);
    expect(d.ok && lots(d.data)).toEqual(['USD=100']);
    expect(lots(orig)).toEqual(['USD=100', 'BIST:ZPX30=20', 'US:AAPL=0.5', 'FON:GTL=1500']);
  });
});

describe('A yolu: asıl kayıt cihazdaki kopyada', () => {
  it('açılışta düşürülenler geri konur, sonradan girilen kayıt kalır, veri tutarlı olur', async () => {
    fill(dump('v184-pathA1.json'));
    const { store } = await launch();
    const s = store.getState();
    expect(s.warning).toBe('storage.repaired');
    expect(s.isNew).toBe(false);
    expect(lots(s.data)).toEqual(lots(orig));
    expect(lots(s.data, 'Altın')).toEqual(['gram=10']);
    // 1.1'in tüm işlemleri + 1.0.184'te girilen 160 TL
    expect(s.data.txs.length).toBe(orig.txs.length + 1);
    expect(s.data.txs.some((t) => t.amount === 16000 && t.note === 'yemek')).toBe(true);
    expect(s.data.settings.periodMode).toBe('days30');
    expect(s.data.settings.unlockedMascots).toEqual(['karafatma', 'dora']);
    expect(s.data.settings.mascot.key).toBe('dora');
    expect(s.data.settings.appIconFollows).toBe(true);
    expect(s.data.txs.find((t) => t.note === 'gitar')!.offBudget).toBe(true);
    // Kaydedilen veri artık tam doğrulamayı geçer (eksik açılış kalemi yüzünden fazla satış kalmadı).
    const saved = parseBackup(mem.getItem(P + 'real')!);
    expect(saved.ok, saved.ok ? '' : saved.error).toBe(true);
    // 1.0.184'ün yazdığı hâl ayrı bir kopyada; onarım bir kez yapılır.
    expect(mem.keys().filter((k) => k.startsWith(P + 'from-1.0-')).length).toBe(1);
    expect(JSON.parse(mem.getItem(P + 'repair-1.0')!)).toMatchObject({ state: 'done', source: 'copy', lots: 3 });
    const again = await launch();
    expect(again.store.getState().warning).toBe(null);
    expect(lots(again.store.getState().data)).toEqual(lots(orig));
  });
});

describe('A yolu, ikinci açılış: asıl kayıt yalnız otomatik yedekte', () => {
  it('cihazda kopya yoksa onarım bekler; en yeni 1.1 yedeğinden geri konur, iki yeni kayıt da kalır', async () => {
    fill(dump('v184-pathA2.json'));
    expect(Object.values(dump('v184-pathA2.json')).includes(ORIGINAL)).toBe(false);
    // Belgeler/CepDefteri: 1.1'in iki günlük yedeği (eskisi bir eksik) + 1.0.184'ün yazdığı
    const older = JSON.parse(ORIGINAL);
    older.exportedAt = '2026-12-04T10:00:00.000Z';
    older.data.accounts.find((a: { name: string }) => a.name === 'Yatırım').asset.opening.pop();
    files = [
      { name: 'cep-defteri-otomatik-2026-12-04.json', day: '2026-12-04', json: JSON.stringify(older) },
      { name: 'cep-defteri-otomatik-2026-12-05.json', day: '2026-12-05', json: ORIGINAL },
      { name: 'cep-defteri-otomatik-2026-12-06.json', day: '2026-12-06', json: dump('v184-pathA2.json')[P + 'real'] },
    ];
    const { store, repair } = await launch();
    expect(store.getState().warning).toBe(null);
    expect(JSON.parse(mem.getItem(P + 'repair-1.0')!).state).toBe('pending');
    expect(lots(store.getState().data)).toEqual(['USD=100']);
    await repair.finishCrossRepair();
    const d = store.getState().data;
    expect(store.getState().warning).toBe('storage.repaired');
    expect(lots(d)).toEqual(lots(orig));
    expect(notes(d)).toEqual(expect.arrayContaining(['yemek', 'kahve']));
    expect(d.txs.length).toBe(orig.txs.length + 2);
    expect(d.settings.periodMode).toBe('days30');
    expect(lots(mainData())).toEqual(lots(orig));
    expect(JSON.parse(mem.getItem(P + 'repair-1.0')!)).toMatchObject({ state: 'done', source: 'file', lots: 3 });
    // Bir daha açılınca tekrar yapılmaz.
    const again = await launch();
    await again.repair.finishCrossRepair();
    expect(again.store.getState().warning).toBe(null);
  });

  it('yedek de yoksa veri yine açılır; "bulunamadı" işaretlenir, bir daha aranmaz', async () => {
    fill(dump('v184-pathA2.json'));
    const { store, repair } = await launch();
    await repair.finishCrossRepair();
    expect(store.getState().data.txs.length).toBe(orig.txs.length + 2);
    expect(JSON.parse(mem.getItem(P + 'repair-1.0')!)).toMatchObject({ state: 'done', source: 'none' });
    // Hangi hesapta eksik olduğu açılış tutarından anlaşılır; kullanıcıya bakması söylenir.
    expect(accountsMissingLots(store.getState().data)).toEqual(['Yatırım']);
    expect(store.getState().warning).toBe('storage.repairMissing');
    expect(accountsMissingLots(orig)).toEqual([]);
  });

  it('eski Android\'de dosya izni yoksa "bulunamadı" denmez, sonra yeniden denenir', async () => {
    fill(dump('v184-pathA2.json'));
    files = [{ name: 'cep-defteri-otomatik-2026-12-05.json', day: '2026-12-05', json: ORIGINAL }];
    permission = false;
    let app = await launch();
    await app.repair.finishCrossRepair();
    expect(JSON.parse(mem.getItem(P + 'repair-1.0')!).state).toBe('pending');
    permission = true;
    app = await launch();
    await app.repair.finishCrossRepair();
    expect(lots(app.store.getState().data)).toEqual(lots(orig));
  });
});

describe('B yolu: 1.0.184 kopyayı geri getirmişti', () => {
  it('recovered-* kopyasından onarılır; boş "geri yüklemeden önceki hâl" artık önerilmez', async () => {
    fill(dump('v184-pathB.json'));
    expect(mem.getItem(P + 'pre-restore')).not.toBe(null);
    const { store } = await launch();
    const s = store.getState();
    expect(s.warning).toBe('storage.repaired');
    expect(lots(s.data)).toEqual(lots(orig));
    expect(s.data.txs.length).toBe(orig.txs.length + 1);
    expect(mem.getItem(P + 'pre-restore')).toBe(null);
  });
});

describe('diğer durumlar', () => {
  it('1.1 kaydı olduğu gibi açılır: onarım yok, uyarı yok', async () => {
    mem.setItem(P + 'real', ORIGINAL);
    const { store } = await launch();
    expect(store.getState().warning).toBe(null);
    expect(store.getState().data.txs.length).toBe(orig.txs.length);
    expect(mem.getItem(P + 'repair-1.0')).toBe(null);
  });

  it('1.0.181–183 ana kaydı boş bırakmışsa okunamayan kopya geri gelir', async () => {
    mem.setItem(P + 'unreadable-1764950000000', ORIGINAL);
    const { store } = await launch();
    expect(store.getState().warning).toBe('storage.restored');
    expect(lots(store.getState().data)).toEqual(lots(orig));
    expect(mem.getItem(P + 'real')).toBe(ORIGINAL);
  });

  it('bu sürümün gösteremediği kayıt (1.0.x kumbarası) ayıklanır ama ham kopyada kalır', async () => {
    const raw = JSON.parse(dump('v184-pathA1.json')[P + 'real']);
    raw.data.goals.push({ id: 'kumbara1', title: 'Tatil', target: 500000, saved: 20000, createdAt: 1 });
    mem.setItem(P + 'real', JSON.stringify(raw));
    mem.setItem(P + 'repair-1.0', JSON.stringify({ state: 'done', rawKeys: [], at: 1 }));
    const { store } = await launch();
    expect(store.getState().data.goals.map((g) => g.title)).toEqual(['Ev']);
    expect(store.getState().warning).toBe('storage.recovered');
    const copy = mem.keys().find((k) => k.startsWith(P + 'salvaged-'))!;
    expect(mem.getItem(copy)).toContain('kumbara1');
    // Aynı uyarı ikinci açılışta tekrar gösterilmez.
    expect((await launch()).store.getState().warning).toBe(null);
  });

  it('onarım şimdikinde değiştirilmiş/silinmiş şeylere dokunmaz', () => {
    const cur = structuredClone(orig);
    const inv = cur.accounts.find((a) => a.name === 'Yatırım')!;
    // 1.0.x'te: hisse kalemleri düşmüş, USD kalemi değiştirilmiş; altın hesabındaki kalem silinmiş.
    inv.asset!.opening = [{ unit: 'USD', qty: 150, price: 4300 }];
    cur.accounts.find((a) => a.name === 'Altın')!.asset!.opening = [];
    const r = restoreDropped(cur, orig, []);
    expect(r.lots).toBe(3);
    expect(lots(r.data)).toEqual(['USD=150', 'BIST:ZPX30=20', 'US:AAPL=0.5', 'FON:GTL=1500']);
    expect(lots(r.data, 'Altın')).toEqual([]);
    expect(restoreDropped(orig, orig, []).data).toBe(orig);
  });

  it('örnek veri modunda gerçek verinin kopyalarına dokunulmaz', async () => {
    fill(dump('v184-pathA1.json'));
    mem.setItem(P + 'mode', 'demo');
    mem.setItem(P + 'demo', serializeBackup(orig));
    const { store } = await launch();
    expect(store.getState().mode).toBe('demo');
    expect(mem.getItem(P + 'repair-1.0')).toBe(null);
  });
});

describe('açılış hiçbir kayıtla çökmez', () => {
  const wrap = (data: unknown) => JSON.stringify({ app: 'cep-defteri', version: 1, exportedAt: '2026-12-01T10:00:00.000Z', data });
  const base = () => JSON.parse(JSON.stringify(JSON.parse(ORIGINAL).data)) as Record<string, unknown>;
  const weird: [string, string][] = [
    ['boş metin', ''],
    ['null', 'null'],
    ['dizi', '[]'],
    ['başka uygulama', '{"app":"x"}'],
    ['veri dizi', wrap([])],
    ['veri null', wrap(null)],
    ['listeler nesne', wrap({ ...base(), accounts: { a: 1 }, txs: 'x', categories: 5 })],
    ['ayarlar metin', wrap({ ...base(), settings: 'x' })],
    ['varlık kalemleri metin', wrap({ ...base(), accounts: [{ id: 'a', name: 'Y', kind: 'investment', openingBalance: 1, openingDate: '2026-01-01', asset: { opening: 'x' } }] })],
    ['maskot alanları yanlış türde', wrap({ ...base(), settings: { ...(base().settings as object), mascot: { key: 5, name: 3, outfit: null } } })],
  ];

  it.each(weird)('%s: okuma hata fırlatmaz', (_name, text) => {
    expect(() => parseStored(text)).not.toThrow();
  });

  it.each(weird)('%s: uygulama açılır, okunamayan kayıt silinmez', async (_name, text) => {
    mem.setItem(P + 'real', text);
    const { store } = await launch();
    const s = store.getState();
    expect(s.data.settings).toBeTruthy();
    // Okunamadıysa ham kayıt ayrı bir kopyada durur (sonraki sürüm kurtarabilsin).
    if (s.isNew && text !== '') expect(mem.keys().some((k) => k.startsWith(P + 'unreadable-') && mem.getItem(k) === text)).toBe(true);
  });

  it('maskot alanları türce temizlenir (kıyafet adı metin olmalı)', () => {
    const p = parseStored(weird[weird.length - 1][1]);
    expect(p.ok && p.data.settings.mascot).toEqual({ key: 'fistik', name: null, outfit: 'plain' });
    const strict = parseStored(wrap({ ...base(), settings: { ...(base().settings as object), mascot: { key: 'dora', name: 'Kuyruk', outfit: 'spy', extra: 1 } } }));
    expect(strict.ok && strict.data.settings.mascot).toEqual({ key: 'dora', name: 'Kuyruk', outfit: 'spy' });
  });

  it('onarım adımı beklenmedik hata verirse veri olduğu gibi açılır', async () => {
    fill(dump('v184-pathA1.json'));
    vi.doMock('../domain/crossVersion', async (importOriginal) => ({
      ...(await importOriginal<typeof import('../domain/crossVersion')>()),
      restoreDropped: () => {
        throw new Error('beklenmedik');
      },
    }));
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const { store } = await launch();
      const s = store.getState();
      expect(s.isNew).toBe(false);
      expect(s.data.txs.some((t) => t.note === 'yemek')).toBe(true);
      expect(quiet).toHaveBeenCalled();
    } finally {
      quiet.mockRestore();
      vi.doUnmock('../domain/crossVersion');
    }
  });
});
