# Reels üretimi

Her reels `reels.json` içinde birkaç satırla tanımlanır; görüntü (`reel.js`) ve ses (`audio.py`)
aynı tanımdan üretilir.

```bash
promo/make.sh ay-sonu                         # → promo/out/ay-sonu.mp4
node promo/render.mjs still ay-sonu 0 2.5     # tek kareler (kapak kontrolü)
```

Gereksinimler: `npm install` (playwright-core), Python'da `numpy` ve `scipy`, `ffmpeg`.

## Yeni reels eklemek

```json
"yeni-ad": {
  "title": "Açıklama",
  "end": 10.0,
  "scenes": [
    ["daily", 0, { "poster": true, "skip": 0.5 }],
    ["outro", 5.5, { "flash": true, "sub": "Küçük satır", "accent": "Piksel vurgu", "cta": "Takipte kal" }]
  ]
}
```

Her sahne: `[tür, başlangıç saniyesi, seçenekler]`.

| Tür | İçerik | Doğal süre |
|---|---|---|
| `hook` | Ayın 1'i / 15'i / 30'u, "Tanıdık geldi mi?" | 4,5 sn |
| `brand` | "Bütçeni cebine koy." | 3 sn |
| `quickAdd` | 95 TL'yi 5 saniyede kaydetme | 4–5 sn |
| `daily` | Bugün ne kadar harcayabilirim? | 3–5 sn |
| `bills` | Faturalar, taksitler, abonelikler + ÖDENDİ damgaları | 4 sn |
| `savings` | Raporlar, birikim sayacı, hedef çubuğu | 3 sn |
| `mascots` | Beş maskot ve sesleri | 3 sn |
| `outro` | Logo, iki satır, düğme (`sub`, `accent`, `cta`) | 4 sn |
| `app` | Genel uygulama sahnesi: `lines`, `phone` (`img` ya da `scroll`), `chips`, `taps`, `mascot` | 3 sn |
| `bursStory` | Burs yattı bildirimi → alışveriş → "2 gün sonra" | 5 sn |
| `tostStory` | Tost mu, yemekhane mi? → 22 günlük hesap | 5,2 sn |
| `subsStory` | Unuttuğun abonelikler → dedektif Fıstık İPTAL damgaları | 5 sn |
| `debtStory` | Karamel: "Yarın veririm" → 3 ay sonra "Hangi 120?" | 5,6 sn |
| `examStory` | Sınav haftası gecesi → hatırlatma → sınav haftası modu | 5,4 sn |
| `pov` | Telefon ekranı adımları (`steps`: `img`, `scroll`, `seq`), `taps`, `chips`, `stopwatch`, `mascot` | serbest |
| `chat` | (ek) `font`: mesaj yazı boyu, `hits`: büyük cevap mesajlarının vuruş sesi anları |
| `chat` | Grup sohbeti (`people`, `messages`, `typing`) | serbest |
| `talk` | Konuşan kafa Fıstık (`poses`, `talk`, `shake`) | serbest |
| `lineup` | Beş maskot sıra hâlinde | 2,5 sn |
| `end` | Logosuz kapanış: Fıstık (+ `friend`) ve @cep_defteri | 3 sn |

### Müzik türleri
Reels düzeyinde `"musicPlan": [[başla, bitir, tür], ...]`. Türler: `chip` (8-bit, 120 BPM), `lofi` (84 BPM,
elektrik piyano, plak cızırtısı, bant titremesi), `horror` (uğultu, uyumsuz yaylı, hızlanan kalp atışı),
`quiz` (yarışma programı: 132 BPM swing, bakır nefesliler, yürüyen bas), `pop` (hafif tropik pop: 104 BPM,
el çırpma, marimba), `space` (uzay görevi: 112 BPM kare dalga arpej, yavaş pad, sekizlik bas), `thriller`
(kaçış odası gerilimi: 120 BPM, Dm–B♭–Gm–A sekizlik nabız bası, her vuruşta saat tiki, ölçü başında boğuk davul; ikinci
yarıda birbirine sürtünen yüksek yaylılar), `ragtime` (sessiz film piyanosu: honky-tonk akortlu piyano, sol elde
bas–akor, sağ elde senkoplu ezgi, eski kayıt gibi dar bant; seçenekler `bpm`, `minor` (Am–Dm–E7–Am, yoksa
C–A7–D7–G7), `soft` (seyrek ezgi, kısık bas), `gain` (bölümün yüksekliği)), `melodrama` (sessiz film gerilimi: piyanoda
alçak tremolo; `stab`: bölüm başından saniye, o anda vurucu akor; akor `ACC` kanalına gider, konuşmanın kısmasına uğramaz, o
yüzden iki satırın arasına konur; `stabGain`, `gain`, `cresc`), `masal` (yılbaşı masalı: 3/4 vals, müzik kutusu/çelesta ezgisi, birinci vuruşta pizzicato bas, ikinci ve
üçüncüde yumuşak akor, kızak çanları; `mode`: `minor` (Em–C–Am–B, seyrek arpej), `major` (G–Em–C–D7, sekiz ölçülük özgün ezgi),
`festive` (oktavlı ezgi, pad, sekizlik çanlar); `bpm`, `bells`, `gain`). Bölümler arasında boşluk bırakılabilir (ör. korku vuruşundan
sonra sessizlik). Plan yoksa eski chiptune düzeni kullanılır.

