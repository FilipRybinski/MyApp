import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { injectEnterAnimation } from '@myapp/shared/ui/motion';
import { ZardButtonComponent } from '@zard/components/button';

import { APP_MODULES, type AppModule, findModule } from '../modules';

/** Widths of the skeleton bars of one list row (from the design). */
interface SkeletonRow {
  w1: string;
  w2: string;
}

/** One module of the panel: header and placeholder content from the design. */
@Component({
  selector: 'app-module-page',
  imports: [TranslocoDirective, NgIcon, ZardButtonComponent],
  viewProviders: [provideIcons({ lucidePlus })],
  templateUrl: './module-page.html',
  host: { class: 'contents' },
})
export class ModulePage {
  /** Route parameter :module (validated by the route's canMatch). */
  readonly module = input<string>();

  protected readonly current = computed<AppModule>(
    () => findModule(this.module()) ?? APP_MODULES[0],
  );
  protected readonly cards: readonly number[] = [1, 2, 3];
  protected readonly rows: readonly SkeletonRow[] = [
    { w1: '55%', w2: '35%' },
    { w1: '70%', w2: '45%' },
    { w1: '48%', w2: '30%' },
    { w1: '62%', w2: '40%' },
  ];

  constructor() {
    // The component is reused between modules: animate on every switch.
    injectEnterAnimation(this.current);
  }
}
