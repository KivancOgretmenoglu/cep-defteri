/**
 * Kayıt okuma ve kurtarma: tam doğrulamayı geçmeyen ama bu uygulamaya ait veri asla boş ekranla
 * değiştirilmez; eski sürümün "okunamadı" diye ayırdığı kopya, şimdiki veri boşsa geri getirilir.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { emptyData } from '../domain/defaults';
import * as A from '../domain/actions';
import { parseBackup, parseStored, serializeBackup } from '../domain/backup';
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
const storage = await import('./storage');

const P = 'cep-defteri:v1:';
const TL = (n: number) => n * 100;

/** Gerçeğe yakın bir kullanıcı verisi: banka, nakit, altın hesabı, giderler, gelir, plan, hedef. */
function userData(): Data {
  let d = emptyData();
  const bank = A.addAccount(d, { name: 'Banka', kind: 'bank', openingBalance: TL(12000), openingDate: '2026-11-01' });
  d = bank.data;
  const cash = A.addAccount(d, { name: 'Nakit', kind: 'cash', openingBalance: TL(500), openingDate: '2026-11-01' });
  d = cash.data;
  const gold = A.addAccount(d, { name: 'Altın', kind: 'investment', openingBalance: TL(30000), openingDate: '2026-11-01', asset: { opening: [{ unit: 'gram', qty: 10, price: TL(3000), cost: TL(28000) }] } });
  d = gold.data;
  for (let i = 1; i <= 20; i++) d = A.addTx(d, { type: 'expense', amount: TL(100 + i), date: `2026-11-${String(i).padStart(2, '0')}`, accountId: bank.account.id, categoryId: 'e-food', note: `kayıt ${i}` }, '2026-12-06').data;
  d = A.addTx(d, { type: 'income', amount: TL(5000), date: '2026-11-15', accountId: bank.account.id, categoryId: 'i-scholarship' }, '2026-12-06').data;
  d = A.addTx(d, { type: 'transfer', amount: TL(3100), date: '2026-11-20', accountId: bank.account.id, toAccountId: gold.account.id, unit: 'gram', qty: 1, unitPrice: TL(3100) }, '2026-12-06').data;
  d = A.addPlan(d, { kind: 'expense', title: 'Kira', amount: TL(4000), accountId: bank.account.id, categoryId: 'e-housing', startDate: '2026-12-10', freq: 'monthly' }).data;
  d = A.addGoal(d, { title: 'Bilgisayar', target: TL(20000), saved: TL(1000) }).data;
  return d;
}

/** Tam doğrulamaya takılan ama uygulamanın çalıştığı veri (ör. hesap açılışından önce bir kayıt). */
function strictFailing(): { data: Data; raw: string } {
  const d = userData();
  const bank = d.accounts.find((a) => a.name === 'Banka')!;
  const broken = { ...d, accounts: d.accounts.map((a) => (a.id === bank.id ? { ...a, openingDate: '2026-11-10' } : a)) };
  return { data: broken, raw: serializeBackup(broken) };
}

beforeEach(() => {
  for (const k of mem.keys()) mem.removeItem(k);
});

describe('parseStored: uygulamanın kendi verisi', () => {
  it('tam doğrulamayı geçen veri olduğu gibi, tutarsızlık notu olmadan okunur', () => {
    const d = userData();
    const p = parseStored(serializeBackup(d));
    expect(p.ok && p.issue).toBe(null);
    expect(p.ok && p.data.txs.length).toBe(d.txs.length);
  });

  it('tam doğrulamaya takılan veri yine de açılır; hiçbir kayıt düşmez, sebep metni verilir', () => {
    const { data, raw } = strictFailing();
    expect(parseBackup(raw).ok).toBe(false);
    const p = parseStored(raw);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.issue).toMatch(/açılış|önce/i);
    expect(p.data.txs.length).toBe(data.txs.length);
    expect(p.data.plans.length).toBe(1);
    expect(p.data.goals.length).toBe(1);
    expect(p.data.accounts.find((a) => a.name === 'Altın')!.asset!.opening[0].cost).toBe(TL(28000));
  });

  it('yalnız arayüzü bozacak kayıtlar ayıklanır, bozuk ayar varsayılana döner', () => {
    const d = userData();
    const raw = JSON.parse(serializeBackup(d));
    raw.data.txs.push({ ...raw.data.txs[0], id: 'yetim', seq: 999, accountId: 'olmayan-hesap' });
    raw.data.settings.periodStartDay = 31;
    raw.data.settings.waitlist = [{ id: 'w', amount: 'x' }];
    const p = parseStored(JSON.stringify(raw));
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.data.txs.some((t) => t.id === 'yetim')).toBe(false);
    expect(p.data.txs.length).toBe(d.txs.length);
    expect(p.data.settings.periodStartDay).toBe(1);
    expect(p.data.settings.waitlist).toEqual([]);
    expect(p.data.nextSeq).toBeGreaterThan(Math.max(...p.data.txs.map((t) => t.seq)));
  });

  it('JSON olmayan ya da başka uygulamanın dosyası açılmaz', () => {
    expect(parseStored('{bozuk').ok).toBe(false);
    expect(parseStored(JSON.stringify({ app: 'baska', version: 1, data: {} })).ok).toBe(false);
  });
});

