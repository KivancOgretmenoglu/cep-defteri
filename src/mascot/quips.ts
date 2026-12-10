/**
 * Maskotların kısa espri, selam ve ipuçları (Türkçe + İngilizce).
 * Ton: sıcak, yargılamayan; harcamayı asla ayıplamaz, yatırım değerinin düşüşünü yorumlamaz.
 * Hamamcan (gizli maskot, anahtarı 'karafatma') küfürbazdır: fiyatlara, faturaya, terliğe, ay sonuna söver; kullanıcıya asla.
 * Dora (gizli maskot) neşeli küçük kâşiftir: harita, sırt çantası, araya İspanyolca sözcükler.
 * `{name}` yer tutucusu maskotun (kullanıcının verdiği ya da varsayılan) adıyla değişir.
 * Her karakterin kendi "ağzı" vardır; ortak havuzla karıştırılır.
 */
import type { MascotEvent } from './events';
import type { Lang, MascotKey } from './characters';
import { MORE, NEW_VOICES, SHARED_MORE, type PoolKey } from './quipsMore';

type Line = { tr: string; en: string };
type Pool = Line[];
const L = (tr: string, en: string): Line => ({ tr, en });

// ── Ortak havuz ─────────────────────────────────────
const ANY_EXPENSE: Pool = [
  L('Not aldım! Deftere işlendi.', 'Noted! It’s in the book.'),
  L('Tamamdır, kayıtta. Fişi kaybetsen bile ben unutmam.', 'Done. Even if you lose the receipt, I won’t forget.'),
  L('Bir satır daha, defter gittikçe şenleniyor.', 'One more line. The notebook is getting lively.'),
];
const EXPENSE: Record<string, Pool> = {
  'e-food': [L('Afiyet olsun! Kaydı ben tuttum.', 'Enjoy your meal! I logged it.'), L('Karnın doyduysa defter de doydu.', 'If you’re full, so is the notebook.')],
  'e-market': [L('Market kaydı tamam. Buzdolabı da sevinmiştir.', 'Groceries logged. The fridge is happy too.')],
  'e-transport': [L('Yolun açık olsun! Kaydı aldım.', 'Safe travels! Logged it.'), L('Otobüs, metro, vapur... Hepsi defterde yer bulur.', 'Bus, metro, ferry… they all fit in the notebook.')],
  'e-subs': [L('İpucu: Düzenli ödemeleri plana eklersen önceden hatırlatırım.', 'Tip: add regular payments as plans and I’ll remind you early.')],
  'e-school': [L('Okul masrafı not edildi. Öğrenmeye harcanan her kuruş iyi bir hikâye.', 'School expense noted. Money spent on learning makes a good story.')],
  'e-fun': [L('Eğlence de hayatın parçası. Keyfini çıkar!', 'Fun is part of life. Enjoy it!')],
  'e-housing': [L('Yuva kaydı yerleşti. Ev gibisi yok.', 'Home sweet home. Logged.')],
  'e-bills': [L('Fatura kaydı tamam. Işıklar yanmaya devam!', 'Bill logged. The lights stay on!')],
  'e-phone': [L('İnternet kaydı tamam. Bağlantımız güçlü.', 'Phone bill logged. Strong signal.')],
  'e-clothes': [L('Yeni bir şey mi aldın? Bence yakışmıştır.', 'Something new? I bet it looks great.')],
  'e-health': [L('Kendine iyi bakman her şeyden önemli. Kaydettim.', 'Taking care of yourself comes first. Logged.')],
  'e-gift': [L('Hediye almak da güzel bir his. Kaydettim.', 'Giving gifts feels nice. Logged.')],
};
const ANY_INCOME: Pool = [L('Para geldi, ben de zıpladım!', 'Money in! I jumped.'), L('Gelir kaydı tamam. Cüzdana hoş geldin!', 'Income logged. Welcome, money!')];
const INCOME: Record<string, Pool> = {
  'i-scholarship': [L('Burs yattı! Emeğinin karşılığı.', 'Scholarship’s in! You earned it.')],
  'i-family': [L('Aileden destek gelmiş. Bir teşekkür mesajı da iyi gider.', 'Support from home! A thank-you text would be sweet.')],
  'i-job': [L('Alın teri! Hakkını verdin.', 'Hard-earned! Well done.')],
};
const INVEST: Pool = [
  L('Filize bir damla daha. Sabırla büyür.', 'Another drop for the sprout. It grows with patience.'),
  L('Bunu kenara koyduğun için gelecekteki sen el sallıyor.', 'Future you is waving thanks.'),
];
const REFUND: Pool = [L('İade geldi, cüzdan sevindi.', 'Refund’s back. Happy wallet.')];
const GOAL: Pool = [L('Hedef tamam! Konfeti benden.', 'Goal reached! Confetti’s on me.'), L('Başardın! Bu gerçekten kutlanır.', 'You did it! That deserves a party.')];
const UNDO: Pool = [L('Olur böyle şeyler. Sanki hiç olmamış gibi.', 'It happens. As if it never was.')];
const DEBT: Pool = [L('Borç-alacak defteri güncel. Dostluk bozulmaz.', 'IOUs updated. Friendships intact.')];

