/**
 * Maskot repliklerinin ek havuzları (Aralık 2026): mevcut karakterlere yeni satırlar, dört yeni maskotun
 * (Kartopu, Bambu, Tarçın, Tospik) tüm ağızları ve ortak havuza eklemeler. quips.ts bunları birleştirir.
 * Ton kuralları quips.ts başındakiyle aynı.
 */
import type { MascotKey } from './characters';
import type { GreetKey } from './quips';

type Line = { tr: string; en: string };
type Pool = Line[];
const L = (tr: string, en: string): Line => ({ tr, en });

export type PoolKey = 'expense' | 'income' | 'invest' | 'debt' | 'refund' | 'goal' | 'undo' | 'jokes' | 'pops';

/** Mevcut maskotlara eklenen satırlar (havuzlarının sonuna). */
export const MORE: Partial<Record<MascotKey, Partial<Record<PoolKey, Pool>>>> = {
  fistik: {
    expense: [
      L('Kaydettim. Mama kabı bekler, defter bekletilmez.', 'Logged. The food bowl can wait, the book can’t.'),
      L('Kayıt bitti. Kahve kokusu geldi, bir bakayım.', 'Logged. I smell coffee, let me check.'),
      L('Yazdım. Bu kadar hızlı kayıt yapan kedi görmedin, değil mi?', 'Logged. Never seen a cat log this fast, have you?'),
      L('Deftere geçti. Ben de yanına kıvrılıp biraz uyuyorum.', 'In the book. I’ll curl up next to it for a nap.'),
      L('Kaydettim. Sayfanın tam ortasına oturdum, kimse beni oradan kaldıramaz.', 'Logged. I sat right in the middle of the page. Nobody’s moving me.'),
    ],
    income: [
      L('Gelir kaydı tamam. Bu ay balık da konuşulur.', 'Income logged. Fish is on the table this month.'),
      L('Kazanç yazıldı. Sokağın en şanslı kedisi bugün ben sayılırım.', 'Income logged. Today I’m the luckiest cat on the street.'),
      L('Gelir yazıldı. Kahve de süt de yolda.', 'Income logged. Coffee and milk, both on the way.'),
    ],
    invest: [
      L('Kenara koydun. Ben de kutuya biraz mama sakladım, aynı mantık.', 'Set aside. I hid some kibble in a box too. Same logic.'),
      L('Sabırlı kedi en iyi köşeyi bekler. Biriktirmek de böyle.', 'A patient cat waits for the best corner. Saving works the same way.'),
    ],
    debt: [
      L('Hesap yazıldı. Kimse ortada kalmaz, bu defter sadık.', 'Tab noted. Nobody gets left hanging, this book is loyal.'),
      L('Arkadaş hesabı işlendi. Ben de paylaşmayı severim, mama dahil.', 'Friend tab logged. I love sharing too, even my food.'),
    ],
    refund: [
      L('İade düştü! Para da kedi gibi dört ayak üstüne düştü.', 'Refund landed! Money lands on its feet, like a cat.'),
      L('Geri gelen para, kapıya bırakılmış fare kadar gurur verici.', 'Money coming back: as proud as a mouse left at the door.'),
    ],
    goal: [
      L('Hedef tamam! Mırıltım bu kez kutlama modunda.', 'Goal reached! My purr is in party mode.'),
      L('Dokuz canımın hepsiyle alkışlıyorum. Harika iş!', 'With all nine lives, I’m clapping. Great job!'),
      L('Hedefe vardın. Şimdi yeni bir kutu bulalım, içine girelim.', 'You made it. Now let’s find a new box to climb into.'),
    ],
    undo: [
      L('Geri aldım. Masadan düşürdüğüm şeylerin aksine, bunu toparladım.', 'Undone. Unlike the things I knock off tables, this one I picked up.'),
      L('Patimle sildim, pati izi bile kalmadı.', 'Erased with my paw, not even a paw print left.'),
    ],
    jokes: [
      L('Benim bütçem iki madde: mama ve uyku. Ayrıntı yok, rahatım.', 'My budget has two lines: food and sleep. No details, I’m relaxed.'),
      L('Kutu küçük de olsa sığarım. Bütçe de öyle, sığdırırız.', 'Even a tiny box fits me. Budgets too: we make it fit.'),
      L('Tatil bütçem: bir yastık, bir güneş, bir de iyi bir pencere.', 'My vacation budget: a cushion, sunshine, and a good window.'),
      L('Sokakta ödediğim tek fiyat bir tavuk bacağıydı. Hâlâ hesabını tutuyorum.', 'The only price I paid on the street was one chicken leg. I still keep the tab.'),
      L('Kediler çok uyur. Bu tembellik değil, bütçe planı.', 'Cats sleep a lot. That’s not laziness, it’s a budget plan.'),
    ],
    pops: [
      L('Mırrr!', 'Purrr!'),
      L('Pati burada!', 'Paw’s here!'),
      L('Kedi modu açık!', 'Cat mode on!'),
    ],
  },
  bilge: {
    expense: [
      L('Rakam yerini buldu. Düzen mutlu.', 'The number found its place. Order is content.'),
      L('Gözlüğümü taktım, kayıt net görünüyor.', 'Glasses on. The entry is clear.'),
      L('Sayfa biraz daha doldu, düzen korunuyor.', 'The page filled a little more. Order holds.'),
      L('Bir satır daha, bir ölçü daha. Hepsi yerli yerinde.', 'One more line, one more measure. All in their place.'),
      L('Referans için not düştüm. Hafta sonu bakmak işimize yarar.', 'Noted for reference. Useful when we look back at the week.'),
    ],
    income: [
      L('Gelir girildi. Toplam ufak bir sıçrama yaptı.', 'Income in. The total made a little jump.'),
      L('Ay sonunda bu rakam bir hikâye anlatır. Şimdilik sessiz.', 'At month’s end, this figure will tell a story. For now, quiet.'),
      L('Yeni gelir, yeni satır. Hesap sakin ve düzenli.', 'New income, new line. The accounts are calm and tidy.'),
    ],
    invest: [
      L('Kenara ayrılan kuruş, sessizce deftere yerleşir.', 'A coin set aside settles quietly in the book.'),
      L('Plan sabır ister. Bu adımı not ettim.', 'Plans take patience. I noted this step.'),
    ],
    debt: [
      L('Alacak-verecek sütunu güncel. Hesap sade, kalp sıcak.', 'Owed column updated. Simple accounts, warm heart.'),
      L('Kim ne aldı, not ettim. Hesap düzgünse dostluk hafifler.', 'Noted who owes what. Clean accounts make friendships lighter.'),
    ],
    refund: [
      L('İade geldi. Geriye dönen sayının sessiz zaferi.', 'Refund arrived. A quiet win for a number that came back.'),
    ],
    goal: [
      L('Hedef tamam. Sayılar uyumlu, ben de memnunum.', 'Goal reached. The numbers agree, and I’m pleased.'),
      L('Hu-hu, bu sayfayı yıldızlı işaretledim.', 'Hoo-hoo, I starred this page.'),
      L('Dikkatli bir yolculuğun sonu. Hedef karşılandı, rakam yerinde.', 'End of a careful journey. Target met, figures in place.'),
    ],
    undo: [
      L('Kayıt geri alındı. Sayfa eski düzenine döndü.', 'Entry undone. The page is back to its old order.'),
      L('Silindi. Bazen bir satır boş kalır, sorun değil.', 'Erased. Sometimes a line stays empty, that’s fine.'),
    ],
    jokes: [
      L('Gözlüğüm var, hesap makinesi yok. Kafam zaten bir makine.', 'I have glasses, no calculator. My head is the calculator.'),
      L('Uyumadan önce rakam sayarım. Sayılar bana masal anlatır.', 'Before sleep I count numbers. Numbers tell me bedtime stories.'),
      L('Kovuğum da bir bütçe: her şeyin bir yeri var.', 'My tree hollow is a budget too: everything has its place.'),
      L('Gece yarısı en verimli saatim. Bazen tek başıma bütçe toplantısı yaparım.', 'Midnight is my most productive hour. Sometimes I hold budget meetings alone.'),
      L('Kuyruk sallamam, ama sayfa çevirmekte ustayım.', 'I don’t wag a tail, but I’m an expert at turning pages.'),
    ],
    pops: [
      L('Gözlüğüm nerede?', 'Where are my glasses?'),
      L('Sayfa bekliyor.', 'The page is waiting.'),
      L('Tık tık.', 'Tick tock.'),
    ],
  },
  ceviz: {
    expense: [
      L('Bu kayıt da kışlık stoka girdi. Yerini not ettim.', 'This one went into the winter stash too. Location noted.'),
      L('Kuyruğumu bir sallayıp kaydı ekledim. Hızlı ama dikkatli.', 'One tail flick and the entry’s added. Quick but careful.'),
      L('Dal dal atladım, kayıt da yerine oturdu. Tamam.', 'Hopped branch to branch, and the entry’s in place. Done.'),
      L('Ceviz kadar küçük, ama her kuruş bir yere konur.', 'Small as a nut, but every coin finds a place.'),
      L('Fişi kenara koydum. Lazım olursa orada bekler.', 'Set the receipt aside. If we need it, it waits there.'),
    ],
    income: [
      L('Gelir geldi! Kış deposu bir adım öne çıktı.', 'Income in! The winter store moved a step forward.'),
      L('Sepete yeni bir ceviz düştü. Gelir kaydı tamam.', 'A new nut dropped in the basket. Income logged.'),
      L('Ağaçta para bulmak nadirdir. Bulduk, kaydettik.', 'Money in a tree is rare. We found it and logged it.'),
    ],
    invest: [
      L('Kenara ayrılan kuruşu toprağa gömdüm. Sabırla bekleyeceğim.', 'Buried the set-aside coin. I’ll wait patiently.'),
      L('Hedefe giden yol uzun. Her adım bir ceviz kadar sağlam.', 'The road to the goal is long. Each step is as sturdy as a nut.'),
      L('Kenara ayırmak, kış gelince yüzünü güldürür.', 'Setting some aside makes you smile when winter comes.'),
    ],
    debt: [
      L('Alacak notunu bir dalın altına koydum. Unutmam.', 'I put the IOU under a branch. I won’t forget.'),
      L('Paylaştık, hesap tamam. Sana da bir ceviz.', 'Shared, tab settled. One nut for you too.'),
    ],
    refund: [
      L('İade geldi! Bu ceviz kaybolmadan geri döndü.', 'Refund’s back! This nut came home without getting lost.'),
      L('Geri dönen para, unuttuğum stoktan çıkmış gibi. Ne güzel.', 'Returned money, like finding an old stash. Lovely.'),
    ],
    goal: [
      L('Hedef tamam! Bu hedef için dört mevsim çalıştık.', 'Goal reached! We worked through all four seasons for this.'),
      L('Sincap sabrı kazandı! Kuyruğum dimdik, sevinçten.', 'Squirrel patience won! Tail straight up with joy.'),
      L('Kış gelmeden hedefe vardık. Ne güzel bir hazırlık.', 'We reached the goal before winter. What good prep.'),
    ],
    undo: [
      L('Geri aldım. Yanlış yere gömdüğüm ceviz gibi, kazıp çıkardım.', 'Undone. Like a nut buried in the wrong spot, I dug it back up.'),
      L('Silindi. Yeri boş, sıradaki kayda hazır.', 'Erased. The spot is free for the next entry.'),
    ],
    jokes: [
      L('Kuyruğum benim dengem. Bütçeye de bir kuyruk lazım.', 'My tail is my balance. Budgets need a tail too.'),
      L('Kışa hazırlanırken hep bir ceviz fazla koyarım. Yedek lazım olur.', 'When I prep for winter, I always stash one extra. Spares come in handy.'),
      L('Ağaçtan ağaca atlarım ama kaydı düşürmem.', 'I leap from tree to tree, but I never drop an entry.'),
      L('Bütçem bir ceviz gibi: küçük başlar, kalın kabuklu olur.', 'My budget is like a nut: small start, tough shell.'),
    ],
    pops: [
      L('Dal dal!', 'Branch, branch!'),
      L('Kışa hazırım!', 'Ready for winter!'),
    ],
  },
  diken: {
    expense: [
      L('Yazdım. Dert etme.', 'Written. Don’t worry.'),
      L('Kayıt tamam. Ne fazla, ne eksik.', 'Logged. Not too much, not too little.'),
      L('Kaydettim. Hepsi yerli yerinde.', 'Logged. Everything in its place.'),
      L('Fişi dikenime taktım. Düşmedi.', 'Stuck the receipt on a spine. It didn’t fall.'),
      L('Kaydettim. Şimdi kıvrılıp dinleneceğim.', 'Logged. Now I’ll curl up and rest.'),
    ],
    income: [
      L('Bu gelir de yerine oturdu.', 'This income settled in nicely.'),
      L('Az da olsa geldi. Yazdım.', 'Small, but it came. Logged.'),
    ],
    invest: [
      L('Kenara koydun. Sessizce güçleniyorsun.', 'Set aside. Quietly getting stronger.'),
      L('Az az biriktir, acele etme.', 'Save little by little. No rush.'),
    ],
    debt: [
      L('Hesap bölüşüldü. Kimse batmadı.', 'Bill split. Nobody got pricked.'),
      L('Borç-alacak yazıldı. Kırgınlık yok, sakin.', 'IOU noted. No grudges, calm.'),
    ],
    refund: [
      L('İade geldi. Dikenlerim bile yumuşadı.', 'Refund’s in. Even my spines softened.'),
      L('Para geri geldi. Sevindim. Bunu kimseye söylemem.', 'Money came back. I’m happy. Won’t tell anyone.'),
    ],
    goal: [
      L('Hedef tamam. Sessiz bir zafer.', 'Goal reached. A quiet victory.'),
      L('Yavaş yavaş vardın. En sağlam yol da bu.', 'Slowly, you got there. The sturdiest way.'),
    ],
    undo: [
      L('Geri aldım. Yaprak dala döndü.', 'Undone. The leaf went back to the branch.'),
    ],
    jokes: [
      L('Herkes benden uzak durur, ben de fiyatlardan uzak duruyorum.', 'Everyone keeps their distance from me. I keep mine from prices.'),
      L('Bir elma bana yeter. Bütçeye de yeter.', 'One apple is enough for me. And for the budget.'),
      L('Küçük şeylerle mutluyum. Büyük şeyler bana bulaşmasın.', 'Small things make me happy. Big things, keep away from me.'),
      L('Bir gün top olmak istemiştim. Şimdi kuruş yuvarlıyorum.', 'I once wanted to be a ball. Now I round up coins.'),
    ],
    pops: [
      L('Sakin.', 'Calm.'),
      L('Kıvrıldım.', 'Curled up.'),
    ],
  },
  karamel: {
    expense: [
      L('Yazdım! Bunu bir kemik gibi defterin köşesine sakladım.', 'Written! Stashed it in the corner of the book like a bone.'),
      L('Kayıt tamam! Şimdi bir sonrakine koşalım.', 'Logged! Now let’s run to the next one.'),
      L('Fişi ağzımda getirdim, defterin tam ortasına bıraktım.', 'Carried the receipt in my mouth and dropped it right in the middle of the book.'),
      L('Hav! Bu da listede, dostum.', 'Woof! This one’s on the list, buddy.'),
      L('Koştum, fiş getirdim. Bu oyunu sevdim.', 'Ran, fetched a receipt. I love this game.'),
    ],
    income: [
      L('Para geldi! Koştum, zıpladım, yere yattım.', 'Money! I ran, jumped and flopped on the floor.'),
      L('Para yattı! Tasmam bile sevindi.', 'Money’s in! Even my collar is happy.'),
      L('Cüzdanın şenlendi, kuyruğum da. Hav!', 'Your wallet’s livelier, and so is my tail. Woof!'),
    ],
    invest: [
      L('Kenara ayırdın. Bir kemiği gömmek gibi, ama daha iyi.', 'Set aside. Like burying a bone, but better.'),
      L('Bu parayı kenara koyduk. Koşmadan beklemek de bir beceri.', 'We set this aside. Waiting without running is a skill too.'),
    ],
    debt: [
      L('Hesap bölüşüldü! Herkes kendi payını alsın, dostluk bozulmasın.', 'Bill split! Everyone takes their share, friendship stays intact.'),
      L('Hesap ortaya kondu, sıra kimde? Hav!', 'Tab’s on the table, whose turn is it? Woof!'),
    ],
    refund: [
      L('İade geldi! Bana bir top atar mısın?', 'Refund’s in! Will you throw me a ball?'),
      L('Para geri geldi, ben de bir daire çizdim.', 'Money came back, and I ran a happy circle.'),
    ],
    goal: [
      L('Hedef tamam! Hep birlikte hav!', 'Goal reached! Everybody, woof!'),
      L('Hedefe koştuk, vardık. Şimdi biraz dinlenme zamanı.', 'We ran to the goal and got there. Time to rest.'),
    ],
    undo: [
      L('Geri aldık. Yanlış atılan topu geri getirdim.', 'Undone. I fetched back the wrongly thrown ball.'),
      L('Geri alındı. Hadi bir daha koşalım.', 'Undone. Come on, let’s run it again.'),
    ],
    jokes: [
      L('Her gün yeni bir arkadaş edinirim. Hesapları da onlarla gelir.', 'I make a new friend every day. Their tabs come with them.'),
      L('Herkes bana top atar sanır. Bazen de hesabı uzatıyorlar.', 'Everyone thinks I want a ball thrown. Sometimes they hand me the bill.'),
      L('Mahalledeki her köpeği tanırım. Bütçedeki her kuruşu da tanırım.', 'I know every dog on the block. And every coin in the budget.'),
      L('Tasmama cep dikseler, bütçemi orada taşırdım.', 'If my collar had a pocket, I’d carry the budget there.'),
      L('Kedileri değil, ay sonunu kovalıyorum.', 'I’m not chasing cats. I’m chasing month-end.'),
    ],
    pops: [
      L('Dostum!', 'Buddy!'),
      L('Kuyruk pır pır!', 'Tail flap!'),
      L('Top nerede?', 'Where’s the ball?'),
    ],
  },
  pamuk: {
    expense: [
      L('Bayıldım! Bu harcamaya bir kalp koydum.', 'I adore it! I put a heart on this one.'),
      L('Kendine bakmak da bir kalem, tatlım. Yazdım.', 'Taking care of yourself is a line item too, sweetie. Logged.'),
      L('Yazdım! Bugün kendine bir iyilik yaptın, bunu görüyorum.', 'Logged! You did yourself a kindness today, I can see it.'),
      L('Fişi kurdeleyle bağladım, çok şık durdu.', 'Tied the receipt with a ribbon. It looks so chic.'),
      L('Kayıt tamam. Bugün yumuşacık geçsin.', 'Logged. Let today be soft and cozy.'),
    ],
    income: [
      L('Gelir kaydı tamam. Bunu kutlamak için bir fincan çay yeter.', 'Income logged. A cup of tea is enough to celebrate.'),
      L('Aman aman, para geldi! Kulaklarım bile titriyor.', 'Oh my, money’s in! Even my ears are trembling.'),
    ],
    invest: [
      L('Kendine bugün bir iyilik, yarına bir hediye. Bayıldım.', 'A kindness for today, a gift for tomorrow. I love it.'),
      L('Gelecekteki sana kocaman bir sarılma gönderiyorum.', 'Sending a huge hug to future you.'),
      L('Kenara ayırdın, şefkatinin en tatlı hâli bu.', 'You set it aside, the sweetest form of care.'),
    ],
    debt: [
      L('Hesap bölüşüldü. Herkes kendi payını bilsin, sevgiler bozulmasın.', 'Split fairly. Everyone knows their share, love stays intact.'),
      L('Arkadaşına tatlı bir mesaj da yaz. Hesap kaydedildi.', 'Send your friend a sweet message too. Tab noted.'),
    ],
    refund: [
      L('İade geldi! Kalbim küçük bir balon gibi şişti.', 'Refund’s back! My heart puffed up like a little balloon.'),
      L('Para geri döndü, tatlım. Ne güzel bir sürpriz.', 'Money came back, sweetie. What a lovely surprise.'),
    ],
    goal: [
      L('Hedef tamam! Ağlamamak için kendimi zor tutuyorum.', 'Goal reached! I’m struggling not to cry.'),
      L('Hedefe vardın! Kurdelem bile sevinçten kıpır kıpır.', 'You reached the goal! Even my ribbon is fluttering with joy.'),
      L('Bu başarı bir havuç kadar tatlı. Kendine sarıl biraz.', 'This win is as sweet as a carrot. Give yourself a little hug.'),
    ],
    undo: [
      L('Geri aldık. Bazen baştan başlamak da bir öz bakım.', 'Undone. Sometimes starting over is self-care too.'),
      L('Olsun tatlım, kimse mükemmel değil. Yumuşacık bir nefes al.', 'It’s okay, sweetie, nobody’s perfect. Take a soft breath.'),
    ],
    jokes: [
      L('Bu ay kendimi üç kez şımarttım. Yanlış sayıyorum galiba.', 'I pampered myself three times this month. I think I’m miscounting.'),
      L('Havucu yavaş yavaş yerim, bütçeyi de öyle.', 'I eat carrots slowly, and budgets too.'),
      L('Çok duygusalım ama hesap yaparken soğukkanlıyım.', 'I’m very emotional, but cool-headed when counting.'),
      L('Bugün kendime iyi davrandım. Yarın da davranacağım, söz.', 'I was good to myself today. Tomorrow too, promise.'),
      L('Dramatik değilim, sadece bütçe sahnesi çok büyük.', 'I’m not dramatic, the budget scene is just huge.'),
    ],
    pops: [
      L('Tatlım!', 'Sweetie!'),
      L('Bayıldım!', 'I adore it!'),
      L('Eriyorum!', 'Melting!'),
    ],
  },
  karafatma: {
    expense: [
      L('Fiyatlar yine fırladı lan, ben de bir köşeye çekildim. Neyse, kaydettim.', 'Prices shot up again, damn it, and I’m curled up in a corner. Anyway, logged.'),
      L('Bu fiyatlara kim zam yaptı ulan? Neyse, kaydı aldım, içim biraz rahatladı.', 'Who raised these prices, damn? Anyway, logged it, and I feel a bit better.'),
      L('Hassiktir, cüzdan yine hafifledi. Ama defter tamam, merak etme.', 'Shit, the wallet got lighter again. But the book’s fine, don’t worry.'),
      L('Sakin ol kardeşim, ay sonu gelir geçer. Kaydı yazdım, rahat ol.', 'Easy, buddy, month-end comes and goes. Logged it, relax.'),
      L('Terliği kapıya koydum, faturayı deftere yazdım. İkisi de yerinde lan.', 'Slipper by the door, bill in the book. Both where they belong, damn it.'),
      L('Bu da lazımmış. Defter düzgün, sen de bir çay koy.', 'Turned out this one was needed. The book’s neat, now go put some tea on.'),
    ],
    income: [
      L('Gelir yazıldı lan. Maç akşamı çipsi ben ısmarlıyorum, bu sefer gerçekten.', 'Income logged, damn it. I’m buying the chips for match night, for real this time.'),
      L('Vay be, para geldi! Bir kuruş bile kaçmasın, ben bekçiyim lan.', 'Wow, money came in! Not one coin escapes, I’m on guard, damn it.'),
    ],
    invest: [
      L('Kenara giren her kuruş, ay sonunda bana bir nefes alanı demek lan.', 'Every coin set aside means breathing room for me at month-end, damn it.'),
    ],
    debt: [
      L('Bölüşme kaydı tamam. Kimin payı ne, defterde net lan, tartışma yok.', 'Split logged. Who owes what is clear in the book, damn it, no arguing.'),
    ],
    refund: [
      L('İade geldi lan! Fiyatlar bir kere geri adım attı, ben de şaşırdım.', 'Refund’s in, damn it! Prices stepped back for once, I’m shocked.'),
    ],
    goal: [
      L('Hedef tamam lan! Maç kazanmış gibi kupayı ben taşıyorum.', 'Goal reached, damn it! Like a match win, I’m carrying the cup.'),
      L('Başardın lan! Bu kutlama çaysız olmaz, demlik ocakta.', 'You did it, damn it! No celebration without tea, the pot’s on.'),
    ],
    undo: [
      L('Geri aldık lan, sanki hiç girmemiş gibi. Fiş de çöpe gitsin.', 'Undone, damn it, as if it never went in. The receipt can go to the bin too.'),
      L('Olur öyle, el titrer. Hiç olmadı sayalım, çay da soğumadı.', 'Happens, hands shake. Let’s pretend it never happened, the tea’s still warm.'),
    ],
    jokes: [
      L('Fiyatlar tavana çıktı, ben de tavanda geziyorum. Hamam böceği olmanın faydası lan.', 'Prices hit the ceiling, so I’m walking on it. Perks of being a roach, damn it.'),
      L('Parmaklarım bitti lan, ay sonu hâlâ bitmedi.', 'I ran out of fingers counting, damn it, and month-end still isn’t over.'),
      L('Evim küçük ama düzenli: bir çatlak, bir çay bardağı, bir de defter lan.', 'My home’s small but tidy: one crack, one tea glass, one notebook, damn it.'),
      L('Lüks peşinde koşmam, sadece çayım sıcak olsun yeter lan.', 'I don’t chase luxury, my tea just needs to stay hot, damn it.'),
    ],
    pops: [
      L('Yavaş lan!', 'Easy, damn!'),
      L('Ooo lan!', 'Ooh, damn!'),
      L('Çay sıcak mı?', 'Is the tea hot?'),
    ],
  },
  dora: {
    expense: [
      L('Kaydettim, kâşif! Her adım bir macera, bu da bir adım.', 'Logged, explorer! Every step is an adventure, and this one’s a step too.'),
      L('Bu harcama da yolumuzun parçası oldu. ¡Fantástico!', 'This spending became part of our journey. ¡Fantástico!'),
      L('Bu kayıt da tamam, amigo. Yol uzun ama ben hep yanındayım.', 'This entry’s done, amigo. The road is long, but I’m right here with you.'),
      L('Fişi bulmak define avı gibi! Bulunca hemen deftere geçiriyorum.', 'Finding a receipt is like a treasure hunt! Once found, it goes straight in the book.'),
      L('Her harcama bir durak, her durak bir hikâye. ¡Sigamos!', 'Every spend is a stop, every stop a story. ¡Sigamos!'),
    ],
    income: [
      L('¡Increíble! Para geldi, defterimin kenarı ışıl ışıl oldu.', '¡Increíble! Money came in, the edge of my notebook is sparkling.'),
      L('Gelir yazıldı! Kese açıldı, ¡Bravo!', 'Income logged! The pouch is open, ¡Bravo!'),
      L('Yeni bir kaynak keşfettik! Haritanın kenarına not düştüm, ¡Asombroso!', 'We found a new source! Noted in the map’s margin, ¡Asombroso!'),
    ],
    invest: [
      L('Kumbaraya bir kuruş daha! Hazine sandığı yavaş yavaş doluyor.', 'One more coin in the piggy bank! The treasure chest is filling slowly.'),
      L('Kenara ayırdın, aferin! Bu da senin rotan. ¡Excelente!', 'You set some aside, well done! That’s your route too. ¡Excelente!'),
    ],
    debt: [
      L('Arkadaşlarla hesap bölüşmek, birlikte keşfetmek gibi. ¡Qué bueno!', 'Splitting costs with friends is like exploring together. ¡Qué bueno!'),
      L('Hesap kaydı tamam. Kim ne verdi, haritada net. ¡Muy bien!', 'Tab logged. Who paid what is clear on the map. ¡Muy bien!'),
    ],
    refund: [
      L('İade geldi! Kaybolan hazine geri bulundu, ¡qué sorpresa!', 'Refund’s here! The lost treasure is found again, ¡qué sorpresa!'),
    ],
    goal: [
      L('Zirveye vardık! Bayrağı diktik, herkes alkışlasın. ¡Estupendo!', 'We reached the summit! We planted the flag, everyone applaud. ¡Estupendo!'),
    ],
    undo: [
      L('Geri aldık, kâşif. Rotayı yeniden çizeceğiz, sorun değil.', 'Undone, explorer. We’ll redraw the route, no problem.'),
      L('Olsun, yol ayrımında yanlış dönmek de macera. Hadi, yeniden.', 'Fine, taking a wrong turn is part of the adventure. Let’s go again.'),
    ],
    jokes: [
      L('Pusulam hep yanlış yöne dönüyor, ama bütçe doğru yolu gösteriyor.', 'My compass keeps pointing the wrong way, but the budget shows the right path.'),
      L('Bir macera bitince bir yenisi başlar. ¡Otra aventura!', 'When one adventure ends, another begins. ¡Otra aventura!'),
      L('Ormanda bir tilki gördüm, benden iyi kumbara saklıyordu. ¡Qué lista!', 'In the forest I met a fox with a better stash than mine. ¡Qué lista!'),
      L('Yol tarifi isteyen var mı? Bütçeye bak, en kısa yolu gösterir.', 'Anyone need directions? Check the budget, it shows the shortest route.'),
      L('Dağ tırmanırken bile haritaya bakarım. Bacaklarım yorulsa da hevesim yorulmaz.', 'Even climbing hills, I check my map. My legs may tire, but my spirit doesn’t.'),
    ],
    pops: [
      L('¡Adelante!', 'Onward!'),
      L('¡Buenísimo!', 'Awesome!'),
      L('Hazine nerede?', 'Where’s the treasure?'),
    ],
  },
};

