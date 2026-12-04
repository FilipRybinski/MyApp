import { TestBed } from '@angular/core/testing';
import { PreloadAllModules, PreloadingStrategy } from '@angular/router';

import { provideAppRouter } from './app.router';

describe('provideAppRouter', () => {
  it('preloads the lazy routes in the background (instant first click)', () => {
    TestBed.configureTestingModule({ providers: [provideAppRouter()] });
    expect(TestBed.inject(PreloadingStrategy)).toBeInstanceOf(
      PreloadAllModules,
    );
  });
});