export type GreetKey = 'morning' | 'monday' | 'night' | 'monthStart' | 'spy' | 'spyOff' | 'exam' | 'newyear' | 'bayram' | 'summer' | 'party';
export const GREET: Record<GreetKey, Pool> = {
  morning: [L('Günaydın! Defter açık, gün başlıyor.', 'Good morning! Notebook’s open, let’s go.'), L('Günaydın! Önce kahve, sonra kuruşlar.', 'Morning! Coffee first, coins second.')],
  monday: [L('Pazartesi... Gözlerim yarı açık ama defter tamamen açık.', 'Monday… eyes half open, notebook wide open.')],
  night: [L('Geç oldu, ben esnemeye başladım.', 'It’s late, I’m starting to yawn.'), L('Gece kuşu musun? Ben biraz uykuluyum.', 'Night owl? I’m a bit sleepy.')],
  monthStart: [L('Ay başı! Yepyeni bir sayfa.', 'New month, fresh page!'), L('Yeni ay, temiz sayfa. Hadi bakalım!', 'New month, clean slate. Here we go!')],
  spy: [L('Bakiye gizli moda alındı. Bu bilgi sadece bizim aramızda.', 'Balances hidden. This stays between us.'), L('Psst... Rakamlar gizli. Kimseye söylemem.', 'Psst… numbers are hidden. I won’t tell.'), L('Ajan {name} görevde. Bakiye dikizcilerden korunuyor.', 'Agent {name} on duty. Balances safe from peekers.')],
  spyOff: [L('Gözlükleri çıkardım. Rakamlar yeniden ortada.', 'Shades off. Numbers are back.')],
  exam: [L('Sınav haftası! Ben de çalışıyorum, bildirimleri azalttım.', 'Exam week! I’m studying too, fewer notifications.'), L('Kolay gelsin! Bütçe bende, ders sende.', 'Good luck! I’ve got the budget, you’ve got the books.')],
  newyear: [L('Mutlu yıllar! Yeni yılda defterimiz bol olsun.', 'Happy New Year! May our notebook stay full.')],
  bayram: [L('İyi bayramlar! Harçlık geldiyse kaydetmeyi unutma.', 'Happy holidays! If you got holiday money, log it.')],
  summer: [L('Yaz geldi! Dondurma bütçesi ayırdık mı?', 'Summer’s here! Did we budget for ice cream?')],
  party: [L('Bugün kutlama var! Şapkamı taktım bile. 🎉', 'Party day! Hat’s already on. 🎉'), L('Pasta benden, kayıtlar senden! 🎂', 'Cake’s on me, entries on you! 🎂')],
};

