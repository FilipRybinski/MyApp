import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { HEADER_ACTIONS, HeaderActions, HeaderMenus } from './header-actions';

@Component({ selector: 'app-fake-bell', template: 'bell' })
class FakeBell {}

describe('HeaderActions', () => {
  it('renders the provided actions', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: HEADER_ACTIONS, useValue: [FakeBell] }],
    });
    const fixture = TestBed.createComponent(HeaderActions);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('bell');
  });

  it('renders nothing by default', async () => {
    const fixture = TestBed.createComponent(HeaderActions);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent.trim()).toBe('');
  });
});

describe('HeaderMenus', () => {
  it('keeps one dropdown open at a time', () => {
    const menus = TestBed.inject(HeaderMenus);
    const bell = menus.isOpen('bell');
    const gear = menus.isOpen('gear');
    menus.toggle('bell');
    expect(bell()).toBe(true);
    menus.toggle('gear');
    expect(bell()).toBe(false);
    expect(gear()).toBe(true);
    menus.close('bell');
    expect(gear()).toBe(true);
    menus.toggle('gear');
    expect(gear()).toBe(false);
  });
});
