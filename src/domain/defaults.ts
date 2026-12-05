import type { Category, Data, Lang, LifeStage, Settings } from './types';

/** Varsayılan kategoriler. Simge adları ui/icons.tsx içindeki eşlemeyle çözülür. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'e-food', kind: 'expense', name: 'Yemek & kafe', icon: 'utensils', color: '#E0784F' },
  { id: 'e-market', kind: 'expense', name: 'Market', icon: 'basket', color: '#6E9E5B' },
  { id: 'e-transport', kind: 'expense', name: 'Ulaşım', icon: 'bus', color: '#4F86C6' },
  { id: 'e-housing', kind: 'expense', name: 'Yurt & kira', icon: 'home', color: '#8C6BB1' },
  { id: 'e-bills', kind: 'expense', name: 'Faturalar', icon: 'bolt', color: '#D9A33B' },
  { id: 'e-subs', kind: 'expense', name: 'Abonelikler', icon: 'repeat', color: '#C2577A' },
  { id: 'e-phone', kind: 'expense', name: 'Telefon & internet', icon: 'phone', color: '#3C9C9A' },
  { id: 'e-school', kind: 'expense', name: 'Okul & kitap', icon: 'book', color: '#5B6BBF' },
  { id: 'e-fun', kind: 'expense', name: 'Eğlence', icon: 'ticket', color: '#E2594B' },
  { id: 'e-clothes', kind: 'expense', name: 'Giyim', icon: 'shirt', color: '#A0785A' },
  { id: 'e-health', kind: 'expense', name: 'Sağlık & bakım', icon: 'heart', color: '#D2667A' },
  { id: 'e-gift', kind: 'expense', name: 'Hediye', icon: 'gift', color: '#B5884A' },
  { id: 'e-other', kind: 'expense', name: 'Diğer', icon: 'dots', color: '#8A857C' },
  { id: 'i-scholarship', kind: 'income', name: 'Burs', icon: 'grad', color: '#3F8F6B' },
  { id: 'i-family', kind: 'income', name: 'Aile desteği', icon: 'hand', color: '#D07A52' },
  { id: 'i-job', kind: 'income', name: 'İş geliri', icon: 'briefcase', color: '#4F7FB8' },
  { id: 'i-gift', kind: 'income', name: 'Hediye', icon: 'gift', color: '#B5884A' },
  { id: 'i-other', kind: 'income', name: 'Diğer gelir', icon: 'dots', color: '#8A857C' },
];

/**
 * Varsayılan kategorilerin bilinen adları (kimliğe göre): ilk ad varsayılandır, sonrakiler duruma göre
 * (lise / çalışıyorum) verilen adlardır. Ad bunlardan biriyse kategori seçili dilde gösterilir.
 */
const CATEGORY_NAMES: Record<string, { tr: string; en: string }[]> = {
  'e-food': [{ tr: 'Yemek & kafe', en: 'Food & coffee' }],
  'e-market': [{ tr: 'Market', en: 'Groceries' }],
  'e-transport': [{ tr: 'Ulaşım', en: 'Transport' }],
  'e-housing': [{ tr: 'Yurt & kira', en: 'Dorm & rent' }, { tr: 'Kira', en: 'Rent' }],
  'e-bills': [{ tr: 'Faturalar', en: 'Bills' }],
  'e-subs': [{ tr: 'Abonelikler', en: 'Subscriptions' }],
  'e-phone': [{ tr: 'Telefon & internet', en: 'Phone & internet' }],
  'e-school': [{ tr: 'Okul & kitap', en: 'School & books' }, { tr: 'Okul & kırtasiye', en: 'School & stationery' }, { tr: 'Eğitim & kitap', en: 'Education & books' }],
  'e-fun': [{ tr: 'Eğlence', en: 'Fun' }],
  'e-clothes': [{ tr: 'Giyim', en: 'Clothes' }],
  'e-health': [{ tr: 'Sağlık & bakım', en: 'Health & care' }],
  'e-gift': [{ tr: 'Hediye', en: 'Gifts' }],
  'e-other': [{ tr: 'Diğer', en: 'Other' }],
  'e-beauty': [{ tr: 'Makyaj & aksesuar', en: 'Makeup & accessories' }],
  'i-scholarship': [{ tr: 'Burs', en: 'Scholarship' }],
  'i-family': [{ tr: 'Aile desteği', en: 'Family support' }, { tr: 'Harçlık', en: 'Allowance' }],
  'i-job': [{ tr: 'İş geliri', en: 'Job income' }, { tr: 'Maaş', en: 'Salary' }],
  'i-gift': [{ tr: 'Hediye', en: 'Gifts' }],
  'i-other': [{ tr: 'Diğer gelir', en: 'Other income' }],
};

