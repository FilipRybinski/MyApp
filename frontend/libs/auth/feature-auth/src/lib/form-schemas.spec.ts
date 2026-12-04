import {
  loginSchema,
  registerSchema,
  type RegisterModel,
} from './form-schemas';

const valid: RegisterModel = {
  name: 'Ala',
  surname: 'Kowalska',
  username: 'alak',
  email: 'ala@example.pl',
  password: 'haslo1234',
  confirmPassword: 'haslo1234',
  terms: true,
};

function messages(result: {
  success: boolean;
  error?: { issues: { message: string }[] };
}) {
  return result.error?.issues.map((issue) => issue.message) ?? [];
}

describe('form schemas', () => {
  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('uses translation keys as messages', () => {
    expect(
      messages(
        loginSchema.safeParse({ email: '', password: '', remember: false }),
      ),
    ).toEqual(['auth.errors.emailRequired', 'auth.errors.passwordRequired']);
    expect(
      messages(
        loginSchema.safeParse({ email: 'x', password: 'a', remember: false }),
      ),
    ).toEqual(['auth.errors.emailInvalid']);
  });

  it('applies the backend limits and the password hint', () => {
    expect(
      messages(registerSchema.safeParse({ ...valid, username: 'ab' })),
    ).toEqual(['auth.errors.length']);
    expect(
      messages(registerSchema.safeParse({ ...valid, name: 'x'.repeat(16) })),
    ).toEqual(['auth.errors.length']);
    expect(
      messages(registerSchema.safeParse({ ...valid, password: 'bezcyfry!' })),
    ).toEqual(['auth.errors.passwordWeak']);
    expect(
      messages(registerSchema.safeParse({ ...valid, terms: false })),
    ).toEqual(['auth.errors.terms']);
  });
});
