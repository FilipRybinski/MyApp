import { translationPaths } from '@myapp/shared/util-i18n/testing';

import en from '../i18n/en.json';
import pl from '../i18n/pl.json';

describe('dashboard translations', () => {
  it('have the same keys in every language', () => {
    expect(translationPaths(en).sort()).toEqual(translationPaths(pl).sort());
  });
});
