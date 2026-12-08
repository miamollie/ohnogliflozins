# Revamp Audit

Audit date: 2026-12-08

## Baseline scope

This audit captures the current Next.js app and its live deployment before the Astro rewrite. The migration target is static HTML/CSS with framework-free vanilla JavaScript for interactions.

## Live site observations

Live host: `https://www.gliflozinguide.com/`

- `/` loads and identifies the app as Gliflozin Guide.
- `/flows` lists the pre-op and post-op guides.
- `/preop` begins with the SGLT2i cessation question.
- `/postop` begins with the usual-prescription question.
- `/does-not-exist` returns the Next.js 404 page.
- The live route and repository route names are aligned: `/`, `/flows`, `/preop`, and `/postop`.

Observed assets and dependencies:

- Images include `mainLogo.png`, `logoIcon.png`, and PWA icons.
- `/manifest.json` is present and declares scope `/`, fullscreen display, and `#004c8b` theme/background colours.
- `/sw.js` contains generated Workbox behaviour and caches route/static resources.
- The live app loads Google Fonts and Roboto, weights 300, 400, and 500.
- The live index and postop bundles were reachable during fetch-based auditing. Fetching a full browser performance profile was not available in this audit pass.

## Repository observations

The source is a Next.js 9.5 Pages Router app using:

- React 16.14 and React DOM.
- Material UI 4.11.
- XState 4.14 and `@xstate/react`.
- Next PWA 3.1.5.
- TypeScript 3.9 and webpack 4.

The app has no API routes or patient-data persistence identified in the repository. The two state machines in `machines.ts` define the pre-op/post-op transitions; clinical questions and outcomes are partly embedded in the page components.

No test files or test script are present. Existing build scripts are `next build`, `next start`, and `next export`. The Netlify command is in `pages/netlify.toml`, not at the repository root, and is not assumed to be discoverable by a host.

## PWA and network risks

- The manifest `start_url` is `../index.html`; this should be changed to an explicitly tested absolute root or base-path value.
- The service worker imports/uses Workbox CDN output and broad cache rules. The replacement worker should be source-controlled and use a versioned same-origin cache.
- External Google Fonts add a network dependency that may be replaced by system fonts or a locally limited font file.
- Icons, scope, and cache names must match the actual public deployment path.

## Baseline commands

The old app baseline should be recorded when dependencies are available:

```sh
npm ci
npm run build
npm run export
find out -type f -exec stat -f '%z %N' {} \;
```

Browser baseline, ideally from an Australian test location:

- Record transfer size and request count for `/`, `/flows`, `/preop`, and `/postop`.
- Record Lighthouse performance, accessibility, PWA, and best-practice categories.
- Record installability, offline reload, direct-route reload, and service-worker update behaviour.
- Record no-backend workflow coverage for both decision flows.

## Baseline run result

- `npm ci` completed successfully.
- `npm run build` failed while Next.js 9.5.5 created the optimized production build.
- Failure: webpack 4 uses `createHash` with an OpenSSL algorithm unsupported by Node.js 26.3.0 (`ERR_OSSL_EVP_UNSUPPORTED`, `error:0308010C`).
- The failure occurred before a verifiable production export was generated, so exact export size and transfer bytes remain unavailable from this environment.
- `npm run export` will not provide a baseline until the Next.js build is made reproducible under a compatible Node version or legacy OpenSSL mode.

This is concrete evidence that the old toolchain is not a reliable local baseline on the current environment. It does not require a framework fix for the migration; Astro is the cleaner replacement target.

## Accessibility and responsive audit

Audit date: 2026-12-09

- Automated axe-core WCAG A/AA checks passed at 375px for `/`, `/flows`, `/preop`, and `/postop`.
- Responsive measurements passed at 320, 375, 768, and 1440px with no horizontal overflow and one H1 on each route.
- Guide-page primary controls measure at least 44px high on mobile.
- The home page now has a semantic H1 without duplicate visible-logo announcement.
- Guide pages have a skip link, a named home link, a named H1, semantic headings, and visible keyboard focus styles.
- Workflow transitions move keyboard focus to the new question H2. The pre-op transition was checked after a Yes response.

Changes made:

- Added a skip link and focusable `<main>` target.
- Added a stable header grid and mobile 44px home/control targets.
- Replaced the visual-home-only identity with a hidden H1 plus decorative logo image.
- Added visible `:focus-visible` styling for links, buttons, and disclosure controls.
- Added `aria-live="polite"` workflow containers and H2 focus after state changes.
- Kept the 600px content measure and 16/24px small-screen gutters to prevent overlap and horizontal overflow.

Repeat the audit with the preview running:

```sh
npm run build
npm run preview -- --host 127.0.0.1
BASE_URL=http://127.0.0.1:4321 npm run audit:ui
```

The automated pass does not replace manual screen-reader, zoom, and real-device testing.

## Clinical boundary

The app is a clinical decision aid. The existing 2020 institution disclaimer and referenced guidance are not enough to demonstrate that current source material, clinical ownership, or review cadence is valid. Clinical revalidation and sign-off are release gates for any rebuilt workflow.

## Next architectural decisions

- Prefer static Astro routes and one shared HTML/CSS layer.
- Add no hydration or framework runtime to static pages.
- Move pre-op/post-op state to tested transition data plus small vanilla JavaScript modules.
- Build plain manifest and service worker assets in source control.
- Keep hosting unchanged until preview validation and clinical sign-off are complete.
