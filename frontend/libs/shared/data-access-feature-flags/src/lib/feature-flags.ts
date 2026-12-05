import { computed, inject, Service, type Signal } from '@angular/core';
import {
  injectQuery,
  QueryClient,
  queryOptions,
} from '@tanstack/angular-query';

import { FeatureFlagsApi } from './feature-flags.api';
import {
  DEFAULT_FEATURE_FLAGS,
  type FeatureFlag,
  type FeatureFlagMap,
} from './feature-flags.models';

type FeatureFlagsQueryKey = readonly ['featureFlags'];

/** Cache key of the flags. They are global (not per user), so they survive sign-out. */
export const featureFlagsQueryKey = (): FeatureFlagsQueryKey => [
  'featureFlags',
];

/** Flags change only with the service config: ask again after 5 minutes at most. */
const FLAGS_STALE_TIME = 5 * 60_000;

function featureFlagsQueryOptions(api: FeatureFlagsApi) {
  return queryOptions({
    queryKey: featureFlagsQueryKey(),
    queryFn: () => api.getFeatureFlags(),
    staleTime: FLAGS_STALE_TIME,
  });
}

/**
 * Which features are on (GET /FeatureFlags/GetFeatureFlags), loaded once at
 * app start next to the session. Routes use `featureGuard(flag)`
 * (`@myapp/auth/data-access`), templates `enabled(flag)`. Until loaded, or when
 * the backend fails, DEFAULT_FEATURE_FLAGS apply.
 */
@Service()
export class FeatureFlags {
  private readonly api = inject(FeatureFlagsApi);
  private readonly queryClient = inject(QueryClient);
  private readonly query = injectQuery(() =>
    featureFlagsQueryOptions(this.api),
  );

  readonly flags: Signal<FeatureFlagMap> = computed(
    () => this.query.data() ?? DEFAULT_FEATURE_FLAGS,
  );

  /** Makes sure the flags are known (app start, guards). Never throws. */
  async load(): Promise<FeatureFlagMap> {
    try {
      return await this.queryClient.query(featureFlagsQueryOptions(this.api));
    } catch {
      return DEFAULT_FEATURE_FLAGS;
    }
  }

  enabled(flag: FeatureFlag): Signal<boolean> {
    return computed(() => this.flags()[flag]);
  }

  isEnabled(flag: FeatureFlag): boolean {
    return this.flags()[flag];
  }
}
