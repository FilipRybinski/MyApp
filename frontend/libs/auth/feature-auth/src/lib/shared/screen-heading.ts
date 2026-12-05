import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

/**
 * Icon tile + title + lead at the top of the e-mail link screens.
 * The icon must be provided by the parent (provideIcons).
 */
@Component({
  selector: 'app-screen-heading',
  imports: [NgIcon],
  template: `
    <span
      class="flex size-12 items-center justify-center rounded-[14px]"
      [class]="
        tone() === 'primary'
          ? 'bg-primary text-primary-foreground'
          : 'bg-accent text-brand'
      "
    >
      <ng-icon [name]="icon()" size="24" aria-hidden="true" />
    </span>
    <h1 class="m-0 text-[26px] font-bold tracking-[-0.03em]">{{ title() }}</h1>
    @if (lead(); as text) {
      <p class="m-0 text-[15px] leading-relaxed text-muted-foreground">
        {{ text }}
      </p>
    }
  `,
  host: { class: 'flex flex-col items-start gap-3' },
})
export class ScreenHeading {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly lead = input<string>('');
  readonly tone = input<'accent' | 'primary'>('accent');
}
