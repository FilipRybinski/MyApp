import type { KnipConfig } from 'knip';

/**
 * Knip: unused files, exports and npm dependencies (`npm run knip`).
 * Library public APIs (src/index.ts) are not entries on purpose: an export
 * nobody imports is reported, so dead API does not pile up.
 */
const config: KnipConfig = {
  entry: [
    'apps/web/src/**/*.spec.ts',
    'apps/web-e2e/playwright.config.mts',
    'apps/web/capacitor.config.ts',
    'libs/*/*/src/**/*.spec.ts',
    'libs/*/*/src/test-setup.ts',
    'libs/*/*/vite.config.mts',
    // Vendored zard/ui (zard-cli): its imports count, its exports are not ours.
    'libs/shared/ui/src/lib/{components,core,services,utils,blocks}/**/*.ts!',
    // Global CSS: its @import / @plugin lines use npm packages.
    'libs/shared/theme/src/index.css',
  ],
  project: ['apps/**/*.{ts,mts}', 'libs/**/*.{ts,mts,css}'],
  compilers: {
    // Tailwind v4 CSS: turn @import / @plugin of packages into imports.
    css: (text: string) =>
      [...text.matchAll(/@(?:import|plugin)\s+['"]([^'"]+)['"]/g)]
        .map(([, source]) => `import '${source}';`)
        .join('\n'),
  },
  ignoreDependencies: [
    // IDE plugin (Angular Language Service), not imported.
    '@angular/language-service',
    // `ng add` schematic that set up the service worker (ngsw-config.json).
    '@angular/pwa',
    // Runtime helpers for Vitest/rolldown, added by @nx/angular.
    '@oxc-project/runtime',
    // Loaded by Nx ESLint presets (flat/angular, playwright) and the Nx graph.
    '@typescript-eslint/utils',
    'angular-eslint',
    'eslint-plugin-playwright',
    '@nx/js',
    // Capacitor native platforms, used by the Gradle / Xcode projects
    // (apps/web/android, apps/web/ios), not by TypeScript.
    '@capacitor/android',
    '@capacitor/ios',
    // Run by the Husky hooks (.husky/pre-commit, .husky/commit-msg) after
    // `cd frontend`, which Knip's Husky plugin does not follow.
    '@commitlint/cli',
    'lint-staged',
  ],
};

export default config;
