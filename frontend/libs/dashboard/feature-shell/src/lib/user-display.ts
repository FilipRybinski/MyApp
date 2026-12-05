import type { Identity } from '@myapp/auth/data-access';

/** "Ala Kowalska" */
export function fullName(user: Identity | null): string {
  return user ? `${user.name} ${user.surname}`.trim() : '';
}

/** "AK" */
export function initials(user: Identity | null): string {
  return user
    ? `${user.name.charAt(0)}${user.surname.charAt(0)}`.toUpperCase()
    : '';
}