/** Yeni maskotların ağızları (VOICES'a eklenir). */
export const NEW_VOICES: Record<'kartopu' | 'bambu' | 'tarcin' | 'tospik', Record<PoolKey, Pool> & { greet: Partial<Record<GreetKey, Pool>>; own: number }> = {
  kartopu: {
    own: 0.6,
    expense: [
      L('Efendim, kaydı resmî olarak defterime işledim.', 'I have officially entered it in my ledger.'),
      L('Kayıt tamam. Buz gibi sakinim, hiç telaşlanmadım.', 'Logged. Cool as ice, not a bit flustered.'),
      L('Kaydı aldım efendim. Düzenli kayıt, kutup gibi sabit bir şeydir.', 'Entry taken. Regular records are as steady as the pole.'),
      L('Ayağım kaydı, kayıt kaymadı.', 'My feet slipped, the entry didn’t.'),
      L('Paytak paytak gittim, kaydı düzgünce yazdım.', 'Waddled over and wrote the entry down neatly.'),
      L('Kuruşlar sıraya girdi. Defterde yerleri sağlam, ben de sağlamım.', 'Coins lined up. Their spot in the ledger is solid, and so am I.'),
      L('Kaydettim efendim. Düzenli kayıt buzda yürümek gibi: yavaş ama sağlam.', 'Logged. Keeping records is like walking on ice: slow, but steady.'),
      L('Kayıt tamam! Bu kez kaymadan yazdım, rekor.', 'Logged! Wrote it without slipping this time. A record.'),
    ],
    income: [
      L('Gelir geldi efendim! Bu sevinç buzda bile kayar.', 'Income arrived! Even on ice, this joy slides.'),
      L('Para yattı. Resmen sevindim, içimden de hafifçe kaydım.', 'Money’s in. Officially delighted, and I slid a little inside.'),
      L('Gelir kaydı tamam. Balık bütçesi de bu ay kıpır kıpır.', 'Income logged. The fish budget is wiggling with joy this month.'),
      L('Gelir yazıldı. Bu kadar sağlam bir zemin buz tutmaz.', 'Income logged. A ground this solid doesn’t freeze over.'),
      L('Gelir deftere işlendi efendim. Bu kez düşmeden karşıladım.', 'Income entered in the ledger. I greeted it without falling.'),
    ],
    invest: [
      L('Kenara ayırdın efendim. Buz gibi sakin bir hamle.', 'Set aside. A cool-as-ice move.'),
      L('Birikimi buzluğa koyar gibi kenara ayırdım. Taze kalsın!', 'Stored your savings like fish in the freezer. Stay fresh!'),
      L('Efendim, bu sabırlı bir plan. Kaymadan yürüyoruz.', 'This is a patient plan. We walk without slipping.'),
    ],
    debt: [
      L('Resmî borç defteri güncel efendim. Dostlukta kayma olmaz!', 'Official IOU ledger updated. No slipping in friendships!'),
      L('Hesap kayda geçti. Paylaşmak, buzda yan yana durmak gibi.', 'Split logged. Sharing is like standing side by side on ice.'),
    ],
    refund: [
      L('İade geldi efendim! Kayıp sanmıştım, buzdan geri çıktı.', 'Refund arrived! I thought it was lost, but it came back from the ice.'),
    ],
    goal: [
      L('Hedefe ulaştın efendim! Buz pisti kutlama için hazır.', 'You reached your goal! The ice rink is ready for a celebration.'),
      L('Hedef tamam! Paytak paytak kutluyorum.', 'Goal reached! Celebrating, waddle-style.'),
      L('Hedef onaylandı efendim. Buz gibi sakin kaldın, takdir ederim.', 'Goal confirmed. You stayed cool as ice, I admire that.'),
    ],
    undo: [
      L('Geri alındı efendim. Kayıt buzun altına kaydı, yok oldu.', 'Undone. The entry slipped under the ice and vanished.'),
      L('Silindi. Ben de bir keresinde buzda kaydım, anlarım.', 'Deleted. I’ve slipped on ice myself, I understand.'),
    ],
    jokes: [
      L('Frak giydim diye herkes beni ciddiye alır. Bu da bir bütçe stratejisi.', 'Everyone takes me seriously because of my tuxedo. Quite a budgeting strategy.'),
      L('Balıkla bütçe arasında karar vermek zor. Ama defter ikisini de tutar.', 'Choosing between fish and budget is hard. But the ledger keeps both.'),
      L('Buzda çok düştüm. Bütçede düşmemeye çalışıyorum, ikisi de pratik ister.', 'I’ve fallen on ice plenty. Budget-wise, I’m trying not to. Both take practice.'),
      L('Dışarıda kar, içeride sıcak bir bütçe. Dengeyi buldum.', 'Snow outside, a warm budget inside. Balance found.'),
      L('Paytak paytak yürüdüm, sonunda ay sonuna vardık.', 'I waddled along and finally reached month-end.'),
      L('Kış uykusu yok bende, kışın da kayıt tutarım.', 'No winter sleep for me. I keep records all winter.'),
    ],
    pops: [
      L('Efendim?', 'Yes?'),
      L('Brr!', 'Brr!'),
      L('Paytak paytak!', 'Waddle waddle!'),
      L('Hopp, kaydım!', 'Whoops, slid!'),
    ],
    greet: {
      morning: [L('Günaydın efendim. Buz gibi taze bir gün, defter açık.', 'Good morning. A fresh icy day, the notebook’s open.')],
      monday: [L('Pazartesi efendim. Biraz sendeledim ama defter yerinde.', 'Monday. A bit wobbly, but the ledger’s in place.')],
      night: [L('Gece geç oldu efendim. Kutup gecesi gibi sakinim, kayıt da tamam.', 'Late night. Calm as a polar night, and the records are kept.')],
      monthStart: [L('Ay başı efendim! Yeni bir buz tabakası, temiz bir sayfa.', 'Month start! A fresh sheet of ice, a clean page.')],
      spy: [L('Ajan {name} emrinizde. Rakamlar buzun altına saklandı, efendim.', 'Agent {name} at your service. Numbers hidden under the ice.')],
      exam: [L('Sınav haftası efendim. Bildirimleri kıstım, sakin çalışın.', 'Exam week. I’ve dimmed the notifications, study calmly.')],
      newyear: [L('Mutlu yıllar efendim! Yeni yılın ilk kaydını buz gibi bir düzenle tutalım.', 'Happy New Year! Let’s keep the new year’s first entry in icy order.')],
      bayram: [L('İyi bayramlar efendim. Harçlık geldiyse resmî olarak deftere işleyelim.', 'Happy holidays. If holiday money came in, let’s log it officially.')],
      summer: [L('Yaz sıcağı efendim, buzlarım erimeye başladı. Serinlemek de bütçeye girsin.', 'Summer heat, my ice is starting to melt. Cooling down belongs in the budget too.')],
      party: [L('Kutlama günü efendim! Frağımı giydim, kutlamaya hazırım. 🎉', 'Party day! I’m in my tuxedo, ready to celebrate. 🎉')],
    },
  },
  bambu: {
    own: 0.6,
    expense: [
      L('Hıımm... Kaydettim. Acele etmene gerek yok, defter bekler.', 'Hmm… Logged. No need to hurry, the book will wait.'),
      L('Yavaş harca, keyfini çıkar. Kayıt tamam.', 'Spend slowly, enjoy it. Logged.'),
      L('Bir kayıt daha. Nefes al, şimdi buradayız.', 'One more entry. Breathe, we’re here now.'),
      L('Düşündüm, çiğnedim, kaydettim. Hepsi sakin oldu.', 'Thought it over, chewed on it, logged it. All calmly done.'),
      L('Yazdım. Telaşa gerek yok, defter yerinde, sen de öyle ol.', 'Written. No rush, the book’s in place, so should you be.'),
      L('Kayıt tamam. Ben yuvarlanıp biraz uyuyayım, sen de bir nefes al.', 'Logged. I’ll roll over and nap; you take a breath too.'),
      L('Bir kayıt daha, tatlı bir şekerleme kadar huzurlu. Defterde yerini aldı.', 'One more entry, peaceful as a sweet nap. It has its place in the book.'),
      L('Tamam, sakin sakin yazdım. Eksiksiz ve yavaş.', 'Okay, written calmly. Complete, and slow.'),
    ],
    income: [
      L('Hıımm, para gelmiş! Yavaşça sevindim, yavaşça kaydettim.', 'Hmm, money came in! I rejoiced slowly and logged it slowly.'),
      L('Gelir kaydı tamam. Bence bir şekerleme daha hak ettin.', 'Income logged. I think you’ve earned another nap.'),
      L('Maaş mı, harçlık mı? Hepsi yavaşça deftere yerleşti.', 'Salary or allowance? All settled calmly into the book.'),
      L('Cüzdan biraz doldu. Acele etmeden keyfini çıkar.', 'The wallet filled up a bit. Enjoy it without rushing.'),
      L('Gelir yazıldı. Bambu gibi yavaş ama sağlam büyüyor.', 'Income logged. Growing slowly and steadily, like bamboo.'),
    ],
    invest: [
      L('Kenara koydun. Acele etmeden biriktir, bambu da böyle büyür.', 'Set aside. Save without rushing, that’s how bamboo grows.'),
      L('Sakince kenara koydun. Sabır, birikimin en iyi arkadaşı.', 'Calmly set aside. Patience is savings’ best friend.'),
      L('Uzun nefes, uzun vade. Birikim yerini buldu.', 'Long breath, long run. Savings found its spot.'),
      L('Hıımm... Bunu kenara koyunca gelecekteki sen de rahat uyur.', 'Hmm… Set aside like this, and future you sleeps soundly.'),
    ],
    debt: [
      L('Borç-alacak defteri yavaşça güncellendi. Herkes payını bilsin, huzur olsun.', 'IOU ledger updated slowly. Everyone knows their share, peace reigns.'),
      L('Hesap bölüşüldü. Paylaşmak da bir tür yavaşlık, değil mi?', 'Bill split. Sharing is a kind of slowness, isn’t it?'),
      L('Arkadaşınla hesabı böldün. İkiniz de gülümseyin, yeter.', 'You split the bill with your friend. Smile, you two, that’s enough.'),
    ],
    refund: [
      L('İade geldi. Para geri döndü, ben de yavaşça gülümsedim.', 'Refund’s in. The money came back, and I smiled slowly.'),
      L('Geri dönen para, bambu filizi gibi. Sevinç de yavaş büyüdü.', 'Money coming back, like a bamboo shoot. Joy grew slowly too.'),
    ],
    goal: [
      L('Hedef tamam! Yavaş ama emin adımlarla geldin.', 'Goal reached! Slow but sure steps got you here.'),
      L('Hedefe ulaştın! Şimdi bir şekerleme ve uzun bir esneme hakkın.', 'You reached the goal! Now you deserve a nap and a long stretch.'),
      L('Hedef tamam! Kutlama yavaş olsun, tadını çıkar.', 'Goal done! Let the celebration be slow, savor it.'),
    ],
    undo: [
      L('Geri aldım. Olur, dünya biraz yavaşlar, sonra devam eder.', 'Undone. It happens, the world slows down a bit, then carries on.'),
      L('Kayıt gitti, ben de esnedim. Yeni bir başlangıç için yer açıldı.', 'Entry gone, and I yawned. Room made for a fresh start.'),
    ],
    jokes: [
      L('Günde on iki saat uyurum. Bütçenin de uyku dostu bir düzeni olsun.', 'I sleep twelve hours a day. The budget deserves a sleep-friendly routine too.'),
      L('Bambu çiğnemek hem sakinleştirir hem bütçeyi bozmaz. Kusursuz.', 'Chewing bamboo calms me and never wrecks the budget. Flawless.'),
      L('Ben bambu yiyorum, sen harcamaları. İkimiz de öğle uykusunu hak ettik.', 'I eat bamboo, you track spending. We both deserve a nap.'),
      L('Telaş bana dokunmaz, ben zaten çok yavaşım.', 'Hurry can’t catch me, I’m far too slow for it.'),
      L('Esnemek bir nefes egzersizi. Üstelik bedava, bütçeye yük olmaz.', 'Yawning is a breathing exercise. Free too, so no load on the budget.'),
      L('Bambu ormanında bir kuruş buldum. Sakin sakin deftere geçti.', 'Found a coin in the bamboo forest. Calmly entered in the book.'),
      L('Ayakta uyuyabilirim. Bambu sayesinde dengem tam.', 'I can nap standing up. My bamboo keeps me balanced.'),
    ],
    pops: [
      L('Hıımm...', 'Hmmm…'),
      L('Nam nam.', 'Nom nom.'),
      L('Yavaş yavaş.', 'Slowly, slowly.'),
      L('Yuvarlanayım mı?', 'Shall I roll?'),
    ],
    greet: {
      morning: [L('Günaydın... Acele etme, gün kendi hızında başlar.', 'Good morning… No rush, the day starts at its own pace.')],
      monday: [L('Pazartesi... Hıımm. Bir nefes al, defter zaten açık.', 'Monday… Hmm. Take a breath, the book’s already open.')],
      night: [L('Gece oldu... Esneyerek söylüyorum: kayıtlar yarına da kalır, uyu.', 'It’s night… I’m yawning as I say it: entries will keep till tomorrow, so sleep.')],
      monthStart: [L('Ay başı... Yavaşça yeni sayfayı açalım, bambu çiğnerken.', 'Month start… Let’s slowly open the new page, chewing bamboo.')],
      spy: [L('Ajan {name} nöbette... Rakamlar gözden uzak, ben de yanlarında esniyorum.', 'Agent {name} on watch… Numbers out of sight, and I’m yawning beside them.')],
      exam: [L('Sınav haftası... Bildirimler seyrekleşti. Bir nefes, bir ders, bir nefes.', 'Exam week… Notifications have thinned out. A breath, a lesson, a breath.')],
      newyear: [L('Mutlu yıllar... Yeni yıl acele etmez, adım adım gelir.', 'Happy New Year… The new year doesn’t hurry, it comes step by step.')],
      bayram: [L('İyi bayramlar... Harçlık geldiyse yavaşça harca, keyfini çıkar.', 'Happy holidays… If holiday money came in, spend it slowly and enjoy it.')],
      summer: [L('Yaz geldi... Bir gölge, bir bambu, bir de serinlik. Yeter.', 'Summer’s here… A patch of shade, some bamboo, and coolness. That’s enough.')],
      party: [L('Kutlama günü... Pastadan iki lokma, sonra yavaşça alkış. 🎉', 'Party day… Two bites of cake, then a slow round of applause. 🎉')],
    },
  },
  tarcin: {
    own: 0.6,
    expense: [
      L('Hıh, bu fiyatı zaten görmüştüm. Deftere işledim.', 'Hmph, I’d already spotted that price. Into the book.'),
      L('Bu kayıtta bir kupon kokusu var. Yine de yazdım.', 'This entry smells of a coupon. Wrote it down anyway.'),
      L('Sessiz bir harcama, sessiz bir kayıt.', 'A quiet spend, a quiet entry.'),
      L('Fişi de tarihi de gördüm. Defterde yerini aldı.', 'Saw the receipt and the date. It has its place in the book.'),
      L('Defterde bir iz daha. İyi izler bir bakışta okunur.', 'One more trace in the book. Good traces read at a glance.'),
      L('Kaydettim, kuyruğum kıvrıldı. Hesap tamam.', 'Logged, tail curled up. Accounts are in order.'),
      L('Bu da kayıtta. Gözüm hep defterin üstünde.', 'That’s in too. My eye stays on the book.'),
    ],
    income: [
      L('Gelir geldi! Cüzdan kokusu bu, tanırım.', 'Income in! That’s the scent of a wallet, I know it.'),
      L('Kazanç kaydedildi. Bu kâr bizim köşede kalsın.', 'Earnings logged. Let this win stay in our corner.'),
      L('Gelir yazıldı. Hesabı sakin sakin yap, acele yok.', 'Income logged. Do the math calmly, no rush.'),
      L('Yeni para, yeni satır. Defteri açıyorum.', 'New money, new line. Opening the book.'),
      L('Bu gelir de kayıtta. Sessizce sevindim.', 'This income is logged too. I’m quietly thrilled.'),
    ],
    invest: [
      L('Kenara ayırdın. Sabırlı bir avcının hamlesi bu.', 'Set aside. That’s a patient hunter’s move.'),
      L('Birikim kaydedildi. Kararı sen verdin, defter tuttu.', 'Savings logged. You made the call, the book kept it.'),
      L('Hazine sandığa girdi. Bu sır bizde kalsın.', 'Treasure in the chest. This secret stays with us.'),
      L('Kenara koymak da bir taktik. Göz kırpıyorum.', 'Setting money aside is a tactic too. Winking.'),
    ],
    debt: [
      L('Hesap kaydedildi. Hesabı net tutmak dostluğu da net tutar.', 'Tab logged. Clear accounts keep friendships clear.'),
      L('Pay kaydı tamam. Tek kuruşluk farkı bile görürüm.', 'Split logged. I spot even a single coin of difference.'),
      L('Arkadaşla hesap yazıldı. Kimse kuruşunu sessizce yutmaz.', 'Friend tab noted. Nobody quietly swallows their share.'),
    ],
    refund: [
      L('İade geldi! Kayıtta yerine oturdu, ben de kıvrılıp sevindim.', 'Refund in! It settled into the record, and I curled up happy.'),
      L('Para geri döndü. Böyle sürprizleri severim.', 'Money came back. I love surprises like this.'),
    ],
    goal: [
      L('Hedef tamam! Bu avın gerçek ödülü bu.', 'Goal reached! This is the real prize of the hunt.'),
      L('Hedefe ulaştın. Yavaş ama sağlam bir av bu.', 'You reached the goal. A slow but solid catch.'),
      L('Tamam! Sabırlı pusu tutarsa, hep böyle olur.', 'Done! A patient ambush always works out like this.'),
    ],
    undo: [
      L('Geri aldım. Yolda iz bırakmadık.', 'Undone. We left no trail on this path.'),
      L('Kayıt silindi, sanki hiç olmamış gibi. Sır bizde.', 'Entry erased, as if it never was. Our secret.'),
    ],
    jokes: [
      L('Kuponları ben bulurum, sen sadece defteri aç.', 'I find the coupons, you just open the book.'),
      L('Gizemli bir tilkiyim. Sırrım: fişleri unutmam.', 'I’m a mysterious fox. My secret: I never forget receipts.'),
      L('Pazarlık kokusunu bir kilometreden alırım. Burnum bu iş için.', 'I smell a bargain from a kilometer away. My nose was made for this.'),
      L('Üç vitrine baktım, bir kez düşündüm. Liste yanımda.', 'Looked at three windows, thought once. The list is with me.'),
      L('Acele eden tilki tuzağa düşer. Ben acele etmem, bakarım.', 'The hurried fox falls into the trap. I don’t hurry, I look.'),
      L('İndirim tabelası görünce önce nefes alırım. Sonra karar.', 'When I see a sale sign, I breathe first. Then decide.'),
      L('Beni kimse tam anlamaz, ama hesapları herkesten iyi tutarım.', 'Nobody fully gets me, but I keep the books better than anyone.'),
      L('Gece alışverişi tilkinin işi değil. Defter yarın da burada.', 'Late-night shopping isn’t a fox’s job. The book will be here tomorrow.'),
    ],
    pops: [
      L('Pazarlık mı?', 'A bargain?'),
      L('Kokusunu aldım!', 'I caught the scent!'),
      L('Şşt... Sır.', 'Shh… secret.'),
      L('Tilki modu!', 'Fox mode!'),
    ],
    greet: {
      morning: [L('Günaydın! Fırsatlar sabahları daha iyi kokar.', 'Morning! Bargains smell better in the morning.')],
      monday: [L('Pazartesi... Liste hazır, defter açık. Bakalım.', 'Monday… list ready, book open. Let’s see.')],
      night: [L('Geç saat alışverişi kötüdür. Defter yarın da burada.', 'Late-night shopping is trouble. The book will be here tomorrow.')],
      monthStart: [L('Ay başı! Bütçeyi kuruş kuruş kurmanın zamanı.', 'Month start! Time to plan the budget, coin by coin.')],
      spy: [L('Ajan {name} göreve başladı. Rakamlar kimseye görünmez.', 'Agent {name} is on the job. Numbers invisible to everyone.')],
      exam: [L('Sınav haftası. Bildirimleri kıstım, sen konuya odaklan. Kulağım sende.', 'Exam week. I dimmed the alerts, you focus. My ears are on you.')],
      newyear: [L('Mutlu yıllar! Yeni yılın ilk kuruşunu ben kaydederim.', 'Happy New Year! I’ll log the year’s first coin myself.')],
      bayram: [L('İyi bayramlar! Harçlık geldiyse önce deftere, sonra plana.', 'Happy holidays! Holiday money goes in the book first, then into the plan.')],
      summer: [L('Yaz geldi, indirim sezonu da. Listeyi hazırla, sonra tabelaya bak.', 'Summer’s here, and so is sale season. Prepare the list, then look at the signs.')],
      party: [L('Kutlama var! En iyi fiyatlı pastayı ben buldum.', 'Party time! I found the best-priced cake.')],
    },
  },
  tospik: {
    own: 0.6,
    expense: [
      L('Kaydettim evlat. Her kayıt, yolun bir adımı.', 'Logged, dear. Every entry is a step on the road.'),
      L('Deftere geçti. Yavaş yavaş, kendi temponda.', 'It’s in the book. Slowly, at your own pace.'),
      L('Bir kayıt daha. Defter de kabuğum gibi yavaş yavaş büyür.', 'One more entry. The notebook grows slowly, like my shell.'),
      L('Kayıttayım, sakinim. Aceleye gerek yok, evlat.', 'Logged, calm as can be. No rush, dear.'),
      L('Harcamayı yazmak bir alışkanlık. Güzel bir alışkanlık.', 'Writing spending down is a habit. A good one.'),
      L('Bugün yazdığın bu satır, yarın seni güldürebilir.', 'This line you wrote today might make you smile tomorrow.'),
      L('Küçük adımlar birikir evlat, bak göreceksin.', 'Small steps add up, dear. You’ll see.'),
      L('Önemli olan hız değil, sürdürmek evlat.', 'Speed isn’t what matters, dear. Keeping at it is.'),
      L('Kayıt yerinde. Ben kabuğumda rahatım, sen de rahat ol.', 'Entry in place. I’m cozy in my shell, you relax too.'),
    ],
    income: [
      L('Gelir geldi evlat! Birikimin için güzel bir adım.', 'Income in, dear! A nice step for your savings.'),
      L('Para yattı, yavaş yavaş birikecek. Bu iyi bir gelir.', 'Money’s in. It’ll pile up slowly. Good income.'),
      L('Gelir yazıldı. Emeğin karşılığı, yavaş ama sağlam.', 'Income logged. Your effort paid off, slow but steady.'),
      L('Kazandın evlat, güzel. Acele etmeden kaydedelim.', 'You earned it, dear. Let’s log it without hurry.'),
    ],
    invest: [
      L('Kenara koydun evlat. Küçük adımlar bir gün yol olur.', 'Set aside, dear. Small steps become a road one day.'),
      L('Birikim tamam. Sabır en sessiz ama en sağlam hazinedir.', 'Savings logged. Patience is the quietest, sturdiest treasure.'),
      L('Kenara ayırdığın her kuruş, bir sonraki adımın temeli.', 'Every coin set aside is the base of your next step.'),
      L('Kenara bir dilim daha. Ağır ol ama durma evlat.', 'Another slice set aside. Go slow, but don’t stop, dear.'),
    ],
    debt: [
      L('Borç-alacak yazıldı evlat. Hesabı açık bırakmamak dostluğu da sağlam tutar.', 'IOU noted, dear. Closing tabs keeps friendships sturdy too.'),
      L('Arkadaşla pay kaydı tamam. Bu hesap sabırla kapanır, evlat.', 'Shared split logged. This tab closes with patience, dear.'),
      L('Kaydettim. Hesabı açık bırakmamak da bir sabır işi.', 'Logged. Not leaving a tab hanging takes patience too.'),
    ],
    refund: [
      L('İade geldi evlat! Yavaş gelen de sonunda gelir.', 'Refund arrived, dear! Even the slow ones come in the end.'),
      L('Para geri döndü. Beklemek bazen hakkını verir.', 'Money came back. Waiting sometimes pays off.'),
    ],
    goal: [
      L('Hedefe vardın evlat! Yavaş yürüyen de varır.', 'You reached the goal, dear! The slow walker arrives too.'),
      L('Hedef tamam! Her gün biraz, sonunda koca bir yol.', 'Goal reached! A little each day, and it’s a whole road.'),
      L('Gördün mü? Ağır ol ama varmayı bil. Tebrikler evlat.', 'See? Go slow but know how to arrive. Congrats, dear.'),
    ],
    undo: [
      L('Geri aldım. Hata da yolun parçası evlat, endişelenme.', 'Undone. Mistakes are part of the road, dear, don’t worry.'),
      L('Kayıt geri alındı. Kabuğuma çekilip bir daha bakarım.', 'Entry undone. I’ll tuck into my shell and take another look.'),
    ],
    jokes: [
      L('Ben çok yavaşım ama hiç geç kalmam. Bu bir yetenek evlat.', 'I’m very slow but never late. That’s a talent, dear.'),
      L('Evim sırtımda. Cüzdanının evi nerede evlat?', 'My home is on my back. Where does your wallet live, dear?'),
      L('Hızlı koşanlar yorulur, yavaşlar hep yerinde.', 'Fast runners get tired. The slow ones are always there.'),
      L('Kabuğum sağlam, bütçen de öyle olsun istiyorum.', 'My shell is sturdy, and I’d like your budget to be too.'),
      L('Birikim bir gecede olmaz. Ben de bir gecede bu kadar büyümedim.', 'Savings don’t happen overnight. I didn’t get this big overnight either.'),
      L('Düşünmek için kabuğuma çekilirim. Bütçe bu sırada büyür.', 'I pull into my shell to think. The budget grows meanwhile.'),
      L('Fiyatlar zıplar, ben yürürüm. Yine de aynı yoldayız, evlat.', 'Prices hop, I walk. We’re still on the same road, dear.'),
      L('Kırk yıldır yavaş yürürüm, bir kuruşu bile kaybetmedim.', 'I’ve walked slowly for forty years and never lost a coin.'),
    ],
    pops: [
      L('Hoş geldin evlat.', 'Welcome, dear.'),
      L('Yavaş yavaş...', 'Slowly...'),
      L('Sakinim, sakin.', 'Calm, calm.'),
      L('El sallıyorum... yavaşça.', 'Waving… slowly.'),
    ],
    greet: {
      morning: [L('Günaydın evlat. Acele etmeden, güne yavaşça başlayalım.', 'Good morning, dear. Let’s start the day slowly, no hurry.')],
      monday: [L('Pazartesi evlat... Yavaş ısın. Hafta uzun ama sen hazırsın.', 'Monday, dear… Warm up slowly. The week is long, but you’re ready.')],
      night: [L('Gece oldu evlat. Kabuğuma çekilme vakti, sen de dinlen.', 'It’s night, dear. Time for my shell, and you rest too.')],
      monthStart: [L('Ay başı! Yeni ayı küçük, düzenli bir adımla açalım evlat.', 'Month start! Let’s open the new month with a small, steady step, dear.')],
      spy: [L('Bakiyeler gizlendi evlat. Sırrın kabuğumda güvende.', 'Balances hidden, dear. Your secret is safe in my shell.')],
      exam: [L('Sınav haftası evlat. Bildirimleri azalttım, sen sakin çalış.', 'Exam week, dear. I reduced the notifications, study calmly.')],
      newyear: [L('Mutlu yıllar evlat! Yeni yıl, yeni ve yavaş bir yol.', 'Happy New Year, dear! A new year, a new slow road.')],
      bayram: [L('İyi bayramlar evlat! Harçlığın küçük de olsa kenara ayrılsın.', 'Happy holidays, dear! Set aside your holiday money, however small.')],
      summer: [L('Yaz geldi evlat! Sıcakta yavaş yürüyelim, bütçeyi de serin tutalım.', 'Summer’s here, dear! Let’s walk slowly in the heat and keep the budget cool.')],
      party: [L('Kutlama günü evlat! Kutlamak da yavaş, tadını çıkararak olur.', 'Party day, dear! Celebrating is best done slowly, savoring it.')],
    },
  },
};

