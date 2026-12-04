# MyApp frontend

Angular 22 + Nx 24 + zard/ui + Tailwind CSS v4. Requires Node 24 LTS (`nvm use 24.23.0`).

```bash
npm install
npm start            # http://localhost:4200
npm run check        # lint, unit tests, build, typecheck
npm run e2e          # Playwright (first time: npx playwright install chromium)
npm run graph        # project graph
```

- `apps/web`: the application, `apps/web-e2e`: e2e tests
- `libs/shared/ui`: zard/ui components (`npm run ui:add -- <name>`)
- `libs/shared/theme`: design tokens and global styles, see `libs/shared/theme/README.md`
- Android / iOS apps (Capacitor): `npm run mobile:sync`, see `apps/web/MOBILE.md`

## Docker (hosting the PWA)

```bash
docker build -t myapp-web .     # runs ALL checks first (format, lint, unit, build, typecheck, deps, knip, e2e)
docker run -p 8080:8080 -e API_UPSTREAM=http://gateway:8080 myapp-web
```

- nginx (non-root) on port 8080, SPA fallback, `no-cache` for `index.html`/`ngsw*`/manifest, a year of cache for hashed bundles, `/healthz` for health checks.
- `/Identity`, `/FeatureFlags`, `/QueueMailer`, `/Notification` are proxied to `API_UPSTREAM` (the Gateway), so the app and API share one origin and the `token` cookie works.
- `DNS_RESOLVER` (default `127.0.0.11`, Docker's DNS) resolves `API_UPSTREAM`; change it outside Docker networks (e.g. Kubernetes: the `kube-dns` IP).
- Put it behind HTTPS (reverse proxy / load balancer): service workers and the `Secure` cookie need it.
- Config: `Dockerfile`, `docker/nginx/default.conf.template`.

Details and conventions for Claude Code: `.claude/CLAUDE.md` and `.claude/skills/`.
