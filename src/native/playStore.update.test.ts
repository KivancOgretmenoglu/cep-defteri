import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Android uygulaması gibi davran; Play eklentisini taklit et.
vi.mock('../platform', () => ({ isNative: () => true }));

const play = vi.hoisted(() => ({
  info: null as null | Record<string, unknown>,
  fail: false,
  hang: false,
  immediate: 0,
  flexible: 0,
  listeners: 0,
  storeOpened: 0,
  /** performImmediateUpdate'in sonucunu (pencerenin kapanmasını) test bırakır. */
  closeFlow: null as null | (() => void),
}));

vi.mock('@capawesome/capacitor-app-update', () => ({
  AppUpdateAvailability: { UNKNOWN: 0, UPDATE_NOT_AVAILABLE: 1, UPDATE_AVAILABLE: 2, UPDATE_IN_PROGRESS: 3 },
  FlexibleUpdateInstallStatus: { UNKNOWN: 0, PENDING: 1, DOWNLOADING: 2, INSTALLING: 3, INSTALLED: 4, FAILED: 5, CANCELED: 6, DOWNLOADED: 11 },
  AppUpdate: {
    getAppUpdateInfo: () => {
      if (play.hang) return new Promise(() => undefined);
      if (play.fail) return Promise.reject(new Error('Install Error(-10): The app is not owned by any user on this device.'));
      return Promise.resolve(play.info);
    },
    performImmediateUpdate: () => {
      play.immediate++;
      return new Promise<{ code: number }>((resolve) => {
        play.closeFlow = () => resolve({ code: 1 });
      });
    },
    startFlexibleUpdate: () => {
      play.flexible++;
      return Promise.resolve({ code: 0 });
    },
    addListener: () => {
      play.listeners++;
      return Promise.resolve({ remove: () => Promise.resolve() });
    },
    openAppStore: () => {
      play.storeOpened++;
      return Promise.resolve();
    },
    completeFlexibleUpdate: () => Promise.resolve(),
  },
}));

import { checkForUpdate, checkForUpdateNow, FLOW_STALE_MS, noteAway, resetUpdateState, RETURN_MIN_AWAY_MS, returnDue } from './playStore';
import { getState, hideToast } from '../store/store';

