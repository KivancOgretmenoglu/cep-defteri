import { describe, expect, it } from 'vitest';
import { festiveSeason } from './festive';

describe('yılbaşı süs dönemi', () => {
  it('1 Ara – 7 Oca arası açık, dışında kapalı', () => {
    for (const d of ['2026-12-01', '2026-12-10', '2026-12-31', '2027-01-01', '2027-01-07']) expect(festiveSeason(d)).toBe(true);
    for (const d of ['2026-11-30', '2027-01-08', '2026-07-15']) expect(festiveSeason(d)).toBe(false);
  });
});
