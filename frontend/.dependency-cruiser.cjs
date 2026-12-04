/**
 * Dependency Cruiser: architecture rules on the import graph (run with
 * `npm run deps`). Nx tags (ESLint) guard which library may use which; these
 * rules guard the graph itself: cycles, dead files, private entry points and
 * relative imports across libraries.
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Import cycles make code hard to load, test and split.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      severity: 'error',
      comment:
        'A source file nobody imports is dead code: delete it or use it.',
      from: {
        orphan: true,
        pathNot: [
          '(^|/)[.][^/]+[.](c|m)?js$', // dotfiles (configs)
          '[.]d[.]ts$',
          '(^|/)(vite|vitest|playwright|capacitor)[.]config[.]m?ts$',
          '[.]spec[.]ts$',
          '(^|/)test-setup[.]ts$',
          '(^|/)src/index[.]ts$',
          '(^|/)src/testing[.]ts$',
          '^apps/web/src/main[.]ts$',
        ],
      },
      to: {},
    },
    {
      name: 'no-relative-import-across-libraries',
      severity: 'error',
      comment:
        'Use the library import path (@myapp/...), never ../../ into another library.',
      from: { path: '^libs/([^/]+)/([^/]+)/' },
      to: {
        dependencyTypes: ['local'],
        dependencyTypesNot: ['aliased'],
        path: '^libs/',
        pathNot: '^libs/$1/$2/',
      },
    },
    {
      name: 'no-relative-import-into-app',
      severity: 'error',
      comment: 'Libraries never import from an application.',
      from: { path: '^libs/' },
      to: { path: '^apps/' },
    },
    {
      name: 'no-test-code-in-production',
      severity: 'error',
      comment:
        'Specs and testing helpers (…/testing) are for tests only, not app code.',
      from: {
        path: '^(apps|libs)/',
        pathNot: [
          '[.]spec[.]ts$',
          '(^|/)test-setup[.]ts$',
          '(^|/)testing[.]ts$',
          '^apps/web-e2e/',
        ],
      },
      to: { path: ['[.]spec[.]ts$', '(^|/)testing[.]ts$'] },
    },
    {
      name: 'no-design-folder-imports',
      severity: 'error',
      comment:
        '.fr-tech-design is reference material: copy assets into the app instead.',
      from: {},
      to: { path: '^[.]fr-tech-design/' },
    },
    {
      name: 'not-to-dev-dependency',
      severity: 'error',
      comment:
        'App code must not import devDependencies: they are missing at build/deploy time.',
      from: {
        path: '^(apps/web|libs)/src|^libs/[^/]+/[^/]+/src/',
        pathNot: [
          '[.]spec[.]ts$',
          '(^|/)test-setup[.]ts$',
          '(^|/)testing[.]ts$',
        ],
      },
      to: { dependencyTypes: ['npm-dev'] },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      comment: 'An import that cannot be resolved breaks the build.',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'no-deprecated-core',
      severity: 'error',
      from: {},
      to: {
        dependencyTypes: ['core'],
        path: '^(punycode|domain|constants|sys|_linklist|_stream_wrap)$',
      },
    },
  ],
  options: {
    doNotFollow: { path: ['node_modules'] },
    exclude: {
      path: [
        '^node_modules',
        '^dist',
        '^[.]nx',
        '^[.]angular',
        // Capacitor native projects (Gradle / Xcode)
        '^apps/web/(android|ios)/',
        // vendored zard/ui code (managed by zard-cli)
        '^libs/shared/ui/src/lib/(components|core|services|utils|blocks)/',
      ],
    },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.base.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.mts', '.js', '.mjs', '.json'],
      mainFields: ['module', 'main', 'types', 'typings'],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
