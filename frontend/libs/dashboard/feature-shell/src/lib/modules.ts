import type { TitleKey } from '@myapp/shared/util-i18n';

import type { DashboardKey } from './dashboard-keys';

/** URL segment of a panel module: /app/<slug>. */
export type ModuleSlug =
  'dashboard' | 'projects' | 'messages' | 'calendar' | 'files' | 'settings';

export interface AppModule {
  slug: ModuleSlug;
  icon: string;
  label: DashboardKey;
  description: DashboardKey;
  title: TitleKey;
}

/** The six panel modules (texts in src/i18n, design: Main.dc.html). */
export const APP_MODULES: readonly AppModule[] = [
  {
    slug: 'dashboard',
    icon: 'lucideHouse',
    label: 'dashboard.modules.dashboard.label',
    description: 'dashboard.modules.dashboard.description',
    title: 'titles.dashboard',
  },
  {
    slug: 'projects',
    icon: 'lucideFolder',
    label: 'dashboard.modules.projects.label',
    description: 'dashboard.modules.projects.description',
    title: 'titles.projects',
  },
  {
    slug: 'messages',
    icon: 'lucideMessageSquare',
    label: 'dashboard.modules.messages.label',
    description: 'dashboard.modules.messages.description',
    title: 'titles.messages',
  },
  {
    slug: 'calendar',
    icon: 'lucideCalendar',
    label: 'dashboard.modules.calendar.label',
    description: 'dashboard.modules.calendar.description',
    title: 'titles.calendar',
  },
  {
    slug: 'files',
    icon: 'lucideFile',
    label: 'dashboard.modules.files.label',
    description: 'dashboard.modules.files.description',
    title: 'titles.files',
  },
  {
    slug: 'settings',
    icon: 'lucideSlidersHorizontal',
    label: 'dashboard.modules.settings.label',
    description: 'dashboard.modules.settings.description',
    title: 'titles.settings',
  },
];

export const DEFAULT_MODULE: ModuleSlug = 'dashboard';

export function findModule(
  slug: string | null | undefined,
): AppModule | undefined {
  return APP_MODULES.find((module) => module.slug === slug);
}