export const TIPS: Pool = [
  L('İpucu: Kaydettikten sonra birkaç saniye “Geri al” görünür.', 'Tip: right after saving, “Undo” shows for a few seconds.'),
  L('İpucu: Bir işleme dokununca düzenleyebilir ya da iade ekleyebilirsin.', 'Tip: tap a transaction to edit it or add a refund.'),
  L('İpucu: Yedeğini Ayarlar’dan indirebilirsin. Veriler yalnız bu cihazda.', 'Tip: download a backup in Settings. Your data stays on this device.'),
  L('İpucu: “Neden böyle?” ruh hâlimin gerekçesini gösterir.', 'Tip: “Why?” explains my mood.'),
  L('İpucu: Yatırıma aktarım harcama sayılmaz, bütçeni etkilemez.', 'Tip: moving money to investments isn’t spending.'),
  L('İpucu: Yaklaşan ödemeleri plana eklersen kullanılabilir paranı ona göre hesaplarım.', 'Tip: add upcoming payments as plans and I’ll factor them in.'),
  L('İpucu: Gider girerken “Hesabı bölüş” ile arkadaşının payını ayırabilirsin.', 'Tip: use “Split the bill” to log a friend’s share.'),
  L('İpucu: Göz simgesi toplam bakiyeleri gizler.', 'Tip: the eye icon hides your totals.'),
];
export const JOKES: Pool = [
  L('Kuruşları sayarken uyuyakaldım. Koyun saymaktan iyidir.', 'I fell asleep counting coins. Beats counting sheep.'),
  L('Ben piksel piksel, sen kuruş kuruş. İyi bir ekibiz.', 'Me pixel by pixel, you coin by coin. Great team.'),
  L('Cebim yok ama Cep Defteri’m var.', 'No pockets, but I’ve got a Pocket Book.'),
];
export const TAP_POPS: Pool = [L('Hey!', 'Hey!'), L('Selam!', 'Hi!'), L('Buradayım!', 'Right here!')];
export const TICKLE = L('Gıdıklanıyorum!', 'That tickles!');
export const DIZZY = L('Başım döndü...', 'So dizzy…');
export const SNEEZE = L('Hapşu!', 'Achoo!');
export const YAWN = L('Hıaaa...', 'Yaaawn…');
/** Telefon sallanınca (ana ekran maskotu). */
export const SHAKE: Pool = [L('Deprem mi?! Defteri tuttum!', 'Earthquake?! I’ve got the notebook!'), L('Dünya dönüyor...', 'The world is spinning…'), L('Yavaş, kuruşlar döküldü!', 'Easy, the coins are spilling!')];
/** Gece 23:00–05:59 kayıt girilince. */
export const NIGHT_LOG: Pool = [L('Bu saatte mi? Hıaaa... Not aldım, şimdi uyku.', 'At this hour? Yaaawn… Noted, now bedtime.'), L('Gece kuşu kayıtları da sayılır. İyi uykular!', 'Night-owl entries count too. Sleep well!')];
/** Sabah 06:00–09:59 günün ilk kaydı. */
export const MORNING_LOG: Pool = [L('Günün ilk kaydı! Gerindim, hazırım.', 'First entry of the day! Stretched and ready.'), L('Erken kalkan kuruşu kaydeder.', 'The early bird logs the coin.')];

