import { pct, type PctForm } from './tr';
/**
 * Maskotun duygu hâli: kayıtlardan türetilen, açıklanabilir ve deterministik kurallar.
 * Aynı kayıtlar ve aynı gün → aynı duygu ve aynı gerekçe. Rastgelelik yok.
 *
 * İlkeler:
 *  - Bütçe tanımlı değilse başarı/başarısızlık yargısı yok.
 *  - Planlı ödemeler ve yatırım katkıları "kötü harcama" sayılmaz (bütçe temposundan ayrı tutulur).
 *  - Yatırım değerinin düşmesi kullanıcıya yorum olarak yansıtılmaz.
 *  - Ton yargılamayan ve destekleyicidir.
 *
 * Metinler src/i18n sözlüklerindedir (mood.*); dil `lang` ile verilir (varsayılan Türkçe).
 */
import type { Data, Lang } from './types';
import { formatMoney, hiddenMoney } from './money';
import { diffDays, monthOf, shortDate, type ISODate } from './dates';
import { availability, goalProgress, isDaily, monthSummary, periodBudget, runOut, upcomingOutflows } from './ledger';
import { categoryName } from './defaults';
import { translator } from '../i18n/core';
import { spendingImprovement } from './rings';
import { spendingGap } from './spendingPlan';

export type Mood = 'curious' | 'calm' | 'happy' | 'thoughtful' | 'celebrate';
export type MoodFocus = 'accounts' | 'add' | 'available' | 'upcoming' | 'budget' | 'goal' | 'none';

export interface MoodResult {
  mood: Mood;
  /** Balonda görünen tek kısa cümle (ana çıkarım; sayılar ve ayrıntı `why`da). */
  text: string;
  /** "Neden böyle?" açıklaması: sayılar, hangi kural ve varsa öneri. Kural gerekçesi her zaman burada. */
  why: string;
  focus: MoodFocus;
}

