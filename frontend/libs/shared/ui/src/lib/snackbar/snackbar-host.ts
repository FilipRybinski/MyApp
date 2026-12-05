import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideCircleAlert,
  lucideInfo,
  lucideTriangleAlert,
  lucideX,
} from '@ng-icons/lucide';
import { SnackbarStore, type SnackbarVariant } from '@myapp/shared/state';

const ICONS: Readonly<Record<SnackbarVariant, string>> = {
  success: 'lucideCheck',
  error: 'lucideTriangleAlert',
  info: 'lucideInfo',
  warning: 'lucideCircleAlert',
};

const ICON_CLASSES: Readonly<Record<SnackbarVariant, string>> = {
  success: 'bg-success/16 text-success',
  error: 'bg-destructive/16 text-destructive',
  info: 'bg-accent text-brand',
  warning: 'bg-warning/18 text-warning',
};

const BAR_CLASSES: Readonly<Record<SnackbarVariant, string>> = {
  success: 'bg-success',
  error: 'hidden',
  info: 'bg-brand',
  warning: 'bg-warning',
};

/**
 * The one snackbar region of the app (SPEC § 4.10): bottom right on desktop,
 * full width at the bottom on mobile, above the top-bar dropdowns. Errors
 * are `role="alert"`, the rest `role="status"`; reduced motion turns off the
 * enter animation and the time bar.
 */
@Component({
  selector: 'app-snackbar-host',
  imports: [TranslocoDirective, NgIcon],
  viewProviders: [
    provideIcons({
      lucideCheck,
      lucideCircleAlert,
      lucideInfo,
      lucideTriangleAlert,
      lucideX,
    }),
  ],
  templateUrl: './snackbar-host.html',
  styles: `
    @keyframes snackbar-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
    @keyframes snackbar-bar {
      from {
        transform: scaleX(1);
      }
      to {
        transform: scaleX(0);
      }
    }
    .snackbar {
      animation: snackbar-in 220ms ease-out;
    }
    .snackbar-bar {
      transform-origin: left;
      animation: snackbar-bar linear forwards;
    }
    @media (prefers-reduced-motion: reduce) {
      .snackbar {
        animation: none;
      }
      .snackbar-bar {
        display: none;
      }
    }
  `,
})
export class SnackbarHost {
  protected readonly store = inject(SnackbarStore);
  protected readonly icons = ICONS;
  protected readonly iconClasses = ICON_CLASSES;
  protected readonly barClasses = BAR_CLASSES;
}
