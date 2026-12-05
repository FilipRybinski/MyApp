import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_BASE_URL, apiUrl, errorToast } from '@myapp/shared/util-config';
import { firstValueFrom } from 'rxjs';

import {
  type FeatureFlagMap,
  featureFlagsSchema,
} from './feature-flags.models';

/** HTTP client of the FeatureFlags service (through the Gateway). */
@Service()
export class FeatureFlagsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Global flags from the service config. Silent: a failure falls back to the defaults. */
  async getFeatureFlags(): Promise<FeatureFlagMap> {
    const body = await firstValueFrom(
      this.http.get<unknown>(
        apiUrl(this.baseUrl, 'FeatureFlags/GetFeatureFlags'),
        { context: errorToast('none') },
      ),
    );
    return featureFlagsSchema.parse(body);
  }
}