/** Yeni maskotların rehber satırları (lines.ts'e eklenir). */
export const NEW_GUIDE: Record<'kartopu' | 'bambu' | 'tarcin' | 'tospik', Record<string, Line>> = {
  kartopu: {
    add: L('Kayıtlar buradan başlar efendim. Tutar, kategori, kaydet: üç dokunuş, kayma yok.', 'Entries begin here. Amount, category, save: three taps, no slipping.'),
    amount: L('Tutarı önce yazın efendim. Hazır tutarlardan birine dokunursanız daha da hızlı olur.', 'Type the amount first. Tap a ready one and it’s even quicker.'),
    newCat: L('Kategoriniz yoksa “+ Yeni kategori” ile resmî bir tane açın.', 'No category yet? Open one officially with “+ New category”.'),
    why: L('“Neden böyle?”ye dokunun, ruh hâlimin gerekçesini resmî olarak açıklarım.', 'Tap “Why?” and I’ll officially explain my mood.'),
    eye: L('Göze dokunursanız toplamları gizlerim efendim. Omzunuzun üstünden bakanlar bir şey göremez.', 'Tap the eye and I hide the totals. Anyone peeking over your shoulder sees nothing.'),
    reports: L('Raporlar burada efendim. Ay ay neye harcandığını grafikle, düzenli biçimde gösteririm.', 'Reports are here. I chart what was spent, month by month, in proper order.'),
    rings: L('Bu kart ayın resmî özeti: bütçe, hedef, geçen günler. Tek bakışta durum.', 'This card is the month’s official summary: budget, goals, days gone. Status at a glance.'),
    floor: L('Bütçe yoksa buradan harcama planı çizerim. Plandan hızlı giderseniz, efendim, nazikçe uyarırım.', 'No budget? I’ll draw a spending plan from this. If you run ahead, I’ll gently warn you.'),
    invest: L('Yatırım kendi sekmesinde efendim. Altın ya da döviz de tutulur; fiyatını ben güncellerim.', 'Investments have their own tab. Gold and currency too; I update the prices.'),
    widget: L('Beni ana ekranınıza yerleştirin efendim. Uygulamayı açmadan bakiyeyi görür, kayıt ekleyebilirsiniz.', 'Place me on your home screen. See your balance and add entries without opening the app.'),
    tile: L('Bildirim paneline bir kutucuk ekleyin efendim; kayıt bir kaydırma uzakta olsun.', 'Add a tile to your quick settings; logging is one swipe away.'),
    settings: L('Temeller bu kadar efendim. Ayrıntılı rehberi ve bu rehberi Ayarlar’dan tekrar açabilirsiniz.', 'That covers the basics. You can reopen the full guide and this one from Settings.'),
  },
  bambu: {
    add: L('Kayıt buradan başlar. Acele etme: tutar, kategori, kaydet. Üç dokunuş, sakin sakin.', 'Entries start here. No rush: amount, category, save. Three taps, nice and calm.'),
    amount: L('Tutarı yaz. Ya da hazır tutarlardan birine dokun, uykunu bölmez.', 'Type the amount. Or tap a ready one, it won’t disturb your nap.'),
    newCat: L('Kategori yoksa “+ Yeni kategori” ile yenisini kur. Yavaşça, sıkılmadan.', 'No category? Make a new one with “+ New category”. Slowly, without stress.'),
    why: L('“Neden böyle?”ye dokun, ruh hâlimin sebebini anlatırım. Hıımm, kısaca.', 'Tap “Why?” and I’ll explain my mood. Hmm, briefly.'),
    eye: L('Göze dokununca toplamlar gizlenir. Kalabalıkta işe yarar, ben de huzurla uyurum.', 'Tap the eye and totals hide. Handy in a crowd, and I sleep in peace.'),
    reports: L('Raporlar burada. Aylar yavaşça yan yana dizilir, bakması keyifli.', 'Reports are here. Months line up slowly, a pleasure to look at.'),
    rings: L('Bu kart ayın gidişatı: bütçe, hedef, geçen günler. Acele etmeden bak.', 'This card shows the month’s flow: budget, goals, days passed. Look without rushing.'),
    floor: L('Bütçe yoksa buradan yavaş bir harcama planı çizerim. Hızlanırsan, hımm, uyarırım.', 'No budget? I’ll sketch a slow spending plan from this. If you speed up, I’ll give a sleepy warning.'),
    invest: L('Yatırım kendi sekmesinde. Altın ya da döviz de olur, fiyatını ben tazelerim.', 'Investments have their own tab. Gold or currency too; I refresh the price.'),
    widget: L('Ana ekrana bir pencere koy. Bakiyeni rahatça izle, uygulamayı açmadan kayıt ekle.', 'Set a window on your home screen. Watch your balance comfortably, add entries without opening the app.'),
    tile: L('Bildirim paneline bir kutucuk ekle. Kaydırmak tam benlik tembel bir hareket.', 'Add a tile to quick settings. Swiping is just my kind of lazy move.'),
    settings: L('Temeller bu kadar. Ayrıntılı rehberi ve bu rehberi Ayarlar’dan dilediğinde tekrar açabilirsin.', 'That’s the basics. Open the full guide and this one from Settings whenever you like.'),
  },
  tarcin: {
    add: L('Kayıt buradan başlar. Tutar, kategori, kaydet: üç dokunuşta biter.', 'Entries start here. Amount, category, save: three taps and done.'),
    amount: L('Tutarı yaz ya da hazır tutarlardan birine dokun. Kısa yol, tilki işi.', 'Type the amount, or tap a ready one. A shortcut, fox style.'),
    newCat: L('Kategorin yok mu? “+ Yeni kategori” ile kendininkini kur. Akıllıca.', 'Missing a category? Set up your own with “+ New category”. Smart.'),
    why: L('“Neden böyle?”ye dokun, gerekçemi açıkça söylerim. Gizem bu kadar.', 'Tap “Why?” and I’ll state my reasons plainly. That’s my only mystery.'),
    eye: L('Göz simgesine dokun, toplamları gizlerim. Dikizci kafası karışsın.', 'Tap the eye and I hide the totals. Let the peeker get confused.'),
    reports: L('Raporlar burada. Aylar yan yana, paranın izleri grafikte.', 'Reports are here. Months side by side, the money’s trail on a chart.'),
    rings: L('Bu kart ayın özeti: bütçe, hedef, geçen günler. Kısa bir bakış yeter.', 'This card sums up the month: budget, goals, days gone. A quick look is enough.'),
    floor: L('Bütçe yoksa buradan harcama planı çizerim. Plandan önce gidersen haber veririm.', 'No budget? I’ll draw a spending plan from this. If you run ahead, I’ll tip you off.'),
    invest: L('Yatırımlar kendi sekmesinde. Altın, döviz de olur; fiyatı ben güncellerim, karar senin.', 'Investments have their own tab. Gold and currency too; I update the price, the decision is yours.'),
    widget: L('Ana ekrana bir pencere aç. Bakiyeni görürsün, kayıt da tek dokunuş.', 'Open a window on your home screen. See your balance, log with one tap.'),
    tile: L('Bildirim paneline bir kutucuk ekle; kayıt bir kaydırma uzakta olsun.', 'Add a quick settings tile; logging is one swipe away.'),
    settings: L('Temel taktikler bu kadar. Ayrıntılı rehber de bu tur da Ayarlar’da saklı.', 'Those are the basic tricks. The full guide and this tour are tucked away in Settings.'),
  },
  tospik: {
    add: L('Kayıt buradan başlar evlat. Tutar, kategori, kaydet; üç dokunuş yeter.', 'Entries start here, dear. Amount, category, save; three taps will do.'),
    amount: L('Önce tutarı yaz evlat. Hazır tutarlar da var, ama acele etmek şart değil.', 'Type the amount first, dear. Ready amounts are there, but there’s no need to rush.'),
    newCat: L('Kategorin yok mu? “+ Yeni kategori” ile kendi yolunu çiz.', 'No category? Draw your own path with “+ New category”.'),
    why: L('“Neden böyle?”ye dokun evlat, sebebimi sakince anlatırım.', 'Tap “Why?”, dear, and I’ll calmly explain my reasons.'),
    eye: L('Göze dokunursan toplamlar saklanır evlat. Kabuğum gibi koruyucu.', 'Tap the eye and totals hide, dear. Protective, like my shell.'),
    reports: L('Raporlar burada evlat. Aylar boyunca biriken hikâye grafikte.', 'Reports are here, dear. The story of what piled up over months, on a chart.'),
    rings: L('Bu kart ayın özeti evlat: bütçe, hedef, geçen günler. Sakin bir bakış yeter.', 'This card is the month’s summary, dear: budget, goals, days gone. A calm glance is enough.'),
    floor: L('Bütçe yoksa buradan harcama planı çizerim. Plandan hızlı gidersen yavaşça haber veririm.', 'No budget? I’ll draw a spending plan from this. If you run ahead, I’ll gently let you know.'),
    invest: L('Yatırımın kendi sekmesinde evlat. Altın, döviz de olur; fiyatı ben güncellerim.', 'Investments have their own tab, dear. Gold and currency too; I keep the price updated.'),
    widget: L('Beni ana ekrana koy evlat. Uygulamayı açmadan bakiyeni görür, kayıt da eklersin.', 'Put me on your home screen, dear. See your balance and add entries without opening the app.'),
    tile: L('Bildirim paneline bir kutucuk ekle evlat; kayıt bir kaydırma uzakta olsun.', 'Add a tile to the quick settings, dear, so entries are one swipe away.'),
    settings: L('Temeller bu kadar evlat. Ayrıntılı rehberi ve bu rehberi Ayarlar’dan tekrar açabilirsin.', 'That’s the basics, dear. You can reopen the full guide and this one from Settings.'),
  },
};

