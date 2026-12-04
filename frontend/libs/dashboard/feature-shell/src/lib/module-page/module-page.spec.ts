import { TestBed } from '@angular/core/testing';
import { provideI18nTesting } from '@myapp/shared/util-i18n/testing';

import dashboardPl from '../../i18n/pl.json';
import { ModulePage } from './module-page';

describe('ModulePage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideI18nTesting({ dashboard: dashboardPl })],
    });
  });

  it('shows the title and description of the module', async () => {
    const fixture = TestBed.createComponent(ModulePage);
    fixture.componentRef.setInput('module', 'calendar');
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Kalendarz');
    expect(el.textContent).toContain('Nadchodzące wydarzenia i terminy.');
    expect(el.querySelectorAll('article')).toHaveLength(3);
    expect(el.textContent).toContain('Sekcja 2');
  });
});
