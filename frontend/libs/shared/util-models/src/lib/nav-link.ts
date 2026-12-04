import type { AppFragment } from './routes';

/**
 * A navigation link. `labelKey` is a translation key; `K` narrows it to the
 * keys of one translation file (e.g. `NavLink<CommonKey>`).
 */
export interface NavLink<K extends string = string> {
  labelKey: K;
  /** Router path, e.g. '/' or '/cv'. */
  link: string;
  /** Optional in-page anchor, e.g. 'modules' for '/#modules'. */
  fragment?: AppFragment;
  /** Marks the link of the current page (highlighted, aria-current="page"). */
  current?: boolean;
}
