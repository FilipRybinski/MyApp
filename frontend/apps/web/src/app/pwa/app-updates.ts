import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  DestroyRef,
  type EnvironmentProviders,
  inject,
  InjectionToken,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
  Service,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  provideServiceWorker,
  SwUpdate,
  type VersionEvent,
  type VersionReadyEvent,
} from '@angular/service-worker';
import { TranslocoService } from '@jsverse/transloco';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { ZardSonnerService } from '@zard/components/sonner';
import { filter } from 'rxjs';

import { isNativeApp } from '../native/native-platform';

/** How often a running app asks the server for a new version. */
export const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

/** Reloads the page (a token, so tests can replace it). */
export const RELOAD_PAGE = new InjectionToken<() => void>('RELOAD_PAGE', {
  providedIn: 'root',
  factory: () => {
    const location = inject(DOCUMENT).location;
    return () => location.reload();
  },
});

function isVersionReady(event: VersionEvent): event is VersionReadyEvent {
  return event.type === 'VERSION_READY';
}

/**
 * New versions of the installed app (Angular service worker): checks for them
 * periodically and offers a reload in a toast when one is downloaded.
 * Does nothing when the service worker is off (dev server, tests).
 */
@Service()
export class AppUpdates {
  private readonly swUpdate = inject(SwUpdate);
  private readonly toast = inject(ZardSonnerService);
  private readonly transloco = inject(TranslocoService);
  private readonly appRef = inject(ApplicationRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly reload = inject(RELOAD_PAGE);

  start(): void {
    if (!this.swUpdate.isEnabled) return;

    this.swUpdate.versionUpdates
      .pipe(filter(isVersionReady), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.offerReload());

    this.swUpdate.unrecoverable
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.forceReload());

    void this.appRef.whenStable().then(() => this.checkPeriodically());
  }

  private checkPeriodically(): void {
    const id = setInterval(() => {
      this.swUpdate.checkForUpdate().catch(() => undefined);
    }, UPDATE_CHECK_INTERVAL_MS);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }

  private offerReload(): void {
    const message: CommonKey = 'pwa.updateReady';
    const reload: CommonKey = 'pwa.reload';
    this.toast.info(this.transloco.translate(message), {
      duration: Number.POSITIVE_INFINITY,
      action: {
        label: this.transloco.translate(reload),
        onClick: () => this.reload(),
      },
    });
  }

  private forceReload(): void {
    const message: CommonKey = 'pwa.unrecoverable';
    const reload: CommonKey = 'pwa.reload';
    this.toast.error(this.transloco.translate(message), {
      duration: Number.POSITIVE_INFINITY,
      action: {
        label: this.transloco.translate(reload),
        onClick: () => this.reload(),
      },
    });
  }
}

/**
 * PWA: registers the service worker (production web builds only; it caches
 * the app shell for offline start and fast loads) and starts update handling.
 * Off in the native apps: they ship the app inside the package and update
 * through the stores (and iOS WebViews do not run service workers).
 */
export function provideAppPwa(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode() && !isNativeApp(),
      // Register after the app is stable (or after 30 s at the latest).
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideAppInitializer(() => inject(AppUpdates).start()),
  ]);
}