/**
 * Kategorinin gösterilecek adı. Varsayılan bir kategori, kullanıcı adını değiştirmediyse (ad bilinen
 * adlarından biriyse) seçili dilde gösterilir; aksi hâlde kullanıcının verdiği ad.
 */
export function categoryName(cat: Pick<Category, 'id' | 'name'>, lang: Lang = 'tr'): string {
  if (lang === 'tr') return cat.name;
  return CATEGORY_NAMES[cat.id]?.find((n) => n.tr === cat.name)?.en ?? cat.name;
}

/** Yalnız belirli durumlarda eklenen kategoriler. */
const EXTRA_CATEGORIES: Category[] = [
  { id: 'e-beauty', kind: 'expense', name: 'Makyaj & aksesuar', icon: 'sparkles', color: '#B05FA8' },
];

/** Duruma göre kategori ayarı: hangi varsayılanın adı (CATEGORY_NAMES sırası), hangileri gizlenir/eklenir. */
const STAGE_CATEGORIES: Record<LifeStage, { names: Record<string, number>; hide: string[]; add: string[] }> = {
  school: { names: { 'e-school': 1, 'i-family': 1 }, hide: ['e-housing', 'e-bills'], add: ['e-beauty'] },
  uni: { names: {}, hide: ['e-beauty'], add: [] },
  work: { names: { 'e-housing': 1, 'e-school': 2, 'i-job': 1 }, hide: ['i-scholarship', 'e-beauty'], add: [] },
};

export interface StageCategoryPlan {
  /** id → (şu adlardan biriyse) yeni ad */
  rename: Map<string, { from: string[]; to: string }>;
  /** Kullanılmamışsa arşivlenecekler */
  hide: Set<string>;
  /** Önceki bir durumda arşivlendiyse geri gelecekler */
  show: Set<string>;
  /** Yoksa eklenecekler */
  add: Category[];
  knownNames: (id: string) => string[];
}

export function stageCategoryPlan(stage: LifeStage): StageCategoryPlan {
  const conf = STAGE_CATEGORIES[stage];
  const rename = new Map<string, { from: string[]; to: string }>();
  for (const [id, names] of Object.entries(CATEGORY_NAMES)) {
    if (names.length < 2) continue;
    rename.set(id, { from: names.map((n) => n.tr), to: names[conf.names[id] ?? 0].tr });
  }
  const everHidden = new Set(Object.values(STAGE_CATEGORIES).flatMap((c) => c.hide));
  const hide = new Set(conf.hide);
  const show = new Set([...everHidden].filter((id) => !hide.has(id) && id !== 'e-beauty'));
  if (conf.add.includes('e-beauty')) show.add('e-beauty');
  return {
    rename,
    hide,
    show,
    add: EXTRA_CATEGORIES.filter((c) => conf.add.includes(c.id)).map((c) => ({ ...c })),
    knownNames: (id) => (CATEGORY_NAMES[id] ?? []).map((n) => n.tr),
  };
}

/** İlk açılışta ve örnek veride oluşturulan hesap adları. */
export function defaultAccountNames(lang: Lang = 'tr') {
  return lang === 'en'
    ? { bank: 'Bank', cash: 'Cash', investment: 'Investments', fund: 'Investment fund' }
    : { bank: 'Banka', cash: 'Nakit', investment: 'Yatırım', fund: 'Yatırım fonu' };
}

export const DEFAULT_SETTINGS: Settings = {
  monthlyBudget: null,
  reserve: 0,
  periodStartDay: 1,
  theme: 'system',
  mascot: { key: 'fistik', name: null, outfit: 'plain' },
  lang: 'tr',
  appIconFollows: null,
  examUntil: null,
  lastAccountId: null,
  lastBackupAt: null,
  hideTotals: false,
  quips: true,
  reportCardSeen: null,
  hintsSeen: [],
  cameos: true,
  monthEndFloor: null,
  guideVersion: null,
  weeklyView: false,
  simpleHome: false,
  lifeStage: null,
  nightPause: true,
  waitlist: [],
};

export function emptyData(): Data {
  return {
    schema: 1,
    accounts: [],
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    txs: [],
    valuations: [],
    plans: [],
    goals: [],
    settings: { ...DEFAULT_SETTINGS, mascot: { ...DEFAULT_SETTINGS.mascot }, waitlist: [], hintsSeen: [] },
    nextSeq: 1,
  };
}
