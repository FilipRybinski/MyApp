import {
  Component,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  validateStandardSchema,
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { AuthStore, toAuthError } from '@myapp/auth/data-access';
import { fieldErrorKey } from '@myapp/shared/util-i18n';
import { APP_PATHS } from '@myapp/shared/util-models';
import { ZardButtonComponent } from '@zard/components/button';
import { ZardCheckboxComponent } from '@zard/components/checkbox';
import { ZardInputComponent } from '@zard/components/input';

import { type AuthKey, isAuthKey } from '../auth-keys';
import {
  ERROR_CLASS,
  FIELD_CLASS,
  LABEL_CLASS,
  LINK_CLASS,
  SUBMIT_CLASS,
} from '../field-classes';
import { loginSchema, type LoginModel } from '../form-schemas';
import { createCooldown } from '../shared/cooldown';
import { InboxStatus } from '../shared/inbox-status';

type LoginField = 'email' | 'password';

@Component({
  selector: 'app-login-form',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    NgIcon,
    ZardButtonComponent,
    ZardCheckboxComponent,
    ZardInputComponent,
    InboxStatus,
  ],
  viewProviders: [provideIcons({ lucideEye, lucideEyeOff })],
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  /** E-mail to prefill (e.g. right after registration). */
  readonly email = input<string>('');
  readonly loggedIn = output<void>();
  readonly switchToRegister = output<void>();

  /** Form data; starts again from the prefilled e-mail when it changes. */
  private readonly model = linkedSignal<LoginModel>(() => ({
    email: this.email(),
    password: '',
    remember: false,
  }));

  /** Signal Form validated by the Zod schema; submit runs only when valid. */
  protected readonly form = form(
    this.model,
    (path) => validateStandardSchema(path, loginSchema),
    {
      submission: {
        action: async () => {
          await this.signIn();
          return undefined;
        },
      },
    },
  );

  protected readonly showPassword = signal<boolean>(false);
  protected readonly serverError = signal<AuthKey | null>(null);
  /** 403 EmailNotConfirmed: the address to send a new confirmation link to. */
  protected readonly unconfirmedEmail = signal<string | null>(null);
  /** A new confirmation link was sent ("Sprawdź skrzynkę"). */
  protected readonly confirmationSent = signal<boolean>(false);
  protected readonly resending = signal<boolean>(false);
  protected readonly cooldown = createCooldown();

  protected readonly fieldClass = FIELD_CLASS;
  protected readonly labelClass = LABEL_CLASS;
  protected readonly errorClass = ERROR_CLASS;
  protected readonly submitClass = SUBMIT_CLASS;
  protected readonly linkClass = LINK_CLASS;

  /** Translation key of the field's error, or null when none is shown. */
  protected error(name: LoginField): AuthKey | null {
    return fieldErrorKey(this.form[name](), isAuthKey, 'auth.errors.generic');
  }

  /** "Nie pamiętasz hasła?": the typed e-mail goes along in the navigation state. */
  protected forgotPassword(): void {
    void this.router.navigate([APP_PATHS.forgotPassword], {
      state: { email: this.model().email.trim() },
    });
  }

  protected inboxText(): string {
    return this.transloco.translate('auth.inbox.resentConfirm');
  }

  /** "Wyślij link ponownie" after a 403 EmailNotConfirmed. */
  protected async resendConfirmation(): Promise<void> {
    const email = this.unconfirmedEmail();
    if (!email || this.resending()) return;
    this.resending.set(true);
    try {
      await this.store.resendConfirmationEmail(email);
      this.confirmationSent.set(true);
      this.cooldown.start();
    } catch {
      // Shown by the global error snackbar.
    } finally {
      this.resending.set(false);
    }
  }

  private async signIn(): Promise<void> {
    this.serverError.set(null);
    this.unconfirmedEmail.set(null);
    this.confirmationSent.set(false);
    const { email, password } = this.model();
    try {
      await this.store.login({ email: email.trim(), password });
      this.loggedIn.emit();
    } catch (error) {
      const { code } = toAuthError(error);
      switch (code) {
        case 'invalidCredentials':
          this.serverError.set('auth.errors.invalidCredentials');
          break;
        case 'emailNotConfirmed':
          this.unconfirmedEmail.set(email.trim());
          break;
        case 'unexpected':
          // Network / server error: already in the global snackbar.
          break;
        default:
          this.serverError.set('auth.errors.generic');
      }
    }
  }
}
