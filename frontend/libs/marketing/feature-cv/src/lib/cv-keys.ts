import { scopedKeyGuard } from '@myapp/shared/util-i18n';
import type { ScopedKey } from '@myapp/shared/util-models';

import cvPl from '../i18n/pl.json';

export const CV_SCOPE = 'cv';
export type CvKey = ScopedKey<typeof CV_SCOPE, typeof cvPl>;

/** Type guard for CvKey, checked against the translation file. */
export const isCvKey = scopedKeyGuard(CV_SCOPE, cvPl);
