/**
 * Son çare: ekran çizilirken bir hata olursa boş beyaz ekran yerine açıklama ve "Yeniden dene" gösterilir.
 * Veri cihazdan okunmuş olarak durur; bu ekran hiçbir şey silmez ya da yazmaz.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { translate } from '../i18n/core';
import { getLang } from '../i18n/lang';

export class CrashGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Ekran hatası', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const lang = getLang();
    return (
      <div className="crash" role="alert">
        <h1>{translate(lang, 'storage.crashTitle')}</h1>
        <p>{translate(lang, 'storage.crashBody')}</p>
        <button className="btn btn--primary" onClick={() => location.reload()}>{translate(lang, 'storage.crashRetry')}</button>
      </div>
    );
  }
}
