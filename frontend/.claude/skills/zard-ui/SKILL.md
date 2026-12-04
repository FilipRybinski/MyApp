---
name: zard-ui
description: How to find, add and use zard/ui components (shadcn-style Angular UI kit) in this workspace. Use before building any UI element (button, input, select, dialog, sheet, tabs, card, table, toast...) and when adding or updating zard components.
---

# zard/ui in MyApp

zard/ui copies component source into the repo (like shadcn/ui). Here it lives in the library `libs/shared/ui` (Nx project `shared-ui`).

## Where things are

| What                           | Path                                        | Import                    |
| ------------------------------ | ------------------------------------------- | ------------------------- |
| Components                     | `libs/shared/ui/src/lib/components/<name>/` | `@zard/components/<name>` |
| Core (provider, overlay, i18n) | `libs/shared/ui/src/lib/core/`              | `@zard/core`              |
| Utils (`mergeClasses`)         | `libs/shared/ui/src/lib/utils/`             | `@zard/utils`             |
| Dark mode (`ZardDarkMode`)     | `libs/shared/ui/src/lib/services/`          | `@myapp/shared/ui`        |
| CLI config                     | `components.json` (workspace root)          |                           |

`@myapp/shared/ui` exports the app-level API: `provideZard()` (already in `apps/web/src/app/app.config.ts`), `ZardDarkMode`, `mergeClasses`. Components are imported one by one through `@zard/components/<name>`.

## Look up a component: do not guess

Names, selectors and inputs differ from shadcn. Before using one:

1. Use the `zard-ui` MCP server: `list-components`, `get-component-docs <name>`, `get-dependencies <name>`.
2. Or read the source: `libs/shared/ui/src/lib/components/<name>/*.component.ts` (selector, `input()`s) and `*.variants.ts` (allowed `zType` / `zSize` values).
3. Docs: https://www.zardui.com/docs/components

Conventions seen in the code: inputs are prefixed `z` (`zType`, `zSize`, `zTitle`, `zDisabled`, `zLoading`); most components have an element and an attribute selector (`<z-button>` and `<button z-button>`); prefer the attribute form on native elements (`<button z-button>`, `<input z-input>`). Multi-part components export an imports array, e.g. `ZardCardImports`.

```ts
import { ZardButtonComponent } from '@zard/components/button';
import { ZardCardImports } from '@zard/components/card';

@Component({ imports: [ZardButtonComponent, ...ZardCardImports], ... })
```

## Add or update components

```bash
npx zard-cli add <name> [<name>...] --yes          # adds with its dependencies
npx zard-cli add <name> --yes --overwrite          # update to the registry version
```

Run from the workspace root. `components.json` already points the CLI at `libs/shared/ui` and at the theme stylesheet `libs/shared/theme/src/index.css`. After adding, check `git status`: the CLI may add npm packages and `@import` lines to the theme entry file.

Most components are already installed. Removed on purpose because of heavy dependencies: map, map-draw, map-style-select, code-block (shiki), message, message-scroller, bubble, attachment, questionnaire, trace. Add them back only when needed.

## Rules

- Do not edit files under `libs/shared/ui/src/lib/{components,core,services,utils}`: they are vendored and `--overwrite` replaces them. They are excluded from lint. To change behaviour, wrap the component in your own component (in the feature lib or in `libs/shared/ui/src/lib/` outside those folders).
- Customise looks through theme tokens (skill `theme`) or the `class` input (merged with `mergeClasses`, last class wins), not by editing the variants.
- Icons: `@ng-icons/lucide` (`<ng-icon name="lucideX" />` + `provideIcons({ lucideX })`).
- Toasts: the `sonner` component (`ngx-sonner`).
