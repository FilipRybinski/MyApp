import * as z from 'zod/mini';

import type { CvKey } from './cv-keys';

/** A validation message is a translation key; this keeps it typed. */
const message = (key: CvKey): string => key;

/** The contact form on /cv (validated with Signal Forms + Zod). */
export const contactSchema = z.object({
  name: z
    .string()
    .check(z.trim(), z.minLength(1, message('cv.contact.errors.name'))),
  email: z.pipe(
    z
      .string()
      .check(
        z.trim(),
        z.minLength(1, message('cv.contact.errors.emailRequired')),
      ),
    z.email(message('cv.contact.errors.emailInvalid')),
  ),
  type: z.enum(['commission', 'openSource', 'consulting', 'other']),
  message: z
    .string()
    .check(z.trim(), z.minLength(1, message('cv.contact.errors.message'))),
});

export type ContactModel = z.input<typeof contactSchema>;
export type CooperationType = ContactModel['type'];

export const EMPTY_CONTACT: ContactModel = {
  name: '',
  email: '',
  type: 'commission',
  message: '',
};
