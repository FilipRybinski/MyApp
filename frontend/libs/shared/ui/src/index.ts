/*
 * Public API of @myapp/shared/ui: app-level setup, the FR-TECH brand and theme.
 * zard/ui components are imported per component through the @zard alias, e.g.
 *   import { ZardButtonComponent } from '@zard/components/button';
 * Add new ones with: npx zard-cli add <name>
 */
export { provideZard } from './lib/core/provider/providezard';
export * from './lib/services';
export * from './lib/utils';
export * from './lib/brand';
export * from './lib/theme';
export * from './lib/i18n';
export * from './lib/snackbar';
// Animation helpers are in @myapp/shared/ui/motion (src/motion.ts): kept out
// of this barrel, which the app loads at start, so GSAP stays in lazy chunks.
export { provideGsap } from './lib/motion/gsap-config';
