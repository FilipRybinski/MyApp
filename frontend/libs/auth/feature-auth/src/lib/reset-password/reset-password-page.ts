import { Component, computed, inject, input, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  validate,
  validateStandardSchema,
  type ValidationError,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideEye,
  lucideEyeOff,
  lucideLock,
} from '@ng-icons/lucide';
import {
  AuthStore,
  isInvalidAccountLink,
  toAuthError,
} from '@myapp/auth/data-access';
import { fieldErrorKey } from '@myapp/shared/util-i18n';
import { APP_PATHS } from '@myapp/shared/util-models';
import { ZardButtonComponent } from '@zard/components/button';
import { ZardInputComponent } from '@zard/components/input';

import { type AuthKey, isAuthKey } from '../auth-keys';
import {
  ERROR_CLASS,
  FIELD_CLASS,
  LABEL_CLASS,
  SUBMIT_CLASS,
} from '../field-classes';
import {
  PASSWORD_RULES,
  resetPasswordSchema,
  type ResetPasswordModel,
} from '../form-schemas';
import { LinkExpired } from '../link-expired/link-expired';
import { AuthLayout } from '../shared/auth-layout';
import { ScreenHeading } from '../shared/screen-heading';

type ResetState = 'form' | 'done' | 'expired';
type ResetField = keyof ResetPasswordModel;

/**
 * /reset-password?token=…: the new password form. The backend cannot check
 * the token without using it, so the form shows at once and an expired link
 * comes out on save (400 InvalidAccountLink → "Link wygasł"). SPEC § 4.7.
 */
@Component({
  selector: 'app-reset-password-page',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    TranslocoDirective,
    NgIcon,
    ZardButtonComponent,
    ZardInputComponent,
    AuthLayout,
    LinkExpired,
    ScreenHeading,
  ],
  viewProviders: [
    provideIcons({ lucideCheck, lucideEye, lucideEyeOff, lucideLock }),
  ],
  templateUrl: './reset-password-page.html',
  host: { class: 'contents' },
})
export class ResetPasswordPage {
  private readonly store = inject(AuthStore);

  /** Query parameter from the e-mail link (never shown or logged). */
  readonly token = input<string | undefined>(undefined);

  /** Without a token in the link there is nothing to save: "Link wygasł" at once. */
  private readonly saved = signal<'done' | 'expired' | null>(null);
  protected readonly state = computed<ResetState>(
    () => this.saved() ?? (this.token() ? 'form' : 'expired'),
  );

  private readonly model = signal<ResetPasswordModel>({
    password: '',
    confirmPassword: '',
  });
  protected readonly form = form(
    this.model,
    (path) => {
      validateStandardSchema(path, resetPasswordSchema);
      validate(path.confirmPassword, ({ value, valueOf }) =>
        value() && value() !== valueOf(path.password)
          ? { kind: 'mismatch', message: 'auth.errors.mismatch' }
          : undefined,
      );
    },
    { submission: { action: () => this.save() } },
  );

  protected readonly showPassword = signal<boolean>(false);
  protected readonly rules = computed(() =>
    PASSWORD_RULES.map((rule) => ({
      label: rule.label,
      met: rule.test(this.model().password),
    })),
  );
  /** The live mismatch message shows as soon as the second field is typed. */
  protected readonly mismatch = computed(() => {
    const { password, confirmPassword } = this.model();
    return confirmPassword !== '' && confirmPassword !== password;
  });
  protected readonly canSubmit = computed(
    () =>
      this.rules().every((rule) => rule.met) &&
      !this.mismatch() &&
      this.model().confirmPassword !== '',
  );

  protected readonly loginPath = APP_PATHS.login;
  protected readonly fieldClass = FIELD_CLASS;
  protected readonly labelClass = LABEL_CLASS;
  protected readonly errorClass = ERROR_CLASS;
  protected readonly submitClass = SUBMIT_CLASS;

  protected error(name: ResetField): AuthKey | null {
    if (name === 'confirmPassword' && this.mismatch()) {
      return 'auth.errors.mismatch';
    }
    return fieldErrorKey(this.form[name](), isAuthKey, 'auth.errors.generic');
  }

  private async save(): Promise<ValidationError.WithOptionalFieldTree[]> {
    const token = this.token();
    if (!token) {
      this.saved.set('expired');
      return [];
    }
    try {
      await this.store.resetPassword({
        token,
        password: this.model().password,
      });
      this.saved.set('done');
      return [];
    } catch (error) {
      if (isInvalidAccountLink(error)) {
        this.saved.set('expired');
        return [];
      }
      const { fields } = toAuthError(error);
      return fields.password
        ? [
            {
              kind: 'server',
              fieldTree: this.form.password,
              message: 'auth.errors.server.password',
            },
          ]
        : [];
    }
  }
}
