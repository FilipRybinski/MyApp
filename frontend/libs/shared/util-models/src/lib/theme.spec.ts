import { isThemePreference } from './theme';

describe('isThemePreference', () => {
  it('accepts light, dark and system only', () => {
    expect(isThemePreference('light')).toBe(true);
    expect(isThemePreference('dark')).toBe(true);
    expect(isThemePreference('system')).toBe(true);
    expect(isThemePreference('purple')).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });
});