// ── Karakter ağızları ───────────────────────────────
interface Voice {
  expense: Pool;
  income: Pool;
  jokes: Pool;
  pops: Pool;
  invest?: Pool;
  debt?: Pool;
  refund?: Pool;
  goal?: Pool;
  undo?: Pool;
  /** Kendi selamları (ortak selamların yerine geçer) */
  greet?: Partial<Record<GreetKey, Pool>>;
  /** Kendi ağzından konuşma olasılığı (varsayılan 0,45; gerisi ortak havuz) */
  own?: number;
}
export const VOICES: Record<MascotKey, Voice> = {
  fistik: {
    expense: [L('Kaydettim. Kahveyse, bir yudum da bana.', 'Logged. If it’s coffee, save me a sip.'), L('Miyav, deftere yazıldı.', 'Meow, it’s in the book.'), L('Patimle onayladım.', 'Approved with my paw.')],
    income: [L('Para geldi! Mama kabı... yani cüzdan doldu.', 'Money! The food bowl… I mean wallet, is full.')],
    jokes: [L('Dokuz canım var ama tek bir bütçem.', 'I have nine lives but only one budget.'), L('Masadan bir şey düşürmeden duramıyorum. Kuruşları düşürmüyorum ama.', 'I can’t help knocking things off tables. Never coins, though.')],
    pops: [L('Miyav!', 'Meow!'), L('Mırr...', 'Purr…')],
  },
  bilge: {
    expense: [L('Kaydedildi. Rakam rakamdır.', 'Recorded. A number is a number.'), L('Not defterime işledim, hu-hu.', 'Into my notes it goes. Hoo-hoo.')],
    income: [L('Gelir doğru sütunda. Düzen güzeldir.', 'Income in the right column. Order is lovely.')],
    jokes: [L('Gece çalışırım, gündüz rapor yazarım.', 'I work nights and write reports by day.'), L('Bilge’yim ama hâlâ kuruşların nereye gittiğini merak ederim.', 'I’m wise, yet I still wonder where coins go.')],
    pops: [L('Hu-hu!', 'Hoo-hoo!'), L('Hmm.', 'Hmm.')],
  },
  ceviz: {
    expense: [L('Kaydettim! Ceviz saklar gibi saklıyorum.', 'Logged! Stashed like a nut.'), L('Bir kuruş gitti, ama ben nerede olduğunu biliyorum.', 'A coin went out, but I know where.')],
    income: [L('Kışlık stok arttı!', 'Winter stash just grew!')],
    invest: [L('Bir ceviz daha toprağa! Ağaç olacak.', 'Another nut in the ground. It’ll be a tree.')],
    jokes: [L('Cevizlerimin yerini unutuyorum, o yüzden her şeyi yazıyorum.', 'I forget where I bury nuts, so I write everything down.')],
    pops: [L('Cık cık!', 'Chitter!'), L('Hop!', 'Hop!')],
  },
  diken: {
    expense: [L('Yazdım. Gerekli miydi? Sen bilirsin.', 'Logged. Needed it? Your call.'), L('Tamam. Sakin.', 'Done. Calm.')],
    income: [L('Gelir. Güzel. Telaş yok.', 'Income. Nice. No rush.')],
    jokes: [L('Batmam merak etme. Sadece fiyatlar batıyor.', 'I don’t prick. Only prices do.'), L('Az olsun, öz olsun. Benim gibi.', 'Less, but better. Like me.')],
    pops: [L('Hm.', 'Hm.'), L('Fıs.', 'Sniff.')],
  },
  karamel: {
    expense: [L('Hav! Kaydettim, kuyruğum sallanıyor.', 'Woof! Logged it, tail wagging.'), L('Getirdim, bıraktım: kayıt tamam!', 'Fetched and dropped: logged!')],
    income: [L('Para geldi, ben de koştum!', 'Money’s in, I ran in circles!')],
    debt: [L('Arkadaş hesabı tamam. Kimse unutulmaz!', 'Friend tab updated. Nobody gets forgotten!')],
    jokes: [L('Top getirmek kolay, bütçe getirmek zor.', 'Fetching a ball is easy. Fetching a budget, less so.'), L('Kuyruğumu kovalamayı bıraktım, artık fişleri kovalıyorum.', 'I quit chasing my tail. Now I chase receipts.')],
    pops: [L('Hav!', 'Woof!'), L('Hav hav!', 'Woof woof!')],
  },
  pamuk: {
    expense: [
      L('Yazdım tatlım. Kendini şımartmak da bir ihtiyaç.', 'Logged, sweetie. A little treat is a need too.'),
      L('Deftere işledim. Hak ettin, bence de.', 'In the book. You deserved it, I agree.'),
      L('Kaydettim. Ben de az önce kendime bir havuç ısmarladım, ödeşmiş sayılırız.', 'Logged. I just treated myself to a carrot, so we’re even.'),
    ],
    income: [L('Para geldi! Ben şu an resmen mutluluktan eriyorum.', 'Money’s in! I am literally melting with joy.'), L('Gelir yazıldı. Sen bir yıldızsın, sadece söylüyorum.', 'Income logged. You’re a star, just saying.')],
    invest: [L('Geleceğine küçük bir hediye. Çok zarif bir hareket.', 'A little gift to future you. Very elegant move.')],
    debt: [L('Arkadaş hesabı tamam. Dostluklar ve hesaplar tertemiz.', 'Friend tab updated. Friendships and balances, spotless.')],
    jokes: [
      L('Bütçe yapmak benim öz bakım rutinim. Maske, çay, tablo.', 'Budgeting is my self-care routine. Face mask, tea, spreadsheet.'),
      L('Kurdelemi düzelttim, defteri düzelttim. Bugün çok verimliyim.', 'Fixed my bow, fixed the books. So productive today.'),
      L('Ben sadece bir tavşanım ama hesaplarım kusursuz.', 'I’m just a bunny, but my math is flawless.'),
    ],
    pops: [L('Iyy, gıdıklanıyorum!', 'Eek, hi!'), L('Pıt pıt!', 'Hop hop!')],
  },
  karafatma: {
    own: 0.8,
    expense: [
      L('Yazdım lan. Fiyatlar uçmuş, ben hâlâ yerde sürünüyorum.', 'Logged, damn it. Prices took off, I’m still crawling on the floor.'),
      L('Ulan bu fiyatlar ne böyle? Neyse, deftere geçtim.', 'What the hell are these prices? Anyway, it’s in the book.'),
      L('Hassiktir, bir bu eksikti. Tamam tamam, yazdım.', 'Oh, shit, just what we needed. Fine, fine, logged.'),
      L('Harca kardeşim harca, ben kaydı tutarım. Enflasyon utansın, sen değil.', 'Spend it, I’ll keep the record. Inflation should be ashamed, not you.'),
      L('Kaydettim amk. Cüzdan ağladı ama defter güldü.', 'Logged, damn. The wallet cried but the books are smiling.'),
      L('Yazdık. Zam yapanın da terliği bulsun inşallah.', 'Logged. May whoever raised the prices meet a slipper.'),
    ],
    income: [
      L('Oha lan, para gelmiş! Saklayın beni, zengin oldum.', 'Holy shit, money! Hide me, I’m rich.'),
      L('Para yattı amk! Bugün çaylar benden. Yani senden.', 'Money’s in, hell yeah! Tea’s on me today. Meaning you.'),
      L('Gelir yazıldı. Bunu kimseye söyleme, hemen borç isterler lan.', 'Income logged. Don’t tell anyone, they’ll ask for a loan, damn it.'),
    ],
    invest: [L('Kenara para koydun ha? Lan sen adam oldun.', 'Putting money aside? Damn, look at you, all grown up.'), L('Bunu kenara attık. Kriz gelse de bu böcek ölmez.', 'Stashed. Crisis or not, this bug doesn’t die.')],
    debt: [L('Borç defteri tamam. Ödemeyenin saklandığı çatlağı bilirim.', 'IOUs updated. Whoever doesn’t pay, I know which crack they hide in.')],
    refund: [L('İade gelmiş lan! Para geri döndü, ben de dönmem sandım.', 'A refund, hell yes! Money came back. Didn’t think it would.')],
    goal: [L('Hedef tamam amk! Ben bile inanamadım, konfeti patlatıyorum.', 'Goal reached, holy shit! Even I didn’t believe it. Confetti time.')],
    undo: [L('Siktir et, hiç olmamış say.', 'Screw it, never happened.')],
    jokes: [
      L('Nükleer savaştan sağ çıkarım ama ay sonundan emin değilim, hassiktir.', 'I’d survive a nuclear war, but the end of the month? Shit, not sure.'),
      L('Terlikten kaçmayı bilirim, faturadan kaçamıyorum lan.', 'I can dodge a slipper, but not a damn bill.'),
      L('Altı bacağım var, bir tane cebim yok. Ne biçim tasarım bu amk.', 'Six legs and not a single pocket. What kind of damn design is this.'),
      L('Bana hamam böceği diyorlar. Ulan ben hamama hiç gitmedim ki.', 'They call me a bathhouse bug. I’ve never even been to a damn bathhouse.'),
      L('Çay, cips, maç. Bütçe kaldırır mı? Kaldırır lan, kaldırır.', 'Tea, chips, the match. Can the budget take it? Hell yes it can.'),
      L('Pembe takımı kiraladım sanma, peşin aldım. Taksit bana göre değil.', 'Don’t think I rented the pink suit. Paid cash. Installments aren’t my style.'),
    ],
    pops: [L('Ne var lan?', 'What the hell?'), L('Çek elini!', 'Hands off!'), L('Ulan!', 'Damn!'), L('Hıh.', 'Hmph.')],
    greet: {
      morning: [L('Günaydın lan. Çay demlendi mi? Demlenmediyse gün başlamadı.', 'Morning, damn it. Is the tea brewed? If not, the day hasn’t started.')],
      monday: [L('Pazartesi... Hassiktir. Neyse, defter açık.', 'Monday… oh, shit. Anyway, the book’s open.')],
      night: [L('Gece oldu, ışıkları söndür de mutfağa bir bakayım. Şaka lan, şaka.', 'It’s late. Turn off the lights so I can check the kitchen. Kidding, damn it.')],
      monthStart: [L('Ay başı! Maaş geldiyse bayram, gelmediyse hassiktir.', 'New month! If you got paid, party. If not, well, shit.')],
      spy: [L('Bakiye gizlendi. Kimse görmez lan, merak etme.', 'Balances hidden. Nobody’s seeing a damn thing, relax.')],
      exam: [L('Sınav haftası. Sen çalış, ben bildirimleri susturdum. Kalırsan da dünyanın sonu değil amk.', 'Exam week. You study, I muted the reminders. Even if you flunk, it’s not the end of the damn world.')],
      newyear: [L('Mutlu yıllar lan! Yeni yılda da hayatta kalırız, bizi kimse öldüremez.', 'Happy New Year, damn it! We’ll survive this one too. Nothing kills us.')],
      bayram: [L('İyi bayramlar! Harçlık geldiyse yaz, gelmediyse kim almadıysa ayıp ona.', 'Happy holidays! If you got holiday money, log it. If not, shame on them.')],
      summer: [L('Yaz geldi, sıcaktan kabuğum eriyor lan. Dondurma bütçesi var mı?', 'Summer’s here, my shell’s melting, damn it. Any ice cream budget?')],
      party: [L('Bugün senin günün lan! Pasta kırıntısı bana, gerisi sana.', 'It’s your day, damn it! Cake crumbs for me, the rest for you.')],
    },
  },
  dora: {
    own: 0.7,
    expense: [
      L('Haritaya işledim! Paranın gittiği yolu artık biliyoruz.', 'Marked on the map! Now we know where the money went.'),
      L('Bir kayıt daha! Her harcama küçük bir macera. ¡Muy bien!', 'Another entry! Every expense is a little adventure. ¡Muy bien!'),
      L('Sırt çantama koydum, unutmayız. ¡Excelente!', 'Tucked it in my backpack, we won’t forget. ¡Excelente!'),
      L('Ormanı, nehri, köprüyü geçtik; bu kaydı da geçtik!', 'Over the forest, across the river, past the bridge; and this entry too!'),
      L('Hangi kategori? Doğru bildin! Kaydettim.', 'Which category? You got it! Logged.'),
    ],
    income: [
      L('¡Lo hicimos! Para geldi, dans edelim!', '¡Lo hicimos! Money’s in, let’s dance!'),
      L('Hazine bulduk! Haritaya bir yıldız koyuyorum.', 'We found treasure! Putting a star on the map.'),
      L('Gelir kaydı tamam. Sırt çantası biraz ağırlaştı, ¡qué bueno!', 'Income logged. The backpack got a bit heavier, ¡qué bueno!'),
    ],
    invest: [L('Hazineyi güvenli bir yere sakladık. Haritada X ile işaretli!', 'We hid the treasure somewhere safe. X marks the spot!'), L('Biriktirmek de bir keşif yolculuğu. ¡Vámonos!', 'Saving is a journey of discovery too. ¡Vámonos!')],
    debt: [L('Borç defteri tamam. Arkadaşlar birbirine yardım eder!', 'IOUs updated. Friends help each other!')],
    refund: [L('İade geldi! Para geri döndü, yaşasın!', 'A refund! The money came back, hooray!')],
    goal: [L('¡Lo hicimos! Hedefe ulaştık! Hep birlikte: başardık, başardık!', '¡Lo hicimos! We reached the goal! All together: we did it, we did it!')],
    undo: [L('Geri aldık, yolu baştan çiziyorum.', 'Undone. Redrawing the route.')],
    jokes: [
      L('Haritama sordum: ay sonuna giden yol bütçeden geçiyormuş.', 'I asked my map: the road to month-end goes through the budget.'),
      L('Sırt çantamda her şey var: harita, kalem, bir de sağlam bir bütçe.', 'My backpack has everything: a map, a pencil and a solid budget.'),
      L('Bir, iki, üç... Saymayı severim. Özellikle birikimi!', 'One, two, three… I love counting. Especially savings!'),
      L('Cesur kâşifler fişleri saklar. Ya da bana yazdırır.', 'Brave explorers keep their receipts. Or have me log them.'),
    ],
    pops: [L('¡Hola!', '¡Hola!'), L('¡Vámonos!', '¡Vámonos!'), L('Hihi!', 'Hehe!'), L('Keşfe hazırım!', 'Ready to explore!')],
    greet: {
      morning: [L('¡Buenos días! Bugün nereyi keşfediyoruz?', '¡Buenos días! Where are we exploring today?')],
      monday: [L('Pazartesi! Yeni haftanın haritası hazır. ¡Vámonos!', 'Monday! The map for the new week is ready. ¡Vámonos!')],
      night: [L('¡Buenas noches! Haritayı katladım, yarın yine yola çıkarız.', '¡Buenas noches! Map folded, we’ll set off again tomorrow.')],
      monthStart: [L('Yeni ay, yeni macera! Önce yolumuzu çizelim.', 'New month, new adventure! Let’s plan our route first.')],
      spy: [L('Gizli görev! Tutarları sakladım, kimse görmesin.', 'Secret mission! Amounts hidden, nobody can see.')],
      exam: [L('Sınav haftası! Sen çalış, ben sessizce bekliyorum. Sen yaparsın!', 'Exam week! You study, I’ll wait quietly. You can do it!')],
      newyear: [L('¡Feliz Año Nuevo! Yeni yılın haritası bomboş, birlikte dolduralım.', '¡Feliz Año Nuevo! The new year’s map is blank, let’s fill it together.')],
      bayram: [L('İyi bayramlar! Harçlık geldiyse sırt çantasına, sonra deftere!', 'Happy holidays! Holiday money goes in the backpack, then in the book!')],
      summer: [L('Yaz macerası başlıyor! Dondurma da bütçede olsun.', 'Summer adventure begins! Let’s fit ice cream into the budget.')],
      party: [L('¡Feliz cumpleaños! Bugün kutlama günü!', '¡Feliz cumpleaños! Today we celebrate!')],
    },
  },
  // Yeni maskotlar: Kartopu (penguen), Bambu (panda), Tarçın (tilki), Tospik (kaplumbağa) — quipsMore.ts
  ...NEW_VOICES,
};

