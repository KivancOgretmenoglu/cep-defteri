import { describe, expect, it } from 'vitest';
import { emptyData } from './defaults';
import * as A from './actions';
import * as L from './ledger';
import { parseBackup, parseStored, serializeBackup } from './backup';
import { cardDebt, cardRemaining, isCard, nextDueDate } from './card';

const T0 = Date.UTC(2026, 11, 1, 9);

function setup() {
  let d = emptyData();
  const bank = A.addAccount(d, { name: 'Banka', kind: 'bank', openingBalance: 2000000, openingDate: '2026-12-01' }, T0);
  d = bank.data;
  const c1 = A.addAccount(d, { name: 'Bonus', kind: 'bank', openingBalance: -300000, openingDate: '2026-12-01', card: { limit: 2000000, dueDay: 15 } }, T0);
  d = c1.data;
  const c2 = A.addAccount(d, { name: 'World', kind: 'bank', openingBalance: 0, openingDate: '2026-12-01', card: { limit: null, dueDay: null } }, T0);
  d = c2.data;
  return { d, bank: bank.account, c1: c1.account, c2: c2.account };
}

describe('kredi kartı', () => {
  it('birden çok kart açılır; kart, kart bilgili banka hesabıdır ve varsayılan hesap olmaz', () => {
    const { d, bank, c1, c2 } = setup();
    expect(c1.kind).toBe('bank');
    expect(isCard(c1) && isCard(c2)).toBe(true);
    expect(isCard(bank)).toBe(false);
    expect(c1.card).toEqual({ limit: 2000000, dueDay: 15 });
    expect(c2.card).toEqual({});
    expect(d.settings.lastAccountId).toBe(bank.id);
  });

  it('karttan harcama borcu artırır, bankadan karta transfer borcu kapatır; harcama bir kez sayılır', () => {
    let { d, bank, c1 } = setup();
    const food = d.categories.find((c) => c.kind === 'expense')!.id;
    d = A.addTx(d, { type: 'expense', amount: 50000, date: '2026-12-05', accountId: c1.id, categoryId: food }, '2026-12-10').data;
    expect(L.cashBalance(d, c1.id)).toBe(-350000);
    expect(cardDebt(L.cashBalance(d, c1.id))).toBe(350000);
    expect(cardRemaining(c1.card!, L.cashBalance(d, c1.id))).toBe(1650000);
    d = A.addTx(d, { type: 'transfer', amount: 350000, date: '2026-12-10', accountId: bank.id, toAccountId: c1.id }, '2026-12-10').data;
    expect(L.cashBalance(d, c1.id)).toBe(0);
    expect(L.cashBalance(d, bank.id)).toBe(2000000 - 350000);
    // Günlük toplam: banka + kart (borç eksi olarak) — ödeme toplamı değiştirmez, harcama bir kez düşer.
    expect(L.dailyBalance(d)).toBe(2000000 - 300000 - 50000);
  });

  it('kart bilgisi düzenlenir, kaldırılınca sıradan banka hesabı olur; geçersiz bilgi reddedilir', () => {
    const { d, c1, c2 } = setup();
    const d2 = A.updateAccount(d, c2.id, { name: 'World', kind: 'bank', openingBalance: 0, openingDate: '2026-12-01', card: { limit: 500000, dueDay: 31 } });
    expect(d2.accounts.find((a) => a.id === c2.id)!.card).toEqual({ limit: 500000, dueDay: 31 });
    const d3 = A.updateAccount(d, c1.id, { name: 'Bonus', kind: 'bank', openingBalance: -300000, openingDate: '2026-12-01', card: null });
    expect(d3.accounts.find((a) => a.id === c1.id)!.card).toBeUndefined();
    expect(() => A.addAccount(d, { name: 'X', kind: 'bank', openingBalance: 0, openingDate: '2026-12-01', card: { limit: 0 } })).toThrow();
    expect(() => A.addAccount(d, { name: 'Y', kind: 'bank', openingBalance: 0, openingDate: '2026-12-01', card: { dueDay: 32 } })).toThrow();
    expect(() => A.addAccount(d, { name: 'Z', kind: 'cash', openingBalance: 0, openingDate: '2026-12-01', card: { limit: 100 } })).toThrow();
  });

  it('son ödeme tarihi: bu ayın günü geçmediyse bu ay, geçtiyse gelecek ay; kısa ayda ayın son günü', () => {
    expect(nextDueDate({ dueDay: 15 }, '2026-12-10')).toBe('2026-12-15');
    expect(nextDueDate({ dueDay: 15 }, '2026-12-15')).toBe('2026-12-15');
    expect(nextDueDate({ dueDay: 15 }, '2026-12-16')).toBe('2027-01-15');
    expect(nextDueDate({ dueDay: 31 }, '2027-02-01')).toBe('2027-02-28');
    expect(nextDueDate({}, '2026-12-10')).toBeNull();
  });
});

describe('kredi kartı: sürümler arası', () => {
  it('kartlı veri yedekten/kayıttan tam doğrulamayla açılır, kart bilgisi korunur', () => {
    const { d, c1 } = setup();
    const r = parseBackup(serializeBackup(d));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.accounts.find((a) => a.id === c1.id)!.card).toEqual({ limit: 2000000, dueDay: 15 });
  });

  it('eski sürümün gördüğü hâl: kart bilgisi olmadan da geçerli bir banka hesabıdır (hareketleriyle)', () => {
    let { d, c1 } = setup();
    const food = d.categories.find((c) => c.kind === 'expense')!.id;
    d = A.addTx(d, { type: 'expense', amount: 50000, date: '2026-12-05', accountId: c1.id, categoryId: food }, '2026-12-10').data;
    const j = JSON.parse(serializeBackup(d));
    for (const a of j.data.accounts) delete a.card;
    const r = parseBackup(JSON.stringify(j));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.accounts.find((a) => a.id === c1.id)!.kind).toBe('bank');
      expect(r.data.txs).toHaveLength(1);
    }
  });

  it('bozuk kart bilgisi veriyi okunamaz yapmaz: hesap ve hareketleri kalır, yalnız kart bilgisi atılır', () => {
    let { d, c1 } = setup();
    const food = d.categories.find((c) => c.kind === 'expense')!.id;
    d = A.addTx(d, { type: 'expense', amount: 50000, date: '2026-12-05', accountId: c1.id, categoryId: food }, '2026-12-10').data;
    const j = JSON.parse(serializeBackup(d));
    j.data.accounts.find((a: { id: string }) => a.id === c1.id).card = { limit: -5, dueDay: 'x' };
    const r = parseStored(JSON.stringify(j));
    expect(r.ok).toBe(true);
    if (r.ok) {
      const acc = r.data.accounts.find((a) => a.id === c1.id)!;
      expect(acc.kind).toBe('bank');
      expect(acc.card).toBeUndefined();
      expect(r.data.txs).toHaveLength(1);
      expect(r.dropped).toBe(0);
    }
  });
});
