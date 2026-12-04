import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PreferencesStore } from '@myapp/shared/state';
import { ZardSonnerComponent } from '@zard/components/sonner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ZardSonnerComponent],
  template: `
    <router-outlet />
    <z-sonner [theme]="preferences.theme()" position="bottom-center" />
  `,
})
export class App {
  protected readonly preferences = inject(PreferencesStore);
}
