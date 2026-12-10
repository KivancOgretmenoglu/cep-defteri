import { describe, expect, it } from 'vitest';
import * as A from './actions';
import { emptyData } from './defaults';
import { weekView } from './week';
const TL = (n: number) => Math.round(n * 100);

function setup() {
  let d = emptyData();
  d = A.addAccount(d, { name: 'Cüzdan', kind: 'cash', openingBalance: TL(5000), openingDate: '2026-11-01' }).data;
  return d;
}

describe('haftalık özet', () => {
  it('pazartesi–pazar, gelecek günler boş, geçen haftayla yüzde', () => {
    let d = setup();
    const acc = d.accounts[0].id;
    const cat = d.categories.find((c) => c.kind === 'expense')!.id;
    const add = (date: string, amount: number) => {
      d = A.addTx(d, { type: 'expense', date, amount: TL(amount), accountId: acc, categoryId: cat }, '2026-12-10').data;
    };
    add('2026-11-30', 100); // geçen hafta pazartesi
    add('2026-12-07', 50); // bu hafta pazartesi
    add('2026-12-09', 100);
    const w = weekView(d, '2026-12-10'); // perşembe
    expect(w.from).toBe('2026-12-07');
    expect(w.to).toBe('2026-12-13');
    expect(w.days.map((x) => x.spending)).toEqual([TL(50), 0, TL(100), 0, 0, 0, 0]);
    expect(w.days[3].today).toBe(true);
    expect(w.days[4].future).toBe(true);
    expect(w.total).toBe(TL(150));
    expect(w.prevTotal).toBe(TL(100));
    expect(w.changePct).toBe(50);
    expect(w.peak).toBe('2026-12-09');
    expect(w.top).toEqual({ id: cat, amount: TL(150) });
  });

  it('kayıt yoksa sıfırlar ve null', () => {
    const w = weekView(setup(), '2026-12-10');
    expect(w.total).toBe(0);
    expect(w.changePct).toBeNull();
    expect(w.peak).toBeNull();
    expect(w.top).toBeNull();
  });
});