Reels düzeyinde `"musicBoost": [[başla, bitir, kat], ...]`: seslendirmesiz bir bölümde (ör. `lansman`'daki maskot geçidi) müzik o aralıkta `kat` kadar yükseltilir (0,12 sn rampayla); konuşma kısması ve efekt kısması bundan bağımsız çalışır.

Reels düzeyinde `"voiceDuck": {"release": 0.25, "music": 0.3, "amb": 0.7}`: konuşma altında müzik `music` tabanına kısılır
(varsayılan 0,3), kısma kelime aralarında hemen kalkmaz (`release` sn), `amb` verilirse yağmur gibi ortam sesi de kısılır.
Konuşma girişte zor duyuluyorsa önce o bölümün müziğini seyreltin (`soft`, `gain`); ölçmek için: konuşma sırasında müzik
konuşmanın ~18–24 dB altında olmalı.

### Yaratıcı hook sahneleri (`hooks.js`)
| Tür | İçerik |
|---|---|
| `dread` | Karanlık oda, 3-2-1 geri sayım, titreyen Fıstık, banka ekranı çarpması (`scare`) |
| `coffeeQuiz` | Yarışma sahnesi, geri sayım halkası, cevap sayacı, bayılan sunucu (`reveal`, `up`, `price`) |
| `persona` | Altı siluet → maskot kartları tek tek (`c0`, `d`); özellik yazıları `boxes` ile |

### Bilgi reelsleri (`value.js`)
| Tür | İçerik |
|---|---|
| `tagHook` | Hook: peşin/taksit etiketleri, `=` işareti `flip` anında `≠` olur |
| `percentHook` | Hook: hesap makinesine `text` yazılır, `stop` anında "YANLIŞ!" damgası |
| (reels düzeyi) `loop: true` | Müzik bitiş vuruşu ve sondaki kararma kapanır; son sahne olarak hook tekrar eklenirse video kendi içinde döner |
| `quiz` | Quiz: `items` (`t`, `q`, `opts` [A, B], `correct` 0/1, `why`, `color`, `bg`, `mascot`); şıklar gelir, 3-2-1 geri sayım, doğru şık yeşil patlar. `optAt`, `countAt`, `step` |
| `oppTag` | Sallanan fiyat etiketi: `flips` [[t, html, zemin, sayaç]] (html içinde `{HEADPH}`, `{TRAY}`, `{CUP}`, `{COIN}` pixel çizimleri, `<span class='cnt' data-to='15'>` sayaç), `countdown` [başla, adım], `pamuk` [[t, dance/shock/dumb/think/hit/faint]], `bilge` [t] |
| `lesson` | "Buna değer mi?" çizilir, "Bunun yerine ne alırdım?" damgalanır (yakınlaşma + sarsıntı): `a`, `strike`, `b` |
| (reels düzeyi) `captionPixel: true` | Altyazılar pixel fontla |
| `cards` | Bilgi kartları: `items` (`t`, `num`/`badge`, `title`, `body`, `ex` satırları, `big` + `bigTo` sayaç, `mascot`, `color`, `bg`). `bigDec`: ondalık basamak. `decor: {topic, props: "money"|"percent"}` + `dur`: üstte konu başlığı ve ilerleme çubuğu, arkada soluk dev numara ve süzülen pixel paralar/yüzdeler, sayı oturunca kıvılcım; `mascot.say`: maskotun tepki balonu |
| `cartHook` | Sepet ve "Siparişi onayla" düğmesinde tereddüt eden Fıstık |
| `pieHook` | Dönen 50/30/20 pasta grafiği |
| `mailHook` | Okul maili kartı ve kepli Fıstık |
| `mezat` | Mezat salonu (dolar açık artırması): kadife perde, üç spot, LED fiyat panosu, kürsüde tokmaklı Bilge, kaidede fanusta 100 TL, kürek kaldıran Fıstık ve Karamel (kollar ve Bilge'nin kanadı sprite ızgarasında piksel uzuv: omuzdan çıkar, kürek sapını ya da tokmağı patide kavrar; `limbCurve`, `limbDisk`, `limbSVG`). Olaylar: `reveal`, `rules`, `alir`, `dp`, `oder`, `bos`, `bid` (10→100 teklif yağmuru), `fire`, `ask`, `count` (panoda SATIYORUM 3·2·1), `dec` (110→200 tırmanma), `drop`, `sold`, `total`, `kaching`, `sci`, `n3`, `n5`, `name`, `ult`, `lesson`, `write`, `ok`, `cta`, `follow` (takip kartı), `tapf` (tokmak "Takip et"e vurur), `dim`. Teklif takvimi `audio.py`'deki `cue_mezat` ile aynı |
| (reels düzeyi) `captionYPlan` | `[[a, b, y], ...]`: başlangıcı a–b arasındaki altyazı öbeği y'ye konur (kamera planı panoyu ya da yüzü altyazı hizasına getirdiğinde) |
| `noel` | Gizli Noel Baba (yılbaşı masalı): karlı kampüs gecesi, ışıklı KAHVE kulübesinde barista Karamel, kütüphane penceresinde sınav haftası kıyafetli Fıstık; Noel Baba şapkalı Pamuk (`pamuk@noel`) masada 100 TL'yi patilerinde tutar, KENDİME / BAŞKASINA zarfları arasında gidip gelir. Karar anında sağ üstte ipe asılı yılbaşı süsünde 3·2·1. `zero`'da ekran şeker kamışı şeritle ikiye bölünür: A dünyası (meydan) sol panelde, E dünyası (kütüphane içi) sağ panelde (paneller `overflow: hidden` kap, kamera panel ortasına bakar); solda kendine kahve, sağda uyuklayan Fıstık'a gizlice kahve ve "Gizli Noel Baba'ndan" notu. AKŞAM kalpli mutluluk göstergeleri, tebeşir tahtası (5 $ = 20 $), Cep Defteri (Pamuk teması) Kategori limitleri, kütüphanede kapanış ve takip kartı. Olaylar: `yuz`, `opt`, `kahve`, `yoksa`, `lib`, `yalniz`, `fis`, `ask`, `kend`, `bask`, `count`, `zero`, `biri`, `oteki`, `gizli`, `oldu`, `aksam`, `fill`, `mutlu`, `sci`, `bes`, `yirmi`, `eq`, `app`, `tap`, `kucuk`, `koy`, `cta`, `follow`, `tapf`, `off`. `season: 'kis'`: mevsimsiz sürüm (`gizli-iyilik`): kışlık bereli Pamuk, ağaç yerine alçak kitaplık, notta "KOLAY GELSİN", ipte süs yerine kenarı saniye saniye dolan sayaç, `cue_noel`'de kızak çanı yerine yumuşak tını (müzikte `bells: false`). Döngü: ilk sahneye `loopAt` (döngü sahnesinin başladığı an: takip kartı ondan önce kapanır, geçiş bitince sahne gizlenir, z-index'li katmanları döngü karelerine binmez), döngü sahnesine `loopEnd` (son karesi videonun ilk karesine bağlanır). Ses `audio.py`'deki `cue_noel` |
| `cal` (`karar.js`) | Paylaş mı, çal mı? (mahkûm ikilemi, Karar odası serisi): tek mekân yarışma stüdyosu; solda Ceviz, sağda Pamuk, ortada 1.000 TL, herkesin önünde PAYLAŞ ve ÇAL düğmeleri. Arkadaki dev ekran sırayla tutarı, üç kuralı, iki kapalı kartı, araştırmayı (%53 PAYLAŞ / %47 ÇAL) ve oyunun adını gösterir. Açılışta stüdyo karanlık, ışıklar `reveal`'da yanar. Ceviz balonla söz verir, karar anında Pamuk'un patisi iki düğme arasında gidip gelir (gerçek 3 sn), kartlar sırayla açılır: Pamuk PAYLAŞ, Ceviz ÇAL (kırmızı flaş, seyirci sıçrar), para Ceviz'e kayar, Pamuk'ta kırık kalp; Pamuk masadan kalkınca spotu söner, Ceviz tek başına kalır. Olaylar: `reveal`, `rules`, `r2`, `r3`, `promise`, `trust`, `ask`, `pw`, `cw`, `count`, `zero`, `pf`, `cf`, `win`, `sad`, `sci`, `half`, `lesson`, `l2`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_cal` |
| `bilet` (`bilet.js`) | Kayıp bilet (zihinsel muhasebe, Sahne serisi, 20–25 sn kalıbı): gece tiyatro girişi (ışıklı TİYATRO tabelası, "BU GECE: HAMLET", kırmızı halı, pirinç direkler, maskeli afiş, sokak lambası), papyonlu Fıstık (`fistik@bowtie`), gişede Karamel. Dekor `build()` ile iki kez kurulur (iki evren). Kanca: rüzgâr bileti uçurur; gişe ve "200 lira daha"; gerçek 3 sn karar anı (halka + "AL mı, DÖN mü?"), Fıstık cüzdanı Hamlet gibi tutar, balonda "ALMAK YA DA ALMAMAK?"; DÖNDÜ damgası, balonda 200 + 200 = 400. `split`'te ekran ikiye bölünür: solda bilet evreni (yağmur bulutu), sağda para evreni (200 TL uçar, ALDI, kapı açılır); kartlarda %46 / %88 ALDI, iki tarafta Cep Defteri satırı "Kayıp −200 TL" ve ortada "=". Sahne kökü `isolation: isolate` (z-index'li katmanlar döngü sahnesine binmez). Olaylar: `lost`, `gise`, `daha`, `ask`, `count`, `zero`, `don`, `bana`, `dort`, `split`, `para`, `aldi`, `sci`, `s88`, `s46`, `kayip`, `ayni`, `iki`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_bilet` |
| `sihir` (`sihir.js`) | Bedava sihirbazı (sıfır fiyat etkisi, Sahne serisi, 20–25 sn kalıbı): sihir şovu (kadife perde, altın saçaklı drape, üç spot, sahne ışıkları, seyirci başları), silindir şapkalı ve değnekli sihirbaz Diken (şapka sprite üstünde ayrı katman), gönüllü Ceviz, mor örtülü "BÜYÜK DİKEN" masasında trüf ve şeker, TRÜF / ŞEKER fiyat kartları. Kanca: 15 TL / 1 TL, Ceviz trüfü gösterir (onay); `abra`'da değnek kalkar, `poof`'ta duman ve flaş, kartlar 14 TL ve yeşil BEDAVA olur (eski fiyat çizili); gerçek 3 sn karar anı ("T mi, Ş mi?"), Ceviz'in patisi kartlar arasında gider gelir; `zero`'da şekeri kapar (BEDAVA!, konfeti). Pano ÖNCE 15 − 1 = 14 / SONRA 14 − 0 = 14, araştırma kartı (şekeri seçenler %27 → %69), panoya BEDAVA! çıkartması; kapanışta masada Cep Defteri satırı "Bedava kargo −250 TL". Sahne kökü `isolation: isolate`. Olaylar: `p15`, `p1`, `pick`, `abra`, `poof`, `ask`, `count`, `zero`, `fark`, `f14`, `sci`, `s27`, `s69`, `bedava`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_sihir` |

| `taksit` (`taksit.js`) | Taksitzilla (parçalı fiyat / "ayda sadece…", Sahne serisi, 20–25 sn kalıbı, ilk reklam reelsi): gece çatı katı, arkada neon tabelalı şehir (KAHVE, SİNEMA, MARKET, YURT), önde KARGO kutuları ve Fıstık. Kutulardan minik canavarlar çıkar, sağ patilerinde çubuklu fiyat pankartı: TELEFON 1.250 TL × 12 ay, KULAKLIK 500 × 6, MONT 1.000 × 3. Gerçek 3 sn karar anı (HESAPLA: ayda kaç TL?); birleşmede pankartlar uçup devin göğsünde "AYDA 2.750 TL" etiketi olur, şehrin arkasından dev Taksitzilla yükselir, kükrer, KAHVE ve SİNEMA tabelalarını yer (pencereler söner). Araştırma kartı (Gourville 1998), Cep Defteri Özet'i (kullanılabilir para 6.900 → 4.150 TL, yaklaşan taksitler 1/12, 1/6, 1/3), kapanış sorusu, takip kartı (altında "Uygulama: link profilde" hapı). Canavarlar koddan çizilir (`tzRaster`: elips + üçgen + otomatik kontur), Fıstık'la aynı 11 px ızgara. Olaylar: `p1250`, `kul`, `p500`, `mont`, `p1000`, `ask`, `count`, `zero`, `eat1`, `eat2`, `sci`, `r1`, `r2`, `app`, `rows`, `sum`, `kalan`, `gun`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_taksit` |
| `mahkeme` (`mahkeme.js`) | Para Mahkemesi (hesap bölüşme, Sahne serisi, reklam reelsi): karanlık mahkeme salonu, ahşap paneller, altın terazi; kürsüde cübbeli hakim Bilge (cübbe sprite'ın gövde hücrelerinden boyanır, tokmak mezattaki kanat düzeneğiyle), önde ayakta Ceviz (çorba, ÇORBA 200 TL) ve Diken (biftek + tatlı, BİFTEK+TATLI 1.000 TL), aralarında iki sehpa. Diken'in balonu "EŞİT BÖLELİM!", gerçek 3 sn karar anı (EŞİT mi, AYRI mı?), tokmak: pano 1.200 ÷ 2 = 600, "+400 TL" damgası; araştırma kartı (Gneezy, Haruvy ve Yafe 2004: eşit bölününce kişi başı sipariş ~1/3 fazla); Cep Defteri Yeni işlem → Hesabı bölüş → Diken payı 1.000 TL → "Bölüşüldü" bildirimi; kapanış sorusu, takip kartı (altında "Uygulama: link profilde" hapı). Olaylar: `corba`, `p200`, `diken`, `biftek`, `tatli`, `p1000`, `esit`, `ask`, `count`, `zero`, `b1`, `b2`, `p400`, `sci`, `s1`, `s2`, `app`, `tog`, `pay`, `kay`, `toast`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_mahkeme` |
| `lansman` (`lansman.js`) | Lansman reklamı (Cep Defteri Play Store'da; ~20 sn, tek soru sonda, ortada bekleme yok, sonda ortak takip kartı): gerçek uygulama ekranları (`assets/ui-lansman`, `tools/capture-lansman.mjs`; 8 Aralık 2026 örnek veri, kullanılabilir para 6.000 TL, günde 250 TL · 24 gün). Kanca kartı büyük ve tek başına ("250 TL" kırmızı kalemle çizilir), "kedin söylüyor"da telefondaki yerine iner; Fıstık dönerek telefona atlar ve uygulamadaki maskotun yerine oturur (avatar yerinde zemin rengi yama). Satırlar işaretlenir, düşülen tutarlar çip olup kenardan uzanan Bilge, Ceviz ve Karamel'e uçar. Yeni işlem: artı, 85 TL, Yemek & kafe, Kaydet (1·2·3 rozetleri, bildirim, −85 TL). "HESAP YOK" / "REKLAM YOK" damgaları, göz simgesi: bakiyeler gizlenir (`gizli.png`), gece olur, gizli ajan Fıstık (`fistik@spy`) dumanlar içinde fırlar. Altı maskot koşarak geçer; arka plan ve telefon sırayla onların rengine boyanır. Kapanışta altı maskot (adı ve tek kelimelik kişiliği). Olaylar: `d250`, `rev`, `kedin`, `exp`, `pay`, `sav`, `debt`, `dus`, `gun`, `rec`, `fab`, `t1`, `t2`, `t3`, `priv`, `st1`, `st2`, `eye`, `tel`, `par`, `clo`, `follow`, `tapf`, `dim`. Sahne kökü `isolation: isolate` (döngüde eski sahnenin katmanları yenisinin üstüne taşmaz). Ses `audio.py`'deki `cue_lansman`; müzik kesintisiz, sessiz geçitte `musicBoost` |
| `bildirim` (`bildirim.js`) | Sabah gelen o bildirim (hikâyeli reklam, ~22 sn): sabah 7, yurt odası (pencere, güneş, raf, karyola, komodinde çalar saat 07:00 ve telefon), pijamalı Fıstık (`fistik@pajama`). Kancada telefon yalnız parlar ve titrer (bildirimin ne olduğu görünmez); "Taksit"ten itibaren banka bildirimleri (Kulaklık taksiti 3/6 −415, Telefon faturası −350, Müzik aboneliği −60 TL) yığılır; Fıstık zıplar, terler, yüzünü kapatır, yastığa yığılır (gözler x, yıldızlar). VHS geri sarma: kötü sabah fonksiyonu geriye oynatılır (`◀◀ GERİ SAR`, tarama çizgileri). İyi sabah: aynı bildirimler gerçek Yaklaşan kartının (`assets/ui-lansman/yaklasan.png`) satırlarına uçar, "✓ Ödendi"; kullanılabilir para kartı ("✓ değişmedi", "250"de kalem halkası); Fıstık kupasından yudumlar. Olaylar: `tit`, `tak`, `fat`, `abo`, `hep`, `unu`, `faint`, `rw`, `rwe`, `w1`–`w3`, `list`, `hero`, `deg`, `d250`, `sip`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_bildirim`; müzik thriller → bant durması → lofi |
| `nar` (`nar.js`) | Yılbaşı "Nar kırmak yetmez" (reklam, ~23 sn): Higgsfield klipleri `assets/klip/nar/*.mp4` → `python3 promo/tools/klipler.py nar` → `out/klip/nar/*.webm` (1080×1920, her kare anahtar kare); `reels.json`'daki `clips` ile `<video>` katmanları her karede tam o kareye sarılır (`window.WAITS`, `renderAt` bekler; yüklemeler `window.LOADS`). `clips` yoksa çizim yer tutucular (`real1`: kapı eşiğinde ağır çekim düşen ve patlayan nar, taneler fizikle saçılıp seker; `real2`: kameraya uçan tane, ekran kırmızı; `city`: havai fişekli şehir ve pencere pervazı), köşede "TASLAK" etiketi. Kırmızı bloklar merkezden dağılır; piksel apartman girişinde kışlık Fıstık (`fistik@winter`) narını basamağa atar, paralar yanındaki cüzdana, kapı açılır (ardında merdivenin yağlı boyası). Ocak = apartman merdiveni (`stair`, 1,35 kat yakın kamera Fıstık'ı izler; mozaik basamaklar, korkuluk, su yeşili yağlı boya, aplikler, otomatik düğmeleri, kapılar, paspas ve ayakkabılar): katlarda numara yerine "1 OCAK", "10 OCAK", "20 OCAK"; "bu seferlik"ler başına zıplar (basamakta kurye poşeti, komşu Karamel'in kapıdan uzattığı kargo, basamakta kahve), her birinde cüzdandan para uçar; 20 Ocak'ta merdiven otomatiği söner (karanlıkta yalnız düğmenin turuncu ışığı), cüzdan açılır, güve uçar; "Narı kır, planı kur": ışık yanar, sanal zaman geri sarılır (`climb(vt)`), 1 Ocak katında telefon, uygulamanın gerçek kartı telefondan büyür (`assets/ui-lansman/ocak.png`, kullanılabilir para 7.750 TL, günde yaklaşık 250 TL · 31 gün, "250"de kalem halkası); eli boş, cüzdanı dolu hızla yukarı, kendi kapısı açılır; kapanışta Fıstık pervazda, takip kartı. Olaylar: `imp`, `c2`, `px`, `smash`, `ber`, `in`, `d1`, `f1`, `l2`, `f2`, `d20`, `bos`, `plan`, `tel`, `hero`, `d250`, `run`, `home`, `city`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_nar`; müzik `masal` (minör → şenlikli → majör), "bomboş"ta bant durması |
| `aile` (`aile.js`) | Aile boyu tuzağı (Sahne serisi, ~25 sn, gerçek 3 sn karar anı; ikinci sürüm: çekim dizisi). Çekimler ayrı kaplarda (`shot()`), aralarında kamçı (bulanık kayma), flaş ve yakınlaşma geçişleri: 1 market reyonu (`aisle()`), Ceviz parlayan AİLE BOYU pakete atlar (manga hız çizgileri `speedLines()`, dönen parıltı `rays()`), tepe noktasında paketi raftan kapar ve iki patisiyle başının üstünde tutar (`holdRig` 'up': value.js'teki piksel uzuvlarla kollar), alt açıdan kahraman pozu · 2–3 çapraz bölünmüş VS ekranı (yarım ton noktalı mavi/turuncu), fiyat etiketleri ve "VS" çarparak; karar anında kamera her kalp atışında bir yana, kırmızı kenar · 4 iki yazar kasa (LCD, okuma, sayaç), "UCUZ ✓" ve "+3,10 TL" damgaları · 5 Ceviz'in yüzüne dev yakınlaşma (w 2000), kırmızı ışınlar · 6 3600 px'lik uzun reyonda kayan kamera, siren ve dönen kırmızı huzme, Ceviz paketi patileriyle göğsüne bastırıp koşar (`holdRig` 'hug'), her dört paketten biri "PAHALI!", "4'te 1" ve altında koyu kaynak hapı · 7 iki dev raf etiketi, hesap makinesine çarpı, birim fiyat şeridi dışı kararır, "Etikette birim fiyat yazmak zorunlu" · 8 dedektif Ceviz büyüteci patisinde (`loupeRig`) rafı tarar; takip kartı açıkken Fıstık el sallar, dokunuşta ikisi zıplar. Olaylar: `grab`, `land`, `puff`, `whip`, `taga`, `tagb`, `vs`, `count`, `zero`, `scan1`, `sum`, `scana`, `pricea`, `plus`, `drama`, `sci`, `siren`, `quart`, `tip`, `calcx`, `dive`, `birim`, `law`, `cta`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_aile`; müzik pop → thriller → pop, karar anında ve dramda bant durması |
| `iade` (`iade.js`) | İade saati (14 günlük cayma hakkı ve iade kargosu, Sahne serisi, ~24,5 sn, gerçek 3 sn karar anı; çekim dizisi, iki referans videodan üçlü kanca ve yenilik yanılsaması). Çekimler `shot()` kaplarında; kamera `cam(e, z, fx, fy, dx, dy)` ile bir odak noktası çevresinde ölçeklenir ve kayar. 1 oda (`roomBg()`, `windowEl()`: perdeli pencere, gece katmanı ve güneş/ay; `clockEl()`; `calEl()`), pijamalı Fıstık (`fistik@pajama`) üstünde neon yeşili şişme mont (`coatRig()`: gövde, yaka, fermuar, pembe dikiş sıraları; kollar value.js'teki piksel uzuvlarla, `draw(swL, swR, wave, ph, reach)`), boynunda "1.500 TL" etiketi (`neckTag()`); mont kabarır, Fıstık irkilir (çarpı gözler, ter), saat tıklar, kırmızı nabız, kamera takvime dalar · 2 dev "İADE SÜRESİ" kartı: 14 gün tek tek yeşile döner, "14 GÜN", "SEBEP GEREKMEZ" damgası; kamera 1.500 px aşağı iner (uzun dünya, alt bölümde raf ve resim), mont kutuya uçar, kutu kapanır, "İADE" etiketi (`boxEl()`: kapalı, açık, mont taşan üç kutu sprite'ı) · 3–5 çapraz VS ekranı: SEN (Fıstık, kutu başının üstünde) / SATICI (Diken tezgâhta, tente); ortada asılı "İADE KARGOSU ? TL" etiketi (`feeTag()`); karar anında etiket her kalp atışında bir yana savrulur, kamera da; cevapta etiket satıcıya geçer ("SATICI ÖDER"), Diken'in gözleri çarpı; anlaşmalı kargo arabası (`vanEl()`) kayarak gelir ve frenler, kutu Fıstık'ın başından kasaya atlar, araba gider; "SEN: 0 TL"; tepede kaynak hapı · 6 oda ve yatak: "Sonra yaparım..." balonu (günler akarken asılı kalır), Fıstık yatağa atlar; hızlandırılmış zaman (pencerede üç gece-gündüz, saat döner, takvim 2 → 14, kutuya örümcek ağı, kutu solar, durdur-oynat pozlar); "15" kırmızı, Fıstık durdur-oynatla yataktan fırlar, "İADE" etiketi düşer, mont kutudan fırlayıp üstüne oturur, kanatlı para (`wingNote()`) pencereden uçar · 7 dolap açılır, içi iade bekleyen kutularla dolu, kutu çığı, biri Fıstık'ın başına konar, tepedeki kutu sallanıp düşer; takip kartında bol mont koluyla el sallar. Diken aynalı çizildiği için işaretli pozlar ("?", düşünce noktaları) kullanılmaz. Olaylar: `puff`, `cringe`, `tik`, `dive`, `days`, `gun`, `stamp`, `tilt`, `pack`, `label`, `whip`, `sen`, `satici`, `fee`, `kim`, `count`, `zero`, `win`, `van`, `stop`, `pick`, `away`, `ode`, `room`, `tuzak`, `flop`, `later`, `lapse`, `d15`, `peel`, `coat`, `fly`, `cta`, `open`, `spill`, `bonk`, `teeter`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_iade`; müzik pop → thriller → pop → thriller → pop, karar anında ve "15."te bant durması |
| `aktuel` (`aktuel.js`) | Aktüel tuzağı ("stoklarla sınırlı" kıtlık baskısı ve aktüel günü plansız alım, Sahne serisi, ~21,9 sn; kullanıcı isteğiyle ara soru beklemesiz: karar anı, geri sayım ve bant durması yok, cevap hemen gelir). Çekimler `shot()` kaplarında, kamera `cam(e, z, fx, fy, dx, dy)`. 1 şafakta uydurma 3 harfli market "KAP" (gerçek marka ve logo yok): kepenkte "AKTÜEL!" afişi, "09:00" levhası, kuyrukta Bilge, Pamuk, Karamel, Diken; önde sabırsız Ceviz zıplar; kepenk tıkırdar, "kuyruk"ta kamera kapıya kayar, "tuzak"ta kepenk fırlar, içeride kırmızı ışıkta "STOKLARLA SINIRLI!", kamera kapıdan içeri dalar · 2 aktüel reyonu (`aisleBg()`): palette airfryer istifi (`fryerBox()`), matkap kutuları (`drillBox()`), şişme bot (`boatEl()`); tabela zincirle tavandan iner ve sallanır; Ceviz hız çizgileriyle koşar, önden bulanık kalabalık geçer; liste eki (`listCard()`: süt, ekmek, yumurta) ve çarpılı mini airfryer; "kaptın"da zıplar, kutu dönerek patilerine uçar (`holdRig()`: value.js'teki piksel uzuvlarla 'up' kahraman pozu, 'hug' göğüste) · 3 soru: tabelanın altına "STOK: _ ADET" levhası iner, "?" zıplar · 4 cevap: gözlüklü Fıstık (`fistik@scholar`) zıplayıp matkap kutularına konar, levhaya "40" (örnek etiketi) ve "ZORUNLU" damgası, tepede kaynak hapı (3,5 sn) · 5 dev liste: üç madde işaretlenir, "airfryer" satırı gelir ve çizilir; Ceviz sepetle (`basketRig()`), airfryer sepetten fırlar, Fıstık sevinir · 6 balkon: aktüelden alınıp açılmamış bot, airfryer, matkap, kamp sandalyesi (`chairEl()`), örümcek ağı; bot söner, Ceviz utanır; kapanış sorusu ve takip kartı. Karakter yüzleri 1536'nın üstünde, tabela altyazının (590–694) altında kalacak biçimde kadraj. Olaylar: `rattle`, `kuyruk`, `tuzak`, `dive`, `in`, `sign`, `run`, `list`, `yok`, `grab`, `q`, `drop`, `qmark`, `ans`, `kac`, `write`, `zor`, `rule`, `chk`, `listw`, `strike`, `back`, `cta`, `pff`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_aktuel`; müzik thriller → pop → thriller (soru) → pop, bant durması yok |
| `gofret` (`gofret.js`) | Gofret tuzağı ("3 al 2 öde" gibi çoklu alım kampanyası: tanesi ucuzlar ama sepet büyür, evdeki stok tüketimi hızlandırabilir; kullanıcı isteğiyle tartışma açan ama savunulabilir kanca "Bu kampanya indirim değil", karşı görüş videonun içinde sorulup cevaplanır; Sahne serisi, ~22,8 sn; ara soru beklemesiz). Çekimler `shot()` kaplarında, kamera `cam(e, z, fx, fy, dx, dy)`, geçişler `whip()` (kamçı: kayma ve bulanıklık). Dört dünya: A reyon (`aisleBg()`; kampanya yıldızı `starSign()`, "3 AL / 2 ÖDE" sözcükleri ayrı canlanır; tepeleme tel sepet `binEl()`), B marketin önü (`storefront()`: "MARKET" tabelası, otomatik kapı; cephe ayrı katmanda, çıkışta kartlar açılınca bulanıklaşır), C yurt odası (`roomBg()`: pencerede gök, haftalık takvim `CAL`, masa, lamba), D VS (iki çapraz panel). 1 kanca: gofrete uzanan Bilge, Pamuk, Karamel, Diken "kızacak"ta kameraya döner, beyaz konturlu piksel öfke işaretleri (`ANGRYP`); "ama"da kamera yıldıza itilir, "değil"de kırmızı çarpı, yıldıza dalış · 2 tuzak: Ceviz markete yürür, düşünce balonunda 1 gofret 10 TL (`thinkEl()`); reyonda yıldızın sözcükleri seslendirmeyle parlar, "gördün"de altı gofret kucağına uçar (`armfulRig()`: piksel kollar, patiler alt sırayı kavrar); kapıdan kucak dolusu çıkar, fiş "6 GOFRET 40 TL" (`receiptEl()`, örnek etiketi) ve plan balonu · 3 soru: odada gofretler masaya düşer, takvimde her güne bir gofret, "?" (bekleme yok) · 4 cevap: yeşil onay, "1 HAFTA" ayracı; hızlandırılmış zaman (pencerede iki gün, gofretler yenir, ambalajlar birikir), takvimdeki gofretler ilk iki güne kayar, ayraç "2 GÜN"; tepede kaynak hapı (3,6 sn) · 5 kural: Ceviz tek gofreti başının üstünde tutar (`upRig()`), yıldız ayartır, "değil"de söner ve sarkar, gözlüklü Fıstık sevinir · 6 VS: gofret yığınının arkasında Karamel (stok yapan), tek gofretli Ceviz (tek alan); kapanış sorusu ve takip kartı. Yüzler 1450'nin üstünde; yıldız, tabela ve takvim altyazının (590–694) altında kalacak biçimde kadraj (reyonda ve dükkânda kamera odağı yıldızın ve tabelanın tepesinde, yakınlaşma onları yukarı itmez). Olaylar: `angry`, `push`, `indirim`, `degil`, `dive`, `in`, `think`, `door`, `see`, `uc`, `al`, `iki`, `ode`, `gor`, `out`, `fis`, `cik`, `q`, `plan`, `qmark`, `ans`, `evet`, `hafta`, `lapse`, `gun`, `biter`, `rule`, `one`, `kamp`, `sana`, `deg2`, `cta`, `stok`, `tek`, `follow`, `tapf`, `dim`. Ses `audio.py`'deki `cue_gofret`; müzik thriller → pop → thriller (soru) → pop, bant durması yok |

### Takip kartı ve İNDİR kartı (`indir.js`)
`takipKarti`: `sihir.js` ve `bilet.js`'teki takip kartının paylaşılan hali (CLAUDE.md: her reelsin son satırı ortak takip satırı ve takip kartı). `const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF, paw })`, `s.update` içinde `fc.update(lt)`. Profil simgesi, "cep_defteri", "Her hafta bir para tuzağı", mavi "Takip et" (pati basar → "Takip ediliyor"); `link: true` (varsayılan) kartın altına "Uygulama: link profilde · Android · ücretsiz" hapını ekler (seslendirmede söylenmez). Sesleri `audio.py`'deki `takip_sfx(T, o)` (`follow`, `tapf`). İlk kullananlar: `taksit`, `mahkeme`.

`indirKarti`: isteğe bağlı, varsayılan değil; son satır takip satırı olduğu için şu an hiçbir reelste kullanılmıyor. Aynı kart ölçüsünde uygulama simgesi, "Cep Defteri", "Maskotlu bütçe · Android · Ücretsiz", yeşil "Yükle" (pati basar → "Yükleniyor…" çubuğu → "Aç"), altında "Link profilde" hapı. Ortak seslendirmesi `assets/voice/ortak/indir.mp3` ("Cep Defteri Play Store'da, ücretsiz. Link profilde!"; kelime zamanları `assets/voice/ortak/words.json`), sesleri `indir_sfx(T, o)`.

Müzik türlerine `pop` (104 BPM, marimba, el çırpma) eklendi. Sıradaki konu fikirleri ve doğrulama notları:
`brand/icerik-fikirleri.md`.

### Ekranlar
`assets/ui2/` uygulamanın güncel hâlidir: uygulamayı çalıştırıp `node promo/tools/capture.mjs` ile yenilenir. Lansman reklamının ekranları `assets/ui-lansman/`: `node promo/tools/capture-lansman.mjs` (`yaklasan` modu: Özet'teki Yaklaşan kartı, `bildirim` reklamı için; `ocak` modu: 1 Ocak 2027 Özet ekranı, `nar` reklamı için, kullanılabilir para tam 7.750 TL olacak şekilde banka açılışı kaydırılır) (tarih ve örnek veri betikte sabit; kullanılabilir para tam 6.000 TL olsun diye banka açılış bakiyesi 1.965 TL düşürülür).
`assets/ui/` eski arayüzden kalmıştır (önceki reelslerde kullanılıyor).

### Organik (reklam gibi durmayan) reelsler
Reels düzeyinde `boxes` (Instagram yazı kutusu: `[başla, bitir, html, y]`), `captions` (otomatik altyazı),
`handheld` (elde çekim titremesi), `babble` (Fıstık altyazıyla konuşur), `musicGain`, `noMusicVariant`
(trend ses eklemek için `<ad>-muziksiz.wav`; mp4'e `ffmpeg -map` ile eklenir). Açıklama metinleri ve hook
testleri: `brand/reels-metinleri.md`.

Seçenekler:
- `poster`: girişler ilk karede tamamlanmış olur. Videonun ilk sahnesinde kullanılır, çünkü ilk kare kapak olur.
- `skip`: sahneye bu kadar saniye ileriden başlanır (baştaki boşluğu keser).
- `flash`: açılışta beyaz flaş ve patlama sesi.

Kısa reels için 10–12 sn önerilir: kanca + hikâye (`*Story`), uygulama ekranı (`app`), `outro`.
Hikâye sahneleri `stories.js`, sesleri `audio.py` içindeki `cue_<sahne>` fonksiyonlarındadır.

Reels düzeyinde `"music": { "gaps": [[a, b]], "lowpass": [[a, b]] }`: müzik a–b arasında bant gibi durur
ya da boğuklaşır (komik dönüşlerde efektlere yer açmak için).

Uygulama ekranları `assets/ui/` altındadır (örnek veri modundan çekildi). Maskot pozları `assets/sprites.json` içindedir (uygulamanın kendi çiziminden üretildi). Pamuk'un yılbaşı pozları (`pamuk@noel`: uygulamanın çizicisi, kırmızı atkı ve sol kulağa sarkan ponponlu Noel Baba şapkası) `node promo/tools/sprites-noel.mjs` ile yeniden üretilir.

## Seslendirme (ElevenLabs)

Reels'e `"voice": [[başlangıç_sn, "metin"], ...]` eklenir (isteğe bağlı `"voiceSettings"`). Sonra:

```bash
export ELEVENLABS_API_KEY=...          # ortam ayarlarından; sohbete yazma
python3 promo/voice.py voices          # sesleri listele, birini seç
export ELEVENLABS_VOICE_ID=...         # seçtiğin sesin id'si
python3 promo/voice.py dry sepet-3-hesap    # API'ye gitmeden metin ve kredi tahmini
python3 promo/voice.py make sepet-3-hesap   # seslendirmeyi üretir (önbellekli)
promo/make.sh sepet-3-hesap            # ses karışımı + video: konuşurken müzik kısılır, altyazı kelime zamanlı
```

- Üretilen ses `out/<ad>-voice.wav`, altyazı zamanları `out/<ad>.captions.json` olarak yazılır; `audio.py` ve render bunları kendiliğinden bulur.
- Aynı metin + ses + model bir kez üretilir (`out/voice-cache`); yeniden çalıştırmak kredi harcamaz.
- **Marka sesi:** tarif `brand/marka-sesi.md` dosyasında. Yeni reelslerde `"voiceTempo": 1.2` ve `"voiceFilter": "brand"` kullan; `voice.py` marka EQ'sunu uygular.
- Yeni satırları `python3 promo/voice_check.py assets/voice/<reels>/*.mp3` ile ölç: ses rengi önceki reelslere ≤ 5,5 dB uzaksa UYGUN.
- Altyazı kelime zamanları: `voice.py place` hece sayısından tahmin eder (0,4 sn'ye kadar şaşabilir). Satırların klasöründe
  `words.json` varsa (`{"k1.mp3": [kelime başlangıçları, ham mp3 saniyesi], ...}`, ör. ElevenLabs Scribe dökümünden) ölçülmüş
  zamanlar kullanılır; kelime sayısı altyazı metniyle tutmazsa tahmine döner. Örnek: `assets/voice/katil/words.json`.
- Sayıları yazıyla yaz ("iki bin dört yüz lira"): okunuşu daha güvenilir olur.
- Yapay ses kullanıyorsan Instagram'da "Yapay zekâ bilgisi" etiketini aç. Ücretsiz planın sesi ticari kullanıma uygun değildir; yayın için ücretli plan gerekir.
- Bu hat API'ye karşı henüz denenmedi (anahtar ve ağ izni olmadan); karışım ve altyazı tarafı sahte ses dosyasıyla sınandı.