describe('load: kayıt okuma ve kurtarma', () => {
  it('kayıtlı veri tam doğrulamaya takılsa da yüklenir; boş ekran yok, yeni "okunamadı" kopyası yok', () => {
    const { data, raw } = strictFailing();
    mem.setItem(P + 'real', raw);
    const l = storage.load('real');
    expect(l.isNew).toBe(false);
    expect(l.warning).toBe('storage.recovered');
    expect(l.detail).toBeTruthy();
    expect(l.data.txs.length).toBe(data.txs.length);
    expect(mem.keys().some((k) => k.startsWith(P + 'unreadable-'))).toBe(false);
    expect(mem.getItem(P + 'loaded-with-issue')).toBe(raw);
    // Aynı tutarsızlık her açılışta yeniden gösterilmez.
    const again = storage.load('real');
    expect(again.warning).toBe(null);
    expect(again.data.txs.length).toBe(data.txs.length);
  });

  it('eski sürümün ayırdığı kopya, şimdiki veri boşsa kendiliğinden geri gelir (kullanıcının durumu)', () => {
    const { data, raw } = strictFailing();
    // Eski sürüm: ana kayıt okunamadı → iki açılışta iki kopya ayrıldı; kullanıcı "Devam"a basıp boş başladı.
    mem.setItem(P + 'unreadable-1765000000000', raw);
    mem.setItem(P + 'unreadable-1765000100000', raw);
    const blank = emptyData();
    mem.setItem(P + 'real', serializeBackup({ ...blank, settings: { ...blank.settings, lang: 'tr' } }));

    const l = storage.load('real');
    expect(l.warning).toBe('storage.restored');
    expect(l.isNew).toBe(false);
    expect(l.data.txs.length).toBe(data.txs.length);
    expect(l.data.accounts.map((a) => a.name)).toEqual(['Banka', 'Nakit', 'Altın']);
    // Ana kayıtta artık veri var; boş hâl geri alınabilir; kopya recovered-* olarak durur, ikizler silindi.
    expect(storage.load('real').data.txs.length).toBe(data.txs.length);
    expect(storage.hasPreRestore()).toBe(true);
    expect(mem.keys().filter((k) => k.startsWith(P + 'unreadable-'))).toEqual([]);
    expect(mem.getItem(P + 'recovered-1765000100000')).toBe(raw);
    // Geri gelen veri ikinci açılışta yeniden "tutarsızlık" diye gösterilmez.
    expect(storage.load('real').warning).toBe(null);
  });

  it('ana kayıt hiç yoksa da (ör. silinmiş) kopya geri gelir', () => {
    const { data, raw } = strictFailing();
    mem.setItem(P + 'unreadable-1765000000000', raw);
    const l = storage.load('real');
    expect(l.warning).toBe('storage.restored');
    expect(l.data.txs.length).toBe(data.txs.length);
  });

  it('şimdiki veride kayıt varsa eski kopya kendiliğinden üstüne yazılmaz', () => {
    const { raw } = strictFailing();
    mem.setItem(P + 'unreadable-1765000000000', raw);
    let d = emptyData();
    const acc = A.addAccount(d, { name: 'Yeni', kind: 'cash', openingBalance: 0, openingDate: '2026-12-06' });
    d = A.addTx(acc.data, { type: 'expense', amount: TL(50), date: '2026-12-06', accountId: acc.account.id, categoryId: 'e-food' }, '2026-12-06').data;
    mem.setItem(P + 'real', serializeBackup(d));
    const l = storage.load('real');
    expect(l.warning).toBe(null);
    expect(l.data.txs.length).toBe(1);
    expect(mem.getItem(P + 'unreadable-1765000000000')).toBe(raw);
  });

  it('JSON olarak bozuk kayıt ayrılır; bozuk kopya geri getirilmeye çalışılmaz', () => {
    mem.setItem(P + 'real', '{"app":"cep-defteri","vers');
    const l = storage.load('real');
    expect(l.warning).toBe('storage.unreadable');
    expect(l.isNew).toBe(true);
    expect(mem.keys().filter((k) => k.startsWith(P + 'unreadable-')).length).toBe(1);
    mem.removeItem(P + 'real');
    expect(storage.load('real').warning).toBe(null);
  });

  it('"Tüm verileri sil" sonrası eski kopyalar geri gelmez', () => {
    const { raw } = strictFailing();
    mem.setItem(P + 'unreadable-1765000000000', raw);
    storage.dropUnreadableCopies();
    mem.setItem(P + 'real', serializeBackup(emptyData()));
    const l = storage.load('real');
    expect(l.warning).toBe(null);
    expect(l.data.txs.length).toBe(0);
  });

  it('örnek veri modunda gerçek verinin kopyası kullanılmaz', () => {
    const { raw } = strictFailing();
    mem.setItem(P + 'unreadable-1765000000000', raw);
    expect(storage.load('demo').data.txs.length).toBe(0);
    expect(mem.getItem(P + 'unreadable-1765000000000')).toBe(raw);
  });
});
