---
name: seo
description: Search engine optimization for the FR-TECH web app (apps/web) - prerendering/SSR, titles and meta descriptions, canonical, Open Graph, structured data (JSON-LD), robots.txt, sitemap.xml, noindex, 404s, languages, Core Web Vitals. Use when adding or changing a public page or route, touching index.html head, page titles, meta tags, images or fonts, preparing a deploy, or when asked about Google ranking, indexing, Lighthouse SEO, social previews or search results.
---

# SEO (apps/web)

Goal: every public page is indexable from plain HTML, has a unique title + description + canonical, a social preview, structured data, and passes Core Web Vitals. Private pages are never indexed.

## Current state (check before relying on it)

| Area                     | State                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rendering                | **Client-only SPA** (`@angular/build:application`, no `server`/`outputMode`, no `@angular/ssr`). Crawlers get an empty `<app-root>`. Biggest gap. |
| Titles                   | `TranslatedTitleStrategy` (`libs/shared/util-i18n/src/lib/title-strategy.ts`): route `title` = `titles.*` key, translated                         |
| Description              | One static `<meta name="description">` in `apps/web/src/index.html` for all pages                                                                 |
| Canonical / OG / JSON-LD | none                                                                                                                                              |
| robots.txt / sitemap     | none (`apps/web/public` has only favicon, icons, manifest)                                                                                        |
| 404                      | `{ path: '**', redirectTo: '' }` in `app.routes.ts` = soft 404 (every bad URL serves the home page)                                               |
| Languages                | pl/en on the **same URL**, chosen from `localStorage` (`lang`); Google indexes Polish only                                                        |
| Public routes            | `/` (landing), `/cv`; `/login`, `/register`, `/app/**` are not for search (paths in `APP_PATHS`, `@myapp/shared/util-models`)                     |

Update this table when any row changes.

## Work order

Do these in order; each step is worth more than the next.

1. **Prerender public pages** (static HTML at build time).
2. **Per-route meta**: title, description, canonical, robots, Open Graph/Twitter.
3. **robots.txt + sitemap.xml**.
4. **Real 404 page** instead of the `**` redirect.
5. **Structured data** (JSON-LD).
6. **Core Web Vitals** (LCP, CLS, INP).
7. **Languages** in the URL (only when English should rank too).

### 1. Prerendering

Use the Nx generator, not `ng add`: `npx nx g @nx/angular:setup-ssr --project=web` (check flags with `--help` first). Then:

- `apps/web/project.json` build options: `"outputMode": "static"` (no Node server needed, output stays in `dist/apps/web/browser`), `"server"` entry and `"ssr"` are added by the generator.
- `apps/web/src/app/app.routes.server.ts`:

  ```ts
  import { RenderMode, type ServerRoute } from '@angular/ssr';

  export const serverRoutes: ServerRoute[] = [
    { path: '', renderMode: RenderMode.Prerender },
    { path: 'cv', renderMode: RenderMode.Prerender },
    // login/register/app: no SEO value, need the browser session.
    { path: '**', renderMode: RenderMode.Client },
  ];
  ```

- `app.config.ts`: `provideClientHydration(withEventReplay())`.
- **Browser-only code must not run during prerender.** Known places: `PreferencesStore` and `preferences-storage.ts` (`localStorage`), `AuthStore.restoreSession()` (HTTP to the API with a cookie), the PWA/service worker setup, `matchMedia`. Guard them with `afterNextRender`, `isPlatformBrowser(inject(PLATFORM_ID))`, or skip them on the server; a crash or a hanging request breaks the build or produces empty HTML.
- The inline theme script in `index.html` stays: it runs in the browser before hydration.
- Prerender renders the default language (pl). Translations must be loaded before render completes (Transloco loads via dynamic `import()`, which works on the server).
- Check: `npx nx build web`, then open `dist/apps/web/browser/cv/index.html` and confirm the real text, title and meta are in the file. Serve it with `npx nx serve-static web`.
- Hosting must serve `cv/index.html` for `/cv` and fall back to `index.csr.html` for client-only routes (with `outputMode: static` the SPA fallback file is `index.csr.html`, not `index.html`).

Verify current Angular SSR APIs with the `angular-cli` MCP (`search_documentation`: "prerender", "hybrid rendering") before writing the code.

### 2. Per-route meta

Put one service in a shared util lib (e.g. `libs/shared/util-seo`, tag `type:util`; see the `nx-library` skill) that listens to `NavigationEnd` and applies `route.data.seo` from the deepest route. Pattern:

```ts
// route
{ path: '', component: CvPage, title: 'titles.cv',
  data: { seo: { description: 'seo.cv.description', image: '/og/cv.png' } } }
```

The service, via `Meta` and `DOCUMENT` from Angular:

- `<meta name="description">`: 140-160 chars, unique per page, translated key (add `seo.*` keys next to `titles.*`; Polish first).
- `<link rel="canonical" href="https://<domain><path>">`: absolute, no query/fragment, no trailing slash except `/`. Create the element once, update `href`.
- `<meta name="robots" content="noindex, nofollow">` on `/login`, `/register`, `/app/**`; remove it (or `index, follow`) elsewhere.
- Open Graph: `og:title`, `og:description`, `og:url` (= canonical), `og:image` (absolute URL, 1200x630 PNG/JPG, < 300 KB, put in `apps/web/public/og/`), `og:type` (`website`; `profile` for `/cv`), `og:locale` (`pl_PL`), `og:site_name` (`FR-TECH`). Twitter: `twitter:card` = `summary_large_image`.
- Title format: `<Page> | FR-TECH`, 50-60 chars max, home page leads with the main keyword. Change it in `TranslatedTitleStrategy` or the `titles.*` texts, not with a second `Title.setTitle` call.
- The site origin comes from one constant (e.g. `SITE_URL` in `@myapp/shared/util-config`), never hard-coded per page.
- Move the default description out of `index.html` into the service so it is not duplicated.

