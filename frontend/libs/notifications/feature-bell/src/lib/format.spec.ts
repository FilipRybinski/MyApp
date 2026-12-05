import { pluralForm, relativeTime } from './format';

describe('relativeTime', () => {
  const now = Date.parse('2026-12-05T12:00:00Z');

  it('formats short Polish relative times', () => {
    expect(relativeTime('2026-12-05T11:55:00Z', 'pl', now)).toBe('5 min temu');
    expect(relativeTime('2026-12-05T11:00:00Z', 'pl', now)).toBe(
      '1 godz. temu',
    );
    expect(relativeTime('2026-12-04T12:00:00Z', 'pl', now)).toBe('wczoraj');
    expect(relativeTime('2026-12-05T11:59:50Z', 'pl', now)).toBe('teraz');
  });

  it('follows the UI language and ignores bad dates', () => {
    expect(relativeTime('2026-12-02T12:00:00Z', 'en', now)).toBe('3 days ago');
    expect(relativeTime('nope', 'pl', now)).toBe('');
  });
});

describe('pluralForm', () => {
  it.each([
    [1, 'one'],
    [2, 'few'],
    [4, 'few'],
    [5, 'many'],
    [12, 'many'],
    [22, 'few'],
    [25, 'many'],
  ])('%i → %s', (count, form) => {
    expect(pluralForm(count)).toBe(form);
  });
});
