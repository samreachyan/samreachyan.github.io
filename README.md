# Samreach Tech Blog

Personal engineering blog covering **Spring Boot**, **Spring Security**, **microservices**, and **enterprise API design**. Built with Next.js 15 (App Router) and Contentlayer, exported as a static site and deployed to GitHub Pages.

Live site: <https://samreachyan.github.io>

## Tech stack

- **Framework:** Next.js 15 (App Router, static export) + React 19 + TypeScript
- **Content:** MDX via [Contentlayer2](https://github.com/contentlayerdev/contentlayer2) with Prism syntax highlighting, GFM tables, Mermaid diagrams, and heading anchors/TOC support
- **Styling:** Tailwind CSS v4
- **Search:** [kbar](https://github.com/timc1/kbar) local search index (`/search.json`)
- **Syntax/Markdown helpers:** [Pliny](https://github.com/timlrx/pliny)
- **Deployment:** GitHub Actions → GitHub Pages (`actions/deploy-pages`)
- **Package manager:** npm (Node 22 ships npm 10+; lockfile committed as `package-lock.json`)

## Requirements

- Node.js **22+** (see `.nvmrc`; CI uses Node 22) and npm **10+** (bundled with Node 22)

```bash
npm ci
```

## Local development

```bash
npm run dev            # start the dev server at http://localhost:3000
npm run lint           # ESLint (app, components, layouts, lib, scripts)
npm run typecheck      # generate Contentlayer types, then tsc --noEmit
npm run build          # production build + RSS generation into public/
npm run build:pages    # static export into out/ + RSS + CSP meta hoisting (GitHub Pages mode)
npm run verify:export  # validate out/: required files, CSP placement, links, feeds, search index
npm start              # serve a production build (auto-rebuilds a server build if .next is missing or is a static-export build)
npm run analyze        # build with @next/bundle-analyzer
```

`npm run build:pages` mirrors what CI runs for GitHub Pages: `EXPORT=1 UNOPTIMIZED=1` produces the static `out/` directory, writes `out/feed.xml` plus per-tag feeds, and hoists the CSP/referrer `<meta>` tags ahead of Next's script tags in every HTML page (see [Security notes](#security-notes)). `npm run typecheck` runs `contentlayer2 build` first so it also works on a fresh checkout before any Next build has generated `.contentlayer/`.

> Previewing: `npm run dev` for development, or `npm start` for a production server build. A static export (`npm run build:pages`) cannot be served by `next start` — its `.next` contains export output, so `npm start` detects that (or a missing build) and rebuilds a server build automatically. To preview the actual static export, serve the `out/` directory with any static file server.

## Writing content

Posts live in `data/blog/<series>/<slug>.mdx`; the author profile is `data/authors/default.mdx`. Site metadata (title, author, social links, search provider) is in `data/siteMetadata.js`.

Frontmatter fields:

| Field     | Required | Notes                                                                |
| --------- | -------- | -------------------------------------------------------------------- |
| `title`   | yes      | Post title                                                           |
| `date`    | yes      | ISO date, e.g. `2026-05-01`                                          |
| `tags`    | no       | List of tags; drives `/tags` and per-tag feeds                       |
| `summary` | no       | Used in lists, meta description, and RSS                             |
| `lastmod` | no       | Last modified date for sitemap/JSON-LD                               |
| `draft`   | no       | Drafts are excluded from production builds, lists, feeds, and search |
| `images`  | no       | OG/Twitter image path(s); files go under `public/static/images/`     |
| `authors` | no       | Author slug(s); defaults to `default`                                |

Supported Markdown extras: GFM tables, fenced code blocks with Prism highlighting, and Mermaid diagrams inside ` ```mermaid ` fences (rendered client-side with pan/zoom). Markdown images are converted to `next/image` and should point at files under `public/static/images/`.

> Drafts: `draft: true` posts are hidden in production (`NODE_ENV=production` / exported builds), including lists, search index, RSS, and sitemap, but remain visible in local `npm run dev`.

## Project structure

```text
app/                 App Router pages, metadata, sitemap/robots
  blog/              Blog index, pagination, post pages
  tags/              Tag index, per-tag lists and pagination
  about/ projects/   Static pages
components/          Header, Footer, PageHeader, PostCard, MDX components, Mermaid, theme switch, search
layouts/             PostLayout (TOC + reading progress), ListLayoutWithTags, AuthorLayout
data/                Site metadata, nav links, projects, series, tag descriptions, author/blog MDX
lib/                 Shared helpers (reading time, plain-text summaries, published-post filtering)
scripts/             Post-build RSS generation, CSP meta hoisting, static-export verification, start guard
patches/             patch-package patch: Contentlayer OTel 2.x compatibility (applied on install)
public/              Static assets (images, favicons) — generated feeds/search index are gitignored
contentlayer.config.ts  Content schema, MDX pipeline, tag counts, search index
next.config.js       Next.js config, security headers, CSP (server deployments)
docs/                Review reports & verification screenshots (kept locally; gitignored)
```

## CI/CD and releases

| Trigger                                                | Workflow                      | What it does                                                                                                                                                                                                      |
| ------------------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pull request → `main` or `develop`, or manual dispatch | `.github/workflows/ci.yml`    | `npm ci` (frozen lockfile), ESLint, TypeScript typecheck, static export build (`EXPORT=1 UNOPTIMIZED=1`), `node scripts/verify-export.mjs`; PRs also run **Dependency review** (fails on high/critical additions) |
| Push/merge to `main`, or manual dispatch on `main`     | `.github/workflows/pages.yml` | Frozen install → export build with `BASE_PATH` from `actions/configure-pages` → `node scripts/verify-export.mjs` → upload Pages artifact → deploy to GitHub Pages                                                 |

- **Release = successful GitHub Pages deployment** from `main` (`environment: github-pages`, URL `https://samreachyan.github.io/`). Pushes to `develop` and manual dispatches from non-`main` refs never deploy (both Pages jobs are guarded by `if: github.ref == 'refs/heads/main'`).
- Every action in both workflows is pinned to a full commit SHA with a version comment, and the repository setting **Require actions to be pinned to a full-length commit SHA** is enabled; permissions are least-privilege (`contents: read`, `pages: write`, `id-token: write` only on the deploy job), and checkout does not persist credentials.
- **Recommended branch protection (not yet enabled):** require the CI checks (`Lint, typecheck, build` and `Dependency review`) on `main` and require PRs for changes. The exact `gh api` command and rationale are in `docs/PROJECT_REVIEW.md` (kept locally, gitignored).
- **Manual deploy:** push/merge to `main`, or run the **GitHub Pages** workflow via _Actions → Run workflow_ on `main`. To reproduce locally: `npm run build:pages && npm run verify:export`.

The repository is a user site (`samreachyan.github.io`), so `configure-pages` reports an empty `base_path`; the workflow still wires `BASE_PATH` so the same setup works for project pages.

## Security notes

- The production site is a static export on GitHub Pages, which **cannot set custom response headers**. The `headers()` block in `next.config.js` only applies to server deployments (`next start`/Vercel); on Pages, a production-only `<meta http-equiv="Content-Security-Policy">` plus `<meta name="referrer">` in the root layout provide the browser-side restrictions that meta tags can express. `X-Frame-Options`, `frame-ancestors`, and own HSTS remain unavailable on Pages (GitHub Pages supplies HSTS itself).
- Next.js renders the layout's `<meta>` tags _after_ its bootstrap scripts, and a meta CSP only governs what follows it. `scripts/postbuild.mjs` therefore hoists the CSP and referrer metas to the top of `<head>` in every exported HTML page, and `scripts/verify-export.mjs` (run by both CI and the Pages workflow) fails the build if any page is missing the CSP or has it after the first `<script>`, if `analytics.umami.is` or remote scripts reappear, if internal links break, or if drafts leak into `search.json`.
- Mermaid is rendered with `securityLevel: 'strict'`, per-diagram configuration that Mermaid retains (e.g. `themeCSS`) is rejected (Mermaid 11.17.2 ignores per-diagram `securityLevel`, so diagrams stay strict), the returned SVG is parsed as HTML, sanitized with an element/attribute/URL/CSS allow-list, and inserted without `innerHTML`; links are allow-listed by `components/Link.tsx`; JSON-LD is escaped before injection; the unused newsletter API, analytics, and forms are removed.
- Detailed findings, dependency audit and residual risks/migration options (e.g. Cloudflare Pages `_headers` if full header control is required) are in `docs/security-review.md` (kept locally, gitignored).

## Maintenance

- Dependency updates: Dependabot (`.github/dependabot.yml`) opens weekly PRs for GitHub Actions and npm packages against `develop`; PR CI runs `npm run lint`, `npm run typecheck`, the export build + verification, and Dependency review.
- **Dependency security: `npm audit` reports 0 vulnerabilities.** Several transitive dependencies are pinned to patched versions through `package.json` `overrides` (`zod` 4, OpenTelemetry 2.x, PostCSS 8.5.35, `js-yaml`, `uuid`, `toml`, `glob`, `katex`, ...). `postinstall` runs `patch-package` to apply `patches/@contentlayer2+utils+0.5.5.patch`, which adapts Contentlayer2's optional OpenTelemetry tracing to OTel 2.x. Do not install with `--ignore-scripts` (the patch would not be applied); if you do, run `npx patch-package` before building. Contentlayer telemetry (`CL_OTEL`) is not supported by this setup; ignore any Dependabot PR that tries to bump the overridden OpenTelemetry packages.
- Review notes and verification screenshots live in `docs/` on the local checkout and are gitignored (`docs/PROJECT_REVIEW.md`, `docs/security-review.md`, `docs/verification/`). Remove `docs/` from `.gitignore` if you want to commit them.

## Credits and license

Based on [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) by Timothy Lin. Licensed under the [MIT License](LICENSE); the original copyright notice is retained.
