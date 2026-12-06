/**
 * Son çare: ekran çizilirken bir hata olursa boş beyaz ekran yerine açıklama, hatanın kısa metni ve "Yeniden dene"
 * gösterilir. Veri cihazda okunmuş olarak durur; bu ekran hiçbir şey silmez ya da yazmaz.
 * (Uygulama kodu hiç yüklenemezse — ör. çok eski Android System WebView — index.html'deki açılış uyarısı devreye girer.)
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { translate } from '../i18n/core';
import { getLang } from '../i18n/lang';
import type { Lang } from '../domain/types';

/** Sorun bildirirken ekran görüntüsünde görünsün: hata metni ve WebView sürümü. */
export function crashDetail(error: unknown): string {
  const msg = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  const webview = typeof navigator !== 'undefined' ? /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] : undefined;
  return `${msg.slice(0, 200)}${webview ? ` · WebView ${webview}` : ''}`;
}

export class CrashGuard extends Component<{ children: ReactNode }, { error: unknown }> {
  state: { error: unknown } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error ?? new Error('?') };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Ekran hatası', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    let lang: Lang = 'tr';
    try {
      lang = getLang();
    } catch {
      /* depo okunamadıysa Türkçe */
    }
    return (
      <div className="crash" role="alert">
        <h1>{translate(lang, 'crash.title')}</h1>
        <p>{translate(lang, 'crash.body')}</p>
        <button className="btn btn--primary" onClick={() => location.reload()}>{translate(lang, 'crash.retry')}</button>
        <p className="crash__detail">{crashDetail(this.state.error)}</p>
      </div>
    );
  }
}
