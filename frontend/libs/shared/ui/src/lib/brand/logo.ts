import {
  Component,
  computed,
  input,
  numberAttribute,
  booleanAttribute,
} from '@angular/core';

/**
 * FR-TECH logo: the "F" made of six rounded tiles and a dot (colors from the
 * --logo-1 / --logo-2 tokens), and the "FR-TECH" wordmark.
 */
@Component({
  selector: 'app-logo',
  host: { class: 'inline-flex items-center gap-2' },
  template: `
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      class="flex-none"
      [attr.width]="size()"
      [attr.height]="size()"
    >
      <rect x="3" y="3" width="10" height="10" rx="3" class="fill-logo-1" />
      <rect x="16" y="3" width="10" height="10" rx="3" class="fill-logo-1" />
      <rect x="29" y="3" width="10" height="10" rx="3" class="fill-logo-1" />
      <rect x="3" y="16" width="10" height="10" rx="3" class="fill-logo-1" />
      <rect x="16" y="16" width="10" height="10" rx="3" class="fill-logo-2" />
      <rect x="3" y="29" width="10" height="10" rx="3" class="fill-logo-1" />
      <circle cx="34" cy="34" r="5" class="fill-logo-2" />
    </svg>
    @if (showText()) {
      <span
        class="font-heading leading-none font-bold tracking-[-0.02em] text-foreground"
        [style.font-size.px]="textSize()"
        >FR<span class="text-brand">-TECH</span></span
      >
    } @else {
      <span class="sr-only">FR-TECH</span>
    }
  `,
})
export class Logo {
  /** Size of the mark in px. */
  readonly size = input(26, { transform: numberAttribute });
  readonly showText = input(true, { transform: booleanAttribute });
  protected readonly textSize = computed(() => Math.round(this.size() * 0.62));
}
