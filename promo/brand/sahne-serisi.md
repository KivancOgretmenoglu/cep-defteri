# Sahne serisi: senaryolar

Kalıp: gerçek hayattan bir para ikilemi, bir film türünün sahnesinde anlatılır. Ortada 3 saniyelik bir karar anı, sonda yorumda cevaplanacak bir soru var. Oyun yok.

## Hepsinde ortak
- Ses: marka sesi tarifi (Buğra, `eleven_v4` + satır başında ton etiketi, satır başına tek üretim, `voice_check.py`). reels.json'da `"voiceTempo": 1.2`, `"voiceFilter": "brand"`.
- Kanca en fazla 5 kelime ve 0. karede hazır. Kart başına en fazla 12 kelime.
- Yazılar üst %14'e ve alt %20'ye girmez. Görüntü ise tüm kareyi doldurur: siyah sinema bandı yok; gök, duvar ve zemin bu bantların altında da sürer, karakterler büyük çekilir (Ayın katili'nden itibaren).
- Karar anı gerçekten 3 saniye: müzik ve altyazı susar, kalp atışı ve bip sesleri duyulur. Kutu: "… mı, … mı? Yoruma yaz". Yalnız izleyici cevaplayabiliyorsa: kendi seçimi ya da ekrandaki seçeneklerden biri; bilmediği bir rakamı tahmin ettirmez (Abonelik vampirleri'nde yok).
- Videoda kapanış sorusu, ardından ortak takip satırı (`assets/voice/ortak/takip.mp3`) ve takip kartı (Abonelik vampirleri'nden itibaren). "Arkadaşına gönder" ve "Kaydet" açıklamada.
- Son kare ilk kareye bağlanır (döngü).
- Çizimde fizik tutarlı: kol ve pati gövdeden çıkar; karakter bir şeye uzanacaksa önce ona yaklaşır (gövdeden kopuk uzayan kol yok). Tuttuğu nesneyi patileriyle kavrar. Başka karakterden alınan aksesuar (şapka vb.) yeni karakterin kafasına göre yeniden çizilir. Pipetle içilen şeyde pipetin ucu içeriğin içindedir (Abonelik vampirleri'nden itibaren).
- TL tutarları örnektir. Araştırma bilgileri kaynaklıdır ve kaynak satırı ekranda görünür.

---

## 1. Para Mahkemesi: Hesap davası
**Durum:** sırada · **Tür:** mahkeme draması (dizi) · **Süre:** ~26 sn · **Oyuncular:** Hâkim Karamel, davacı Ceviz, davalı Diken, bilirkişi Bilge

**Kanca (0. kare):** Tokmak havada, masada delil poşetinde bir fiş. Kutu: **"Çorba içtin, 600 TL öde"**

**Akış**
- 0–2 sn: Tokmak iner, salonun ışıkları yanar. Fişin yakın planı: TOPLAM 1.200 TL.
- 2–6 sn: Ceviz'in önünde çorba (200 TL), Diken'in önünde biftek ve tatlı (1.000 TL). Diken jüriye döner: "Eşit bölelim, hesap karışmasın." Fişin üstüne "KİŞİ BAŞI 600" damgası.
- 6–8 sn: Hâkim jüriye, yani kameraya döner.
- 8–11 sn: Karar anı, 3 sn sayım. Kutu: "E mi, K mı? Yoruma yaz" (E: eşit, K: kim ne yediyse).
- 11–17 sn: Bilirkişi Bilge kürsüde. Arkasındaki panoda iki masa: ayrı ödeyen masada az tabak, eşit bölen masada çok tabak. Kutu: "Hesap eşit bölünecekse herkes daha çok sipariş veriyor" + "Kaynak: Gneezy ve ark. 2004".
- 17–21 sn: Ders. Ceviz'in telefonunda Cep Defteri, "Hesabı bölüş": Ceviz 200, Diken 1.000.
- 21–25 sn: Kapanış sorusu.
- 25–26 sn: Tokmak yeniden havaya kalkar (döngü).

**Seslendirme**
1. `[energetic]` Para Mahkemesi. Bugün jüri sensin.
2. `[curious]` Ceviz çorba içti: 200 lira. Diken biftek ve tatlı: 1.000 lira.
3. `[dramatic]` Diken diyor ki: "Eşit bölelim." Yani kişi başı 600.
4. `[curious]` Karar senin: eşit mi, kim ne yediyse mi?
5. `[excited]` Bilirkişi raporu: gerçek bir restoranda denendi. Hesabın eşit bölüneceğini bilen masalar daha çok sipariş verdi.
6. `[dramatic]` Yani eşit bölünce herkes biraz Diken oluyor.
7. `[playful]` Siz nasıl bölüyorsunuz: eşit mi, Alman usulü mü? Jürinin kararı yorumlarda.

**Kapanış kutusu:** "Eşit mi, kim ne yediyse mi?" · alt satır: "Cep Defteri'nde hesabı bölüş"
**Uygulamayla bağı:** "Hesabı bölüş": hesabı sen ödersin, arkadaşının payı alacak olarak yazılır.
**Dizi:** Sonraki bölüm "Jüri kararını verdi: %… EŞİT" ile açılır. Sıradaki davalar:
- Fatura davası: ev arkadaşı klimayı hiç kapatmıyor. Eşit mi, kullanıma göre mi?
- Borç davası: 3 ay önce verilen 500 TL ve ardından gelen konser story'si. İstemeli mi? (borç/alacak defteri; Bankrate 2021: ailesine ya da arkadaşına maddi yardım edenlerin %44'ü kötü bir sonuç yaşamış, en sık sonuç parayı kaybetmek)

**Açıklamanın ilk satırı:** Hesap eşit mi bölünmeli, herkes kendi yediğini mi ödemeli? ⚖️
**Yayından önce doğrula:** Popüler özetlerdeki sipariş tutarları (kendi ödeyen 37, eşit bölen 51, bedava 82 şekel) makaledekiyle aynı mı. Kaynak: Gneezy, Haruvy ve Yafe (2004), *The Economic Journal*.

---

## 2. Ayın katili
**Durum:** üretildi (`out/ayin-katili.mp4`, 29,05 sn) · **Tür:** kara film / polisiye · **Oyuncular:** Dedektif Bilge (fötr şapka, trençkot, CEP DEFTERİ defteri), şüpheliler (kahve, yemek siparişi, taksi, abonelik), kapüşonlu "BU SEFERLİK", Ceviz

**Kanca (0. kare):** Yağmur, sokak lambası, yerde tebeşirle çizilmiş cüzdan silueti, duvarda "18" takvim yaprağı, "OLAY YERİ" şeridinin arkasında ağlayan Ceviz. Kutu: **"Harçlığını kim öldürdü?"**

**Akış (videodaki zamanlar)**
- 0–3,2 sn: Olay yeri. Şimşek "Ayın 18'i"de (0,42) ve "ölü"de (2,4); 1,2'de trençkotlu Dedektif Bilge gelir, tebeşir çizimin yanında durur (delilin üstüne basmaz) ve sol kolundaki büyüteçle bakar.
- 3,2–7,4 sn: Sıra odası, boy çizgili duvar. Kamera sırayı yakından tarar; her şüpheli adı söylenirken girer: 1 Kahve (4,1), 2 Yemek siparişi (4,74), 3 Taksi (5,82), 4 Abonelik (6,56).
- 7,4–10,7 sn: Geniş plan; "Ben sadece 90 liraydım" denince dördünün de baloncuğu çıkar: "Sadece 90 TL!" (8,65).
- 10,7–12,2 sn: Bilge kameraya döner: "Sence katil kim?"; kalp atışı başlar.
- 12,2–15,2 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar, spot sırayla dört şüpheliyi gezer, bip ve kalp atışı. Çağrı: "Katil kaç numara? Yoruma yaz".
- 15,3 sn: Işıklar söner: "Hiçbiri."
- 16,8–18,05 sn: Şimşek "Bu seferlik"te; sıranın sonunda kırmızı spotta kapüşonlu **BU SEFERLİK**, kartları: doğum günü, konser, bayram, "indirim vardı".
- 18,05–22,35 sn: Dedektifin panosu: polaroit, kartlar, "Tahmin mi, gerçek mi?" grafiği. "Sıradan harcamayı"da tahmin = gerçek (✓), "istisnaları"nda gerçek tahminin üstüne çıkar, "eksik"te **EKSİK!** damgası. Kaynak: Sussman ve Alter 2012.
- 22,35–25,5 sn: Cep Defteri, Planlar: pençe "istisna değildir"de "+ Plan ekle"ye basar, liste uzar: "Bu seferlikler · Ödeme · Her ay · 500 TL".
- 25,5–28,55 sn: Kapanış sorusu; sokakta dedektif CEP DEFTERİ'ni iki koluyla önünde tutar, 26,75'te karanlık kapı aralığında gözler belirir.
- 28,55–29,05 sn: Yeniden olay yeri ve kanca kutusu (döngü: ilk kareyle aynı).

**Seslendirme (videodaki hali; altı satır ilk denemede marka sesine uydu, 3,0–4,8 dB)**
1. `[dramatic]` Ayın on sekizi. Ceviz'in harçlığı ölü bulundu.
2. `[curious]` Şüpheliler: kahve, yemek siparişi, taksi ve abonelik.
3. `[energetic]` Hepsi aynı şeyi söylüyor: "Ben sadece doksan liraydım!"
4. Sence... katil kim? (iki v4 denemesi uymadı, 5,97 ve 6,67 dB; tarif gereği etiketsiz `eleven_multilingual_v2`, 5,44 dB)
5. Hiçbiri! Katil... "Bu seferlik." (iki v4 denemesi uymadı, 7,25 ve 7,43 dB; etiketsiz `eleven_multilingual_v2`, 5,14 dB)
6. `[excited]` Bir araştırmaya göre sıradan harcamayı doğru tahmin ediyoruz, istisnaları eksik.
7. `[dramatic]` Her ay bir istisna varsa, istisna değildir.
8. `[playful]` Senin bu ayki bu seferliğin neydi? Yoruma yaz!

Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/katil/words.json`, döküm metinle birebir aynı çıktı); olaylar ve altyazılar bu zamanlara oturur.

**Kapanış kutusu:** "Senin bu ayki 'bu seferlik'in neydi?" (seslendirmeyle aynı) · çip: "Yoruma yaz: ne, kaç TL?" · son 1,5 sn: "Bu seferlikleri Cep Defteri'ne önceden yaz · @cep_defteri"
**Uygulamayla bağı:** Planlar ekranı; bu seferlikler her ay için önceden planlı kalem olarak yazılır. Makalenin önerdiği çözüm de bu: istisnaları tek tek değil, bir küme olarak görmek.
**Açıklamanın ilk satırı:** Harçlığın ayın 18'inde bitiyorsa katil büyük ihtimalle bu 🕵️
**Yayından önce doğrula:** Makaledeki "istisnai harcama" tanımı ve 7 çalışmanın özeti. Kaynak: Sussman ve Alter (2012), *Journal of Consumer Research*.

---

## 3. Aynadaki sen
**Durum:** üretildi (`out/aynadaki-sen.mp4`, 26,2 sn) · **Tür:** bilim kurgu / dram · **Oyuncular:** Ceviz (arkadan) ve aynadaki 60 yaşındaki Ceviz (gri tüyler, altın çerçeveli gözlük, beyaz kaşlar)

**Kanca (0. kare):** Karanlık banyo, aynada cızırdayan yaşlı bir yüz. Kutu: **"60 yaşındaki sen konuşuyor"**

**Akış (videodaki zamanlar)**
- 0–0,85 sn: Karanlık banyo, aynada yaşlı Ceviz'in yüzü cızırdar.
- 0,85 sn: Işık yanar, aynada genç Ceviz. Aynanın köşesinde "CEP DEFTERİ'NE YAZ!" notu (banyo planlarında hep görünür).
- 1,25–2,6 sn: Telefonun kilit ekranı: "BANKA · Harçlık yattı +1.000 TL". "Bin lira"da tutar büyür, paralar saçılır.
- 2,6–3,45 sn: Ceviz sevinçle zıplar, yansıması da.
- 3,0–5,34 sn: "Ayna titredi": lamba göz kırpar, yansıma donar. Saat tıkırtısı hızlanır, yansıma yaşlanır.
- 5,34 sn: Yaşlı Ceviz tam belirir (vuruş, derin çan). Ceviz "!" ile sıçrar.
- 6,52–7,85 sn: Yakın plan: "Bunun kaçı bana?" (seste hafif ayna yankısı).
- 7,85–9,75 sn: Tezgâhta ŞİMDİ ve SONRA kavanozları. Pençe 1.000 TL'lik desteyle aralarından yükselir; yaşlı Ceviz'in elinde kum saati.
- 9,75–12,75 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar, kum akar, kalp atışı ve bip. Pençe bir ŞİMDİ'ye, bir SONRA'ya eğilir. Çağrı: "Kaçını ayırırsın? Yoruma yaz".
- 12,9–17,3 sn: Ayna panoya döner: "kendi yüzü" ve "yaşlı yüzü". Paralar iki "emeklilik" kavanozuna düşer, yaşlınınki daha çok dolar. Kaynak: Hershfield ve ark. 2011 (Stanford).
- 17,3–19,0 sn: "Gelecekteki sen bir yabancı değil": Ceviz ve yaşlı Ceviz aynı anda el sallar.
- 19,0–19,98 sn: Bir 200'lük SONRA kavanozuna düşer.
- 19,98 sn: "Sensin.": aynadaki yüzün yarısı genç, yarısı yaşlı.
- 20,62–23,2 sn: Cep Defteri, Yatırım → Birikim hedefleri: "+ Hedef", "Gelecekteki ben" 200 / 2.000 TL (%10).
- 22,35–25,62 sn: Kapanış sorusu; banyoda iki Ceviz el sallar.
- 25,62–26,2 sn: Işık söner, aynada yaşlı yüz yeniden cızırdar (döngü: ilk kareyle aynı).

**Seslendirme (videodaki hali; yedi satır da ilk denemede marka sesine uydu)**
1. `[dramatic]` Gece yarısı. Harçlık yattı: bin lira.
2. `[curious]` Ayna titredi ve altmış yaşındaki Ceviz tek bir soru sordu.
3. `[dramatic]` "Bunun kaçı bana?" (videoda hafif ayna yankısıyla)
4. `[curious]` Sen olsan kaçını ayırırdın?
5. `[excited]` Bir deneyde, yaşlandırılmış yüzünü görenler emeklilik için daha çok para ayırdı.
6. `[dramatic]` Çünkü gelecekteki sen bir yabancı değil. Sensin.
7. `[playful]` Bin liranın kaçını gelecekteki sana ayırırsın? Yoruma yaz!

**Kapanış kutusu:** "1.000 TL'nin kaçını gelecekteki sana ayırırsın?" (seslendirmeyle aynı) · çip: "Yoruma yaz: kaç TL?" · son 1,5 sn: "Cep Defteri'nde ona hedef aç · @cep_defteri"
**Uygulamayla bağı:** Yatırım ekranındaki "Birikim hedefleri". Hedef bir yatırım hesabına bağlanır, çubuk net katkıyı gösterir.
**Açıklamanın ilk satırı:** 60 yaşındaki sen bu harçlığın kaçını isterdi? 🪞
**Doğrulama sonucu:** "2 kat" kullanılmadı. 172 $ / 80 $ farkı ilk deneyden (sanal gerçeklik, üniversite öğrencileri) geliyor ve DOL CLEAR incelemesine göre istatistiksel olarak anlamlı değil. Anlamlı fark, 18–35 yaş arası yetişkinlerle yapılan deneyde: yaşlandırılmış yüzünü görenler varsayımsal gelirlerinin daha büyük bir kısmını emekliliğe ayırdı. Videoda ve panoda bu yüzden yalnız "daha çok" deniyor; panodaki kavanoz seviyeleri temsilî. Kaynak: Hershfield ve ark. (2011), *Journal of Marketing Research*.

---

## 4. Gece 02.00: Sepet bombası
**Durum:** üretildi (`out/sepet-bombasi.mp4`, 27,7 sn) · **Tür:** gerilim / bomba imhası · **Oyuncu:** Ceviz

**Kanca (0. kare):** Karanlık oda, Ceviz'in yüzü telefon ışığında; ekranda kırmızı sayaç. Kutu: **"Bu sayaç sana yalan söylüyor"**

**Akış (videodaki zamanlar)**
- 0–1,2 sn: Sayacın yakın planı ("FLAŞ İNDİRİM BİTİYOR!", 00:12'den saniye saniye akıyor).
- 1,2–2,35 sn: Oda: Ceviz yatakta, yüzü telefon ışığında; komodinde dijital saat 02:00; battaniyenin üstünde "CEP DEFTERİ" defteri (oda planlarında hep görünür).
- 2,35–5,6 sn: Telefon ekranı: kulaklık, "Son 2 ürün!", "37 kişi bakıyor". Ekran açılır açılmaz eski fiyat 4.999 TL çizili durur, yanında 1.499 TL parlar, "%70" rozeti hemen patlar (1.499 indirimli fiyat olarak okunsun diye); "Yüzde yetmiş" denince rozet bir kez daha büyür.
- 5,6–6,75 sn: "Ama süre bitiyor": sayacın yakın planı.
- 6,75–7,45 sn: Ceviz'in yakın planı: terliyor, kalp atışı başlıyor.
- 7,45–8,2 sn: Pençe "SATIN AL" düğmesinin yanına gelir.
- 8,2–11,2 sn: Karar anı, sayacın son 3 saniyesi (gerçek 3 sn). Müzik ve altyazı susar; bip, kalp atışı. Çağrı: "AL mı, BIRAK mı? Yoruma yaz". Pençe kararsız gidip gelir.
- 11,2 sn: 00:00, "SÜRE DOLDU", her şey griye döner. Ceviz almadı.
- 11,7–13,3 sn: Ceviz sayfayı aşağı çekip yeniler; yükleniyor.
- 13,3 sn: Sayaç 10:00'dan yeniden başlar, indirim hâlâ orada (beyaz flaş, sert vuruş).
- 14,3–15,1 sn: Ceviz şaşkın ("?").
- 15,1–21,1 sn: Lamba yanar; pano: 11.000 site tarandı → 361 sitede geri sayım sayacı → 140 sitede sayaç aldatıcıydı + "BİTMEDİ!" damgası + "Kaynak: Mathur ve ark. 2019 (Princeton)".
- 21,1–22,6 sn: Cep Defteri: "Elektronik · bu ay kalan 300 TL"; kulaklık satırı ve "BÜTÇEYİ 1.199 TL AŞAR".
- 22,6–23,7 sn: Ceviz telefonu komodine bırakır, lambayı söndürür, uyur.
- 23,7–27,15 sn: Kapanış sorusu; 26,4'te komodindeki telefon titreyip parlar, Ceviz döner bakar.
- 27,15–27,7 sn: Sayacın yakın planı ve kanca kutusu (döngü: ilk kareyle aynı).

**Seslendirme (videodaki hali)**
1. `[dramatic]` Gece iki. Sepette 1.499 liralık bir kulaklık.
2. `[energetic]` Yüzde yetmiş indirim! Ama süre bitiyor.
3. Alır mısın... bırakır mısın? (iki v4 denemesi marka sesine uymadı; tarif gereği etiketsiz `eleven_multilingual_v2`)
4. `[dramatic]` Sayfayı yenileyince... sayaç baştan başladı.
5. `[excited]` Araştırmacılar 11 bin alışveriş sitesini taradı. Bazı sayaçlar, süre bitince de devam ediyordu.
6. `[dramatic]` Sayaç değil, bütçen karar versin.
7. `[playful]` Geri sayıma kanıp aldığın en gereksiz şey ne? Yoruma yaz.

**Kapanış kutusu:** "Geri sayıma kanıp aldığın en gereksiz şey ne?" (seslendirmeyle aynı) · çip: "Yoruma yaz: ürünü ve fiyatını" · son 1,7 sn: "Almadan önce Cep Defteri'ne bak · @cep_defteri"
**Açıklamanın ilk satırı:** O geri sayım sayacı gerçekten bitiyor mu? ⏳
**Not:** "Sayfa yenilenince baştan başlıyordu" bilgisi makaleden değil, Nextgov haberinden. Panoda makalede örneği olan "süre bitince de sürüyordu" ifadesi kullanılır.

---

## 5. Çanta
**Durum:** sırada · **Tür:** kara film / teklif · **Süre:** ~24 sn · **Oyuncular:** Ceviz ve gölgedeki teklifçi (yüzü görünmez)

**Kanca (0. kare):** Yeraltı otoparkı, tek lamba, kaputun üstünde açılan siyah çanta. Kutu: **"5.000 TL al, Instagram'ı bırak"**

**Akış**
- 0–3 sn: Çanta açılır, içinde 5.000 TL. Gölgeden bir el uzanır, telefonu ister.
- 3–6 sn: Şart kartı: "1 ay Instagram yok". Ceviz'in telefonuna bildirimler yağıyor.
- 6–9 sn: Karar anı, 3 sn sayım. Kutu: "AL mı, BIRAK mı? Yoruma yaz".
- 9–15 sn: Pano. Kutu: "Facebook'u 4 hafta kapatanlar biraz daha mutlu çıktı" + "Kaynak: Allcott ve ark. 2020". Altında: "Sonra da daha az kullandılar".
- 15–19 sn: İkinci şaşırtıcı bilgi: "Bıraktıktan sonra ona biçtikleri değer düştü."
- 19–23 sn: Kapanış sorusu.
- 23–24 sn: Çanta kapanır, lamba titrer (döngü).

**Seslendirme**
1. `[dramatic]` Gece, otopark. Çanta açıldı: 5.000 lira.
2. `[curious]` Şart tek: bir ay boyunca Instagram yok.
3. `[curious]` Alır mısın?
4. `[excited]` ABD'de bir deneyde insanlara Facebook'u 4 hafta kapatmaları için para verildi. Kapatanlar biraz daha mutlu çıktı.
5. `[dramatic]` Ve deney bitince Facebook'a biçtikleri değer düştü.
6. `[playful]` Sen kaç liraya 1 ay Instagram'ı bırakırdın? Yoruma yaz.

**Kapanış kutusu:** "Kaç TL'ye 1 ay bırakırdın?" · alt satır: "Neye değer verdiğini Cep Defteri'nde gör"
**Uygulamayla bağı:** Zayıf. "Bir şeyin değerini bırakınca anlarsın" fikri aboneliklere bağlanabilir.
**Açıklamanın ilk satırı:** Kaç TL'ye 1 ay Instagram'ı bırakırsın? 💼
**Yayından önce doğrula:** Deneydeki fiyat dağılımı. Yalnız "katılımcıların %61'i 102 doların altında fiyat söyledi" doğrulandı; ortanca fiyat kullanılmayacak. Kaynak: Allcott, Braghieri, Eichmeyer ve Gentzkow (2020), *American Economic Review*.

---

## 6. Sınav salonu
**Durum:** sırada · **Tür:** sınav gerilimi / bulmaca · **Süre:** ~23 sn · **Oyuncular:** Ceviz, Diken, gözetmen Bilge

**Kanca (0. kare):** Amfi, duvar saati, tahtada soru. Kutu: **"Bunu 3 saniyede çöz"**

**Akış**
- 0–2 sn: Gözetmen kâğıtları dağıtır, floresan vızıltısı.
- 2–7 sn: Tahta: "Etikette %25 indirim. Kasada %25 daha. Toplam indirim?"
- 7–10 sn: Karar anı, 3 sn sayım (duvar saati). Kutu: "Cevabını yoruma yaz".
- 10–12 sn: Ceviz emin, "%50" yazıp kâğıdı kaldırır. Bilge kırmızı kalemle çizer.
- 12–16 sn: Çözüm: 1.000 TL → 750 TL → 562,50 TL. Toplam indirim %43,75.
- 16–20 sn: Pano. Kutu: "İnsanlar yüzdeleri topluyor; çift indirim daha çok satıyor" + "Kaynak: Chen ve Rao 2007".
- 20–22 sn: Kapanış sorusu.
- 22–23 sn: Zil (döngü).

**Seslendirme**
1. `[energetic]` Tek soru, 3 saniye.
2. `[curious]` Etikette yüzde 25 indirim, kasada yüzde 25 daha. Toplam indirim yüzde kaç?
3. `[dramatic]` Ceviz yüzde 50 yazdı. Yanlış.
4. `[excited]` Önce 1.000 lira 750 olur, sonra 562,50. Yani indirim yüzde 43,75.
5. `[excited]` Araştırmalara göre insanlar art arda gelen yüzdeleri topluyor. Mağazalar da çift indirimle daha çok satıyor.
6. `[playful]` İlk aklına gelen neydi? Dürüst ol, yoruma yaz.

**Kapanış kutusu:** "İlk cevabın neydi?" · alt satır: "Cep Defteri kasadaki tutarı yazar"
**Uygulamayla bağı:** Kasada ödenen gerçek tutar kaydedilir.
**Açıklamanın ilk satırı:** %25 + %25 indirim = %50 mi? 🧮 (sabit yorum: "Bonus: %50 + %20 = ?")
**Yayından önce doğrula:** Chen ve Rao'nun mağaza denemesinin ayrıntısı (hangi ürün, ne kadar fark). Kaynak: Chen ve Rao (2007), *Journal of Consumer Research*.

---

## 7. Abonelik vampirleri
**Durum:** üretildi (`out/abonelik-vampirleri.mp4`, 32,5 sn) · **Tür:** korku · **Oyuncular:** Ceviz (gece şapkasıyla uyuyor; bu sahnede aynalı, kuyruğu solda, boş yanı lambaya bakar), minik vampirler (müzik, dizi, oyun, bulut; gövdeleri uygulama simgesi), solgun "deneme üyeliği"

**Kanca (0. kare):** Gece, ay ışığında cam kumbara; sırtında karanlık bir siluet pipetle içiyor, iki kırmızı göz parlıyor. Kutu: **"Kumbaranı geceleri kim emiyor?"**

**Akış (videodaki zamanlar)**
- 0–0,72 sn: Kumbaranın yakın planı: siluet pipetle içer; pipet yarıktan paraların içine iner, paralar camın içinden görünür.
- 0,72–2,12 sn: Oda: Ceviz gece şapkasıyla uyuyor (z'ler), duvar saati 03.00, battaniyenin üstünde CEP DEFTERİ defteri (oda planlarında hep görünür).
- 2,12–3,45 sn: Kumbaraya yaklaşma; "boşalıyor"da uzun bir yudum, para seviyesi iner.
- 3,45 sn: Stanttaki telefon kendiliğinden yanar (03:00); siluet ışıktan kaçıp kumbaranın arkasına saklanır.
- 3,98–7,5 sn: Telefon ekranı: dört uygulama simgesi "vampirler"de göz ve diş açar; adı söylenen kanat çırpıp kameraya doğru uçar: Müzik (5,48), Dizi (6,05), Oyun (6,67), Bulut (7,15).
- 7,5–8,6 sn: Dördü kumbaranın başında; pipetler yarıktan geçip para yığınına dalar (uçları seviyeyle birlikte iner), para kırıntıları yığından ağızlarına akar; 7,85'te etiketler: 100 / 250 / 150 / 50 TL, kumbaranın etiketi "AYDA 550 TL".
- 8,6–11,6 sn: "En sinsisi"nde ay ışığı ve telefon titrer; telefonda örümcek ağlı eski bir bildirim (9,75): "Deneme süren bitti · Aboneliğin başladı: ayda 150 TL · 3 ay önce". "Unuttuğun"da (10,34) arkasından solgun vampir tırmanır; göğsünde "ÜCRETSİZ"i çizili "DENEME" kuşağı.
- 11,6–13,6 sn: Beşi birden kumbarada (solgun olan telefonun tepesine tünemiş); "700"de etiket 700 TL olur (kasa sesi).
- 13,6–19,49 sn: CEP DEFTERİ'nin sayfası: "ANKET · ABD · 1.000 KİŞİ", kaynak satırı; "yüzde kırk ikisi"nde (15,45) 100 kişilik ızgarada 42 kare kırmızıya döner, "%42 · kullanmayı bıraktığı aboneliğe hâlâ ödüyordu"; "unutmuştu"da **UNUTULDU!** damgası.
- 19,49–21,35 sn: Ceviz "!" ile uyanır, yatağın ipe yakın ucuna sıçrar (19,75), omzundan kalkan koluyla boncuğu kavrayıp çeker (20,17): oda aydınlanır, vampirler çığlık atıp toza döner.
- 21,35–23,8 sn: Cep Defteri, Bütçe ve planlar → Tüm planlar: Bulut depolama, Deneme üyeliği, Dizi, Müzik ve Oyun aboneliği alt alta gelir (uygulamadaki satır biçimi: "Her ay · Abonelikler · Banka"); deneme üyeliği satırı parlar.
- 23,8–28,85 sn: Kapanış sorusu; aydınlık odada Ceviz yatakta oturmuş, telefonu cevizini tuttuğu yerde iki patisiyle tutuyor (telefonun arkası bize dönük: sol üstte kamera, ortada piksel Apple logosu), kumbaranın etiketi hâlâ "AYDA 700 TL".
- 28,85–31,95 sn: Ortak takip satırı ve takip kartı (Instagram'ın önerilen hesap kartı gibi ortalı: yuvarlak simge, cep_defteri, "Her hafta bir para tuzağı", kart genişliğinde mavi "Takip et"); "takip et"te (31,17) pençe düğmenin sağ ucuna basar (yazıyı kapatmaz), düğme "Takip ediliyor" olur. 30,4'te komodinin karanlık rafında iki kırmızı göz belirir.
- 31,95–32,5 sn: Lamba söner; kumbaradaki gözler ve kanca kutusu (döngü: ilk kareyle aynı).

**Seslendirme (videodaki hali)**
1. Gece üç. Ceviz uyuyor... Kumbarası ise boşalıyor. (iki v4 denemesi uymadı, 6,32 ve 7,11 dB; tarif gereği etiketsiz `eleven_multilingual_v2`, 5,25 dB)
2. `[curious]` Telefondan minik vampirler çıkıyor: müzik, dizi, oyun, bulut.
3. `[dramatic]` En sinsisi: üç ay önce unuttuğun deneme üyeliği.
4. `[excited]` Toplam: ayda yedi yüz lira!
5. `[excited]` ABD'de bir ankette insanların yüzde kırk ikisi, kullanmayı bıraktığı bir aboneliğe hâlâ ödediğini unutmuştu.
6. `[dramatic]` Vampirler ışıktan korkar. Aboneliklerini bir kere alt alta yaz.
7. `[playful]` Sen de dene: önce tahmin et, sonra tek tek say. Fark kaç çıktı? Yoruma yaz!
8. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

2–8. satırlar ilk denemede marka sesine uydu (2,7–5,3 dB). Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/vampir/words.json`, `assets/voice/ortak/words.json`; döküm metinle birebir aynı).

**İlk sürümden farklar:** İlk sürümde (31,1 sn) vampirler kumbaraya yerleşince 3 saniyelik "Ayda kaç TL?" karar anı vardı. İzleyici Ceviz'in aboneliklerinin fiyatını bilmediği için tahmin edemiyordu; karar anı ve "Sence ayda kaç lira emiyorlar?" satırı çıkarıldı, etiketler doğrudan gelir. Araştırma satırı "133 $ eksik tahmin" yerine hikâyedeki unutulan vampire doğrudan bağlanan %42 bulgusu oldu (86 $ / 219 $ açıklamada). Kapanış sorusu izleyiciye anketteki deneyi yaptırır: önce tahmin, sonra tek tek sayım. En sona takip çağrısı eklendi.

**Çizim düzeltmeleri (üçüncü tur):** Fıstık'ın pijama şapkasından türetilen şapka Ceviz'in sağ kulağına ve kuyruğuna taşıyordu; şapka Ceviz'in kafasına göre yeniden çizildi (siper iki kulağın arasında, ucu kuyruğun ters yanına sarkar). Lambayı yakarken gövdeden kopuk uzayan kol vardı; artık Ceviz ipe sıçrar, omzundan kalkan koluyla çeker (kolun kuyruğa takılmaması için Ceviz bu sahnede aynalı). Telefonu tutan parmak uçları havada duruyordu; telefon artık cevizin yerinde, iki patisiyle kavranıyor, arkası kamera ve Apple logosuyla belli. Pipetler kumbaranın boş camından içiyordu; artık yarıktan para yığınına iner. Takip kartının sağ yarısı boştu; kart ortalı düzene geçti.

**Kapanış kutusu:** "Önce tahmin et, sonra tek tek say" · çip: "Yoruma yaz: tahminin kaç, gerçeği kaç?" · ardından takip kartı
**Uygulamayla bağı:** Bütçe → + Plan → Ödeme, Her ay: her abonelik ayrı bir plan; "Tüm planlar"da alt alta görünür, ödemeler kullanılabilir paradan önceden düşülür.
**Açıklamanın ilk satırı:** Kaç aboneliğe para ödediğini biliyor musun? 🧛
**Doğrulama sonucu:** C+R Research'ün kendi sayfası ve CNBC (2 Haziran 2022): 22 Nisan–2 Mayıs 2022, ABD'de 1.000 kişi; %42'si kullanmayı bıraktığı bir aboneliğe hâlâ ödediğini unutmuş (C+R'ın ifadesi: "stopped using a subscription service(s) but forgot they were still paying for the service"); hızlı tahminlerin ortalaması 86 $, kategori kategori sayınca 219 $ (fark 133 $). Türkiye için birincil kaynağı bulunan benzer bir veri yok (haberlerde geçen ING Türkiye "%36"sının kaynağı bulunamadı), bu yüzden ABD anketi kullanıldı ve ekranda "ABD" yazıyor. Vampirlerde marka adı yok, tür adıyla (müzik, dizi, oyun, bulut); Ceviz'in telefonunun arkasında istek üzerine piksel Apple logosu var. TL tutarları örnek.

---

## 8. Ay sonuna iniş
**Durum:** üretildi (`out/ay-sonuna-inis.mp4`, 34,7 sn) · **Tür:** uzay görevi · **Oyuncular:** Kaptan Ceviz (cam kask, beyaz tulum, kuyruğu dışarıda), görev kontrolde mikrofonlu kulaklıklı Bilge, roket HARÇLIK-1

**Kanca (0. kare):** Uzay; yakıtı bitmiş, gövdesinde üç meteor çukuru olan HARÇLIK-1 eğik, sürükleniyor, lüleden ince duman. Sağ üstte Ay ("AY SONU"), aradaki kırmızı kesikli rotada "AY SONUNA 8 GÜN"; altta göstergede "YAKIT 0 TL" yanıp söner, takvim KASIM 22. Kutu: **"Paran ayın kaçında bitiyor?"**

**Akış (videodaki zamanlar)**
- 0–0,45 sn: Kanca karesi, kamera hafifçe yaklaşır; düşük yakıt alarmı, telsiz cızırtısı.
- 0,45–3,85 sn: Rampa, ayın 1'i (YAKIT 8.000 TL, takvim KASIM 1). Kırmızı-beyaz kafes kule, gökte küçük Ay ve ona giden mavi rota. "Kaptan"da (1,32) kamera lomboza yaklaşır: cam kasklı Ceviz el sallar, camda parıltı kayar; 2,0'da kamera geri çekilir; 2,3'te ateşleme (kule kolları açılır, duman); "ay sonuna"da (2,7) Ay parlar; "iniş"te (3,24) kalkış: patlama, alev, sarsıntı.
- 3,85–8,3 sn: Görev kontrol. Dev ekranda "GÖREV KONTROL · HARÇLIK-1", rota haritası (Dünya → Ay, 1-14-22-30 çentikleri), takvim 1'den 14'e akar ("14'ü"de, 4,27). Göstergeler söylendiği anda açılır: "Yakıt"ta (5,07) YAKIT, "4.000"de (5,62) 4.000 TL sayarak gelir; "Kalan plan"da (6,53) KALAN PLAN · ay sonuna kadar, "3.500"de (7,37) 3.500 TL. Önde kulaklıklı Bilge, masada CEP DEFTERİ defteri ve kupa (görev kontrol planlarında hep görünür). Ekran altyazının altında kalır.
- 8,3–9,9 sn: "Sence yakıt yeter mi?": kamera Bilge'ye ve göstergelere yaklaşır, Bilge ekrana bakar; kalp atışı başlar.
- 9,9–12,9 sn: Karar anı (gerçek 3 sn): müzik, seslendirme ve altyazı susar; kamera iki göstergede, takvimin yerinde yeşil "FARK +500 TL" (yeter gibi görünür), göstergeler sırayla parlar, ekranın köşesinde büyük 3-2-1, saniyede bir bip, kalp atışı hızlanır. Çağrı: "YETER mi, YETMEZ mi? Yoruma yaz".
- 13,0–17,75 sn: Uzay; yıldızlar akar, takvim 14'ten 21'e ilerler, her yaprakta yakıt bir günlük plan kadar (~206 TL) düşer. "Meteorlar"da (14,14) alarm ve meteor yağmuru; adı söylenince etiketli meteor gelip gövdeye çarpar: Kırık ekran −1.450 TL (15,56), Doğum günü −500 TL (16,39), Kitap parası −400 TL (17,17). Her çarpmada patlama, sarsıntı, göstergede düşüş ve gövdede çukur; etiket çarpınca geldiği yana kayar, roketin üstünde kalmaz.
- 17,75–20,6 sn: Kokpit. Yuvarlak pencerede uzakta Ay ("AY SONU"), kırmızı döner alarm, panelde yakıt saati E'de, "YAKIT BİTTİ" yanıp söner, "KASIM 22". "Houston"da (18,85) telsiz dalgaları, Ceviz kollarını kaldırır; "sorunumuz"da (19,72) motor öksürür, panelden kıvılcım, pencerede duman.
- 20,6–25,5 sn: Dev ekranda araştırma: "ARAŞTIRMA · HAFTALIK HARCAMA"; "insanlar"da (21,48) TAHMİN (73) ve GERÇEK (100) çubukları dolar; tahminin eksik kısmı, içinde meteorlar olan kesikli kutu; "%27" sayarak gelir (23,68), "eksik"te **EKSİK!** damgası (24,38); "Akla sıradan harcamalar gelir, meteorlar gelmez."; kaynak satırı "Kaynak: %27 Peetz 2010 · neden: Howard ve ark. 2022".
- 25,5–28,2 sn: Cep Defteri, Özet → "Kullanılabilir para" kartı (uygulamadaki satırlar): Kasım sonuna kadar 6.000,00 TL, günde yaklaşık 200,00 TL · 30 gün; Günlük hesaplarda 9.000 TL, − Yaklaşan ödemeler (2) 1.200 TL, − Kenarda tuttuğun birikim payı 1.800 TL, = Kullanılabilir 6.000 TL. "Yakıtı"nda (25,88) kamera birikim payı satırına iner, satır parlar, "↑ YEDEK YAKIT" ve benzin bidonu; "günlere"de (27,5) günlük tutara çıkar, "GÜNLÜK YAKIT ↓". Bu planda altyazı susar (kartın başlığını örtüyordu), satırı kutu taşır.
- 28,2–31,2 sn: Kapanış sorusu; Ay yüzeyi, gökte Dünya, inmiş roket. Ceviz az yerçekiminde yavaş zıplar, 28,58'de "CEP DEFTERİ" bayrağını diker (toz), el sallar.
- 31,2–34,2 sn: Ortak takip satırı ve takip kartı; 32,55'te gökte küçük bir meteor kayar; "takip et"te (33,3) beyaz eldivenli pati düğmenin sağ ucuna basar, düğme "Takip ediliyor" olur.
- 34,2–34,7 sn: Yeniden yakıtı bitmiş roket ve kanca kutusu (döngü: ilk kareyle aynı).

**Müzik:** rampada ve görev kontrolde yeni `space` türü (112 BPM kare dalga arpej, Am–F–G–Em, yavaş pad, sekizlik bas), meteorlardan kokpite kadar korku, araştırma ve uygulamada lofi, kapanışta pop. Karar anında müzik yok.

**Seslendirme (videodaki hali)**
1. `[energetic]` Ayın biri. Kaptan Ceviz'in görevi: ay sonuna iniş!
2. `[curious]` Ayın on dördü. Yakıt: dört bin lira. Kalan plan: üç bin beş yüz.
3. Sence... yakıt yeter mi? (iki v4 denemesi uymadı, ikisi de 5,94 dB; tarif gereği etiketsiz `eleven_multilingual_v2`, 4,20 dB. Videoda 1,3 hızla, karar anının sessizliği tam 9,9'da başlar)
4. `[dramatic]` Ama planda olmayan meteorlar geldi: kırık ekran, doğum günü, kitap parası.
5. `[dramatic]` Ayın yirmi ikisi. Houston, bir sorunumuz var! (videoda iki parça: "Houston…" kısmı telsiz süzgeçli, `i5r.mp3`; başında ve sonunda NASA tarzı telsiz bip'i)
6. `[excited]` Bir araştırmada insanlar haftalık harcamalarını yaklaşık yüzde yirmi yedi eksik tahmin etti.
7. `[dramatic]` Yedek yakıtı kenara koy, kalanını günlere böl.
8. `[playful]` Senin paran ayın kaçında bitiyor? Yoruma yaz!
9. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

1, 2 ve 4–8. satırlar ilk denemede marka sesine uydu (2,96–4,80 dB). Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/inis/words.json`; döküm metinle birebir aynı). Üretilen "Çünkü sıradan harcamalar aklımıza geliyor, meteorlar gelmiyor." satırı süre için çıkarıldı; bu bilgi araştırma ekranında yazılı.

**reels-analiz sonrası düzeltmeler (ikinci sürüm):** Kancada roket küçültülüp sola alındı (göstergelere biniyordu), Ay büyüdü, rota etiketi "8 GÜN" yerine "AY SONUNA 8 GÜN", göstergeler büyüdü. Rampadaki lomboz yakınlaşması kısaldı, ateşleme 2,3'e alındı; yakın planda kırpılan Ay etiketi gizlenir. Görev kontrolde gösterge etiketleri söylendiği anda açılır, KALAN PLAN'ın yanında "ay sonuna kadar" yazar, ekran altyazının altına indi; Bilge'nin "?" işareti göstergeyi örtüyordu, sakin bakış pozu aldı. Karar anında takvimin yerine "FARK +500 TL" geldi. Uçuşta yakıt takvimle birlikte gün gün düşer (sürekli akış takvimle çelişiyordu), roket göstergelerden uzaklaştı, meteor etiketleri altyazının altında kalır. Kokpit paneli 100 px yukarı alındı ("YAKIT BİTTİ" ve "KASIM 22" Instagram'ın alt bandına giriyordu). Araştırma çubuklarına değerler (73 / 100) yazıldı, %27 ve EKSİK! damgası kaynak satırının üstünden kalktı, kaynak satırı büyüdü ve hangi bilginin kaynağı olduğunu söylüyor. Uygulama kartına uygulamada hep görünen "− Yaklaşan ödemeler" satırı eklendi; örnek rakamlar hikâyedeki 8.000 TL ile karışmasın diye 9.000 / 1.200 / 1.800 / 6.000 oldu; kamera satırdan satıra gider, kartın başlığı her an yazı kutusunun altında kalır. "Sence yakıt yeter mi?" 1,3 hızla çalınıyor (karar anının sessizliği geç başlıyordu). Kapanış çipi büyüdü.

**Kapanış kutusu:** "Senin paran ayın kaçında bitiyor?" (seslendirmeyle aynı, kancayla aynı soru) · çip: "Yoruma yaz: ayın kaçı?" · ardından takip kartı
**Uygulamayla bağı:** Özet'teki "Kullanılabilir para" kartı: günlük hesaplardaki para − yaklaşan ödemeler − kenarda tutulan birikim payı; "günde yaklaşık … · … gün" kalan parayı günlere böler. Birikim payı Bütçe ekranında "Günlük hesapta dokunmadan tuttuğun tutar" olarak girilir: meteorlar için yedek yakıt.
**Açıklamanın ilk satırı:** Paran ayın kaçında bitiyor? 🚀
**Doğrulama sonucu:** %27, Johanna Peetz'in 2010 doktora tezinin özetinden ("haftalık harcamalarını yaklaşık %27 eksik tahmin ettiler", Wilfrid Laurier Üniversitesi; danışman Roger Buehler). Aynı çalışmanın yayımlanan makalesi Peetz ve Buehler (2009, *PSPB*): katılımcılar gelecek haftada gerçekte harcadıklarından da, geçen hafta harcadıklarını hatırladıklarından da az harcayacaklarını tahmin etti; sonraki yayınlar bu bulguyu "yaklaşık %30" diye aktarıyor. Makalenin tam metnine bu ortamdan erişilemediği için videoda tezdeki %27 ve kaynak satırında "Peetz 2010" kullanıldı. "Akla sıradan harcamalar gelir" açıklaması Howard, Hardisty, Sussman ve Lukas'tan (2022, *Journal of Marketing Research*, 10 çalışma, N = 6.044; Kanada'da Vancity kredi kooperatifi üyeleriyle saha çalışması: tahminler her hafta gerçeğin altında kaldı; "bu hafta neden farklı olabilir?" diye sordurmak tahminleri gerçeğe yaklaştırdı). Hikâyedeki tutarlar örnek; meteorlar toplamı 2.350 TL, 14'ünden sonra günde ~206 TL planla yakıt 22'sinde biter (8 gün × 206 + 2.350 ≈ 4.000).

---

## 9. Ödeme odası
**Durum:** üretildi (`out/odeme-odasi.mp4`, 36,35 sn) · **Tür:** kaçış odası gerilimi · **Oyuncular:** Karamel (elinde konser bileti), çıkışta Ceviz, Diken ve Pamuk; son odada kasa kapısı ve ÖDE / VAZGEÇ düğmeli ödeme kioskü

**Kanca (0. kare):** Kırmızı, perçinli son oda; kasa kapısında "SEPET SÜRESİ 00:03"; yanında ödeme kioskunun ekranında fiş: BİLET 1.000, HİZMET BEDELİ +150, BİLET GÜVENCESİ +90, İŞLEM ÜCRETİ +50, E-BİLET ÜCRETİ +30, "ÖDE 1.320 TL", "* tutarlar örnek"; kioskun üstünde CEP DEFTERİ defteri (son oda planlarında hep görünür), tepside 1.000 TL'lik bilet; terleyen, titreyen Karamel'in patisi ÖDE ile VAZGEÇ arasında gidip gelir, düğmeler sırayla parlar; dönen alarm ışığı. Kutu: **"Bilet 1.000 TL'ydi. Ödemede?"** (kilitlenmeye kadar, 4,27 sn ekranda)

**Akış (videodaki zamanlar)**
- 0–1,55 sn: Kanca karesi: pati ÖDE ile VAZGEÇ arasında gidip gelir (karar anının habercisi), kamera hafifçe yaklaşır; alarm ve saat tikleri. Seslendirme 0,45'te başlar ("Konser bileti:").
- 1,55–4,32 sn: Lobi: konser afişi "BİLET 1.000 TL" ("bin lira"da fiyat büyür), yeşil "SEPETE EKLE ▶" tabelası, Karamel sevinir. "Sepete ekledi"de (2,8) bilet afişten Karamel'in patilerine uçar, Karamel ilk kapıdan geçer.
- 4,32 sn: "Kilitlendi"de arkadaki kepenk iner, asma kilit çarpar, kırmızı flaş; Karamel sıçrar, başının yanında "!". Sepet süresi 10:00'dan geri sayar (hızlandırılmış, karar anına kadar tek hızla 00:03'e iner).
- 5,17–6,74 sn: "Her kapıda yeni bir ücret": kamera sönük tabelaya ve kilitli kapıya yaklaşır; tabelanın altında "SEPET 1.000 TL · süre".
- 6,74–10,72 sn: Dört ücret odası. Adı söylenince neon tabela titreyerek yanar, tutar büyür, kapının kilidi açılıp düşer, kepenk kalkar, Karamel sonraki odaya geçer, sepet toplamı akar: Hizmet bedeli +150 TL (6,74), Bilet güvencesi +90 TL (7,71), İşlem ücreti +50 TL (8,76), E-bilet ücreti +30 TL (9,76). İkinci odadan sonra Karamel terler.
- 10,72–13,37 sn: "Ve son kapı": son odanın kepengi arkasından iner, alarm döner, oda kırmızıya boğulur; kioskun fişi satır satır dolar. Karamel bileti tepsiye bırakırken kioska bir adım yaklaşır (11,3). "1.320"de (12,13) kamera kiosk ekranına yaklaşır, "ÖDE 1.320 TL" büyür.
- 13,37–15,15 sn: "Öder misin, vazgeçer misin?": kalp atışı başlar, Karamel'in kolu omzundan kalkıp kioska döner.
- 15,15–18,15 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar; kamera Karamel'e ve kioska yaklaşır, sepet süresi 00:03 → 00:01, saniyede bir bip, hızlanan kalp atışı; pati ÖDE ile VAZGEÇ arasında gidip gelir, düğmeler sırayla parlar. Çağrı: "ÖDE mi, VAZGEÇ mi? Yoruma yaz".
- 18,15–19,05 sn: Pati ÖDE'ye basar: kasa sesi, fişin üstüne "ÖDENDİ" damgası, toplam yeşile döner, tepsideki biletin tutarı 1.320 TL olur; kasa kapısının çarkı döner, kapı açılır, kamera ardındaki ışığa dalar (kısa beyaz geçiş).
- 19,05–21,79 sn: Çıkış: gece sokağı, yeşil ÇIKIŞ tabelası; dördü sırayla çıkar (Karamel'in biletinde 1.320 TL). "Karamel ödedi. Çünkü... buraya kadar gelmişti."; balon sırayla Karamel, Ceviz, Diken ve Pamuk'un başının üstünde: "Buraya kadar geldim zaten".
- 21,79–26,33 sn: Duvardaki skor tablosu: "ABD'DE BİR DENEY", "Ücret baştan" ve "Ücret ödemede" çubukları söylendiği anda dolar (22,79 / 23,71; oran 100 / 121); "%21"de (24,61) "+%21" sayarak gelir, "↑ harcama"; kaynak satırı "Kaynak: Blake ve ark. 2021".
- 26,33–29,84 sn: Cep Defteri, Bütçe ve planlar → Plan ekle (uygulamadaki alanlar ve sıra: Plan türü Ödeme, Ad "Konser bileti", Tutar, Kategori Eğlence; sayfanın devamı Instagram'ın alt bandına düşeceği için gösterilmez). Tutar'a dokunuş (26,93; ekran kaydındaki gibi yarı saydam nokta, basınca halka); "ilk fiyatı değil"de 1.000 çizilir (27,41), "ödeme ekranındaki"nde "ÖDEME EKRANINDAKİ TOPLAM" etiketi (27,9), 1.320 yazılır (28,05), 28,83'te yeşil onay.
- 29,84–32,84 sn: Kapanış sorusu; konser: LED ekranda KONSER, dönen ışıklar, seyirci; önde 1.320 TL'lik biletiyle Karamel zıplar, konfeti.
- 32,84–35,85 sn: Ortak takip satırı ve takip kartı (ortalı: simge, cep_defteri, "Her hafta bir para tuzağı", mavi "Takip et"). "takip et"te (34,85) dokunma işareti düğmenin sağ ucuna basar, düğme "Takip ediliyor" olur.
- 35,85–36,35 sn: Yeniden son oda ve kanca kutusu (döngü: ilk kareyle aynı).

**Müzik:** kancada korku uğultusu, lobide pop (104 BPM), kilitlenmeden karar anına kadar yeni `thriller` türü (kaçış odası gerilimi: 120 BPM, Dm–B♭–Gm–A sekizlik nabız bası, her vuruşta saat tiki, ikinci yarıda birbirine sürtünen yüksek yaylılar), karar anında müzik yok, çıkış, araştırma ve uygulamada lofi, kapanışta pop (108 BPM), döngü karesinde yine korku.

**Seslendirme (videodaki hali)**
1. `[dramatic]` Konser bileti: bin lira. Karamel sepete ekledi... ve kapı kilitlendi!
2. `[curious]` Her kapıda yeni bir ücret: hizmet bedeli, bilet güvencesi, işlem ücreti, e-bilet ücreti.
3. `[dramatic]` Ve son kapı: tam bin üç yüz yirmi lira! (ilk metin "Son kapı: bin üç yüz yirmi lira!" iki v4 denemesinde 5,68 ve 5,74 dB, etiketsiz `eleven_multilingual_v2` ile 5,91 dB çıktı; "Ve … tam" eklenmiş metin v4 ile 4,26 dB)
4. `[curious]` Öder misin, vazgeçer misin? (**istisna:** sınırın 0,02 dB üstünde, 5,52 dB. İkinci v4 denemesi 5,61, etiketsiz `eleven_multilingual_v2` 6,58, "Sen olsan... öder misin, vazgeçer misin?" 5,65 dB; en yakını olan ilk deneme kullanıldı)
5. `[dramatic]` Karamel ödedi. Çünkü... buraya kadar gelmişti.
6. `[excited]` Bir deneyde, ücretleri ancak ödemede görenler yüzde yirmi bir daha çok harcadı.
7. `[dramatic]` Bütçene ilk fiyatı değil, ödeme ekranındaki toplamı yaz.
8. `[playful]` En çok sinir olduğun ek ücret hangisi? Yoruma yaz!
9. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

1, 2 ve 5–8. satırlar ilk denemede marka sesine uydu (2,66–5,16 dB). Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/oda/words.json`).

**reels-analiz sonrası düzeltmeler (ikinci sürüm):** Bu bölümü kullanıcının isteğiyle yalnız 5 Haiku izleyici-ajan değerlendirdi (hedef kitleden hızlı kaydıran öğrenci, retention analisti, marka ve platform denetçisi, sesi kapalı izleyen 47 yaşında bir izleyici, şüpheci yorumcu). Kanca kutusu 0,45 sn'de kayboluyordu: kanca karesi 1,55 sn'ye uzadı, kutu kilitlenmeye kadar kalıyor, lobideki "Konser bileti: 1.000 TL" kutusu çıktı. Skor tablosu 23–30 kelimeydi ve doğrulanamayan "milyonlarca kullanıcı" geçiyordu: başlık, iki satır, iki sonuç ve kaynak satırına indi, kaynak satırı büyüdü; üstteki kutu tek deneyi genel kurala çevirmesin diye "Deneyde ücret sonda çıkınca: yaklaşık %21 fazla harcama" oldu; "+%14" 25,0'dan itibaren 1,3 sn ekranda. Uygulama formunun alt satırları (Hangi hesaptan?, Sıklık, Kaydet) Instagram'ın alt bandına düşüyordu: form Kategori'de biter, 1.320 28,05'te yazılır, onay uygulamanın sonuna kadar kalır. Takip patisinin kolu yoktu: artık kadraj dışındaki Fıstık'ın kolunun ucunda, dokunuş 34,85'te ("Takip ediliyor" ~1 sn). Kiosk 1.320 TL'den 1.000'e geri sayıyordu ve ücretler son odada okunmuyordu: ekran kalem kalem fiş oldu ("* tutarlar örnek" dahil), ödeyince fişe "ÖDENDİ" damgası basılır ("ÖDENDİ" yazısı tutara çarpıyordu). Sepet süresi farklı hızlarda akıyordu: kilitlenmeden karar anına kadar tek hızla iner. Karamel kadrajın soluna taşıyordu ve karar anında kolu yerinden kıpırdamadan iki katına uzuyordu: kamera Karamel'i kadrajda tutar, Karamel bileti bırakırken kioska yaklaşır, kol omuzdan sarkık başlayıp kalkar. Kioskun üstüne CEP DEFTERİ defteri kondu (marka erken görünsün); karar şeridi ve altyazı defteri örtmesin diye soru ve karar planı biraz alçaldı. Kilitlenmedeki "!" tabeladaki sepet satırını örtüyordu, başın yanına indi. Tabela altı satırı büyüdü, ışığa dalış geçişi kısaldı, çıkışta karakterler büyüdü. Bilinçli olarak değişmeyenler: Instagram'ın gerçek takip düğmesini taklit eden mavi "Takip et", karar şeridinin kalıbı, tek cümlelik ders tonu ve 36,35 sn süre.

**10 izleyici-ajan turundan sonra (üçüncü sürüm):** Değerlendirmeyi 10 Haiku ajan yaptı; puanlar hedef kitleye yakınlığa göre ağırlıklandı (öğrenciler 1,5, genç çalışanlar 1,0, kitle dışı ve uzmanlar 0,5), ağırlıklı genel 7,1. Kadraj dışından uzanan kollar (Tutar'a ve Takip et'e) 10 ajandan 8'inde "kimin kolu?" sorusunu doğurdu; kadraj dışındaki Fıstık fikrini kimse öyle okumadı: kollar kalktı, yerine ekran kaydındaki gibi dokunma işareti (yarı saydam nokta, basınca halka) geldi. Kanca ilk 1,5 sn durağan bulundu: kancada ve döngü sonunda Karamel'in patisi ÖDE ile VAZGEÇ arasında gidip gelir, düğmeler sırayla parlar, Karamel titrer; kanca yakınlaşması döngünün sonunda başına bağlanır. "+%14 satın alma" anlaşılmadı (neyin %14'ü olduğu yazmıyordu, seslendirmede yoktu): satır çıktı, bilgi açıklamada. Kapanış çipi "Yoruma yaz: adı ve tutarı" yorumun biçimini dayatıyordu: yalnız "Yoruma yaz".

**Kapanış kutusu:** "En çok sinir olduğun ek ücret hangisi?" (seslendirmeyle aynı) · çip: "Yoruma yaz" · ardından takip kartı
**Uygulamayla bağı:** Bütçe ve planlar → Plan ekle → Ödeme, Bir kez: tutara ilk fiyat değil ödeme ekranındaki toplam yazılır; vadesi bu dönemdeyse kullanılabilir paradan önceden düşülür.
**Açıklamanın ilk satırı:** Bilet 1.000 TL'ydi. Ödemede kaç oldu? 🎟️
**Doğrulama sonucu:** Blake, Moshary, Sweeney ve Tadelis (2021), *Marketing Science* 40(4): 619–636: StubHub, ABD'deki kullanıcılarının bir kısmına ücretleri ancak ödeme adımında, bir kısmına toplam fiyatı baştan gösterdi (rastgele iki grup). Berkeley Haas'ın duyurusuna göre ücretleri ödemede görenler yaklaşık %21 daha çok harcadı ve satın alma ihtimalleri %14 daha yüksekti; daha pahalı koltuklar da seçtiler. Makalenin tam metnine (NBER çalışma kâğıdı, yazarların sayfaları) bu ortamdan erişilemedi; rakamlar yazarların üniversitesinin duyurusundan. Videoda StubHub adı geçmez, ekranda "ABD'DE BİR DENEY" ve kaynak satırı var. Hikâyedeki tutarlar örnek: 1.000 + 150 + 90 + 50 + 30 = 1.320 TL.

---

## 10. Bot teorisi
**Durum:** üretildi (`out/bot-teorisi.mp4`, 42,5 sn; ikinci sürüm: kanca "suç sende değil" ile güçlendirildi, girişte müzik kısıldı) · **Tür:** sessiz film (Şarlo komedisi: sepya, film greni, çizikler, iris geçişleri, ara yazı kartları, ragtime piyano) · **Oyuncular:** melon şapkalı Fıstık (botlarının burnu dışa dönük, Şarlo duruşu), silindir şapkalı Diken; KUNDURACI vitrini; kadraj dışından gelen suçlayan el
**Fikir:** "Az kazanan neden hep daha fazla öder?" Terry Pratchett'in *Men at Arms* (1993) romanındaki "bot teorisi": iyi bot pahalıdır ama yıllarca gider; parası yetmeyen her kış ucuzunu alır, sonunda daha çok öder ve ayakları yine ıslaktır.
**Neden sessiz film:** Şarlo, sinemada delik ayakkabının ve yoksulluğun simgesi (Altına Hücum'da, 1925, karnını doyurmak için ayakkabısını haşlayıp yer). Hikâye sepya akar; çözüm (kış gelmeden biriktirmek) gelince film renklenir.

**Kanca (0. kare):** Gece, yağmur, sepya film (gren, çizik, yuvarlak köşeli film karesi). Yakın plan: su birikintisinde titreyen melon şapkalı Fıstık; delik botunun tabanı ağız gibi açılıp kapanıyor, su fışkırıyor; solda eski bot yığını. Kadraj dışından eldivenli bir el (kolu kadrajın dışına uzanır) işaret parmağıyla Fıstık'ı suçlarcasına gösteriyor. Kutu: **"Paran yetmiyorsa suç sende değil"**
İlk sürümün kancası "Az kazanan neden fazla öder?" idi (5. kışın geniş planı, kartlar ilk karede); geri bildirim: giriş vurucu değildi ve müzik konuşmayı bastırıyordu. Yeni kanca suçluluğu üstünden alan karşıt bir iddia; eski soru ikinci cümle olarak kaldı.
**Zemin ve delik bot (izleyici yorumu sonrası):** "Botların delik olduğunu zor anladım; zemin süs gibi, karakter o zeminde duruyor gibi değil." Duvarların dibi 100 px geri çekildi: karakterler artık duvarın önündeki kaldırımın ortasında duruyor. Kaldırım perspektifli taş plakalardan (kaçış noktasına giden derzler), önünde bordür ve izleyiciye yaklaştıkça büyüyen parke taşları var. Ayakların altında temas gölgesi (zıplarken küçülür), duvar dibinde gölge, ıslak zeminde vitrin, kapı camı ve lamba ışığının yansıması, yere düşen yağmurun sıçrantıları; karlı kışlarda zemin beyazlaşır. Eski botun burnundaki delikten turuncu parmaklar çıkıyor; taban açılınca aradan çıplak ayak (parmaklar) görünüyor, sarkan taban açık renk deri (önceden siyah ağız ve siyah taban üst üste binip okunmuyordu).

**Akış (videodaki zamanlar)**
- 0–2,95 sn: Kanca yakın planı; seslendirme 0,15'te. El Fıstık'ı dürter (0,45 ve 1,12'de, Fıstık irkilir); "suç"tan hemen önce (1,45) parmağını yüzüne bastırıp orada tutar, Fıstık yüzünü patileriyle kapar. "Değil"de (2,26) el hızla kadrajdan çekilir, film sarsılır, Fıstık başını kaldırır (gözler kocaman); hemen ardından (2,58) piyanoda vurucu akor.
- 2,95–6,15 sn: "Bot teorisi: az kazanan neden hep daha fazla öder?" "Bot"ta (3,0) kamera geri açılır: 5. kışın geniş planı, "5. KIŞ" ara yazı kartı; 3,15'te Diken sağlam kahverengi botları ve silindir şapkasıyla, kupkuru, keyifle yürüyerek gelir. "Az kazanan"da (4,09) kamera Fıstık'a kayar; "neden"de (4,7) Diken'in "ÖDEDİĞİ 3.000 TL" kartı, "fazla"da (5,37) Fıstık'ın kırmızı "ÖDEDİĞİ 5.000 TL" kartı açılır, "öder"de (5,67) büyür. Kutu: "Az kazanan neden fazla öder?" Kancada vitrinde fiyat kartı yok (yakın planda kalabalık yapıyordu); 5,95'te iris kapanır.
- 6,15–10,05 sn: İris açılır: 1. kış. Fıstık eski delik botuyla vitrinin önünde. Söylendiği anda: "Bin liralık"ta (6,48) UCUZ botun spotu yanar, kartında "1.000 TL"; "bir kış"ta (7,46) "1 KIŞ"; "üç bin liralık"ta (8,46) SAĞLAM bot ve "3.000 TL"; "beş kış"ta (9,6) "5 KIŞ".
- 10,05–11,75 sn: "Sen olsan hangisini alırdın?": kamera vitrine yaklaşır, kalp atışı başlar.
- 11,75–14,75 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar. Spot sırayla iki botta, o botun kartı parlar, Fıstık iki yana eğilir; sol üstte film geri sayımı (3-2-1, dönen tarama), saniyede bir bip. Çağrı: "UCUZ mu, SAĞLAM mı? Yoruma yaz".
- 14,9–18,0 sn: "Ama Fıstık'ın cebinde sadece 1.200 lira var." "Cebinde"de (15,72) cepler dışarı çıkar, güve uçar; 16,1'de tombul cüzdanıyla Diken gelir; "1.200"de (16,66) Fıstık'ın patilerinde açık cüzdan, üstünde "1.200 TL"; 17,0'da SAĞLAM'ın kartına YETMEZ damgası; 17,35'te sağlam bot vitrinden Diken'in ayaklarına uçar (kasa, duman); 17,7'de ucuz bot Fıstık'a. Kartlar: 1.000 TL / 3.000 TL.
- 18,0–20,25 sn: Montaj (sözsüz, hızlı ragtime). Ara yazı kartı 2.'den 5. kışa ilerler; her kışın sonunda bot patlar (taban açılır, su fışkırır), yukarıdan yeni kutu düşer, eski çift lambanın dibindeki yığına uçar, sayaç 1.000 TL artar: 2.000 (18,15), 3.000 (18,65: Diken'le eşit, kartlar sarı, aralarında "="), 4.000 (19,15: geçer, kart kırmızı, "!"), 5.000 (19,65). 20,1'de beşinci çift de patlar. Çift sayılı kışlar karlı, tekler yağmurlu.
- 20,25–23,45 sn: "Beş kışta Fıstık 5.000 lira ödedi, Diken 3.000." Kartlar söylendiği anda büyür (21,46 / 23,06).
- 23,5–26,5 sn: "Ve Fıstık'ın ayakları hâlâ ıslak." (Pratchett'in cümlesi): kamera botlara iner (24,22), taban şapırdar, damlalar; sol üstte "Terry Pratchett · 1993" kartı. 25,95'te "HAPŞU!" (kamera yüzüne çıkar); 26,3'te rüzgârla gelen gazete yüzüne yapışır.
- 26,5–31,15 sn: Gazete dönerek gelir (sessiz film klişesi): "GAZETE · ABD'DE BİR ARAŞTIRMA · Tuvalet kâğıdı · yaprak başına". "En az kazananlar"da (27,6 / 27,88) iki çubuk dolar; "tuvalet"te (28,7) küçük ve büyük paket; "yüzde altı"da (29,68) kırmızı "+%6" damgası; 30,45'te "Büyük paketi alacak nakit yok"; kaynak satırı "Kaynak: Orhun ve Palazzolo 2019".
- 31,15–34,25 sn: İris: ders. Gazete rüzgârla uçar; "akılda"da (31,79) Fıstık patilerini başına koyar; "cepte"de (32,64) cebinden Cep Defteri açık telefon çıkar (sepya dünyada tek renkli şey); "Kış gelmeden"de (33,45) telefondan ışık halkası ve parıltılar yayılır, film renklenir, gren ve çizikler söner; kamera telefona yaklaşır.
- 34,25–35,75 sn: Cep Defteri, Yatırım → Birikim hedefleri (uygulamadaki adlarla): "Sağlam bot 0 / 3.000 TL". "Azar azar"da her 500 TL'de bir para düşer (34,35–34,85), "Ayda 500 TL" etiketi; "biriktir"in hemen ardından (35,0) "Ulaşıldı" ve uygulamanın maskot notu: takım elbiseli Fıstık, "“Sağlam bot” tamam! Net katkın 3.000 TL." Bu planda altyazı susar, satırı kutu taşır.
- 35,75–38,95 sn: İris: renkli 6. kış (karlı sokak, altın çerçeveli "6. KIŞ"). Sağlam kahverengi botlu Fıstık 36,35'te su birikintisine zıplar, su sıçrar, ayakları kuru; Diken alkışlar. Kapanış sorusu.
- 38,95–42,0 sn: Ortak takip satırı ve takip kartı; "takip et"te (41,0) dokunma işareti, düğme "Takip ediliyor" olur.
- 42,0–42,5 sn: İris: yeniden sepya kanca yakın planı (suçlayan el) ve kanca kutusu (döngü: ilk kareyle aynı).

**Müzik:** kancada yeni `melodrama` türü (sessiz film gerilimi: piyanoda alçak tremolo, "değil"in ardından vurucu akor; akor iki cümlenin arasına düşer, konuşmanın kısmasına uğramaz). Sonra yeni `ragtime` türü (sessiz film piyanosu: honky-tonk akortlu piyano, sol elde bas–akor, sağ elde senkoplu ezgi, eski kayıt gibi dar bant): "Bot teorisi"nde minör, vitrinde majör (104 BPM), karar anında müzik yok, cepte minör ve yavaş, montajda hızlı (150 BPM), ıslak ayaklarda minör, gazetede yumuşak; film renklenince modern `pop` (108 BPM). Sepya bölümlerin altında film makinesi tıkırtısı ve yağmur. İlk sürümde girişteki piyano (tam ezgi) konuşmanın yalnız 7–13 dB altındaydı, konuşma zor duyuluyordu; ikinci sürümde girişte seyrek ezgi ve kısık bölüm (`soft`, `gain`), reels düzeyinde `voiceDuck` (kısma kelime aralarında hemen kalkmaz, yağmur da kısılır): müzik konuşmanın 18–24 dB altında, videonun geri kalanıyla aynı.

**Seslendirme (videodaki hali)**
0. `[dramatic]` Paran yetmiyorsa... suç sende değil. (ikinci sürümde eklendi; ilk denemede 4,34 dB, `b0.mp3`; "..." cümlenin ortasında yarım saniyelik vurgu boşluğu bırakıyor)
1. `[energetic]` Bot teorisi: az kazanan neden hep daha fazla öder?
2. `[curious]` Bin liralık bot bir kış gider. Üç bin liralık, beş kış.
3. `[curious]` Sen olsan hangisini alırdın?
4. `[dramatic]` Ama Fıstık'ın cebinde sadece bin iki yüz lira var.
5. `[dramatic]` Beş kışta Fıstık beş bin lira ödedi, Diken üç bin. (ilk v4 denemesi 6,53 dB ile uymadı; ikinci v4 denemesi 4,48 dB, `b5b.mp3`)
6. `[dramatic]` Ve Fıstık'ın ayakları hâlâ ıslak.
7. `[excited]` Bir araştırmada en az kazananlar, tuvalet kâğıdına bile yüzde altı fazla ödedi.
8. `[dramatic]` Sorun akılda değil, cepte. Kış gelmeden azar azar biriktir.
9. `[playful]` Ucuz diye alıp iki kere ödediğin şey ne? Yoruma yaz!
10. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

0–4 ve 6–9. satırlar ilk denemede marka sesine uydu (3,14–5,22 dB). Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/bot/words.json`; satırlar tek dosyada döküldü, döküm metinle birebir aynı).

**Kapanış kutusu:** "Ucuz diye alıp iki kere ödediğin şey ne?" (seslendirmeyle aynı) · çip: "Yoruma yaz" · ardından takip kartı
**Uygulamayla bağı:** Yatırım → Birikim hedefleri → + Hedef: "Sağlam bot", 3.000 TL. Hedef bir birikim (yatırım) hesabına bağlanır, ilerleme o hesaba konan net parayla ölçülür; tamamlanınca uygulama maskot notuyla kutlar. Kaçınılmaz alımlar (kışlık bot, kırılacak telefon ekranı) için ihtiyaç gelmeden aylık pay ayırmak, ucuzu tekrar tekrar alma döngüsünü kırar.
**Açıklamanın ilk satırı:** Paran yetmiyorsa suç sende değil: az kazanan neden hep daha fazla öder? 👢
**Doğrulama sonucu:** Pratchett, *Men at Arms* (1993): Ankh-Morpork Şehir Muhafızları'nın kaptanı Sam Vimes ayda 38 dolar kazanır; iyi bir çift deri bot 50 dolardır ve yıllarca gider; parasının yettiği bot 10 dolardır, bir iki mevsim idare eder, sonra su alır. On yılda yüz dolar öder, parası olanın iki katı, "ve ayakları yine ıslaktır". Videodaki TL tutarları örnek (5 kışta 5.000'e 3.000). Araştırma: Orhun ve Palazzolo (2019), *Journal of Marketing Research* 56(1): 1–17 ("Frugality Is Hard to Afford"; çalışma kâğıdı 2016). ABD'de 100 binden fazla hanenin 7 yıllık (yaklaşık 3 milyon) tuvalet kâğıdı alışverişi incelendi: yılda 20.000 dolardan az kazananlar, daha ucuz markaları seçmelerine rağmen yaprak başına 100.000 dolardan çok kazananlardan yaklaşık %5,9 fazla ödedi (Washington Post, 8 Mart 2016; Palazzolo'nun Wisconsin Public Radio'daki ifadesi), çünkü büyük paketi ve indirimi daha az değerlendirebildiler (indirimde alma: %28,3'e karşı yaklaşık %40). Yazarlara göre asıl engel nakit: hanelerin elinde para olduğunda (ay başı) aradaki fark kısmen kapanıyor. Makalenin tam metnine bu ortamdan erişilemedi; rakamlar haberlerden ve yazarların üniversitesinin yazısından; videodaki %6, 5,9'un yuvarlanmışı ("yaklaşık"). Bot teorisi edebi bir gözlem; bazı yorumcular (Econlib, LessWrong) her ucuz–pahalı karşılaştırmasının böyle işlemediğini hatırlatıyor. Videoda teori romana atfedilir, gerçek veri olarak yalnız toplu alım araştırması gösterilir.

---

## 11. Gizli Noel Baba
**Durum:** üretildi (`out/gizli-noel-baba.mp4`, 34,75 sn) · **Tür:** yılbaşı masalı · **Oyuncular:** Noel Baba şapkalı, kırmızı atkılı Pamuk (şapka sol kulağın üstüne sarkar, ucunda ponpon; `pamuk@noel` pozları, `tools/sprites-noel.mjs`), kütüphanede sınav haftası kıyafetli (gözlük, kitap) Fıstık, KAHVE kulübesinde barista Karamel
**Fikir:** "Bu 100 TL'yi kime harcarsın?" Kendine mi, başkasına mı? İzleyici seçer; video iki sonucu yan yana gösterir: kendine kahve alan Pamuk ve Fıstık'ın gizli Noel Baba'sı olan Pamuk. Akşam ikincisi daha mutlu.

**Kanca (0. kare):** Karlı kampüs gecesi. Solda ışıklı KAHVE kulübesi (çizgili tente, ışık zinciri, "100 TL · örnek fiyat" etiketi, servis penceresinde barista Karamel), sağda kemerli kütüphane penceresinde tek başına ders çalışan Fıstık; ortada karlı kafe masasında Pamuk patilerinde "100" yazılı banknotu tutar, KENDİME ve BAŞKASINA zarfları arasında gidip gelir, yaklaştığı zarf parlar. Kutu: **"Bu 100 TL'yi kime harcarsın?"**

**Akış (videodaki zamanlar)**
- 0–3,0 sn: Kanca; seslendirme 0,15'te. "Yüz lira"da (2,35) banknot büyür, parıldar.
- 3,0–4,5 sn: "Kendine kahve mi alsın": kamera kulübeye kayar; "kahve"de (3,4) tezgâhta buharı tüten fincan belirir. Kutu: "Kahve kendine mi, Fıstık'a mı?"
- 4,5–7,1 sn: "yoksa kütüphanede yalnız çalışan Fıstık'a mı?": kamera pencereye yaklaşır; raflar, yeşil lamba, kitap yığını, boş fincan; "yalnız"da (5,65) Fıstık esner (z z).
- 7,1–9,55 sn: "Sen olsan? Kendine mi, başkasına mı?": kamera Pamuk'a ve zarflara döner, kalp atışı başlar; "kendine"de (8,03) KENDİME, "başkasına"da (8,8) BAŞKASINA parlar. Kutu: "Sen olsan? KENDİNE mi, BAŞKASINA mı?"
- 9,55–12,55 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar; sağ üstte ipe asılı kırmızı yılbaşı süsünde 3·2·1 (her saniye çan, arada saat tıkı, hızlanan kalp atışı); Pamuk iki zarf arasında gidip gelir. Kutunun altında "Yoruma yaz".
- 12,55 sn: Ekran ikiye bölünür: ortadan şeker kamışı şerit iner, solda KENDİNE, sağda BAŞKASINA etiketi.
- 12,55–14,95 sn: Solda Pamuk kulübenin önünde: 100 TL Karamel'e uçar (13,0), fincan tezgâhta kayar, Pamuk patilerine alır (14,0); "biri kendine aldı"da (13,88) fincanı ağzına kaldırıp yudumlar. Sağda Fıstık masada uyukluyor (z z); anlatılmayan panel kararır.
- 14,95–17,0 sn: "öteki Fıstık'ın gizli Noel Baba'sı oldu": öteki Pamuk elinde fincanla ağacın arkasından parmak ucunda gelir, "gizli"de (15,73) fincanı ve küçük notu Fıstık'ın masasına bırakır, ağacın arkasına saklanır; "oldu"da (16,58) Fıstık uyanır ("!"), not yakın planda: "GİZLİ NOEL BABA'NDAN"; Fıstık sevinip zıplar, Pamuk ağacın arkasından ona doğru eğilip bakar.
- 17,0–20,55 sn: AKŞAM (ay simgeli hap), iki panelde kalpli mutluluk göstergesi; "harcayanlar"da (18,6) dolarlar: sol %55'te durur, sağ "mutlu"da (19,75) %92'ye çıkar, parıltı. Altta kaynak satırı "Kaynak: Dunn, Aknin ve Norton 2008". Seviyeler temsilî.
- 20,55–24,15 sn: Kütüphanede tebeşir tahtası: "BİR DENEY / parayı başkasına harcayanlar", tebeşirle iki zarf (5 $ ve 20 $), altlarında aynı seviyede dolu iki kalp; "beş"te (22,2) ve "yirmi"de (23,18) zarflar büyür, sonda (23,78) aralarına "=". Kutu: "Tutar fark etmedi: 5 $ da 20 $ da". Bu planda altyazı susar, satırı kutu taşır.
- 24,15–27,95 sn: Cep Defteri (Pamuk teması), Bütçe ve planlar → Kategori limitleri: "hediyelere"de (25,8) "+ Limit"e dokunuş (ekran kaydındaki gibi işaret), Hediye satırı açılır; "küçük"te (26,73) çubuk 100 / 300 TL'ye dolar; "koy"da (27,45) yeşil onay. Kutu: "Mutluluk tutarda değil. Hediyelere küçük limit koy".
- 27,95–31,25 sn: Kapanış sorusu; kütüphanede Fıstık ve Pamuk masada kahveleriyle (masada not), ağaç ışıkları yanıp söner, pencerede kar.
- 31,25–34,25 sn: Ortak takip satırı ve takip kartı; "takip et"te (33,5) dokunma işareti, düğme "Takip ediliyor" olur, ikisi sevinip zıplar.
- 34,25–34,75 sn: Dairesel geçişle yeniden karlı meydan ve kanca kutusu (döngü: son kare ilk kareyle aynı; döngü sahnesine `loopEnd`, ilk sahneye `loopAt` verilir).

**Müzik:** yeni `masal` türü (yılbaşı masalı: 3/4 vals, müzik kutusu/çelesta, birinci vuruşta pizzicato bas, ikinci ve üçüncüde yumuşak akor, kızak çanları). Kanca, seçenekler ve soru `minor` (Em–C–Am–B, seyrek arpej; kancada kısık), karar anında müzik yok, bölünmüş ekranda `major` (G–Em–C–D7, sekiz ölçülük özgün vals ezgisi), akşam, tahta ve uygulamada lofi, kapanış ve takipte `festive` (oktavlı ezgi, pad, sekizlik çanlar). Dışarıda rüzgâr; parmak ucu adımları pizzicato. Konuşma altında müzik `voiceDuck` ile kısılır (satır başına ses–müzik farkı 14–24 dB; önceki reelslerde aynı ölçümle 6–22 dB).

**Seslendirme (videodaki hali; sekiz satır da ilk denemede marka sesine uydu, 3,39–4,96 dB)**
1. `[energetic]` Yılbaşına bir hafta var. Pamuk'un cebinde yüz lira.
2. `[curious]` Kendine kahve mi alsın, yoksa kütüphanede yalnız çalışan Fıstık'a mı?
3. `[curious]` Sen olsan? Kendine mi, başkasına mı?
4. `[excited]` İki Pamuk'la deneyelim: biri kendine aldı, öteki Fıstık'ın gizli Noel Baba'sı oldu.
5. `[excited]` Bir deneyde, parayı başkasına harcayanlar akşam daha mutlu çıktı.
6. `[dramatic]` Üstelik tutar fark etmedi: beş dolar da, yirmi dolar da.
7. `[dramatic]` Mutluluk tutarda değil. Hediyelere baştan küçük bir limit koy.
8. `[playful]` Bu yılbaşı yüz lirayla kimi sevindirirdin? Yoruma yaz!
9. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/noel/words.json`; satırlar tek dosyada döküldü, döküm metinle birebir aynı).

**Mevsimsiz sürüm (`out/gizli-iyilik.mp4`, 34,5 sn):** yılbaşına iki ay varken paylaşılabilsin diye yılbaşı izleri çıkarıldı; kurgu, araştırma ve uygulama aynı. Açılış "Sınav haftası. Pamuk'un cebinde yüz lira." (Fıstık zaten sınav haftası kıyafetiyle kütüphanede), 4. satır "İki Pamuk'la deneyelim: biri kendine aldı, öteki gizlice Fıstık'ın masasına bıraktı." (ilk deneme "öteki Fıstık'a gizlice bıraktı" Scribe dökümünde "fıstığı gizlice bıraktı" çıktı, "Fıstık'ı bıraktı" gibi duyulabildiği için kullanılmadı), kapanış "Sen yüz lirayla kimi sevindirirdin? Yoruma yaz!". Üç yeni satır ilk denemede marka sesine uydu (3,59–4,26 dB). Ekranda Noel Baba şapkası yerine kışlık bere (`pamuk@winter`), ağaç yerine alçak kitaplık (Pamuk onun arkasına saklanır), notta "KOLAY GELSİN", ipteki süs yerine kenarı saniye saniye dolan sayaç; müzikte ve efektlerde kızak çanı yok. reels.json'da `"season": "kis"`; zaman çizelgesi yeni satırların ölçülmüş sürelerinden hesaplandı.

**Kapanış kutusu:** "Bu yılbaşı 100 TL'yle kimi sevindirirdin?" (seslendirmeyle aynı) · çip: "Yoruma yaz" · ardından takip kartı
**Uygulamayla bağı:** Bütçe ve planlar → Kategori limitleri → + Limit: Hediye için aylık limit (örnek 300 TL). Fıstık'a alınan 100 TL'lik kahve Hediye'ye yazılınca çubuk 100 / 300'e dolar. Araştırmaya göre mutluluğu tutar değil kime harcandığı belirliyor; küçük bir hediye limiti hem sevindirmeye yeter hem yılbaşı harcamalarını sınırlar. #yılbaşı etiketi (Raporlar'da toplamı) ve ortak hediyede "Hesabı bölüş" açıklamada.
**Açıklamanın ilk satırı:** Gizli Noel Baba: 100 TL'yi kendine mi harcarsın, başkasına mı? 🎁
**Doğrulama sonucu:** Dunn, Aknin ve Norton (2008), *Science* 319(5870): 1687–1688, "Spending Money on Others Promotes Happiness". Saha deneyinde 46 kişiye sabah 5 ya da 20 dolar verildi, gün bitmeden kendilerine ya da başkasına (hediye ya da bağış) harcamaları istendi; akşam başkasına harcayanlar daha mutlu olduklarını bildirdi, tutarın etkisi yoktu (Harvard Gazette; Norton: "$5 or $20, didn't matter at all"). Ayrı bir ankette 109 öğrenci tersini tahmin etti: kendine harcamanın ve 20 doların daha çok mutlu edeceğini sandılar. Yinelemeler: Aknin, Dunn, Proulx, Lok ve Norton (2020, *JPSP*) kayıtlı yineleme raporunda laboratuvarda başkasına harcayanlar daha mutluydu, harcamayı hatırlatan deneylerde etki küçük ya da yoktu (büyüklük yönteme bağlı); Kim ve ark. (2022, *PLOS ONE*) 133 kişilik yakın yinelemede özgün analizle anlamlı fark bulamadı, keşif amaçlı başka bir ölçümde etki aynı yöndeydi. Bu yüzden videoda "bir deneyde … daha mutlu çıktı" denir, etki büyüklüğü verilmez, göstergeler temsilî. Makalenin tam metnine bu ortamdan erişilemedi; rakamlar Harvard Gazette, ScienceDaily ve yinelemelerin özetlerinden. Hikâyedeki TL tutarları örnek.

---

## 12. Kayıp bilet
**Durum:** üretildi (`out/kayip-bilet.mp4`, 24,23 sn; serinin ilk 20–25 sn'lik reelsi) · **Tür:** tiyatro gecesi (Hamlet göndermeli) · **Oyuncular:** papyonlu Fıstık (`fistik@bowtie`), gişede Karamel
**Fikir:** "Bileti kaybettin. Yenisini alır mısın?" Aynı 200 TL'lik kayıp bilet olarak gidince insanların yarısından fazlasını geri döndürüyor, para olarak gidince döndürmüyor. İzleyici önce bilet evreninde karar verir; sonra ekran ikiye bölünür ve para evreni yanına gelir.

**Kanca (0. kare):** Gece, tiyatro girişi: ışıklı TİYATRO tabelası, "BU GECE: HAMLET" panosu, kırmızı halı, pirinç direkler; kemerli kırmızı kapının önünde papyonlu Fıstık patileri havada, "BİLET · 200 TL" yazılı bilet rüzgârda patisinin yanından uçuyor. Kutu: **"Bileti kaybettin. Yenisini alır mısın?"**

**Akış (videodaki zamanlar)**
- 0–2,2 sn: Kanca; seslendirme 0,15'te. Bilet sağ üste savrulur, yapraklar soldan geçer, rüzgâr çizgileri; "kayıp"ta (1,42) Fıstık'ın patisi yüzünde, başının yanında kırmızı "!", alt vuruş; 2,1'de melodram akoru.
- 2,25–4,0 sn: "Gişe: 200 lira daha!": kamera gişeye kayar (çizgili tente, GİŞE tabelası, pencerede bileti uzatan Karamel, BİLET 200 TL panosu). "daha"da (3,41) pano kırmızı parlar, kasa sesi, Fıstık cüzdanını çıkarır. Kutu: "Bilet 200 TL'ydi. Yenisi de 200 TL".
- 4,0–4,95 sn: "Alır mısın?": kamera Fıstık'a döner, kalp atışı başlar. Kutu: "Sen olsan? Yenisini alır mısın?" (sayım başlayınca kapanır: soluk hâli "BU GECE: HAMLET" panosunun üstüne biniyordu).
- 4,95–7,95 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar; halka ve "KARAR VER / AL mı, DÖN mü? Yoruma yaz". Fıstık cüzdanı Hamlet'in kafatası gibi havada tutar, balonda "ALMAK YA DA ALMAMAK?", bir gişeye bir sokağa bakar; tabela ampulleri kalp atışıyla yanar.
- 7,95 sn: Fıstık döner: kırmızı "DÖNDÜ" damgası, cüzdan cebe girer.
- 8,1–10,55 sn: "Fıstık döndü: Bana 400'e patlar!": Fıstık lambaya doğru yürür; "Bana"da (9,22) balonda "200 + 200", "400'e"de (9,56) kırmızı "= 400" ve aşağı kayan düdük. Kutu: "Fıstık döndü. Kafasında bilet 400 TL!"
- 10,7 sn: Ekran ikiye bölünür (kadife-pirinç şerit): solda BİLET DÜŞTÜ (aynı evren: Fıstık lambanın altında, tepesinde yağmur bulutu), sağda PARA DÜŞTÜ (öbür evren). Kutu: "Bilet değil de 200 TL düşseydi?"
- 10,7–12,75 sn: Sağda Fıstık neşeyle gişeye gelir; "para"da (11,9) cebinden 200 TL uçar, Fıstık arkasından bakar, omuz silker.
- 12,75–14 sn: Sağda Karamel bileti uzatır, bilet Fıstık'ın patisine uçar: yeşil ALDI damgası, kasa; kapı açılır, içeriden ışık ve alkış.
- 12,9–15,9 sn: "Gerçek deneyde: %88'e %46!": kartların gövdesi açılır (13,6), sağda %88, solda %46 ALDI sayacı ve çubuğu; altta "Kaynak: Tversky ve Kahneman 1981 · üniversite öğrencileri". Kutu: "Parayı kaybeden aldı, bileti kaybeden döndü".
- 15,95–18,0 sn: "Oysa kayıp aynı: 200 lira!": "kayıp"ta (16,36) iki evrende de aynı Cep Defteri satırı yazılır, "Kayıp −200 TL"; "aynı"da (16,71) ortada "="; "200 lira"da (17,14) iki satır birlikte zıplar. Kutu: "Oysa iki kayıp da aynı 200 TL".
- 18,05–20,65 sn: Kapanış sorusu; iki Fıstık kameraya bakar, kartlar başlıklarına (BİLET DÜŞTÜ / PARA DÜŞTÜ) iner. Kutu: "Hangisi daha çok koyar: bilet mi, para mı?" + "Yoruma yaz" + "Kaybı da Cep Defteri'ne yaz".
- 20,7–23,68 sn: Ortak takip satırı ve takip kartı; 23,2'de Fıstık'ın patisi "Takip et"e basar.
- 23,68–24,23 sn: Işıklar söner, dairesel geçişle yeniden kanca (döngü). Sahne kökü `isolation: isolate`: karartma ve bölme şeridi döngü sahnesinin üstüne binmez.

**Müzik:** kancada `melodrama` (alçak tremolo, "kayıp"tan sonra vurucu akor), gişe ve soruda `thriller`, karar anında müzik yok (bant durması), döndükten sonra `ragtime` (minör, seyrek), bölünmüş ekranda ve araştırmada `lofi`, ders, soru ve takipte `pop`, döngüde yine `melodrama`. Kancada rüzgâr, sol panelde ince yağmur. Konuşma altında müzik `voiceDuck` ile kısılır. Miks −14,0 LUFS, tepe −2,5 dBFS.

**Seslendirme (videodaki hali)**
1. `[dramatic]` Fıstık'ın tiyatro bileti kayıp! (ikinci deneme, 5,27 dB)
2. Gişe: iki yüz lira daha! Alır mısın? (`eleven_multilingual_v2`, etiketsiz, 5,34 dB. İlk metin "Yenisi iki yüz lira. Alır mısın?" yedi denemede, dört tonda ve iki modelde 5,77–7,09 dB'de kaldı; cümle değişince tuttu.)
3. `[dramatic]` Fıstık döndü: Bana dört yüze patlar! (4,52 dB)
4. `[excited]` Peki bilet değil de, para düşseydi? (4,83 dB)
5. `[excited]` Gerçek deneyde: yüzde seksen sekize kırk altı! (4,71 dB)
6. Oysa kayıp aynı... iki yüz lira! (`eleven_multilingual_v2`, etiketsiz, 4,25 dB; `[dramatic]` v4 iki denemede 5,74 dB)
7. `[playful]` Hangisi daha çok koyar: bilet mi, para mı? (altyazısız, 3,58 dB)
8. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/bilet/words.json`; dökümler metinle birebir aynı). ElevenLabs akışı: "Cep Defteri · Kayıp bilet seslendirme".

**Kapanış kutusu:** "Hangisi daha çok koyar: bilet mi, para mı?" · çipler: "Yoruma yaz", "Kaybı da Cep Defteri'ne yaz" · ardından takip kartı
**Uygulamayla bağı:** Kayıp da bir harcamadır. Cep Defteri'ne yazınca iki evrende de aynı satır çıkar ("Kayıp −200 TL") ve kullanılabilir para aynı kalır; yeni bilet kararı kafadaki "tiyatro hesabına" değil, kalan paraya göre verilir.
**Açıklamanın ilk satırı:** Bileti kaybettin: yenisini alır mısın? 🎭
**Doğrulama sonucu:** Tversky ve Kahneman (1981), "The Framing of Decisions and the Psychology of Choice", *Science* 211(4481): 453–458. Katılımcılar Stanford ve British Columbia Üniversitesi öğrencileri; sınıfta kısa anket. Bilet 10 dolar: 10 dolarlık banknotunu kaybettiğini düşünenlerin %88'i yine bilet alırım dedi, aldığı bileti kaybettiğini düşünenlerde oran %46. Yazarlara göre ikinci bilet aynı "tiyatro hesabına" yazıldığı için oyun 20 dolara mal olmuş gibi geliyor. Makalenin tam metnine bu ortamdan erişilemedi (ağ kuralı); yüzdeler ve örneklem tanımı ikincil kaynaklardan (ders kitabı özeti, Indiana Public Media; iki soruda da yaklaşık 200 kişi). Videodaki 200 TL örnek tutar. Kavram akrabaları: Bulunmuş para (paranın etiketi yok) ve Batık maliyet (geri gelmeyecek parayı karara katma); bu reels "aynı kayıp, iki farklı karar"ı gösterir.

---

## 13. Bedava sihirbazı
**Durum:** üretildi (`out/bedava-sihirbazi.mp4`, 24,73 sn) · **Tür:** sihir şovu · **Oyuncular:** silindir şapkalı, değnekli sihirbaz Diken (şapka sprite üstünde ayrı katman: `SH_TOPHAT`, Bot teorisi'ndeki çizim), gönüllü Ceviz
**Fikir:** Aynı 14 liralık fark, ucuz ürün bedava olunca tercihi tersine çeviriyor. İzleyici önce iki fiyatı ve Ceviz'in seçimini görür; sihirbaz iki fiyatı da 1'er lira düşürür ve karar izleyiciye kalır.

**Kanca (0. kare):** Kırmızı kadife perde, altın saçaklı drape, üç spot; mor örtülü, yıldızlı "BÜYÜK DİKEN" masasında trüf ve şeker, arkalarında TRÜF 15 TL ve ŞEKER 1 TL kartları; solda silindir şapkalı Diken değneğini şekere uzatmış, sağda Ceviz. Altta sahne ışıkları ve seyirci başları. Kutu: **"Bu numaraya herkes kanıyor"**

**Akış (videodaki zamanlar)**
- 0–3,25 sn: Kanca; seslendirme 0,12'de. "15"te (0,44) trüf kartı, "1 lira"da (1,44) şeker kartı zıplar; "trüfü"nde (2,5) Ceviz'in patisi trüfü gösterir, TRÜF kartının üstünde yeşil onay.
- 3,29–4,36 sn: "Abrakadabra!": kamera Diken'e yaklaşır, değnek yukarı kalkar, ucunda dönen kıvılcımlar, Diken zıplar. Kutu: "Abrakadabra: ikisi de 1 TL ucuz".
- 4,36 sn: Değnek kartlara iner: beyaz flaş, iki kartın üstünde duman, renkli kıvılcımlar; kartlar döner: 15 TL çizilir 14 TL olur, 1 TL çizilir yeşil parlayan BEDAVA olur.
- 5,89–6,4 sn: "Şimdi?": kamera Ceviz'e döner, kalp atışı başlar. Kutu: "Sen olsan? TRÜF mü, ŞEKER mi?" (sayımda soluklaşır).
- 6,4–9,4 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar; halka ve "KARAR VER / T mi, Ş mi? Yoruma yaz"; Ceviz'in patisi iki kart arasında gider gelir, BEDAVA kartı kalp atışıyla parlar.
- 9,4 sn: Ceviz şekeri kapar: şeker kucağına uçar, "BEDAVA!" yazısı, konfeti, seyirci zıplar, alkış.
- 9,52–12,5 sn: "Ceviz bedavaya koştu. Fark hâlâ 14 lira!": "Fark"ta (11,08) pano açılır: ÖNCE 15 − 1 = 14 TL, SONRA 14 − 0 = 14 TL; "14"te (11,78) iki "14 TL" parlar. Kutu: "Ceviz bedavaya koştu. Fark hâlâ 14 TL!"
- 12,62–15,6 sn: "Gerçek deneyde: %27'den %69'a!": kart "ŞEKERİ SEÇENLER": 1 TL iken %27 (13,81), BEDAVA iken %69 (14,81); altta "Kaynak: Ariely 2008 · Shampanier, Mazar ve Ariely 2007". Kutu: "Fark aynı kaldı, tercih tersine döndü".
- 15,71–18,2 sn: "Bedava görünce hesap yapmayı bırakıyoruz!": pano geri gelir, "Bedava"da (15,83) üstüne yeşil "BEDAVA!" çıkartması şaplak diye yapışır, hesap kapanır. Kutu: "Bedava görünce hesap duruyor".
- 18,29–21,1 sn: Kapanış sorusu; masanın önünde Cep Defteri satırı yazılır: "Bedava kargo −250 TL". Kutu: "Bedava kargo için sepete en son ne ekledin?" + "Yoruma yaz" + "Eklediğin ürün, kargonun fiyatı".
- 21,2–24,18 sn: Ortak takip satırı ve takip kartı; 23,7'de Ceviz'in patisi "Takip et"e basar, Diken şapkasını sallar.
- 24,18–24,73 sn: Işıklar söner, dairesel geçişle yeniden kanca (döngü). Kıvılcımlar ilk karede değil 0,3 sn'de başlar: kapakta şeker açıkta kalır.

**Müzik:** kancada `masal` (minör, müzik kutusu, çansız), "abrakadabra"dan sayıma `quiz` (sayımda bant durması), Ceviz bedavaya koşunca `ragtime`, araştırmada `lofi`, ders, soru ve takipte `pop`, döngüde yine `masal`. Büyüde yükseliş, basamaklı çan, duman patlaması ve zil; kararda konfeti ve alkış. Konuşma altında müzik `voiceDuck` ile kısılır. Miks −13,8 LUFS, tepe −2,4 dBFS.

**Seslendirme (videodaki hali; altı satır da ilk denemede marka sesine uydu, 3,38–4,80 dB)**
1. `[energetic]` Trüf on beş, şeker bir lira. Ceviz trüfü seçti!
2. `[excited]` Abrakadabra! İkisi de bir lira ucuz. Şimdi?
3. `[dramatic]` Ceviz bedavaya koştu. Fark hâlâ on dört lira!
4. `[excited]` Gerçek deneyde: yüzde yirmi yediden, altmış dokuza!
5. `[dramatic]` Bedava görünce hesap yapmayı bırakıyoruz!
6. `[playful]` Sen bedava kargo için sepete en son ne ekledin? (altyazısız)
7. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı)

Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/sihir/words.json`; dökümler metinle birebir aynı). ElevenLabs akışı: "Cep Defteri · Bedava sihirbazı seslendirme".

**Kapanış kutusu:** "Bedava kargo için sepete en son ne ekledin?" · çipler: "Yoruma yaz", "Eklediğin ürün, kargonun fiyatı" · ardından takip kartı
**Uygulamayla bağı:** Kargo bedava olsun diye sepete eklediğin ürünü ayrı yaz: kargonun gerçek fiyatı o. Masadaki Cep Defteri satırı bunu gösterir: "Bedava kargo −250 TL".
**Açıklamanın ilk satırı:** 15 TL'lik trüf mü, 1 TL'lik şeker mi? Şimdi ikisi de 1 TL ucuz 🎩
**Doğrulama sonucu:** Shampanier, Mazar ve Ariely (2007), "Zero as a Special Price: The True Value of Free Products", *Marketing Science* 26(6): 742–757. Videodaki rakamlar Ariely'nin kendi anlatımından (*Predictably Irrational*, 2008; Time dergisi yazısı): bir stantta Lindt trüf 15 sent, Hershey's Kiss 1 sent iken alıcıların %73'ü trüfü seçti; ikisi de 1 sent düşünce (14 sent ve bedava) trüfü seçenler %31'e indi, yani şekeri seçenler yaklaşık %27'den %69'a çıktı. Makaledeki deneylerde fiyatlar ve oranlar farklı (ör. 14 ve 1 sentten 13 sente ve bedavaya; "hiçbiri" seçeneğiyle), yön aynı: ucuz ürün bedava olunca talebi sıçrıyor, pahalının payı düşüyor. Ariely'nin başka bir denemesinde (26 sentlik trüf) bedava Kiss'i seçenler %90'a çıktı. Makalenin tam metnine bu ortamdan erişilemedi (ağ kuralı); rakamlar Ariely'nin yazısından ve ikincil kaynaklardan. Bu yüzden ekrandaki kaynak satırı önce kitabı (Ariely 2008) sayar. TL tutarları örnek.

---

## 14. Taksitzilla
**Durum:** üretildi (`out/taksitzilla.mp4`, 24,28 sn; serinin ilk reklam reelsi: sonda ortak takip satırı, takip kartının altında "Uygulama: link profilde" hapı) · **Tür:** dev canavar filmi · **Oyuncular:** Fıstık, üç minik canavar (TELEFON, KULAKLIK, MONT), dev Taksitzilla
**Fikir:** "Ayda sadece…" denince taksit küçük görünür. Üç sevimli minik taksit birleşince ayda 2.750 TL'lik dev olur ve harçlığın keyif kısmını (KAHVE, SİNEMA) yer. Fikir listesinin 49. maddesi.

**Kanca (0. kare):** Gece çatı katı; arkada neon tabelalı şehir (KAHVE, SİNEMA, MARKET, YURT), ay ve yıldızlar; önde KARGO kutuları. Turkuaz minik canavar kutusunun önünde, sağ patisindeki çubukta "TELEFON / 1.250 TL / × 12 ay" pankartı; sağda keyifli Fıstık. Kutu: **"Ayda sadece 1.250 TL mi?"**

**Akış (videodaki zamanlar)**
- 0–2,55 sn: Kanca; seslendirme 0,12'de. "1.250"de (1,65) pankart zıplar.
- 2,6–5,8 sn: "Yanına kulaklık: 500. Mont: 1.000 lira!": kutu kapakları açılır; "kulaklık"ta (3,04) kulaklıklı mor canavar fırlar, "500"de (3,78) pankartı; "Mont"ta (4,74) atkılı kırmızı canavar, "1.000"de (5,24). Fıstık sevinçle el sallar. Kutu: "Sonra kulaklık 500 TL, mont 1.000 TL".
- 5,85–7,4 sn: "Üçü birden ayda kaç lira?": canavarlar öne sıçrar, kalp atışı başlar. Kutu: "Sen hesapla: üçü birden ayda kaç TL?" (sayımda soluklaşır).
- 7,45–10,45 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar; halka ve "HESAPLA / Ayda kaç TL? Yoruma yaz"; pankartlar kalp atışıyla zıplar, Fıstık patisi yüzünde düşünür.
- 10,45 sn: Birleşme: canavarlar ortaya sıçrar, flaş, gümbürtü, duman; pankartlar uçup devin göğsünde birleşir.
- 10,6–11,45 sn: Kamera geri çekilir; şehrin arkasından dev Taksitzilla yükselir ve kükrer (10,75–11,6); göğsünde "AYDA / 2.750 TL / 1.250 + 500 + 1.000". Fıstık çatıda titrer. Kutu: "Ayda 2.750 TL: Taksitzilla uyandı!"
- 11,6–13,72 sn: "2.750! Taksitzilla uyandı!": "Taksitzilla"da (12,69) KAHVE tabelası kopup ağzına uçar (ham, neon söner, pencereler kararır), "uyandı"da (13,39) SİNEMA.
- 13,9–16,1 sn: "Parça parça ödeyince toplamı görmüyoruz!": kart "BAĞIŞ DENEYİ: AYNI PARA": "“Günde 1 dolar” → DAHA ÇOK EVET" (14,28), "“Yılda 350 dolar” → DAHA AZ EVET" (15,15), ders satırı "Parçaya bölünen fiyat ucuz görünür" (15,65); altta zeminli kaynak satırı "Kaynak: Gourville 1998 · Journal of Consumer Research".
- 16,15–18,8 sn: Cep Defteri, Özet: "Kullanılabilir para · Ay sonuna kadar"; "hepsini"de (16,93) yaklaşan taksitler alt alta (Telefon 1/12, Kulaklık 1/6, Mont 1/3, "Her ay · … taksit"), "toplar"da (17,33) tutar basamak basamak 6.900 → 5.650 → 5.150 → 4.150 TL, "kalanı"nda (17,89) yeşil, "gösterir"de (18,19) "günde yaklaşık 180 TL · 23 gün". Kutu: "Cep Defteri'nde taksitler alt alta, kalan ortada".
- 18,85–20,75 sn: Kapanış sorusu (altyazısız): kutu "Senin şu an kaç taksitin var?" + "Yoruma yaz".
- 20,8–23,7 sn: Ortak takip satırı ve takip kartı; 21,3'te altında "Uygulama: link profilde · Android · ücretsiz" hapı; 23,25'te Fıstık'ın patisi "Takip et"e basar, düğme "Takip ediliyor" olur.
- 23,73–24,28 sn: Karartma, dairesel geçişle yeniden kanca (döngü).

**Müzik:** kancada `chip`, soru ve sayımda `quiz` (sayımda bant durması), dev canavarda `horror`, araştırmada `lofi`, uygulama, soru ve takipte `pop`, döngüde yine `chip`. Kutu kapağı, minik canavar cıyakları, pankart vuruşları, kalp atışı ve sayım; birleşmede gümbürtü ve yer gürlemesi, kükreme (seslendirmeden önce biter), tabela yemede neon sönmesi ve "ham"; arkada gece rüzgârı ve uzak şehir uğultusu. Konuşma altında müzik `voiceDuck` ile kısılır. Miks −14,3 LUFS, tepe −2,6 dBTP.

**Seslendirme (videodaki hali; hepsi voice_check'te UYGUN)**
1. `[energetic]` Telefon: ayda sadece bin iki yüz elli lira! (3,78 dB)
2. `[excited]` Yanına kulaklık: beş yüz. Mont: bin lira! (4,24 dB)
3. `[curious]` Üçü birden ayda kaç lira? (4,31 dB)
4. İki bin yedi yüz elli! Taksitzilla uyandı! (`eleven_multilingual_v2`, etiketsiz, 4,09 dB; `[dramatic]` v4 iki denemede 6,12 ve 5,83 dB)
5. `[dramatic]` Parça parça ödeyince toplamı görmüyoruz! (3,89 dB)
6. `[excited]` Cep Defteri hepsini toplar, kalanı gösterir! (4,37 dB)
7. `[playful]` Senin şu an kaç taksitin var? (altyazısız, 4,55 dB)
8. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/taksit/words.json`). ElevenLabs akışı: "Cep Defteri · Taksitzilla seslendirme".

**Kapanış kutusu:** "Senin şu an kaç taksitin var?" · çip: "Yoruma yaz" · ardından takip kartı (altında "Uygulama: link profilde" hapı)
**Uygulamayla bağ:** Her taksiti Bütçe'de "Taksitli ödeme" planı olarak yaz: kullanılabilir para yaklaşan taksitleri baştan düşer ve Özet'te "günde yaklaşık … TL" görünür; yaklaşan ödemelerde "1/12" gibi etiketlenir.
**Açıklamanın ilk satırı:** "Ayda sadece 1.250 TL" ama üçü birden ayda kaç TL? 🦖
**Doğrulama sonucu:** Gourville (1998), "Pennies-a-Day: The Effect of Temporal Reframing on Transaction Evaluation", *Journal of Consumer Research* 24(4): 395–408. Bağış senaryosunda aynı tutar günlük ("günde 1 dolar") ya da yıllık ("yılda yaklaşık 350 dolar") istendi; küçük tutarda günlük çerçeve daha çok kabul aldı. İkincil kaynaklardaki yüzdeler tutarsız olduğu için ekranda yalnız yön var ("daha çok / daha az evet"); makalenin tam metnine bu ortamdan erişilemedi (ağ kuralı). Atlas ve Bartels (2018) büyük tutarlarda bu çerçevenin tersine dönebileceğini not eder. Taksit tutarları ve kullanılabilir para örnek. reels-analiz turu: 12 izleyici-ajandan 10'u tamamladı (iki Opus değerlendirici durduruldu); v2 düzeltmeleri: kapanışta tek çağrı, araştırma kartına ders satırı ve okunur kaynak satırı, telefon ekranı alt güvenli alanın üstünde, tutar ara değersiz, kükreme seslendirmeden önce, dev etiket binanın üstünde; sonda İNDİR satırı yerine ortak takip satırı ve kartı (CLAUDE.md), indirme yolu kartın altındaki hapta.

---

## 15. Para Mahkemesi
**Durum:** üretildi (`out/para-mahkemesi.mp4`, 24,08 sn; reklam reelsi: sonda ortak takip satırı, takip kartının altında "Uygulama: link profilde" hapı) · **Tür:** mahkeme · **Oyuncular:** hakim Bilge (cübbe, tokmak), sanıklar Ceviz ve Diken
**Fikir:** Hesap eşit bölünecekse herkes biraz daha fazla ısmarlar; az yiyen fazlasını öder. İzleyici jüridir: EŞİT mi, AYRI mı? Fikir listesinin 33. maddesi.

**Kanca (0. kare):** Karanlık mahkeme salonu, ahşap paneller, altın terazi, spot ışıkları; kürsüde cübbeli hakim Bilge, kanadında tokmak; önde ayakta Ceviz (çorba) ve Diken (biftek + tatlı), aralarında sehpalarda kartlar "CEVİZ / ÇORBA / 200 TL" ve "DİKEN / BİFTEK+TATLI / 1.000 TL". Kutu: **"Jüri sensin: hesap nasıl bölünür?"**

**Akış (videodaki zamanlar)**
- 0–3,75 sn: Kanca; 0,15'te tokmak iner, salon uğultusu susar; seslendirme 0,12'de. "çorba"da (0,45) Ceviz höpürdetir, 0,6'dan itibaren kamera Ceviz'e; "200"de (1,35) kartı zıplar. "Diken"de (2,15) spot ve kamera Diken'e; "biftek"te cızırtı, "tatlı"da zil, "1.000"de (3,52) kart ve yazar kasa.
- 3,8–5,78 sn: "Diken, eşit bölelim diyor. Sen?": "eşit"te (4,38) Diken'in balonu "EŞİT BÖLELİM!" (bu sürede altyazı yok), Ceviz şaşırır; "Sen?"de (5,58) kamera geri çekilir, kalp atışı. Kutu: "Sen olsan? EŞİT mi, AYRI mı?"
- 5,85–8,85 sn: Karar anı (gerçek 3 sn): müzik ve altyazı susar; halka ve "KARAR VER / EŞİT mi, AYRI mı? Yoruma yaz"; Bilge'nin tokmağı havada, her saniye hafifçe iner.
- 8,85 sn: Tokmak iner (vurucu akor, flaş).
- 9,05–11,48 sn: "Eşit bölünce Ceviz, 400 lira fazla öder!": pano "EŞİT: 1.200 ÷ 2 = 600 TL" (9,35), "CEVİZ: yedi 200, öder 600" (9,72), "400"de (10,35) kırmızı "+400 TL" damgası, hüzünlü trombon.
- 11,6–14,7 sn: "Gerçek deneyde: eşit bölünce sipariş üçte bir arttı!": kart "RESTORAN DENEYİ · 6 KİŞİLİK MASALAR": "Ayrı ödeyince" (12,5) ve "Eşit bölününce" (13,4) çubukları, "+1/3", ders satırı "Eşit bölününce kişi başı ≈ 1/3 fazla sipariş" (13,9); altında zeminli kaynak satırı.
- 14,65–17,7 sn: Cep Defteri, Yeni işlem: "1.200 TL · Yemek & kafe · Hesap: Banka"; "hesabı"nda (15,63) "Hesabı bölüş" açılır, Diken seçilir; "kim"de (16,53) "Diken payı 1.000 TL" yazılır ve not "Senin harcaman 200 TL olarak yazılır; Diken sana 1.000 TL borçlu olur."; 17,1'de Kaydet; 17,39'da "✓ Bölüşüldü · senin payın 200 TL, Diken 1.000 TL borçlu".
- 17,75–20,55 sn: Kapanış sorusu (altyazısız): kutu "Siz nasıl bölüyorsunuz?" + "Yoruma yaz".
- 20,6–23,5 sn: Ortak takip satırı ve takip kartı; 21,1'de altında "Uygulama: link profilde · Android · ücretsiz" hapı; 23,05'te Ceviz'in patisi "Takip et"e basar, düğme "Takip ediliyor" olur.
- 23,53–24,08 sn: Karartma, döngü.

**Müzik:** kancada `ragtime` (sessiz film komedisi), soruda `thriller` (sayımda bant durması), kararda `melodrama` (tokmak anında vurucu akor), araştırmada `lofi`, uygulama, soru ve takipte `pop`, döngüde `ragtime`. Salon uğultusu, tokmak, höpürtü, ızgara cızırtısı, yazar kasa, Diken'in burun çekişi, kalp atışı ve sayım, damga, hüzünlü trombon, uygulama tıkları. Miks −14,1 LUFS, tepe −2,8 dBTP.

**Seslendirme (videodaki hali)**
1. `[energetic]` Ceviz çorba içti: iki yüz. Diken biftek ve tatlı: bin! (5,35 dB)
2. `[curious]` Diken, eşit bölelim diyor. Sen? (5,30 dB)
3. `[dramatic]` Eşit bölünce Ceviz, dört yüz lira fazla öder! (4,87 dB)
4. `[excited]` Gerçek deneyde: eşit bölünce sipariş üçte bir arttı! (4,66 dB)
5. `[excited]` Cep Defteri'nde hesabı bölüş: kim ne yediyse o! (4,31 dB)
6. Siz nasıl bölüyorsunuz: eşit mi, kim ne yediyse mi? (`eleven_multilingual_v2`, etiketsiz, 4,54 dB; `[playful]` v4 iki denemede 5,55 ve 5,99 dB; altyazısız)
7. `[playful]` Her hafta bir para tuzağı. Kaçırmamak için takip et! (ortak takip satırı, `assets/voice/ortak/takip.mp3`)

Üretilip kullanılmayan: `[dramatic]` "Dava: bin iki yüz liralık hesap!" (süre 25 sn'yi aşmasın diye çıkarıldı). Kelime zamanları ElevenLabs Scribe ile ölçüldü (`assets/voice/mahkeme/words.json`). ElevenLabs akışı: "Cep Defteri · Para Mahkemesi seslendirme".

**Kapanış kutusu:** "Siz nasıl bölüyorsunuz?" · çip: "Yoruma yaz" · ardından takip kartı (altında "Uygulama: link profilde" hapı; "Hep biftek söyleyen arkadaşına gönder" açıklamada)
**Uygulamayla bağ:** Gider girerken "Hesabı bölüş": kendi payın gider olarak, arkadaşının payı alacak olarak yazılır; kim kime ne borçlu Borçlar'da durur.
**Açıklamanın ilk satırı:** Hesap eşit mi bölünmeli, kim ne yediyse mi? ⚖️
**Doğrulama sonucu:** Gneezy, Haruvy ve Yafe (2004), "The Inefficiency of Splitting the Bill", *The Economic Journal* 114(495): 265–280. Restoranda altışar kişilik gruplar; ödeme koşulu (herkes kendi ödüyor, eşit bölüşüyor, yemek bedava) sipariş öncesi biliniyordu. İkincil kaynaklara göre kişi başı ortalama sipariş kendi öderken ≈37,3, eşit bölünürken ≈50,9, bedavayken ≈82,3 (para birimi kaynaklarda tutarsız); oran ≈1,36, ekranda "≈ 1/3 fazla". İki kişilik hikâyede etki daha küçük olabilir; bu yüzden kart deneyin masa boyunu söyler. Makalenin tam metnine bu ortamdan erişilemedi. reels-analiz turu: 12 izleyici-ajandan 10'u tamamladı; v2 düzeltmeleri: kapanışta tek çağrı ("Biftekçi arkadaşına gönder" açıklamaya), opak karar panosu, kartlarda kimin olduğu, araştırma kartında masa boyu ve ders satırı, okunur kaynak satırı, telefon ekranı alt güvenli alanın üstünde, açılış planı daha uzun; sonda İNDİR satırı yerine ortak takip satırı ve kartı (CLAUDE.md), indirme yolu kartın altındaki hapta.

---

## Kaynaklar
- Gneezy, Haruvy ve Yafe (2004): [RePEc](https://ideas.repec.org/a/ecj/econjl/v114y2004i495p265-280.html), [UCSD Rady (PDF)](https://rady.ucsd.edu/_files/faculty-research/uri-gneezy/splitting-bill.pdf), [özet](https://en.wikipedia.org/wiki/Unscrupulous_diner%27s_dilemma)
- Bankrate (2021) borç anketi: [PDF](https://www.bankrate.com/pdfs/pr/20211213-lending-money-survey.pdf)
- Sussman ve Alter (2012): [NYU Stern özeti](https://stern.nyu.edu/experience-stern/faculty-research/adam-alter-exceptional-expense)
- Hershfield ve ark. (2011): [Stanford VHIL](https://vhil.stanford.edu/publications/increasing-saving-behavior-through-age-progressed-renderings-future-self), [CLEAR incelemesi](https://clear.dol.gov/study/increasing-saving-behavior-through-age-progressed-renderings-future-self-hershfield-et-al-2011)
- Mathur ve ark. (2019): [Princeton proje sayfası](https://webtransparency.cs.princeton.edu/dark-patterns), [Nextgov](https://www.nextgov.com/emerging-tech/2019/12/dark-patterns-trick-you-spending-more-online/161859/)
- Allcott ve ark. (2020): [SIEPR](https://siepr.stanford.edu/publications/working-paper/welfare-effects-social-media)
- Chen ve Rao (2007): [RePEc](https://ideas.repec.org/a/oup/jconrs/v34y2007i3p327-340.html), [ScienceDaily](https://sciencedaily.com/releases/2007/05/070515110951.htm)
- C+R Research (2022): [C+R Research](https://www.crresearch.com/blog/subscription-service-statistics-and-costs/), [CNBC](https://www.cnbc.com/2022/06/02/consumers-spend-133-more-monthly-on-subscriptions-than-they-realize.html), [KTVU haberi](https://www.ktvu.com/news/many-underestimate-monthly-subscription-costs-133-survey-2022)
- Peetz ve Buehler (2009): [DOI](https://doi.org/10.1177/0146167209345160) · Peetz (2010) doktora tezi: [Wilfrid Laurier](https://scholars.wlu.ca/etd/1101/)
- Howard, Hardisty, Sussman ve Lukas (2022): [Journal of Marketing Research](https://journals.sagepub.com/doi/full/10.1177/00222437211068025), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC13038220/)
- Blake, Moshary, Sweeney ve Tadelis (2021): [DOI](https://doi.org/10.1287/mksc.2020.1261), [Berkeley Haas](https://newsroom.haas.berkeley.edu/research/buyer-beware-massive-experiment-shows-why-ticket-sellers-hit-you-with-hidden-fees-drip-pricing/), [NBER çalışma kâğıdı](https://www.nber.org/papers/w25186)
- Pratchett, *Men at Arms* (1993), bot teorisi: [terrypratchett.com](https://terrypratchett.com/explore-discworld/sam-vimes-boots-theory-of-socio-economic-unfairness/), [Econlib (eleştirel)](https://www.econlib.org/buying-boots)
- Orhun ve Palazzolo (2019): [DOI](https://doi.org/10.1177/0022243718821660), [SSRN](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2742431), [Washington Post](https://www.washingtonpost.com/news/wonk/wp/2016/03/08/why-the-poor-pay-more-for-toilet-paper-and-just-about-everything-else/), [AMA](https://www.ama.org/2020/03/20/frugality-is-hard-to-afford/)
- Dunn, Aknin ve Norton (2008): [Science](https://www.science.org/doi/10.1126/science.1150952), [Harvard Gazette](https://news.harvard.edu/gazette/story/2008/04/money-spent-on-others-can-buy-happiness/), [ScienceDaily](https://www.sciencedaily.com/releases/2008/03/080320150034.htm), [HBS Working Knowledge](https://www.library.hbs.edu/working-knowledge/spending-on-happiness)
- Aknin, Dunn, Proulx, Lok ve Norton (2020) kayıtlı yineleme: [ResearchGate](https://www.researchgate.net/publication/340468788_Does_spending_money_on_others_promote_happiness_A_registered_replication_report) · Kim ve ark. (2022): [PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0272434), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9451075/)
- Tversky ve Kahneman (1981): [Science](https://www.science.org/doi/10.1126/science.7455683), [Indiana Public Media](https://indianapublicmedia.org/amomentofscience/when-psychology-meets-accounting.php)
- Gourville (1998): [RePEc](https://ideas.repec.org/a/oup/jconrs/v24y1998i4p395-408.html) · Atlas ve Bartels (2018): [JCR (PDF)](https://home.uchicago.edu/~bartels/papers/Atlas-Bartels-2018-JCR.pdf)
- Shampanier, Mazar ve Ariely (2007): [Duke (PDF)](https://people.duke.edu/~dandan/webfiles/PapersPI/Zero%20as%20a%20Special%20Price.pdf), [Semantic Scholar](https://www.semanticscholar.org/paper/Zero-as-a-Special-Price:-The-True-Value-of-Free-Shampanier-Mazar/91783e7de55a3a0f2523b7c4f4f85c12faf5a5bf) · Ariely, Time yazısı: [danariely.com](https://danariely.com/time-magazine/) · özet: [The Decision Lab](https://thedecisionlab.com/reference-guide/psychology/zero-price-effect)