Test it (Vitest): navigate with `RouterTestingHarness`, assert `document.head` has the expected description, canonical and robots for a public and a private route.

### 3. robots.txt and sitemap.xml

Both go in `apps/web/public/` (copied as-is to the build root).

```txt
# apps/web/public/robots.txt
User-agent: *
Disallow: /app
Disallow: /login
Disallow: /register
Sitemap: https://<domain>/sitemap.xml
```

`sitemap.xml`: only indexable, canonical URLs (`/`, `/cv`), absolute, with `<lastmod>`. Keep it in sync when a public route is added (a Vitest test can compare it with the prerendered routes). Do not list redirects, noindex pages or fragments (`/#modules`).

Note: `Disallow` stops crawling, not indexing; the `noindex` meta (step 2) is what keeps pages out of results. A page that must be deindexed must stay crawlable until Google sees its `noindex`.

### 4. 404

Replace `{ path: '**', redirectTo: '' }` with a not-found page component (Polish text, link home) that sets `noindex`. With prerendering, also prerender a `404` path so hosting can return it with status 404 (configure the host's error page; a static host cannot send 404 for client-rendered routes otherwise).

### 5. Structured data (JSON-LD)

One `<script type="application/ld+json">` per type, added by the SEO service from `route.data.seo.jsonLd` (serialize with `JSON.stringify`, never interpolate user input into it):

- `/`: `Organization` (name, url, logo) + `WebSite` (name, url, `inLanguage: "pl"`).
- `/cv`: `Person` (name, jobTitle, url, `sameAs` with GitHub/LinkedIn) or `ProfilePage`.
- Tools/modules described on the landing page: `SoftwareApplication` (`applicationCategory`, `offers.price: 0`) when they get their own pages.
- Pages more than one level deep: `BreadcrumbList`.

Validate with Google Rich Results Test and validator.schema.org. Data in JSON-LD must match the visible page text.

### 6. Core Web Vitals

Targets (75th percentile, mobile): LCP < 2.5 s, CLS < 0.1, INP < 200 ms.

- Images: `NgOptimizedImage` (`ngSrc`, `width`/`height`, `priority` on the LCP image, `alt` always). Modern formats (AVIF/WebP), explicit sizes to avoid CLS.
- Fonts: Inter + Space Grotesk come from Google Fonts with `display=swap`. Better: self-host the woff2 subsets (`latin`, `latin-ext` for Polish) and `<link rel="preload">` the heading font; this removes two third-party connections from the critical path.
- Keep the initial bundle under the `budgets` in `project.json`; lazy-load routes (already done) and heavy components with `@defer`.
- Do not load analytics/chat widgets before `afterNextRender` / idle.
- Measure: Lighthouse (mobile) on `npx nx serve-static web`, and PageSpeed Insights / Search Console CWV report after deploy.

### 7. Languages (only when English must rank)

Same-URL language switching cannot be indexed in two languages. To rank in English: language prefix in the path (`/en/cv`, Polish stays unprefixed), prerender each language, set `<html lang>` per route, add `<link rel="alternate" hreflang="pl|en|x-default">` on every page and in the sitemap, and keep the `localStorage` choice only as a redirect hint on `/`. This changes routing; plan it before doing it.

## Content and semantics (every public page)

- Exactly one `<h1>` with the main keyword; headings in order (`h2` > `h3`), no skipping for styling.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`; links are `<a routerLink>` / `<a href>`, never `(click)` on a `div` (crawlers follow `href` only).
- Descriptive link text (not "kliknij tutaj"), `alt` on every meaningful image, `alt=""` on decorative ones.
- Real text in the HTML, not in images or canvas. Content behind tabs/accordions is fine if it is in the DOM.
- Internal links between public pages (landing <-> CV) with keyword-rich anchors.
- `lang="pl"` on `<html>` (set in `index.html`; update it when the language becomes part of the URL).

## Off-page (outside the code, remind the user)

- Google Search Console + Bing Webmaster Tools: verify the domain (DNS TXT record), submit the sitemap, watch "Pages" and "Core Web Vitals".
- HTTPS only, one host (redirect `www` <-> apex and `http` -> `https` with 301 at the host/proxy).
- Google Business Profile if offering services locally; links from GitHub, LinkedIn, dev profiles to the site.

## Checklist before finishing an SEO change

- [ ] `npx nx build web` and the prerendered HTML of each public route contains the text, title, description, canonical, OG tags and JSON-LD.
- [ ] Private routes have `noindex`; public ones do not.
- [ ] `robots.txt` and `sitemap.xml` list exactly the public canonical URLs.
- [ ] Unknown URL shows the 404 page, not the home page.
- [ ] Lighthouse SEO = 100, Performance >= 90 (mobile), Accessibility >= 95.
- [ ] Tests for the SEO service; `npm run check` passes (see the `testing` skill).

## Common mistakes

| Mistake                                                        | Fix                                                                     |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Meta set only in the browser, page not prerendered             | Crawlers and social previews see the defaults; prerender first          |
| Same description on every page                                 | `route.data.seo.description` per route                                  |
| Relative `og:image` / canonical                                | Absolute URLs from `SITE_URL`                                           |
| `localStorage`/`window` touched at prerender                   | Guard with `isPlatformBrowser` / `afterNextRender`                      |
| Blocking a page in robots.txt to deindex it                    | Use `noindex`, keep it crawlable                                        |
| `**` redirect to home                                          | Real 404 page with `noindex`                                            |
| Adding a public route without updating sitemap + server routes | Add it to `app.routes.server.ts`, `sitemap.xml`, and give it `seo` data |