const available = { updateAvailability: 2, immediateUpdateAllowed: true, flexibleUpdateAllowed: true, installStatus: 0 };
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  resetUpdateState();
  hideToast();
  Object.assign(play, { info: available, fail: false, hang: false, immediate: 0, flexible: 0, listeners: 0, storeOpened: 0, closeFlow: null });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('uygulamaya girince güncelleme', () => {
  it('yeni sürüm varsa tam ekran "Güncelle" penceresi açılır', async () => {
    expect(await checkForUpdate()).toBe('started');
    expect(play.immediate).toBe(1);
  });

  it('arka plandan dönüş: kısa ayrılışta sorulmaz, en az 20 sn sonra sorulur; her dönüş bir kez sayılır', () => {
    const t0 = 1_000_000;
    expect(returnDue(t0)).toBe(false);
    noteAway(t0);
    expect(returnDue(t0 + 5_000)).toBe(false);
    noteAway(t0);
    expect(returnDue(t0 + RETURN_MIN_AWAY_MS)).toBe(true);
    expect(returnDue(t0 + RETURN_MIN_AWAY_MS + 1)).toBe(false);
  });

  it('pencere açıkken: pencerenin örtmesi ayrılış sayılmaz, yeni denetim yapılmaz; vazgeçince sonraki girişte yine sorulur', async () => {
    await checkForUpdate();
    expect(play.immediate).toBe(1);
    // Play'in penceresi uygulamayı örttü → appStateChange(false)
    noteAway(Date.now() - 60_000);
    expect(returnDue()).toBe(false);
    expect(await checkForUpdate()).toBe('busy');
    expect(play.immediate).toBe(1);
    // Kullanıcı vazgeçti → pencere kapandı → uygulamaya dönüş yeni bir soru doğurmaz
    play.closeFlow?.();
    await flush();
    expect(returnDue()).toBe(false);
    // Sonra uygulamadan çıkıp bir süre sonra döndü → yine sorulur
    const t1 = Date.now();
    noteAway(t1);
    expect(returnDue(t1 + RETURN_MIN_AWAY_MS)).toBe(true);
    expect(await checkForUpdate()).toBe('started');
    expect(play.immediate).toBe(2);
  });

  it('yanıt gelene kadar uygulamadan çıkıldıysa pencere başka uygulamanın üstünde açılmaz; dönüşte açılır', async () => {
    let answer: (v: unknown) => void = () => undefined;
    const slow = new Promise((r) => (answer = r));
    const mod = await import('@capawesome/capacitor-app-update');
    const spy = vi.spyOn(mod.AppUpdate, 'getAppUpdateInfo').mockImplementationOnce(() => slow as never);
    const p = checkForUpdate();
    noteAway();
    answer(available);
    expect(await p).toBe('busy');
    expect(play.immediate).toBe(0);
    // Kısa bir dönüş bile olsa bekleyen pencere açılır
    expect(returnDue()).toBe(true);
    expect(await checkForUpdate()).toBe('started');
    expect(play.immediate).toBe(1);
    spy.mockRestore();
  });

  it('pencerenin sonucu hiç gelmezse 10 dk sonra yeniden denenir (kilitlenip kalmaz)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-07T10:00:00Z'));
    await checkForUpdate();
    expect(await checkForUpdate()).toBe('busy');
    vi.setSystemTime(Date.now() + FLOW_STALE_MS + 1);
    expect(await checkForUpdate()).toBe('started');
    expect(play.immediate).toBe(2);
  });

  it('yeni sürüm yok / Play yanıt vermiyor: sessiz; "Güncellemeleri denetle" sonucu söyler ve Play Store önerir', async () => {
    play.info = { updateAvailability: 1, immediateUpdateAllowed: false, flexibleUpdateAllowed: false, installStatus: 0 };
    expect(await checkForUpdate()).toBe('none');
    expect(getState().toast).toBeNull();
    expect(await checkForUpdateNow()).toBe('none');
    expect(getState().toast?.text).toMatch(/güncel/i);
    getState().toast?.action?.run();
    await flush();
    expect(play.storeOpened).toBe(1);

    play.fail = true;
    expect(await checkForUpdate()).toBe('unavailable');
    expect(await checkForUpdateNow()).toBe('unavailable');
    expect(getState().toast?.tone).toBe('error');
  });

  it('Play takılırsa 15 sn sonra bırakılır; sonraki girişte yeniden sorulabilir', async () => {
    vi.useFakeTimers();
    play.hang = true;
    const p = checkForUpdate();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await p).toBe('unavailable');
    play.hang = false;
    expect(await checkForUpdate()).toBe('started');
  });

  it('tam ekran izinli değilse arka planda indirilir; dinleyici bir kez kurulur; indirilince "Yeniden başlat"', async () => {
    play.info = { ...available, immediateUpdateAllowed: false };
    expect(await checkForUpdate()).toBe('started');
    await flush();
    expect(await checkForUpdate()).toBe('started');
    expect(play.flexible).toBe(2);
    expect(play.listeners).toBe(1);
    play.info = { ...available, installStatus: 11 };
    expect(await checkForUpdate()).toBe('downloaded');
    expect(getState().toast?.action).toBeTruthy();
  });

  it('yeni sürüm var ama uygulama içinden kurulamıyor: "Güncelle" düğmesi Play Store sayfasını açar', async () => {
    play.info = { ...available, immediateUpdateAllowed: false, flexibleUpdateAllowed: false };
    expect(await checkForUpdate()).toBe('started');
    getState().toast?.action?.run();
    await flush();
    expect(play.storeOpened).toBe(1);
  });
});