export function mascotMood(data: Data, today: ISODate, lang: Lang = 'tr'): MoodResult {
  const t = translator(lang);
  const tl = (k: number) => formatMoney(k, { lang });
  const sd = (d: ISODate) => shortDate(d, undefined, lang);
  /** Yüzde: Türkçede ekli ("%55'i"), İngilizcede "55%". */
  const p = (n: number, form: PctForm) => (lang === 'tr' ? pct(n, form) : `${n}%`);

  if (!data.accounts.some(isDaily)) {
    return { mood: 'curious', text: t('mood.noAccount.text'), why: t('mood.noAccount.why'), focus: 'accounts' };
  }
  if (data.txs.length === 0) {
    return { mood: 'curious', text: t('mood.noTx.text'), why: t('mood.noTx.why'), focus: 'add' };
  }

  const month = monthOf(today);
  const av = availability(data, today);
  // Bakiye gizliyken toplam bakiyeden türeyen tutarlar notta da gizlenir.
  const tlb = (k: number) => (data.settings.hideTotals ? hiddenMoney(lang) : tl(k));
  const budget = periodBudget(data, today);
  const goals = data.goals.map((g) => goalProgress(data, g)).filter((g) => g !== null);

  // 1) Bekleyen ödemeler bakiyeyi aşıyor.
  // Yalnız ödemeler (ve birikim payı) bakiyeyi aşıyorsa; planlı yatırım aktarımı tek başına bu uyarıyı doğurmaz.
  if (av.dailyBalance - av.paymentsTotal - av.reserve - av.debtsOwed < 0) {
    const commitments = av.paymentsTotal + av.reserve + av.debtsOwed;
    return {
      mood: 'thoughtful',
      text: t('mood.short.text'),
      why: t('mood.short.why', {
        date: sd(av.periodEnd),
        need: tl(commitments),
        have: tlb(av.dailyBalance),
        gap: tlb(commitments - av.dailyBalance),
        extra: (av.reserve ? t('mood.short.whyReserve') : '') + (av.debtsOwed ? t('mood.short.whyDebts') : ''),
      }),
      focus: 'upcoming',
    };
  }

  // 2) Yakın zamanda ulaşılan hedef.
  const fresh = goals.find((g) => g.reached && g.reachedAt && diffDays(today, g.reachedAt) <= 7);
  if (fresh) {
    return {
      mood: 'celebrate',
      text: t('mood.goalReached.text', { goal: fresh.goal.title }),
      why: t('mood.goalReached.why', { amount: tl(fresh.current), date: sd(fresh.reachedAt!) }),
      focus: 'goal',
    };
  }

  // 3) Bütçe aşımı / sıkışma.
  if (budget.state === 'over' && budget.budget !== null) {
    const left = budget.daysLeft - 1; // bugünden sonra dönemde kalan gün
    return {
      mood: 'thoughtful',
      text: t('mood.over.text', { amount: tl(budget.spent - budget.budget) }),
      why: t('mood.over.why', { spent: tl(budget.spent), budget: tl(budget.budget), left: left > 0 ? t('mood.over.daysLeft', { n: left }) : '' }),
      focus: 'budget',
    };
  }
  if (budget.state === 'tight' && budget.flexUsedPct !== null) {
    return {
      mood: 'thoughtful',
      text: t('mood.tight.text'),
      why: t('mood.tight.why', { used: p(budget.flexUsedPct, 'acc'), elapsed: p(budget.elapsedPct, 'poss') }),
      focus: 'budget',
    };
  }
  const over = budget.categories.filter((c) => c.level === 'over').sort((a, b) => b.used - b.limit - (a.used - a.limit))[0];
  if (over) {
    return {
      mood: 'thoughtful',
      text: t('mood.catOver.text', { cat: categoryName(over.category, lang), amount: tl(over.used - over.limit) }),
      why: t('mood.catOver.why', { limit: tl(over.limit) }),
      focus: 'budget',
    };
  }

  // 3b) Birikimli harcama, harcama planının belirgin biçimde üstünde (bütçe ya da ay sonu tabanı varsa).
  //     Planlı ödemeler planda vade gününde basamak olduğundan kira günü tek başına bunu tetiklemez;
  //     yatırım aktarımları harcama sayılmaz. Planlı ödemeler hakkı tek başına dolduruyorsa yargı yok.
  const gap = spendingGap(data, today);
  const gapWhy = (key: 'mood.spendOver.why' | 'mood.spendUnder.why') =>
    t(key, {
      target: tlb(gap!.target),
      actual: tlb(gap!.actual),
      gap: tlb(Math.abs(gap!.diff)),
      threshold: tlb(gap!.threshold),
      allowance: tlb(gap!.sp.allowance),
      date: sd(gap!.sp.to),
    });
  if (gap && gap.sp.reachable && gap.state === 'over') {
    return { mood: 'thoughtful', text: t('mood.spendOver.text'), why: gapWhy('mood.spendOver.why'), focus: data.settings.monthlyBudget ? 'budget' : 'available' };
  }

  // 4) Yaklaşan ödemeler ayrılınca kullanılabilir para daralıyor (bütçe tanımlıysa ölçülebilir).
  //    Yalnız bekleyen ödeme varsa tetiklenir; yapılmış yatırım katkısı tek başına bu uyarıyı doğurmaz.
  if (budget.budget !== null && av.paymentsTotal > 0) {
    const typicalDaily = Math.floor(budget.budget / (diffDays(budget.to, budget.from) + 1));
    if (av.perDay < typicalDaily / 2) {
      const up = upcomingOutflows(data, today, 7);
      return {
        mood: 'thoughtful',
        text: t('mood.squeeze.text'),
        why: t('mood.squeeze.why', {
          payments: tl(av.paymentsTotal),
          perDay: tlb(av.perDay),
          typical: tl(typicalDaily),
          next7: up.total > 0 ? t('mood.squeeze.next7', { amount: tl(up.total) }) : '',
        }),
        focus: 'available',
      };
    }
  }

  // Bu harcama hızıyla para dönem sonundan önce bitiyor ve beklenen gelir de yetirmiyorsa, aşağıdaki
  // "bütçe yolunda" / "ay sonu ferah" cümleleri Özet'teki bitiş tahminiyle çelişir: bütçe eldeki paradan
  // büyük olabilir. O zaman maskot sakin kalır ama ikisini birlikte söyler. Bütçe yoksa yargı yine yok.
  const ro = runOut(data, today, av);
  const short = ro && !ro.enough && !ro.withExpected?.enough ? ro : null;
  const runOutWhy = () =>
    !short ? ''
    : data.settings.hideTotals ? t('mood.runOut.whyHidden', { n: short.basisDays })
    : t('mood.runOut.why', { n: short.basisDays, pace: tl(short.pace), available: tl(av.available), date: sd(short.date), end: sd(av.periodEnd), perDay: tl(av.perDay) })
      + (short.withExpected ? t('mood.runOut.whyExpected', { amount: tl(short.withExpected.amount), date2: sd(short.withExpected.date) }) : '');
  const planShort = (why: string): MoodResult => ({ mood: 'calm', text: t('mood.planShort.text'), why: `${why} ${runOutWhy()}`, focus: 'available' });

  // 5) İyi giden durumlar.
  const near = goals.filter((g) => !g.reached && g.pct >= 80).sort((a, b) => b.pct - a.pct)[0];
  if (near) {
    return {
      mood: 'happy',
      text: t('mood.near.text', { goal: near.goal.title, pct: p(near.pct, 'locYou') }),
      why: t('mood.near.why', { left: tl(near.goal.target - near.current) }),
      focus: 'goal',
    };
  }
  // Gerçek iyileşme: geçen ayın aynı noktasına göre belirgin biçimde daha az harcama (yargısız, gerekçeli).
  const better = spendingImprovement(data, today);
  if (better) {
    return {
      mood: 'happy',
      text: data.settings.hideTotals ? t('mood.better.textHidden') : t('mood.better.text', { amount: tl(better.lessBy) }),
      why: t('mood.better.why'),
      focus: 'none',
    };
  }
  if (budget.state === 'on-track' && budget.flexUsedPct !== null) {
    const why = t('mood.onTrack.why', { used: p(budget.flexUsedPct, 'acc'), elapsed: p(budget.elapsedPct, 'poss') });
    if (short) return planShort(why);
    return { mood: 'happy', text: t('mood.onTrack.text'), why, focus: 'budget' };
  }
  // Bütçe temposu (yüzdeli) daha bilgilendirici olduğundan harcama planı mutlu satırı ondan sonra gelir.
  if (gap && gap.sp.reachable && gap.state === 'under') {
    if (short) return planShort(gapWhy('mood.spendUnder.why'));
    return { mood: 'happy', text: t('mood.spendUnder.text'), why: gapWhy('mood.spendUnder.why'), focus: 'none' };
  }
  if (budget.state === 'watch' && budget.flexUsedPct !== null) {
    return {
      mood: 'calm',
      text: t('mood.watch.text'),
      why: t('mood.watch.why', { used: p(budget.flexUsedPct, 'acc'), elapsed: p(budget.elapsedPct, 'poss') }),
      focus: 'budget',
    };
  }
  if (budget.state === 'planned-full') {
    return { mood: 'calm', text: t('mood.plannedFull.text'), why: t('mood.plannedFull.why'), focus: 'budget' };
  }

  // 6) Bütçe yoksa: yargısız, olgusal özet.
  const s = monthSummary(data, month);
  const parts = [t('mood.summary.income', { amount: tl(s.income) }), t('mood.summary.spending', { amount: tl(s.spending) })];
  const contrib = s.contributions ? t('mood.summary.contrib', { amount: tl(s.contributions) }) : '';
  return {
    mood: 'calm',
    text: t('mood.summary.text', { parts: parts.join(', ') }),
    why: contrib + (budget.budget === null ? t('mood.summary.whyNoBudget') + t('mood.summary.noBudget') : t('mood.summary.why')),
    focus: 'none',
  };
}
