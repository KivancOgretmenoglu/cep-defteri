/**
 * 1.0.181–184 onarımının ikinci adımı (bkz. src/domain/crossVersion.ts, storage.ts): asıl (1.1 döneminde yazılmış)
 * kayıt cihazdaki kopyalarda bulunamadıysa otomatik yedeklere bakılır (Android: Belgeler/CepDefteri, son 7 gün;
 * tarayıcı: son 5 günün kopyası). En yeni asıl kayıttan, 1.0.184'ün düşürdüğü hisse/fon açılış kalemleri ve ayarlar
 * şimdiki veriye geri konur; sonradan girilen kayıtlar olduğu gibi kalır. Bir kez yapılır.
 */
import type { Data } from '../domain/types';
import { absentSettingKeys, accountsMissingLots, restoreDropped } from '../domain/crossVersion';
import { listAutoBackups, storagePermissionGranted } from '../native/autoBackup';
import * as storage from './storage';
import { getState, replaceData, showWarning } from './store';

let started: Promise<void> | null = null;

export function finishCrossRepair(): Promise<void> {
  started ??= run().catch(() => undefined);
  return started;
}

async function run(): Promise<void> {
  const st = storage.crossRepair();
  if (!st || st.state !== 'pending' || getState().mode !== 'real') return;
  // Eski Android'de dosya izni yoksa klasör okunamaz: "bulunamadı" denmez, izin verilince yeniden denenir.
  if (!(await storagePermissionGranted())) return;
  let best: { data: Data; at: string } | null = null;
  for (const e of await listAutoBackups()) {
    let raw: string;
    try {
      raw = await e.read();
    } catch {
      continue;
    }
    const o = storage.originalOf(raw);
    const at = o?.at || e.day;
    if (o && (!best || at > best.at)) best = { data: o.data, at };
  }
  if (!best) {
    storage.setCrossRepair({ ...st, state: 'done', source: 'none', at: Date.now() });
    // Geri konacak kopya yok: açılış tutarı kalemlerini tutmayan hesap varsa kullanıcı bakıp eksiği girsin.
    if (accountsMissingLots(getState().data).length > 0) showWarning('storage.repairMissing');
    return;
  }
  // Bu arada örnek veriye geçilmişse gerçek veri şimdi değiştirilmez; sonraki açılışta yeniden denenir.
  if (getState().mode !== 'real') return;
  const rawSettings = Object.fromEntries(st.rawKeys.map((k) => [k, true]));
  const r = restoreDropped(getState().data, best.data, absentSettingKeys(best.data, rawSettings));
  storage.setCrossRepair({ ...st, state: 'done', source: 'file', lots: r.lots, at: Date.now() });
  if (r.lots === 0 && r.settings.length === 0) return;
  replaceData(r.data);
  if (r.lots > 0) showWarning('storage.repaired');
}
