/**
 * Duruma göre kelime farkları (lise / çalışıyorum). Üniversite dili sözlüklerin kendisidir; burada yalnız
 * farklı olan anahtarlar durur. Örn. çalışan için "karne" yerine "ay özeti", "yurt" yerine "kira".
 */
import type { Lang, LifeStage } from '../domain/types';
import type { Dict } from './core';

type Over = Partial<Dict>;

const workTr: Over = {
  'home.cardReady': "{month} özetin hazır",
  'rep.cardTitle': "{month} özeti",
  'rc.imageHeader': "CEP DEFTERİ · AY ÖZETİ",
  'rc.downloaded': "Özet resmi indirildi",
  'rc.basis': "Bu özet yalnızca {month} kayıtlarından hazırlandı.",
  'bud.note.paceWhy': "{pace} Planlı ödemeler (kira, abonelik vb.) bütçeden önce ayrılır; tempo yalnız geri kalan harcamalarla ölçülür. Yatırım katkıları ve transferler bütçeye girmez.",
  'set.rule.note': "Planlı ödemeler (kira, abonelik) ve yatırım katkıları “fazla harcama” sayılmaz. Yatırım değerinin düşmesi olumsuz yorum doğurmaz. Aynı kayıtlarla her zaman aynı tepkiyi verir.",
  'bs.note': "Planlı ödemeler (kira, abonelik) de bütçeye dahildir, ama maskotun onları “fazla harcama” saymaz; temponu planlı olmayan harcamalara göre ölçer. Yatırım katkıları ve transferler bütçeyi etkilemez.",
  'bud.upcomingEmpty': "45 gün içinde bekleyen plan yok. Kira, abonelik, maaş gibi düzenli kalemleri ekleyince kullanılabilir paran daha gerçekçi olur.",
  'bud.chipRent': "Kira",
  'bud.chipScholarship': "Maaş",
  'inv.goalsEmpty': "İstersen bir hedef koy (ör. tatil için {amount}). İlerlemesi net katkıya göre ölçülür (takip öncesi katkı dahil).",
  'txs.tagsPh': "ör. iş, tatil",
  'plan.ph.income': "ör. Maaş",
  'plan.ph.expense': "ör. Kira",
  'goal.ph': "ör. Tatil, acil durum fonu",
};

const workEn: Over = {
  'home.cardReady': "Your {month} summary is ready",
  'rep.cardTitle': "{month} summary",
  'rc.imageHeader': "CEP DEFTERI · MONTHLY SUMMARY",
  'rc.downloaded': "Summary image downloaded",
  'rc.basis': "This summary is based only on {month} entries.",
  'bud.upcomingEmpty': "Nothing planned in the next 45 days. Add regular items like rent, subscriptions or your salary to make safe-to-spend more realistic.",
  'bud.chipRent': "Rent",
  'bud.chipScholarship': "Salary",
  'inv.goalsEmpty': "Set a goal if you like (e.g. {amount} for a holiday). Progress is measured by net contributions, including those before tracking.",
  'txs.tagsPh': "e.g. work, holiday",
  'plan.ph.income': "e.g. Salary",
  'plan.ph.expense': "e.g. Rent",
  'goal.ph': "e.g. Holiday, emergency fund",
};

const schoolTr: Over = {
  'bud.note.paceWhy': "{pace} Planlı ödemeler (abonelik, kurs vb.) bütçeden önce ayrılır; tempo yalnız geri kalan harcamalarla ölçülür. Yatırım katkıları ve transferler bütçeye girmez.",
  'set.rule.note': "Planlı ödemeler (abonelik, kurs) ve yatırım katkıları “fazla harcama” sayılmaz. Yatırım değerinin düşmesi olumsuz yorum doğurmaz. Aynı kayıtlarla her zaman aynı tepkiyi verir.",
  'bs.note': "Planlı ödemeler (abonelik, kurs) de bütçeye dahildir, ama maskotun onları “fazla harcama” saymaz; temponu planlı olmayan harcamalara göre ölçer. Yatırım katkıları ve transferler bütçeyi etkilemez.",
  'bud.upcomingEmpty': "45 gün içinde bekleyen plan yok. Harçlık, abonelik gibi düzenli kalemleri ekleyince kullanılabilir paran daha gerçekçi olur.",
  'bud.chipRent': "Kurs / dershane",
  'bud.chipScholarship': "Harçlık",
  'inv.goalsEmpty': "İstersen bir hedef koy (ör. konser için {amount}). İlerlemesi net katkıya göre ölçülür (takip öncesi katkı dahil).",
  'txs.tagsPh': "ör. okul, konser",
  'plan.ph.income': "ör. Haftalık harçlık",
  'plan.ph.expense': "ör. Kurs taksiti",
  'goal.ph': "ör. Konser, yeni telefon",
};

const schoolEn: Over = {
  'bud.upcomingEmpty': "Nothing planned in the next 45 days. Add regular items like your allowance or subscriptions to make safe-to-spend more realistic.",
  'bud.chipRent': "Course / tutoring",
  'bud.chipScholarship': "Allowance",
  'inv.goalsEmpty': "Set a goal if you like (e.g. {amount} for a concert). Progress is measured by net contributions, including those before tracking.",
  'txs.tagsPh': "e.g. school, concert",
  'plan.ph.income': "e.g. Weekly allowance",
  'plan.ph.expense': "e.g. Course fee",
  'goal.ph': "e.g. Concert, new phone",
};

export const VARIANTS: Partial<Record<LifeStage, Record<Lang, Over>>> = {
  work: { tr: workTr, en: workEn },
  school: { tr: schoolTr, en: schoolEn },
};
