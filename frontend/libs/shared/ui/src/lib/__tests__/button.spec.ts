import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ZardButtonComponent } from '@zard/components/button';
import { mergeClasses } from '@zard/utils';

describe('mergeClasses', () => {
  it('lets a later class win over a conflicting one', () => {
    expect(mergeClasses('bg-primary p-2', 'p-4')).toBe('bg-primary p-4');
  });
});

@Component({
  imports: [ZardButtonComponent],
  template: `<button z-button zType="outline">Save</button>`,
})
class Host {}

describe('ZardButtonComponent', () => {
  it('renders the variant on the host element', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(button.textContent?.trim()).toBe('Save');
    expect(button.dataset['variant']).toBe('outline');
  });
});
