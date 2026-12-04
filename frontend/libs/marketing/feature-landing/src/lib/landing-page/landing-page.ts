import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideCheck,
  lucideLayoutGrid,
  lucideLightbulb,
  lucideUsers,
} from '@ng-icons/lucide';
import { injectScrollReveal } from '@myapp/shared/ui/motion';
import { Footer, PublicNavbar } from '@myapp/shared/ui-layout';
import type { CommonKey } from '@myapp/shared/util-i18n';
import { APP_PATHS, type NavLink } from '@myapp/shared/util-models';
import { ZardButtonComponent } from '@zard/components/button';
import { ZardInputComponent } from '@zard/components/input';
import { ZardSonnerService } from '@zard/components/sonner';

import type { LandingKey } from '../landing-keys';

interface IdeaModel {
  idea: string;
}

interface Step {
  n: number;
  title: LandingKey;
  text: LandingKey;
}

@Component({
  selector: 'app-landing-page',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    TranslocoDirective,
    NgIcon,
    PublicNavbar,
    Footer,
    ZardButtonComponent,
    ZardInputComponent,
  ],
  viewProviders: [
    provideIcons({
      lucideArrowRight,
      lucideCheck,
      lucideLayoutGrid,
      lucideLightbulb,
      lucideUsers,
    }),
  ],
  templateUrl: './landing-page.html',
  host: { class: 'flex min-h-dvh flex-col bg-background text-foreground' },
})
export class LandingPage {
  private readonly toast = inject(ZardSonnerService);
  private readonly transloco = inject(TranslocoService);

  protected readonly navLinks: readonly NavLink<CommonKey>[] = [
    { labelKey: 'nav.start', link: APP_PATHS.home, current: true },
    { labelKey: 'nav.modules', link: APP_PATHS.home, fragment: 'modules' },
    {
      labelKey: 'nav.howItWorks',
      link: APP_PATHS.home,
      fragment: 'how-it-works',
    },
    { labelKey: 'nav.cv', link: APP_PATHS.cv },
  ];
  protected readonly login: NavLink<CommonKey> = {
    labelKey: 'nav.login',
    link: APP_PATHS.login,
  };
  protected readonly register: NavLink<CommonKey> = {
    labelKey: 'nav.register',
    link: APP_PATHS.register,
  };
  protected readonly footerLinks: readonly NavLink<CommonKey>[] = [
    { labelKey: 'nav.modules', link: APP_PATHS.home, fragment: 'modules' },
    { labelKey: 'nav.cv', link: APP_PATHS.cv },
    { labelKey: 'nav.contact', link: APP_PATHS.cv, fragment: 'contact' },
  ];
  protected readonly paths = APP_PATHS;

  constructor() {
    // Sections fade in when scrolled (or linked) into view.
    injectScrollReveal();
  }

  protected readonly perks: readonly LandingKey[] = [
    'landing.hero.perks.free',
    'landing.hero.perks.browser',
    'landing.hero.perks.noInstall',
  ];
  protected readonly steps: readonly Step[] = [
    { n: 1, title: 'landing.how.step1.title', text: 'landing.how.step1.text' },
    { n: 2, title: 'landing.how.step2.title', text: 'landing.how.step2.text' },
    { n: 3, title: 'landing.how.step3.title', text: 'landing.how.step3.text' },
  ];

  private readonly idea = signal<IdeaModel>({ idea: '' });
  /** The idea form: no validators, an empty idea only shows a hint. */
  protected readonly ideaForm = form(this.idea, {
    submission: {
      action: async () => {
        this.sendIdea();
        return undefined;
      },
    },
  });

  private sendIdea(): void {
    if (!this.idea().idea.trim()) {
      this.toast.show(this.translate('landing.idea.empty'));
      return;
    }
    // No backend for ideas yet: thank the user and clear the field.
    this.toast.success(this.translate('landing.idea.thanks'));
    this.ideaForm().reset({ idea: '' });
  }

  private translate(key: LandingKey): string {
    return this.transloco.translate(key);
  }
}
