import * as z from 'zod/mini';

/**
 * Runtime contracts of the Identity API (Zod Mini: tree-shakable, small). Responses are parsed, so a
 * changed backend fails loudly here instead of deep in the UI. Types come from
 * the schemas (`z.infer`), so there is one source of truth.
 */
export const identitySchema = z.object({
  id: z.string().check(z.minLength(1)),
  email: z.string(),
  username: z.string(),
  name: z.string(),
  surname: z.string(),
});

/** IsAuthorized: the user, or null (empty body) without a session. */
export const sessionSchema = z.nullable(identitySchema);

/** 400 `{ code, reason }`, e.g. InvalidCredentials. */
export const domainErrorSchema = z.object({
  code: z.string(),
  reason: z.optional(z.string()),
});

/** 400 ProblemDetails of FluentValidation: `{ errors: { Email: [...] } }`. */
export const validationErrorSchema = z.object({
  errors: z.record(z.string(), z.union([z.array(z.string()), z.string()])),
});

/** Limits of the backend's SignUpValidator (the forms use the same). */
export const SIGN_UP_RULES: Readonly<{
  nameMin: number;
  nameMax: number;
  passwordMin: number;
}> = { nameMin: 3, nameMax: 15, passwordMin: 8 };
