import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './styles.css';
import { App } from './App';
import { CrashGuard } from './ui/CrashGuard';
import { requestPersistence } from './store/storage';
import { isNative, setupBackButton } from './platform';
import { closeSheet, getNav, go } from './ui/nav';
import { isLocked } from './lock/lockState';
import { getLang } from './i18n/lang';

// <html lang> ilk çizimden önce kayıtlı dile ayarlanır; sonra App dil değişince günceller.
document.documentElement.lang = getLang();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashGuard>
      <App />
    </CrashGuard>
  </StrictMode>,
);
// Uygulama kodu yüklendi: index.html'deki "açılamadı" uyarısı artık gerekmez (ekran hatalarını CrashGuard gösterir).
document.getElementById('boot-fail')?.remove();

requestPersistence();

setupBackButton({ isLocked, hasSheet: () => !!getNav().sheet, closeSheet, isHome: () => getNav().screen === 'home', goHome: () => go('home') });

// Android uygulamasında dosyalar zaten uygulamanın içinde; servis çalışanı yalnız web sürümünde.
if ('serviceWorker' in navigator && import.meta.env.PROD && !isNative()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
