/**
 * Ana ekranda maskotun puanlama kartı (kural ve metin: playStore.rateNudgeDue). Yalnız Play'den kurulan Android
 * uygulamasında, gerçek veride, birkaç gün kullanıldıktan sonra; yedek hatırlatması açıkken çıkmaz (tek kart yeter).
 */
import { useState } from 'react';
import { Star } from 'lucide-react';
import { useStore, showToast } from '../store/store';
import { useT } from '../i18n';
import { isNative } from '../platform';
import { Mascot } from '../mascot/Mascot';
import { useMascot } from '../mascot/MascotNote';
import { rateNudgeDue, rateNudgeGo, rateNudgeLater, rateNudgeSnapshot } from './playStore';
import { useBackupReminder } from './BackupReminder';
import './rateNudge.css';

export function RateNudgeCard() {
  const t = useT();
  const m = useMascot();
  const data = useStore((s) => s.data);
  const mode = useStore((s) => s.mode);
  const backup = useBackupReminder();
  const [snap] = useState(rateNudgeSnapshot);
  const [hidden, setHidden] = useState(false);
  if (hidden || backup || !rateNudgeDue(data, mode, isNative(), snap.st, snap.askedAt, Date.now())) return null;
  return (
    <section className="rate-nudge" role="status" aria-labelledby="rate-title">
      <div className="rate-nudge__mascot" aria-hidden>
        <Mascot who={m.who} mood="celebrate" size={64} idle lang={m.lang} name={m.name} />
      </div>
      <div className="rate-nudge__body">
        <p id="rate-title" className="rate-nudge__title">{t('rate.title', { name: m.name })}</p>
        <p className="rate-nudge__why">{t('rate.body')}</p>
        <div className="rate-nudge__actions">
          <button
            className="btn btn--primary btn--small"
            onClick={() => {
              setHidden(true);
              showToast(t('rate.thanks', { name: m.name }));
              void rateNudgeGo();
            }}
          >
            <Star size={16} aria-hidden /> {t('rate.go')}
          </button>
          <button className="btn btn--ghost btn--small" onClick={() => { rateNudgeLater(); setHidden(true); }}>{t('rate.later')}</button>
        </div>
      </div>
    </section>
  );
}
