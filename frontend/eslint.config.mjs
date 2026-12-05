import nx from '@nx/eslint-plugin';

const eslintConfig = [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: [
      '**/dist',
      '**/out-tsc',
      '**/vitest.config.*.timestamp*',
      '.fr-tech-design/**',
      // Capacitor native projects (copied web build, Gradle / Xcode files)
      'apps/web/android/**',
      'apps/web/ios/**',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$'],
          depConstraints: [
            // Layers: app -> feature -> ui / data-access -> util. Theme is CSS only.
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: [
                'type:feature',
                'type:ui',
                'type:data-access',
                'type:util',
                'type:theme',
                'type:state',
              ],
            },
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: [
                'type:feature',
                'type:ui',
                'type:data-access',
                'type:util',
                'type:state',
              ],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: ['type:ui', 'type:util', 'type:state'],
            },
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: [
                'type:data-access',
                'type:util',
                'type:state',
              ],
            },
            // Global client state (NgRx SignalStore): readable from every
            // layer, depends only on utils.
            {
              sourceTag: 'type:state',
              onlyDependOnLibsWithTags: ['type:state', 'type:util'],
            },
            { sourceTag: 'type:util', onlyDependOnLibsWithTags: ['type:util'] },
            // Scopes: a domain uses itself and shared code only.
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared'],
            },
            {
              sourceTag: 'scope:auth',
              onlyDependOnLibsWithTags: ['scope:auth', 'scope:shared'],
            },
            {
              sourceTag: 'scope:marketing',
              onlyDependOnLibsWithTags: ['scope:marketing', 'scope:shared'],
            },
            // The dashboard shows the signed-in user and signs out: it may use auth.
            {
              sourceTag: 'scope:dashboard',
              onlyDependOnLibsWithTags: [
                'scope:dashboard',
                'scope:auth',
                'scope:shared',
              ],
            },
            // Notifications differ for guests and signed-in users: they read auth.
            {
              sourceTag: 'scope:notifications',
              onlyDependOnLibsWithTags: [
                'scope:notifications',
                'scope:auth',
                'scope:shared',
              ],
            },
            {
              sourceTag: 'scope:web',
              onlyDependOnLibsWithTags: [
                'scope:web',
                'scope:shared',
                'scope:auth',
                'scope:marketing',
                'scope:dashboard',
                'scope:notifications',
              ],
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    rules: {
      // Strong typing: no `as X` / `as const` casts, no any, no `x!`.
      // Use explicit types, unions and type guards instead.
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        { assertionStyle: 'never' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports' },
      ],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'smart'],
    },
  },
  {
    // Skill helper scripts are CLIs: printing to stdout is their output.
    files: ['.claude/**/*.mjs'],
    rules: {
      'no-console': 'off',
    },
  },
  {
    // Deprecated APIs (@deprecated in Angular, TanStack, DOM typings...)
    // fail the lint, so they are replaced when they appear (skill
    // `deprecations`). Needs type information: typed linting for TS only.
    files: ['**/*.ts', '**/*.mts', '**/*.cts'],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: [
            'apps/web/capacitor.config.ts',
            'knip.config.ts',
            'vitest.config.mts',
          ],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-deprecated': 'error',
    },
  },
];

export default eslintConfig;
