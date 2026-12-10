import { describe, expect, it } from 'vitest';
import { REST_ID, donutSlices, pctOf } from './donut';

const row = (id: string, value: number) => ({ id, value, color: '#000' });

describe('kategori pastası dilimleri', () => {
  it('büyükten küçüğe sıralar, paylar 1 eder, sıfır/negatif atılır', () => {
    const s = donutSlices([row('a', 100), row('b', 300), row('z', 0), row('n', -50)]);
    expect(s.map((x) => x.id)).toEqual(['b', 'a']);
    expect(s[0].share).toBeCloseTo(0.75);
    expect(s.at(-1)!.end).toBeCloseTo(1);
    expect(s[1].start).toBeCloseTo(s[0].end);
  });

  it('fazlası "Diğerleri"nde toplanır', () => {
    const s = donutSlices(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id, i) => row(id, 100 - i * 10)), 6);
    expect(s).toHaveLength(6);
    expect(s.at(-1)!.id).toBe(REST_ID);
    expect(s.at(-1)!.rest).toEqual(['f', 'g', 'h']);
    expect(s.reduce((t, x) => t + x.value, 0)).toBe(100 + 90 + 80 + 70 + 60 + 50 + 40 + 30);
  });

  it('kıymık dilimler (en az ikisi) birleşir; tek başına küçük dilim kendi kalır', () => {
    expect(donutSlices([row('a', 1000), row('b', 5), row('c', 5)]).map((x) => x.id)).toEqual(['a', REST_ID]);
    expect(donutSlices([row('a', 1000), row('b', 5)]).map((x) => x.id)).toEqual(['a', 'b']);
  });

  it('boş girdi boş döner; yüzde metni', () => {
    expect(donutSlices([])).toEqual([]);
    expect(pctOf(0.004)).toBe('<1');
    expect(pctOf(0.326)).toBe('33');
  });
});
