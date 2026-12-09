# Cep Defteri: çalışma kuralları

## Sürüm hattı: her iş güncel `main`'den başlar
- `main` uygulamanın **yayınlanan** hâlidir (şu an 1.1 hattı; `package.json` → `1.1.x`). Play Store'a giden AAB ve
  Releases'taki "Latest" sürüm yalnız `main`'den derlenir.
- Yeni bir işe başlamadan önce `git fetch origin main` ve dalını **güncel main**'den aç. Main'den eski bir dalda
  (ör. 1.0 hattı) yapılan iş kullanıcıya gitmemeli.
- Neden: 1.0 hattından derlenen sürümler (1.0.181–184, 1.0.191, 1.0.193) 1.1 ile kaydedilmiş veriyi okuyamadı
  ("Kayıtlı veriler okunamadı", ilk açılış ekranı) ve 1.1'deki simge girişlerini kaybettiği için ana ekran simgesi
  açılmaz oldu. `.github/workflows/android.yml` artık eski hattan derlemeyi durdurur; bu denetimi kaldırma.
- İş bitince değişiklik PR ile main'e girer; uzun süre main dışında yaşayan "asıl sürüm" dalı açma.

## Veri biçimi eski ve yeni sürümlerle uyumlu kalmalı
- Kayıtlar cihazda `localStorage` (`cep-defteri:v1:*`) içindedir. Kullanıcı sürümler arasında ileri-geri geçebilir
  (test APK'ları, Play). Yeni alan eklerken eski sürümün okuyabileceğini ve yeni sürümün eski veriyi
  açabileceğini düşün; `src/domain/crossVersion.ts`, `src/store/storage.ts` (kurtarma) ve ilgili testlere bak.
- Okunamayan veri asla silinmez ya da boş veriyle ezilmez; kurtarma kodunu zayıflatma.

## Android simgesi
- Simge girişleri `AndroidManifest.xml`'deki `.Icon_<anahtar>` takma adlarıdır. Takma ad **silme ya da yeniden
  adlandırma**: ana ekrandaki kısayollar ve kayıtlı açık/kapalı durumları onlara bağlıdır.

## Kontrol
- `npm test`, `npm run typecheck`, `npm run build` geçmeden gönderme.
