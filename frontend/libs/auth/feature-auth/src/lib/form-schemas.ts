import { SIGN_UP_RULES } from '@myapp/auth/data-access';
import * as z from 'zod/mini';

import type { AuthKey } from './auth-keys';

/** A validation message is a translation key; this keeps it typed. */
const message = (key: AuthKey): string => key;

/** Required, then a valid e-mail (one message at a time). */
const emailField = z.pipe(
  z
    .string()
    .check(z.trim(), z.minLength(1, message('auth.errors.emailRequired'))),
  z.email(message('auth.errors.emailInvalid')),
);

/** Name and surname: required (not only spaces), at most 50 characters. */
const nameField = (required: AuthKey) =>
  z
    .string()
    .check(
      z.trim(),
      z.minLength(1, message(required)),
      z.maxLength(SIGN_UP_RULES.nameMax, message('auth.errors.length')),
    );

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .check(z.minLength(1, message('auth.errors.passwordRequired'))),
  // UI only: the backend's cookie has a fixed lifetime (1 day).
  remember: z.boolean(),
});
export type LoginModel = z.input<typeof loginSchema>;

/**
 * Registration rules. Passwords matching is a cross-field rule of the form
 * itself (RegisterForm), so its message shows next to the other errors.
 */
export const registerSchema = z.object({
  name: nameField('auth.errors.nameRequired'),
  surname: nameField('auth.errors.surnameRequired'),
  email: emailField,
  password: z
    .string()
    .check(
      z.minLength(1, message('auth.errors.passwordRequired')),
      z.minLength(
        SIGN_UP_RULES.passwordMin,
        message('auth.errors.passwordWeak'),
      ),
      z.regex(/\d/, message('auth.errors.passwordWeak')),
    ),
  confirmPassword: z
    .string()
    .check(z.minLength(1, message('auth.errors.confirmRequired'))),
  terms: z
    .boolean()
    .check(z.refine((accepted) => accepted, message('auth.errors.terms'))),
});
export type RegisterModel = z.input<typeof registerSchema>;

/** "Wyślij link": only the e-mail. */
export const emailSchema = z.object({ email: emailField });
export type EmailModel = z.input<typeof emailSchema>;

/**
 * New password (reset link): the same rules as registration. The live
 * checklist uses PASSWORD_RULES; matching is a cross-field rule of the form.
 */
export const resetPasswordSchema = z.object({
  password: z
    .string()
    .check(
      z.minLength(1, message('auth.errors.passwordRequired')),
      z.minLength(
        SIGN_UP_RULES.passwordMin,
        message('auth.errors.passwordWeak'),
      ),
      z.regex(/\d/, message('auth.errors.passwordWeak')),
    ),
  confirmPassword: z
    .string()
    .check(z.minLength(1, message('auth.errors.confirmRequired'))),
});
export type ResetPasswordModel = z.input<typeof resetPasswordSchema>;

/** One line of the live password checklist. */
export interface PasswordRule {
  label: AuthKey;
  test(password: string): boolean;
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    label: 'auth.reset.rules.length',
    test: (password) => password.length >= SIGN_UP_RULES.passwordMin,
  },
  { label: 'auth.reset.rules.digit', test: (password) => /\d/.test(password) },
];
