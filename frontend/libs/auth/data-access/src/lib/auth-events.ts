import { type } from '@ngrx/signals';
import { eventGroup } from '@ngrx/signals/events';

import type { Identity } from './models';

/**
 * Global auth events. AuthStore dispatches them; any store can react
 * (withReducer / withEventHandlers), e.g. clear its data on signedOut.
 */
export const authEvents = eventGroup({
  source: 'Auth',
  events: {
    signedIn: type<Identity>(),
    signedOut: type<void>(),
  },
});
