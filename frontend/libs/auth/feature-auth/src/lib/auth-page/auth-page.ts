import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AuthStore, safeReturnUrl } from '@myapp/auth/data-access';
import { ZardButtonComponent } from '@zard/components/button';

import { LoginForm } from '../login-form/login-form';
import { RegisterForm } from '../register-form/register-form';
import { AuthLayout } from '../shared/auth-layout';
import { createCooldown } from '../shared/cooldown';
import { InboxStatus } from '../shared/inbox-status';

/** Tab of the auth page; equal to the URL segment (/login, /register). */
export type AuthMode = 'login' | 'register';

/**
 * /login and /register: one page with two tabs. Switching the tab
 * changes the URL and the other way round (the route binds `mode`).
 * After registering the account waits for the e-mail confirmation, so the
 * card shows "Sprawdź skrzynkę" instead of signing in (SPEC § 4.4).
 */
@Component({
  selector: 'app-auth-page',
  imports: [
    TranslocoDirective,
    AuthLayout,
    LoginForm,
    RegisterForm,
    InboxStatus,
    ZardButtonComponent,
  ],
  templateUrl: './auth-page.html',
  host: { class: 'contents' },
})
export class AuthPage {
  private readonly router = inject(Router);
  private readonly store = inject(AuthStore);
  private readonly transloco = inject(TranslocoService);

  /** From the URL segment (route matcher in auth.routes.ts). */
  readonly mode = input<AuthMode>('login');
  /** Query parameter: where to go after signing in. */
  readonly returnUrl = input<string | undefined>(undefined);

  protected readonly isLogin = computed(() => this.mode() !== 'register');
  protected readonly prefillEmail = signal<string>('');
  /** E-mail of the account just created; shows the inbox notice. */
  protected readonly registeredEmail = signal<string | null>(null);
  protected readonly resending = signal<boolean>(false);
  protected readonly cooldown = createCooldown();

  protected show(mode: AuthMode): void {
    this.registeredEmail.set(null);
    if (mode !== this.mode()) {
      void this.router.navigate(['/', mode], {
        queryParamsHandling: 'preserve',
      });
    }
  }

  /** Arrow keys move between the two tabs (WAI-ARIA tabs pattern). */
  protected onTabKeydown(event: KeyboardEvent): void {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const next: AuthMode = this.isLogin() ? 'register' : 'login';
    this.show(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  protected onLoggedIn(): void {
    void this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
  }

  protected onRegistered(email: string): void {
    this.prefillEmail.set(email);
    this.registeredEmail.set(email);
    this.cooldown.start();
  }

  protected registeredText(email: string): string {
    return this.transloco.translate('auth.inbox.registered', { email });
  }

  protected async resend(email: string): Promise<void> {
    this.resending.set(true);
    try {
      await this.store.resendConfirmationEmail(email);
      this.cooldown.start();
    } catch {
      // Shown by the global error snackbar.
    } finally {
      this.resending.set(false);
    }
  }
}
