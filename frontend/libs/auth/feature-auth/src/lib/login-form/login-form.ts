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
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { AuthStore, toAuthError } from '@myapp/auth/data-access';
import { fieldErrorKey } from '@myapp/shared/util-i18n';
import { ZardButtonComponent } from '@zard/components/button';
import { ZardCheckboxComponent } from '@zard/components/checkbox';
import { ZardInputComponent } from '@zard/components/input';
import { ZardSonnerService } from '@zard/components/sonner';

import { type AuthKey, isAuthKey } from '../auth-keys';
import {
  ERROR_CLASS,
  FIELD_CLASS,
  LABEL_CLASS,
  LINK_CLASS,
  SUBMIT_CLASS,
} from '../field-classes';
import { loginSchema, type LoginModel } from '../form-schemas';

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
  ],
  viewProviders: [provideIcons({ lucideEye, lucideEyeOff })],
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly store = inject(AuthStore);
  private readonly toast = inject(ZardSonnerService);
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

  protected readonly fieldClass = FIELD_CLASS;
  protected readonly labelClass = LABEL_CLASS;
  protected readonly errorClass = ERROR_CLASS;
  protected readonly submitClass = SUBMIT_CLASS;
  protected readonly linkClass = LINK_CLASS;

  /** Translation key of the field's error, or null when none is shown. */
  protected error(name: LoginField): AuthKey | null {
    return fieldErrorKey(this.form[name](), isAuthKey, 'auth.errors.generic');
  }

  protected forgotPassword(): void {
    // The backend has no password reset yet.
    const key: AuthKey = 'auth.toast.soon';
    this.toast.show(this.transloco.translate(key));
  }

  private async signIn(): Promise<void> {
    this.serverError.set(null);
    const { email, password } = this.model();
    try {
      await this.store.login({ email: email.trim(), password });
      this.loggedIn.emit();
    } catch (error) {
      const { code } = toAuthError(error);
      this.serverError.set(
        code === 'invalidCredentials'
          ? 'auth.errors.invalidCredentials'
          : 'auth.errors.generic',
      );
    }
  }
}
