import type { TranslationKey } from '@myapp/shared/util-models';

import commonPl from '../i18n/pl.json';
import { translationPaths } from './translation-keys';

/** Keys of the common translation file (always loaded). */
export type CommonKey = TranslationKey<typeof commonPl>;
/** Keys under `titles.` (browser tab titles of routes). */
export type TitleKey = Extract<CommonKey, `titles.${string}`>;

const titleKeys: ReadonlySet<string> = new Set(
  translationPaths(commonPl).filter((key) => key.startsWith('titles.')),
);

/** True for keys of route titles (`titles.*`). */
export function isTitleKey(value: string | undefined): value is TitleKey {
  return value !== undefined && titleKeys.has(value);
}
