import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@myapp/shared/util-config';

import {
  isNativeApp,
  provideNativeApiBaseUrl,
  resolveApiBaseUrl,
} from './native-platform';

describe('resolveApiBaseUrl', () => {
  it('uses the same origin in the browser', () => {
    expect(resolveApiBaseUrl(false, 'https://api.example.pl')).toBe('');
  });

  it('uses the build-time Gateway URL in the native apps', () => {
    expect(resolveApiBaseUrl(true, 'https://api.example.pl')).toBe(
      'https://api.example.pl',
    );
  });

  it('falls back to the same origin when no Gateway URL was built in', () => {
    expect(resolveApiBaseUrl(true, undefined)).toBe('');
  });
});

describe('provideNativeApiBaseUrl', () => {
  it('is not native in a browser', () => {
    expect(isNativeApp()).toBe(false);
  });

  it('gives the same origin outside the native apps', () => {
    TestBed.configureTestingModule({
      providers: [provideNativeApiBaseUrl()],
    });
    expect(TestBed.inject(API_BASE_URL)).toBe('');
  });
});
