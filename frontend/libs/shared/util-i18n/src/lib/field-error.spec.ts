import { signal } from '@angular/core';

import { fieldErrorKey, type FieldErrorSource } from './field-error';

type Key = 'errors.required' | 'errors.generic';
const isKey = (value: string): value is Key =>
  value === 'errors.required' || value === 'errors.generic';

function field(touched: boolean, messages: (string | undefined)[]) {
  const source: FieldErrorSource = {
    touched: signal(touched),
    errors: signal(messages.map((message) => ({ message }))),
  };
  return source;
}

describe('fieldErrorKey', () => {
  it('hides errors of untouched fields', () => {
    expect(
      fieldErrorKey(field(false, ['errors.required']), isKey, 'errors.generic'),
    ).toBeNull();
  });

  it('returns the first known key', () => {
    expect(
      fieldErrorKey(
        field(true, ['errors.required', 'x']),
        isKey,
        'errors.generic',
      ),
    ).toBe('errors.required');
  });

  it('falls back for unknown messages and is null without errors', () => {
    expect(fieldErrorKey(field(true, ['Bad']), isKey, 'errors.generic')).toBe(
      'errors.generic',
    );
    expect(
      fieldErrorKey(field(true, [undefined]), isKey, 'errors.generic'),
    ).toBe('errors.generic');
    expect(fieldErrorKey(field(true, []), isKey, 'errors.generic')).toBeNull();
  });
});
