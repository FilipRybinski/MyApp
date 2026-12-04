/**
 * Extra rules for every Angular project (added to each project's
 * eslint.config.mjs after the Nx Angular presets): modern, signal-based
 * Angular 22 only.
 */
const angularRules = [
  {
    files: ['**/*.ts'],
    rules: {
      // Signals and functions instead of decorators.
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-signal-model': 'error',
      '@angular-eslint/prefer-output-emitter-ref': 'error',
      '@angular-eslint/prefer-inject': 'error',
      '@angular-eslint/prefer-service-decorator': 'error',
      '@angular-eslint/prefer-host-metadata-property': 'error',
      '@angular-eslint/prefer-standalone': 'error',
      // OnPush is the default since Angular 22: do not repeat it.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
    },
  },
  {
    files: ['**/*.html'],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/prefer-class-binding': 'error',
      '@angular-eslint/template/prefer-style-binding': 'error',
      '@angular-eslint/template/no-empty-control-flow': 'error',
    },
  },
];

export default angularRules;
