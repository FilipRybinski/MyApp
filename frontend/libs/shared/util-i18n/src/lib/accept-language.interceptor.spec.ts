import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { acceptLanguageInterceptor } from './accept-language.interceptor';
import { provideI18nTesting } from './testing';

describe('acceptLanguageInterceptor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([acceptLanguageInterceptor])),
        provideHttpClientTesting(),
        provideI18nTesting(),
      ],
    });
  });

  it('sends the active language', () => {
    const http = TestBed.inject(HttpClient);
    const backend = TestBed.inject(HttpTestingController);
    http.get('/Identity/IsAuthorized').subscribe();
    expect(
      backend
        .expectOne('/Identity/IsAuthorized')
        .request.headers.get('Accept-Language'),
    ).toBe('pl');

    TestBed.inject(TranslocoService).setActiveLang('en');
    http.get('/Notification').subscribe();
    expect(
      backend.expectOne('/Notification').request.headers.get('Accept-Language'),
    ).toBe('en');
    backend.verify();
  });
});
