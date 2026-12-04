import en from '../i18n/en.json';
import pl from '../i18n/pl.json';
import { translationPaths } from './testing';

describe('common translations', () => {
  it('have the same keys in every language', () => {
    expect(translationPaths(en).sort()).toEqual(translationPaths(pl).sort());
  });
});
