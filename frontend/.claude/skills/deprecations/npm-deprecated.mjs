// Deprecated npm packages installed in frontend/ (from package-lock.json,
// which records npm's deprecation notice per package).
// Usage (from frontend/): node .claude/skills/deprecations/npm-deprecated.mjs
// Each line: package@version, direct (in package.json) or transitive, notice.
// For a transitive one, `npm ls <package>` shows which dependency brings it.
import { readFileSync } from 'node:fs';

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const direct = new Set(
  Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }),
);

const found = new Map();
for (const [path, entry] of Object.entries(lock.packages)) {
  if (!entry.deprecated) continue;
  const name = path.split('node_modules/').at(-1);
  const kind = direct.has(name) ? 'direct' : 'transitive';
  found.set(`${name}@${entry.version}`, `${kind} :: ${entry.deprecated}`);
}

if (found.size === 0) console.log('No deprecated packages.');
for (const [id, note] of found) console.log(`${id}  ${note}`);
