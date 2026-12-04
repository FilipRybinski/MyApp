import { Component, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  validateStandardSchema,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBriefcase,
  lucideCode,
  lucideDownload,
  lucideMessageSquare,
} from '@ng-icons/lucide';
import { injectScrollReveal } from '@myapp/shared/ui/motion';
import { Footer, PublicNavbar } from '@myapp/shared/ui-layout';
import { type CommonKey, fieldErrorKey } from '@myapp/shared/util-i18n';
import { APP_PATHS, type NavLink } from '@myapp/shared/util-models';
import { ZardButtonComponent } from '@zard/components/button';
import { ZardInputComponent } from '@zard/components/input';
import { ZardNativeSelectDirective } from '@zard/components/native-select';
import { ZardSonnerService } from '@zard/components/sonner';
import { ZardTextareaComponent } from '@zard/components/textarea';

import {
  contactSchema,
  type ContactModel,
  type CooperationType,
  EMPTY_CONTACT,
} from '../contact-schema';
import { CV_CONFIG } from '../cv-config';
import { type CvKey, isCvKey } from '../cv-keys';

type ContactField = 'name' | 'email' | 'message';

/** Shown when an error has no known message. */
const FALLBACK_ERRORS: Readonly<Record<ContactField, CvKey>> = {
  name: 'cv.contact.errors.name',
  email: 'cv.contact.errors.emailInvalid',
  message: 'cv.contact.errors.message',
};
type JobId = 'current' | 'previous1' | 'previous2';

const JOB_IDS: readonly JobId[] = ['current', 'previous1', 'previous2'];

interface Job {
  when: CvKey;
  role: CvKey;
  where: CvKey;
  description: CvKey;
}

interface Project {
  name: CvKey;
  description: CvKey;
  /** Router link; empty renders the card without a link. */
  link: string;
}

interface Cooperation {
  icon: string;
  title: CvKey;
  text: CvKey;
}

interface CooperationOption {
  value: CooperationType;
  label: CvKey;
}

@Component({
  selector: 'app-cv-page',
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
    ZardNativeSelectDirective,
    ZardTextareaComponent,
  ],
  viewProviders: [
    provideIcons({
      lucideBriefcase,
      lucideCode,
      lucideDownload,
      lucideMessageSquare,
    }),
  ],
  templateUrl: './cv-page.html',
  host: { class: 'flex min-h-dvh flex-col bg-background text-foreground' },
})
export class CvPage {
  private readonly toast = inject(ZardSonnerService);
  private readonly transloco = inject(TranslocoService);

  protected readonly config = CV_CONFIG;
  protected readonly paths = APP_PATHS;

  constructor() {
    // Sections fade in when scrolled (or linked) into view.
    injectScrollReveal();
  }

  protected readonly navLinks: readonly NavLink<CommonKey>[] = [
    { labelKey: 'nav.start', link: APP_PATHS.home },
    { labelKey: 'nav.modules', link: APP_PATHS.home, fragment: 'modules' },
    { labelKey: 'nav.cv', link: APP_PATHS.cv, current: true },
  ];
  protected readonly contactAction: NavLink<CommonKey> = {
    labelKey: 'nav.contactMe',
    link: APP_PATHS.cv,
    fragment: 'contact',
  };

  protected readonly jobs: readonly Job[] = JOB_IDS.map((id): Job => ({
    when: `cv.experience.${id}.when`,
    role: `cv.experience.${id}.role`,
    where: `cv.experience.${id}.where`,
    description: `cv.experience.${id}.description`,
  }));
  protected readonly skills: readonly CvKey[] = [
    'cv.skills.angular',
    'cv.skills.typescript',
    'cv.skills.tailwind',
    'cv.skills.zard',
    'cv.skills.other1',
    'cv.skills.other2',
    'cv.skills.other3',
  ];
  protected readonly projects: readonly Project[] = [
    {
      name: 'cv.projects.frtech.name',
      description: 'cv.projects.frtech.description',
      link: APP_PATHS.home,
    },
    {
      name: 'cv.projects.other.name',
      description: 'cv.projects.other.description',
      link: CV_CONFIG.otherProjectLink,
    },
  ];
  protected readonly cooperations: readonly Cooperation[] = [
    {
      icon: 'lucideBriefcase',
      title: 'cv.cooperation.commission.title',
      text: 'cv.cooperation.commission.text',
    },
    {
      icon: 'lucideCode',
      title: 'cv.cooperation.openSource.title',
      text: 'cv.cooperation.openSource.text',
    },
    {
      icon: 'lucideMessageSquare',
      title: 'cv.cooperation.consulting.title',
      text: 'cv.cooperation.consulting.text',
    },
  ];
  protected readonly cooperationOptions: readonly CooperationOption[] = [
    { value: 'commission', label: 'cv.cooperation.commission.title' },
    { value: 'openSource', label: 'cv.cooperation.openSource.title' },
    { value: 'consulting', label: 'cv.cooperation.consulting.title' },
    { value: 'other', label: 'cv.cooperation.other.title' },
  ];

  private readonly contact = signal<ContactModel>(EMPTY_CONTACT);
  /** Signal Form validated by the Zod schema; submit runs only when valid. */
  protected readonly form = form(
    this.contact,
    (path) => validateStandardSchema(path, contactSchema),
    {
      submission: {
        action: async () => {
          this.send();
          return undefined;
        },
      },
    },
  );

  protected readonly fieldClass =
    'min-h-[46px] rounded-[10px] bg-background px-3.5 text-[15px] md:text-[15px] dark:bg-background';

  /** Translation key of the field's error, or null when none is shown. */
  protected error(name: ContactField): CvKey | null {
    return fieldErrorKey(this.form[name](), isCvKey, FALLBACK_ERRORS[name]);
  }

  protected downloadCv(): void {
    this.toast.show(this.translate('cv.profile.cvSoon'));
  }

  /** No backend for messages yet: thank the user and clear the form. */
  private send(): void {
    this.toast.success(this.translate('cv.contact.thanks'));
    this.form().reset(EMPTY_CONTACT);
  }

  private translate(key: CvKey): string {
    return this.transloco.translate(key);
  }
}
