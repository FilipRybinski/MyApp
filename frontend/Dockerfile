# syntax=docker/dockerfile:1
#
# FR-TECH web app (PWA) served by nginx.
#
# Stages:
#   deps    - npm ci (cached as long as package*.json do not change)
#   verify  - all checks: format, lint, unit tests, build, typecheck,
#             Dependency Cruiser, Knip, Playwright e2e. Any failure stops the build.
#   runtime - nginx (non-root, port 8080) with the production build only.
#
# Build:  docker build -t myapp-web .                   (run in frontend/)
# Run:    docker run -p 8080:8080 -e API_UPSTREAM=http://gateway:8080 myapp-web

ARG NODE_VERSION=24.23.0
ARG NGINX_VERSION=1.29

# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-bookworm AS deps
WORKDIR /app

ENV CI=true \
    HUSKY=0 \
    NX_DAEMON=false \
    NX_NO_CLOUD=true \
    NX_TUI=false \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

# Chromium + its system libraries for the e2e tests.
RUN npx playwright install --with-deps chromium

# ---------------------------------------------------------------------------
FROM deps AS verify
COPY . .

# Same checks as `npm run check`, then e2e. No git in the image, so formatting
# is checked on all files instead of the affected ones.
RUN npx nx format:check --all
RUN npx nx run-many -t lint test build typecheck --outputStyle=static
RUN npm run deps
RUN npm run knip
# CI=true: Playwright serves the production build (web:serve-static), not the dev server.
RUN npx nx e2e web-e2e --outputStyle=static

# ---------------------------------------------------------------------------
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION}-alpine AS runtime

# Where nginx forwards the API (/Identity, /FeatureFlags, ...): the Gateway.
ENV API_UPSTREAM=http://gateway:8080 \
    DNS_RESOLVER=127.0.0.11

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=verify /app/dist/apps/web/browser /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
