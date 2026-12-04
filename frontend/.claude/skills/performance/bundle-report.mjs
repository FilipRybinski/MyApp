// Bundle report for apps/web: what the initial chunk (main-*.js) is made of.
// Usage (from frontend/):
//   npx nx run web:build:production --statsJson=true --skip-nx-cache
//   node .claude/skills/performance/bundle-report.mjs [package]
// Without an argument: main-*.js size by npm package / source folder (top 25).
// With a package name (e.g. gsap): which output chunks hold it, and which
// main-bundle source files import it (the path that pulls it into main).
import { readFileSync } from 'node:fs';

const stats = JSON.parse(
  readFileSync('dist/apps/web/browser-stats.json', 'utf8'),
);
const outputs = Object.entries(stats.outputs).filter(([file]) =>
  file.endsWith('.js'),
);
const main = outputs.find(([file]) => /main-[^/]*\.js$/.test(file));
if (!main) throw new Error('No main-*.js in browser-stats.json: build first.');

/** npm package name, or the first folders of a source path. */
function owner(file) {
  const parts = file.split('node_modules/');
  if (parts.length === 1) return file.split('/').slice(0, 4).join('/');
  const segments = parts.at(-1).split('/');
  return segments[0].startsWith('@')
    ? `${segments[0]}/${segments[1]}`
    : segments[0];
}

// Same unit as the Angular build output (kB = 1000 bytes).
const kb = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;
const target = process.argv[2];

if (!target) {
  const sizes = new Map();
  for (const [file, input] of Object.entries(main[1].inputs)) {
    const key = owner(file);
    sizes.set(key, (sizes.get(key) ?? 0) + input.bytesInOutput);
  }
  console.log(`${main[0]}: ${kb(main[1].bytes)}`);
  [...sizes]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .forEach(([key, bytes]) => console.log(kb(bytes).padStart(10), key));
} else {
  for (const [file, output] of outputs) {
    const bytes = Object.entries(output.inputs)
      .filter(([input]) => owner(input) === target)
      .reduce((sum, [, input]) => sum + input.bytesInOutput, 0);
    if (bytes > 0) console.log(`${kb(bytes).padStart(10)} in ${file}`);
  }
  const inMain = new Set(Object.keys(main[1].inputs));
  for (const [file, input] of Object.entries(stats.inputs)) {
    if (!inMain.has(file) || owner(file) === target) continue;
    for (const imported of input.imports ?? []) {
      if (owner(imported.path) === target) {
        console.log(`main imports it: ${file} (${imported.kind})`);
      }
    }
  }
}