// ── Ek havuzlar (quipsMore.ts) ─────────────────────────
for (const [k, pools] of Object.entries(MORE) as [MascotKey, Partial<Record<PoolKey, Pool>>][]) {
  const v = VOICES[k] as unknown as Record<PoolKey, Pool | undefined>;
  for (const [p, lines] of Object.entries(pools) as [PoolKey, Pool][]) v[p] = [...(v[p] ?? []), ...lines];
}
ANY_EXPENSE.push(...SHARED_MORE.anyExpense);
ANY_INCOME.push(...SHARED_MORE.anyIncome);
INVEST.push(...SHARED_MORE.invest);
REFUND.push(...SHARED_MORE.refund);
GOAL.push(...SHARED_MORE.goal);
UNDO.push(...SHARED_MORE.undo);
DEBT.push(...SHARED_MORE.debt);
JOKES.push(...SHARED_MORE.jokes);
TAP_POPS.push(...SHARED_MORE.pops);
SHAKE.push(...SHARED_MORE.shake);
NIGHT_LOG.push(...SHARED_MORE.nightLog);
MORNING_LOG.push(...SHARED_MORE.morningLog);
for (const [k, lines] of Object.entries(SHARED_MORE.expense)) EXPENSE[k] = [...(EXPENSE[k] ?? []), ...lines];
for (const [k, lines] of Object.entries(SHARED_MORE.income)) INCOME[k] = [...(INCOME[k] ?? []), ...lines];
for (const [k, lines] of Object.entries(SHARED_MORE.greet)) if (k in GREET) GREET[k as GreetKey].push(...lines);

