import type { ScopedKey } from '@myapp/shared/util-models';

import type landingPl from '../i18n/pl.json';

export const LANDING_SCOPE = 'landing';
export type LandingKey = ScopedKey<typeof LANDING_SCOPE, typeof landingPl>;
