import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { APP_PATHS } from '@myapp/shared/util-models';

import { LINK_CLASS } from '../field-classes';

/** "Wróć do logowania · Strona główna" under the e-mail link screens. */
@Component({
  selector: 'app-auth-footer-links',
  imports: [RouterLink, TranslocoDirective],
  template: `
    <p
      *transloco="let t"
      class="m-0 border-t border-border pt-5 text-center text-sm text-muted-foreground"
    >
      <a [routerLink]="loginPath" [class]="linkClass">{{
        t('auth.layout.footerBack')
      }}</a>
      ·
      <a [routerLink]="homePath" [class]="linkClass">{{
        t('auth.layout.footerHome')
      }}</a>
    </p>
  `,
})
export class AuthFooterLinks {
  protected readonly loginPath = APP_PATHS.login;
  protected readonly homePath = APP_PATHS.home;
  protected readonly linkClass = LINK_CLASS;
}
