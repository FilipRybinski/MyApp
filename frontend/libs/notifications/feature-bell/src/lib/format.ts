import type { Language } from '@myapp/shared/util-models';

const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "5 min temu", "1 godz. temu", "wczoraj" (Intl, in the UI language). */
export function relativeTime(
  iso: string,
  language: Language,
  now: number = Date.now(),
): string {
  const format = new Intl.RelativeTimeFormat(language, {
    numeric: 'auto',
    style: 'short',
  });
  const seconds = Math.round((Date.parse(iso) - now) / 1000);
  if (Number.isNaN(seconds)) return '';
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) {
      return format.format(Math.round(seconds / size), unit);
    }
  }
  return format.format(0, 'second');
}

/** Polish plural form of a count: 1 → one, 2–4 (not 12–14) → few, else many. */
export function pluralForm(count: number): 'one' | 'few' | 'many' {
  if (count === 1) return 'one';
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 10 || lastTwo >= 20)
    ? 'few'
    : 'many';
}
