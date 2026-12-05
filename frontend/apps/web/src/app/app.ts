import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PreferencesStore } from '@myapp/shared/state';
import { SnackbarHost } from '@myapp/shared/ui';
import { ZardSonnerComponent } from '@zard/components/sonner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SnackbarHost, ZardSonnerComponent],
  template: `
    <router-outlet />
    <!-- Results of backend requests (SPEC § 4.10). -->
    <app-snackbar-host />
    <!-- Local messages with an action (new version, form thanks). -->
    <z-sonner [theme]="preferences.resolvedTheme()" position="bottom-center" />
  `,
})
export class App {
  protected readonly preferences = inject(PreferencesStore);
}
