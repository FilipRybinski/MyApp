import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideCheck } from '@ng-icons/lucide';
import { safeReturnUrl } from '@myapp/auth/data-access';
import { LanguageToggle, Logo, ThemeToggle } from '@myapp/shared/ui';
import { ZardSonnerService } from '@zard/components/sonner';

import type { AuthKey } from '../auth-keys';
import { LoginForm } from '../login-form/login-form';
import { RegisterForm } from '../register-form/register-form';

/** Tab of the auth page; equal to the URL segment (/login, /register). */
export type AuthMode = 'login' | 'register';

/**
 * /login and /register: one page with two tabs. Switching the tab
 * changes the URL and the other way round (the route binds `mode`).
 */
@Component({
  selector: 'app-auth-page',
  imports: [
    RouterLink,
    TranslocoDirective,
    NgIcon,
    Logo,
    LanguageToggle,
    ThemeToggle,
    LoginForm,
    RegisterForm,
  ],
  viewProviders: [provideIcons({ lucideArrowLeft, lucideCheck })],
  templateUrl: './auth-page.html',
  host: { class: 'flex min-h-dvh flex-wrap bg-background text-foreground' },
})
export class AuthPage {
  private readonly router = inject(Router);
  private readonly toast = inject(ZardSonnerService);
  private readonly transloco = inject(TranslocoService);

  /** From the URL segment (route matcher in auth.routes.ts). */
  readonly mode = input<AuthMode>('login');
  /** Query parameter: where to go after signing in. */
  readonly returnUrl = input<string | undefined>(undefined);

  protected readonly isLogin = computed(() => this.mode() !== 'register');
  protected readonly prefillEmail = signal<string>('');
  protected readonly year: number = new Date().getFullYear();

  protected readonly perks: readonly AuthKey[] = [
    'auth.page.perks.free',
    'auth.page.perks.browser',
    'auth.page.perks.voice',
  ];

  protected show(mode: AuthMode): void {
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
    const key: AuthKey = 'auth.toast.registered';
    this.toast.success(this.transloco.translate(key));
    this.prefillEmail.set(email);
    this.show('login');
  }
}
