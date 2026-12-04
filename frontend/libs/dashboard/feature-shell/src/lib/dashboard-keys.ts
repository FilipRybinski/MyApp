import type { ScopedKey } from '@myapp/shared/util-models';

import type dashboardPl from '../i18n/pl.json';

export const DASHBOARD_SCOPE = 'dashboard';
export type DashboardKey = ScopedKey<
  typeof DASHBOARD_SCOPE,
  typeof dashboardPl
>;
