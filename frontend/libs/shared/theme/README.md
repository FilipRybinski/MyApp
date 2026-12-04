# shared-theme

Design tokens and all global CSS. Entry file: `src/index.css` (imported by `apps/web/src/styles.css`).

`tokens/palette.css` (raw colors) → `tokens/semantic.css` (roles, light + dark) → `tailwind/theme.css` (Tailwind utilities). A new design usually only changes the first two. Full guide: `.claude/skills/theme/SKILL.md`.
