/**
 * Kod bölme: ilk Özet çizimi için gerekmeyen ekran ve sayfalar ayrı parçalarda (chunk) gelir.
 * `lazyNamed` adlı dışa aktarımı React.lazy ile sarar ve bir ön yükleyici kaydeder; `preloadLazy`
 * ilk çizimden sonra, tarayıcı boştayken hepsini sırayla indirir (geçişler anında, çevrimdışı da hazır).
 */
import { Component, lazy, type ComponentType, type ErrorInfo, type LazyExoticComponent, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { t } from '../i18n';
import { crashDetail } from './CrashGuard';

const loaders: (() => Promise<unknown>)[] = [];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyNamed<M extends Record<K, ComponentType<any>>, K extends keyof M & string>(load: () => Promise<M>, name: K): LazyExoticComponent<M[K]> {
  let p: Promise<M> | undefined;
  // Başarısız indirme (ör. çevrimdışı) önbelleğe alınmaz; sonraki deneme yeniden ister.
  const get = () => (p ??= load().catch((e: unknown) => {
    p = undefined;
    throw e;
  }));
  loaders.push(get);
  return lazy(() => get().then((m) => ({ default: m[name] })));
}

type Idle = (cb: () => void, opts?: { timeout: number }) => number;

/** Boşta kalınca kayıtlı parçaları birer birer indirir (ana iş parçacığını meşgul etmeden). */
export function preloadLazy(delay = 600) {
  if (typeof window === 'undefined') return;
  const ric: Idle = (window as unknown as { requestIdleCallback?: Idle }).requestIdleCallback ?? ((cb) => window.setTimeout(cb, 200));
  const queue = [...loaders];
  const next = () => {
    const f = queue.shift();
    if (!f) return;
    ric(() => { f().catch(() => {}).finally(next); }, { timeout: 3000 });
  };
  window.setTimeout(next, delay);
}

/** Parça yüklenirken: kart biçimli, sabit yükseklikte hafif bir iskelet (sayfa zıplamaz). */
export function ScreenSkeleton() {
  return (
    <div className="screen skel" aria-busy="true">
      <div className="skel__head" />
      <div className="card skel__card" />
      <div className="card skel__card skel__card--short" />
    </div>
  );
}

/** Parça indirilemedi mi (dinamik içe aktarma hatası), yoksa ekran çizilirken mi bir hata oldu? */
export function isChunkError(e: unknown): boolean {
  const m = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  return /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(m);
}

/**
 * Beyaz ekran yerine açıklama ve yeniden dene düğmesi. Parça indirilemediyse (web sürümünde çevrimdışı ve önbellekte
 * yok) bağlantı uyarısı; ekran çizilirken hata olduysa (Android uygulamasında parçalar zaten içeride) bunu söyler
 * ve hatanın kısa metnini gösterir (sorun bildirirken ekran görüntüsünde görünsün).
 */
export class ChunkBoundary extends Component<{ children: ReactNode; resetKey?: unknown; quiet?: boolean }, { error: unknown }> {
  state: { error: unknown } = { error: null };
  static getDerivedStateFromError(error: unknown) {
    return { error: error ?? new Error('?') };
  }
  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (!isChunkError(error)) console.error('Ekran hatası', error, info.componentStack);
  }
  componentDidUpdate(prev: { resetKey?: unknown }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  // Çevrimiçiyken indirme hatası çoğunlukla eski sürümün silinmiş parçasıdır: sayfayı yenile. Diğer durumlarda yeniden çiz.
  retry = () => {
    if (navigator.onLine && isChunkError(this.state.error)) location.reload();
    else this.setState({ error: null });
  };
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.quiet) return null;
    const chunk = isChunkError(error);
    return (
      <div className="screen">
        <section className="card chunk-error" role="alert">
          <p>{chunk ? t('app.chunkFailed') : t('crash.body')}</p>
          {!chunk && <p className="crash__detail">{crashDetail(error)}</p>}
          <button className="btn btn--secondary" onClick={this.retry}>
            <RotateCcw size={16} /> {t('app.chunkRetry')}
          </button>
        </section>
      </div>
    );
  }
}
