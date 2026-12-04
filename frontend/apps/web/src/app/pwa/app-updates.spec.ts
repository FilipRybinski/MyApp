import { TestBed } from '@angular/core/testing';
import {
  SwUpdate,
  type UnrecoverableStateEvent,
  type VersionEvent,
} from '@angular/service-worker';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';
import { ZardSonnerService } from '@zard/components/sonner';
import { Subject } from 'rxjs';

import {
  AppUpdates,
  RELOAD_PAGE,
  UPDATE_CHECK_INTERVAL_MS,
} from './app-updates';

interface ToastAction {
  label: string;
  onClick: () => void;
}

function setup(isEnabled = true) {
  const versionUpdates = new Subject<VersionEvent>();
  const unrecoverable = new Subject<UnrecoverableStateEvent>();
  const swUpdate = {
    isEnabled,
    versionUpdates,
    unrecoverable,
    checkForUpdate: vi.fn(() => Promise.resolve(false)),
  };
  const toast = { info: vi.fn(), error: vi.fn() };
  const reload = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      provideI18nTesting(),
      { provide: SwUpdate, useValue: swUpdate },
      { provide: ZardSonnerService, useValue: toast },
      { provide: RELOAD_PAGE, useValue: reload },
    ],
  });
  TestBed.inject(AppUpdates).start();
  return { versionUpdates, unrecoverable, swUpdate, toast, reload };
}

function actionOf(call: unknown[] | undefined): ToastAction {
  const options: unknown = call?.[1];
  if (
    typeof options === 'object' &&
    options !== null &&
    'action' in options &&
    typeof options.action === 'object' &&
    options.action !== null &&
    'label' in options.action &&
    'onClick' in options.action &&
    typeof options.action.label === 'string' &&
    typeof options.action.onClick === 'function'
  ) {
    const { label, onClick } = options.action;
    return { label, onClick: () => onClick() };
  }
  throw new Error('toast without an action');
}

const readyEvent: VersionEvent = {
  type: 'VERSION_READY',
  currentVersion: { hash: 'a' },
  latestVersion: { hash: 'b' },
};

describe('AppUpdates', () => {
  afterEach(() => vi.useRealTimers());

  it('offers a reload when a new version is ready', () => {
    const { versionUpdates, toast, reload } = setup();
    versionUpdates.next({ type: 'VERSION_DETECTED', version: { hash: 'b' } });
    expect(toast.info).not.toHaveBeenCalled();

    versionUpdates.next(readyEvent);
    expect(toast.info).toHaveBeenCalledWith(
      'Dostępna jest nowa wersja FR-TECH.',
      expect.anything(),
    );
    const action = actionOf(toast.info.mock.calls[0]);
    expect(action.label).toBe('Odśwież');
    action.onClick();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('asks for a reload when the cached app is broken', () => {
    const { unrecoverable, toast, reload } = setup();
    unrecoverable.next({ type: 'UNRECOVERABLE_STATE', reason: 'gone' });
    expect(toast.error).toHaveBeenCalledWith(
      'Aplikacja wymaga ponownego załadowania, aby działać poprawnie.',
      expect.anything(),
    );
    actionOf(toast.error.mock.calls[0]).onClick();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('checks for updates periodically once the app is stable', async () => {
    vi.useFakeTimers();
    const { swUpdate } = setup();
    await vi.advanceTimersByTimeAsync(0);
    expect(swUpdate.checkForUpdate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(UPDATE_CHECK_INTERVAL_MS);
    expect(swUpdate.checkForUpdate).toHaveBeenCalledOnce();
  });

  it('does nothing when the service worker is disabled', async () => {
    vi.useFakeTimers();
    const { versionUpdates, toast, swUpdate } = setup(false);
    versionUpdates.next(readyEvent);
    await vi.advanceTimersByTimeAsync(UPDATE_CHECK_INTERVAL_MS);
    expect(toast.info).not.toHaveBeenCalled();
    expect(swUpdate.checkForUpdate).not.toHaveBeenCalled();
  });
});
