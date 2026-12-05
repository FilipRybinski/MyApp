import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { createQueryClient } from '@myapp/shared/util-config';
import { provideTanStackQuery } from '@tanstack/angular-query';

import { FeatureFlags } from './feature-flags';

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTanStackQuery(createQueryClient),
    ],
  });
  return {
    flags: TestBed.inject(FeatureFlags),
    http: TestBed.inject(HttpTestingController),
  };
}

describe('FeatureFlags', () => {
  it('loads the flags from the backend; missing ones are off', async () => {
    const { flags, http } = setup();
    const loading = flags.load();
    http
      .expectOne('/FeatureFlags/GetFeatureFlags')
      .flush({ dashboard: false, finance: true, somethingNew: true });
    expect(await loading).toEqual({
      dashboard: false,
      finance: true,
      management: false,
      marketplace: false,
    });
    expect(flags.isEnabled('finance')).toBe(true);
    expect(flags.enabled('dashboard')()).toBe(false);
  });

  it('falls back to the defaults when the backend fails', async () => {
    const { flags, http } = setup();
    const loading = flags.load();
    http
      .expectOne('/FeatureFlags/GetFeatureFlags')
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect((await loading).dashboard).toBe(true);
    expect(flags.isEnabled('finance')).toBe(false);
  });
});
