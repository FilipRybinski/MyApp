---
name: theme
description: The design-token theme in libs/shared/theme (colors, dark mode, fonts, radius, shadows) and how to apply a design to it. Use when applying a new design or palette, adding or changing a color/token, setting fonts, or when a component needs a color that has no token yet.
---

# Theme (libs/shared/theme)

All global CSS comes from one entry file: `libs/shared/theme/src/index.css`, imported by `apps/web/src/styles.css`. Tailwind CSS v4 is configured in CSS only (there is no `tailwind.config.js`); PostCSS is wired in `.postcssrc.json`.

## Layers

| File                           | Holds                                                                                                                                                                | Change it when                  |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `tokens/palette.css`           | raw colors `--palette-brand-*`, `--palette-neutral-*`, status colors                                                                                                 | the design brings new colors    |
| `tokens/semantic.css`          | roles for `:root` (light) and `.dark`: `--background`, `--foreground`, `--primary`, `--muted-foreground`, `--border`, `--destructive`, `--success`, `--sidebar-*`... | deciding which color does what  |
| `tokens/typography.css`        | `--font-sans`, `--font-heading`, `--font-mono`                                                                                                                       | fonts change                    |
| `tokens/shape.css`             | `--radius`, `--elevation-1..3`, motion (`--duration-*`, `--ease-standard`)                                                                                           | corners, shadows, timings       |
| `tailwind/theme.css`           | `@theme inline` mapping tokens to utilities                                                                                                                          | a new token must become a class |
| `base.css`                     | element defaults (`body`, headings), theme-switch cross-fade (`::view-transition-*`)                                                                                 |                                 |
| `typeset.css`, `utilities.css` | zard/ui extras (managed by zard-cli)                                                                                                                                 | never by hand                   |

Semantic names follow the shadcn convention because zard/ui components use them (`bg-primary`, `text-primary-foreground`, `border-input`, `ring-ring`...). Keep every existing name; only change values. Each `--x` has a `--x-foreground` for text on top of it.

## Applying a design

1. Put the design's colors in `palette.css` (or, if the design already gives role-based values for light and dark, set them directly in `semantic.css`; hex, rgb and oklch all work).
2. Point every semantic token in `semantic.css` at them, for `:root` and `.dark`.
3. New roles from the design (e.g. `--brand`, `--soft`, `--nav`): add to both blocks of `semantic.css`, then add `--color-<name>: var(--<name>);` to `tailwind/theme.css`, which gives `bg-<name>`, `text-<name>`, `border-<name>`.
4. Fonts: load them (a `<link>` in `apps/web/src/index.html`, or `@font-face` in `typography.css`) and set `--font-sans` / `--font-heading`. Utilities: `font-sans`, `font-heading`.
5. Check light and dark: `npx nx serve web`, switch with the theme toggle in the navbar.

## Rules

- Components use utilities backed by tokens only. No hex/rgb/oklch values and no Tailwind palette colors (`bg-blue-600`) in component code.
- Dark mode is the `.dark` class on `<html>`; utilities switch automatically. Use `dark:` only for real differences in layout or opacity, not to pick colors.
- Tailwind scans only `apps/` and `libs/` (`@source` lines in `index.css`). Keep class names complete in the source (no string concatenation like `'bg-' + color`).

## Switching the theme

- `PreferencesStore` (`@myapp/shared/state`) owns the theme (`light` | `dark`, default `dark`). To change it, dispatch `preferencesEvents.themeToggled` / `themeSelected` with `injectDispatch`; read it with `store.theme()` / `store.isDark()`. `ThemeToggle` (`app-theme-toggle`, `@myapp/shared/ui`) is the ready-made switch.
- The store applies it: `.dark` class and `color-scheme` on `<html>`, `<meta name="theme-color">`, `localStorage` key `theme`. The inline script in `apps/web/src/index.html` applies the stored value before the first paint; keep the two in sync when the default or the key changes.
- The smooth switch (SPEC §2) is one View Transition cross-fade of the whole page, timed by `--duration-theme`. Keep color animations off global selectors (`body *`): a color transition on every element repaints the whole page each frame and makes the switch stutter. Per-component `transition-colors` for hover stays fine.
- Zard's `ZardDarkMode` service is vendored and only used internally by zard (`provideZard`, charts); app code goes through `PreferencesStore`.
