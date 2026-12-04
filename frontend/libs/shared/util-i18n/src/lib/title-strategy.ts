import { computed, effect, inject, Service, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { translateSignal } from '@jsverse/transloco';

import { isTitleKey, type TitleKey } from './common-keys';

/**
 * Route `title` values are translation keys (`titles.*` in the common file);
 * the browser tab shows their translation and follows language changes.
 */
@Service({ autoProvided: false })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly key = signal<TitleKey | null>(null);
  private readonly text = translateSignal(
    computed(() => this.key() ?? 'titles.home'),
  );

  constructor() {
    super();
    const title = inject(Title);
    effect(() => {
      const key = this.key();
      const text = this.text();
      // Until the file is loaded Transloco returns the key itself.
      if (key && text !== key) {
        title.setTitle(text);
      }
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const key = this.buildTitle(snapshot);
    this.key.set(isTitleKey(key) ? key : null);
  }
}