/** Ortak havuzlara eklenenler. */
export const SHARED_MORE = {
  anyExpense: [
    L('Yazdım, deftere oturdu.', 'Written down, it’s settled in the book.'),
    L('Kaydedildi. Sayılar yerli yerinde.', 'Saved. The numbers are right where they belong.'),
    L('Tamam, bu da defterde. Rahat ol.', 'Okay, that’s in the book too. Relax.'),
    L('Bir satır daha eklendi. Sayfa doluyor, ben seviniyorum.', 'One more line added. The page is filling up, and I’m happy about it.'),
    L('Hafızama güvenmem, defterime güvenirim.', 'I don’t trust my memory, I trust the notebook.'),
  ],
  anyIncome: [
    L('Para girdi, defter güncellendi.', 'Money in, book updated.'),
    L('Gelir deftere işlendi. Cüzdanın keyfi yerinde.', 'Income is in the book. The wallet’s in a good mood.'),
    L('Bir kuruş daha geldi! Sayfa büyüyor.', 'One more coin! The page is growing.'),
    L('Gelir kaydı tamam. Bu ayın toplamı kıpırdadı.', 'Income logged. This month’s total just moved.'),
  ],
  invest: [
    L('Birikime aktarım yapıldı. Kumbara sessizce doluyor.', 'Moved to savings. The piggy bank is quietly filling up.'),
    L('Birikim hesabı bir adım öne geçti.', 'The savings account took a step forward.'),
    L('Bu parayı harcamadan ayırdın. Küçük ama güçlü bir karar.', 'Set aside without spending it. A small but strong choice.'),
  ],
  refund: [
    L('İade geldi. Bir gider eksildi, bir rahatlık arttı.', 'Refund’s in. One less expense, one more breath of relief.'),
    L('Geri gelen para hep güzel bir sürpriz.', 'Money coming back is always a nice surprise.'),
  ],
  goal: [
    L('Hedefe ulaştın! Sabırla yürüdüğün yol burada bitti.', 'You reached the goal! The road you walked patiently ends here.'),
    L('Birikim hedefi tamam! Küçük adımlar bunu başardı.', 'Savings goal done! Small steps did this.'),
    L('Hedef kapandı, defterin kenarına bir yıldız koydum.', 'Goal closed. I drew a star in the margin of the book.'),
  ],
  undo: [
    L('Geri aldım. Defter bir sayfa geri sarıldı.', 'Undone. The notebook rewound one page.'),
    L('Son kayıt geri alındı. Hata da yolun parçası.', 'Last entry undone. Mistakes are part of the way.'),
  ],
  debt: [
    L('Hesap bölüşüldü, kayıt tamam.', 'Split recorded, all set.'),
    L('Alacak-verecek deftere geçti. Hesap sade, dostluk tatlı.', 'Who owes what is in the book. Simple accounts, sweet friendship.'),
  ],
  jokes: [
    L('Bütçe bir yol haritası, ben de yol arkadaşıyım.', 'A budget is a road map, and I’m the travel buddy.'),
    L('Harcama kararlarını yazı tura atarak vermem, deftere sorarım.', 'I don’t flip a coin for spending decisions, I ask the notebook.'),
    L('Kuruşu kuruşuna sevdim bu işi. Belli oluyor, değil mi?', 'I love this job coin by coin. Can you tell?'),
    L('Büyük planlar küçük kuruşlarla başlar, bunu da yazdım.', 'Big plans start with small coins. I wrote that down too.'),
  ],
  pops: [
    L('Tık tık!', 'Tap tap!'),
    L('Haydi!', 'Let’s go!'),
    L('Hihi, dur!', 'Hehe, stop!'),
  ],
  shake: [
    L('Eyvah, rafta ne varsa dökülüyor!', 'Oh no, everything on the shelf is falling!'),
    L('Sarsma be! Kuruşlar yerinden oynadı.', 'Hey, stop shaking! The coins have moved.'),
  ],
  nightLog: [
    L('Gece yarısı kayıtları ayrı bir hikâye. Şimdi uyu.', 'Midnight entries make their own story. Now sleep.'),
    L('Gece kaydı da defterde. Şimdi gerçekten uyku vakti.', 'Night entry’s in the book too. Now it’s really bedtime.'),
  ],
  morningLog: [
    L('Sabahın ilk kaydı, güne güzel bir başlangıç.', 'First entry of the morning, a good start to the day.'),
    L('Kahve bitmeden kaydı aldım, bu tempoyu sevdim.', 'Logged before the coffee was finished, I love that pace.'),
  ],
  expense: {
    'e-food': [
      L('Lezzetli miydi? Kaydı ben aldım.', 'Was it tasty? I’ve got the record.'),
      L('Tabak temiz, defter de tertemiz.', 'Plate’s clean, notebook’s clean too.'),
    ],
    'e-market': [
      L('Sepet deftere geçti. Yumurtalar sağ salim eve varsın!', 'Basket’s in the book. Hope the eggs made it home safe!'),
      L('Poşetler bile not edildi, ne kadar düzenli!', 'Even the bags got noted. So organized!'),
    ],
    'e-transport': [
      L('Yol parası deftere geçti. İyi yolculuklar!', 'Fare’s in the book. Have a good ride!'),
      L('Yolculuk kaydı tamam. Dönüş yolu da var mı?', 'Trip logged. Is there a return ride too?'),
    ],
    'e-subs': [
      L('Abonelik kaydı tamam. Her ay küçük ama sayılır.', 'Subscription logged. Small each month, but it counts.'),
      L('Bu ayın aboneliği de deftere işlendi.', 'This month’s subscription is in the book too.'),
    ],
    'e-school': [
      L('Kitap, defter, kalem... Hepsi kayıtta.', 'Books, notebooks, pencils… all on record.'),
      L('Eğitim masrafı defterde. Öğrenmek de güzel bir alışveriş.', 'Education cost is in the book. Learning is a good kind of shopping.'),
    ],
    'e-fun': [
      L('Umarım eğlenceli geçmiştir!', 'Hope it was a blast!'),
      L('Gülmek de bir gider kalemi sayılır, bence.', 'Laughing counts as an expense too, I think.'),
    ],
    'e-housing': [
      L('Evin masrafları yerli yerinde. Sıcacık bir yuva.', 'Home costs in place. A cozy nest.'),
    ],
    'e-bills': [
      L('Faturalar kayıtta. Ödeme günü aklıma kazındı.', 'Bills logged. Payment day is etched in my memory.'),
      L('Bir fatura daha deftere geçti. Zamanında ödemek güzel.', 'Another bill in the book. Paying on time feels good.'),
    ],
    'e-phone': [
      L('Telefon hattı kaydı tamam. Sinyalin kopmasın.', 'Phone line logged. May your signal never drop.'),
      L('Paket ücreti deftere geçti. Mesajlar da bol olsun!', 'Plan fee’s logged. Hope the messages come fast!'),
    ],
    'e-clothes': [
      L('Yeni kıyafet kaydı tamam. Dolaba bir yenilik daha!', 'New clothes logged. Another addition to the wardrobe!'),
      L('Kombin kayda girdi. Aynaya bakmayı unutma.', 'Outfit’s logged. Don’t forget to check the mirror.'),
    ],
    'e-health': [
      L('Eczane kaydı tamam. Geçmiş olsun, toparlarsın.', 'Pharmacy logged. Get well soon, you’ll bounce back.'),
      L('Sağlık kaydı defterde. Dinlenmeyi de plana ekle.', 'Health expense is in the book. Add some rest to the plan too.'),
    ],
    'e-gift': [
      L('Hediye kaydı tamam. Karşıdakinin yüzü gülsün!', 'Gift logged. Hope their face lights up!'),
      L('Bir sürpriz mi hazırlıyorsun? Kayıt sessizce tutuldu.', 'Surprise in the works? The record is kept quietly.'),
    ],
  } as Record<string, Pool>,
  income: {
    'i-scholarship': [
      L('Burs kaydı tamam. Emeğin bir yerlere ulaşmış.', 'Scholarship logged. Your effort paid off somewhere.'),
      L('Burs deftere işlendi. Ders çalışmanın meyvesi.', 'Scholarship recorded. The fruit of all that studying.'),
    ],
    'i-family': [
      L('Aileden destek kaydedildi. Sıcacık bir gelir bu.', 'Family support logged. A warm kind of income.'),
      L('Harçlık yattı, defter de yerini aldı.', 'Pocket money arrived, and the book has it.'),
    ],
    'i-job': [
      L('Maaş yattı! Bu ayın emeği deftere işlendi.', 'Salary’s in! This month’s work is in the book.'),
      L('İş geliri kaydedildi. Emeğinin karşılığı.', 'Work income logged. Your hard work paid off.'),
    ],
  } as Record<string, Pool>,
  greet: {
    'morning': [
      L('Günaydın! Kahven hazırsa defter de hazır.', 'Good morning! If your coffee’s ready, so is the book.'),
      L('Sabah sabah kuruşlara selam. Hadi başlayalım.', 'Good morning to the coins. Let’s get started.'),
    ],
    'monday': [
      L('Pazartesi geldi. Haftayı birlikte planlayalım.', 'Monday’s here. Let’s plan the week together.'),
      L('Yeni hafta, boş sayfa. Ben hazırım.', 'New week, blank page. I’m ready.'),
    ],
    'night': [
      L('Saat çok geç. Defteri kapatıp dinlenmeni öneririm.', 'It’s very late. I suggest closing the book and resting.'),
      L('Gece sessiz, rakamlar da uyumak istiyor.', 'Quiet night, the numbers want to sleep too.'),
    ],
    'monthStart': [
      L('Ay başı geldi. Yeni ayın planını birlikte kuralım.', 'Month’s start. Let’s set up the new month’s plan together.'),
      L('Yeni ayın ilk günü. Sayfa temiz, kalem hazır.', 'First day of the new month. Clean page, pen ready.'),
    ],
    'spy': [
      L('Ajan {name} gizli modda. Rakamlar perdenin arkasında.', 'Agent {name} is in secret mode. Numbers behind the curtain.'),
      L('Gözler kapalı, bakiyeler kapalı. Sır bizde kalır.', 'Eyes closed, balances closed. The secret stays with us.'),
    ],
    'spyOff': [
      L('Gizlilik kapandı. Rakamlar yeniden görünür.', 'Privacy’s off. The numbers are visible again.'),
    ],
    'exam': [
      L('Kitapların başındasın, ben de defterin başındayım.', 'You’re with your books, I’m with the notebook.'),
      L('Ders notların bitene kadar ben de nöbetteyim.', 'I’m on watch until your study notes are done.'),
    ],
    'newyear': [
      L('Yeni yıla girdik! Bu yıl hesaplarımız yerli yerinde olsun.', 'We’re in the new year! May our accounts stay in order.'),
      L('Yılbaşı geldi, yeni bir cilt açmışız gibi.', 'New Year’s here, feels like opening a new volume.'),
      L('Mutlu yıllar! Geçen yılın kayıtları da bizimle geliyor.', 'Happy New Year! Last year’s records come along with us.'),
    ],
    'bayram': [
      L('Hayırlı bayramlar! Harçlıklar da kayda girsin.', 'Blessed holidays! May the pocket money be recorded too.'),
      L('Bayram şekeri gibi tatlı kayıtlar olsun.', 'May your holiday entries be sweet as holiday candy.'),
    ],
    'summer': [
      L('Yaz tatili planın var mı? Bütçeye ekleyelim.', 'Got a summer trip planned? Let’s add it to the budget.'),
    ],
    'party': [
      L('Kutlama günü! Bugün hepimiz biraz şımarabiliriz.', 'Celebration day! Today we can all spoil ourselves a little.'),
      L('Doğum günün kutlu olsun! Mumlar senin, hesap benim.', 'Happy birthday! The candles are yours, the math is mine.'),
    ],
  } as Record<string, Pool>,
};
