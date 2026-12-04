import { Component, inject, output, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  validate,
  validateStandardSchema,
  type ValidationError,
} from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import {
  AUTH_FIELDS,
  type AuthField,
  type AuthFieldErrorCode,
  AuthStore,
  toAuthError,
} from '@myapp/auth/data-access';
import { fieldErrorKey } from '@myapp/shared/util-i18n';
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
import { registerSchema, type RegisterModel } from '../form-schemas';

type RegisterField = keyof RegisterModel;
type NameField = 'name' | 'surname' | 'username';

interface TextFieldConfig {
  name: NameField;
  label: AuthKey;
  autocomplete: string;
}

const SERVER_ERROR_KEYS: Readonly<Record<AuthField, AuthKey>> = {
  email: 'auth.errors.server.email',
  username: 'auth.errors.server.username',
  name: 'auth.errors.server.name',
  surname: 'auth.errors.server.surname',
  password: 'auth.errors.server.password',
};

const EMPTY_MODEL: RegisterModel = {
  name: '',
  surname: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  terms: false,
};

/** Translation key of a field error reported by the backend. */
function serverErrorKey(field: AuthField, code: AuthFieldErrorCode): AuthKey {
  switch (code) {
    case 'emailTaken':
      return 'auth.errors.emailTaken';
    case 'usernameTaken':
      return 'auth.errors.usernameTaken';
    case 'invalid':
      return SERVER_ERROR_KEYS[field];
  }
}

@Component({
  selector: 'app-register-form',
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
  templateUrl: './register-form.html',
})
export class RegisterForm {
  private readonly store = inject(AuthStore);

  /** Emits the e-mail of the new account. */
  readonly registered = output<string>();
  readonly switchToLogin = output<void>();

  private readonly model = signal<RegisterModel>(EMPTY_MODEL);

  /**
   * Signal Form: field rules from the Zod schema, the passwords match rule
   * here. Errors the backend reports for a field are returned by the submit
   * action and shown under that field.
   */
  protected readonly form = form(
    this.model,
    (path) => {
      validateStandardSchema(path, registerSchema);
      validate(path.confirmPassword, ({ value, valueOf }) =>
        value() && value() !== valueOf(path.password)
          ? { kind: 'mismatch', message: 'auth.errors.mismatch' }
          : undefined,
      );
    },
    { submission: { action: () => this.signUp() } },
  );

  protected readonly showPassword = signal<boolean>(false);
  protected readonly serverError = signal<AuthKey | null>(null);

  protected readonly fieldClass = FIELD_CLASS;
  protected readonly labelClass = LABEL_CLASS;
  protected readonly errorClass = ERROR_CLASS;
  protected readonly submitClass = SUBMIT_CLASS;
  protected readonly linkClass = LINK_CLASS;

  protected readonly textFields: readonly TextFieldConfig[] = [
    { name: 'name', label: 'auth.register.name', autocomplete: 'given-name' },
    {
      name: 'surname',
      label: 'auth.register.surname',
      autocomplete: 'family-name',
    },
    {
      name: 'username',
      label: 'auth.register.username',
      autocomplete: 'username',
    },
  ];

  /** Translation key of the field's error, or null when none is shown. */
  protected error(name: RegisterField): AuthKey | null {
    return fieldErrorKey(this.form[name](), isAuthKey, 'auth.errors.generic');
  }

  protected describedBy(name: RegisterField, hint?: string): string | null {
    const ids = [hint, this.error(name) ? `register-${name}-error` : null];
    return ids.filter(Boolean).join(' ') || null;
  }

  /** Submit action: errors of single fields go back to the form. */
  private async signUp(): Promise<ValidationError.WithOptionalFieldTree[]> {
    this.serverError.set(null);
    const { name, surname, username, email, password } = this.model();
    try {
      await this.store.register({
        name: name.trim(),
        surname: surname.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });
      this.registered.emit(email.trim());
      return [];
    } catch (error) {
      const { code, fields } = toAuthError(error);
      if (code !== null) {
        this.serverError.set(
          code === 'invalidCredentials'
            ? 'auth.errors.invalidCredentials'
            : 'auth.errors.generic',
        );
      }
      return AUTH_FIELDS.flatMap((field) => {
        const fieldCode = fields[field];
        return fieldCode
          ? [
              {
                kind: 'server',
                fieldTree: this.form[field],
                message: serverErrorKey(field, fieldCode),
              },
            ]
          : [];
      });
    }
  }
}