const last = new Map<Pool, Line>();
/** Havuzdan rastgele seçer; aynı havuzdan art arda aynısını vermez. */
function pickLine(pool: Pool): Line {
  if (pool.length === 1) return pool[0];
  let q = pool[Math.floor(Math.random() * pool.length)];
  if (q === last.get(pool)) q = pool[(pool.indexOf(q) + 1) % pool.length];
  last.set(pool, q);
  return q;
}
export const fill = (s: string, name: string) => s.replace(/\{name\}/g, name);
export function say(pool: Pool, lang: Lang, name: string): string {
  return fill(pickLine(pool)[lang], name);
}

/** Karakterin sesi (varsayılan %45) ya da ortak havuz. */
function mix(own: Pool | undefined, shared: Pool, share = 0.45): Pool {
  return own && own.length && Math.random() < share ? own : shared;
}

/** Selam havuzu: karakterin kendi selamı varsa o, yoksa ortak selam. */
export const greetFor = (who: MascotKey, kind: GreetKey): Pool => VOICES[who].greet?.[kind] ?? GREET[kind];

/** Olaya uygun havuz; yorum yapılmayacak olaylarda null (değer girişi, transfer, çekim). */
export function eventPool(e: MascotEvent, who: MascotKey): Pool | null {
  const v = VOICES[who];
  const own = v.own;
  switch (e.type) {
    case 'expense':
      return mix(v.expense, e.categoryId && EXPENSE[e.categoryId] && Math.random() < 0.7 ? EXPENSE[e.categoryId] : ANY_EXPENSE, own);
    case 'income':
      return mix(v.income, e.categoryId && INCOME[e.categoryId] ? INCOME[e.categoryId] : ANY_INCOME, own);
    case 'plan-confirmed':
      return e.kind === 'income' ? mix(v.income, ANY_INCOME, own) : e.kind === 'expense' ? mix(v.expense, ANY_EXPENSE, own) : null;
    case 'invest':
      return mix(v.invest, INVEST, own);
    case 'refund':
      return v.refund ?? REFUND;
    case 'goal-reached':
      return v.goal ?? GOAL;
    case 'debt':
      return mix(v.debt, DEBT, own);
    case 'deleted':
    case 'undo':
      return v.undo ?? UNDO;
    default:
      return null;
  }
}
export const jokesFor = (who: MascotKey): Pool => [...VOICES[who].jokes, ...JOKES];
export const popsFor = (who: MascotKey): Pool => [...VOICES[who].pops, ...TAP_POPS];

/** Testler için: tüm satırlar. */
export function allLines(): Line[] {
  const voices = Object.values(VOICES).flatMap((v) => [
    ...v.expense, ...v.income, ...v.jokes, ...v.pops, ...(v.invest ?? []), ...(v.debt ?? []), ...(v.refund ?? []), ...(v.goal ?? []), ...(v.undo ?? []),
    ...Object.values(v.greet ?? {}).flat(),
  ]);
  return [
    ...ANY_EXPENSE, ...Object.values(EXPENSE).flat(), ...ANY_INCOME, ...Object.values(INCOME).flat(), ...INVEST, ...REFUND, ...GOAL, ...UNDO, ...DEBT,
    ...Object.values(GREET).flat(), ...TIPS, ...JOKES, ...TAP_POPS, TICKLE, DIZZY, SNEEZE, YAWN, ...SHAKE, ...NIGHT_LOG, ...MORNING_LOG, ...voices,
  ];
}
