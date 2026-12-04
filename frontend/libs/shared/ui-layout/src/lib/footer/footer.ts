import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { Logo } from '@myapp/shared/ui';
import type { CommonKey } from '@myapp/shared/util-i18n';
import type { NavLink } from '@myapp/shared/util-models';

/** Page footer on the soft background: logo with tagline, links, copyright. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink, TranslocoDirective, Logo],
  host: { class: 'mt-auto block border-t border-border bg-soft' },
  template: `
    <footer
      *transloco="let t"
      class="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-7"
    >
      <span class="flex items-center gap-2">
        <app-logo [size]="22" />
        <span class="ms-2 text-[13px] text-muted-foreground">{{
          t('brand.tagline')
        }}</span>
      </span>
      @if (links().length) {
        <nav
          [attr.aria-label]="t('nav.footerLabel')"
          class="flex flex-wrap gap-1"
        >
          @for (item of links(); track item.labelKey) {
            <a
              [routerLink]="item.link"
              [fragment]="item.fragment"
              class="inline-flex min-h-10 items-center rounded-lg px-3.5 font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >{{ t(item.labelKey) }}</a
            >
          }
        </nav>
      }
      <span class="text-[13px] text-muted-foreground">{{
        t('brand.copyright', { year })
      }}</span>
    </footer>
  `,
})
export class Footer {
  readonly links = input<readonly NavLink<CommonKey>[]>([]);
  protected readonly year: number = new Date().getFullYear();
}
