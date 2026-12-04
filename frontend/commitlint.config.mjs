import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Commitlint: commit messages follow Conventional Commits, e.g.
 *   feat(auth-feature-auth): logowanie przez Google
 *   fix: poprawka walidacji e-maila
 * Checked by the commit-msg hook (frontend/.husky/commit-msg). The hook works
 * for the whole repository, so backend scopes are allowed too.
 */

/** Nx project names (apps/* and libs/<scope>/*), read from the folders. */
function nxProjects() {
  const root = import.meta.dirname;
  const libs = readdirSync(join(root, 'libs'), { withFileTypes: true })
    .filter((scope) => scope.isDirectory())
    .flatMap((scope) =>
      readdirSync(join(root, 'libs', scope.name), { withFileTypes: true })
        .filter((lib) => lib.isDirectory())
        .map((lib) => `${scope.name}-${lib.name}`),
    );
  const apps = readdirSync(join(root, 'apps'), { withFileTypes: true })
    .filter((app) => app.isDirectory())
    .map((app) => app.name);
  return [...apps, ...libs];
}

/** Scopes outside the Nx projects. */
const OTHER_SCOPES = [
  'frontend',
  'backend',
  'ci',
  'deps',
  'docs',
  'design',
  'release',
  'repo',
];

export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Scope is optional; when given, it is a project or one of OTHER_SCOPES.
    'scope-enum': [2, 'always', [...nxProjects(), ...OTHER_SCOPES]],
    // Messages may be Polish and start with a capital letter.
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [1, 'always', 120],
  },
};
