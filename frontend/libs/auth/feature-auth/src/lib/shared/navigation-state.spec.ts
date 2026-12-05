import { emailFromState } from './navigation-state';

describe('emailFromState', () => {
  it('reads a string e-mail and ignores anything else', () => {
    expect(emailFromState({ email: 'a@b.pl' })).toBe('a@b.pl');
    expect(emailFromState({ email: 1 })).toBe('');
    expect(emailFromState(null)).toBe('');
    expect(emailFromState('x')).toBe('');
  });
});
