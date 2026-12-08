# Gliflozin Guide

Gliflozin Guide helps medical professionals review perioperative SGLT2 inhibitor management. The app has four public routes: `/`, `/flows`, `/preop`, and `/postop`.

## Revamp

The project is being modernised as a sustainability initiative:

- Target an Astro static build with plain HTML, CSS, and framework-free vanilla JavaScript.
- Compile the framework away from deployment: Astro/build dependencies belong in development and tooling, not the browser runtime.
- Keep the pre-op and post-op workflows maintainable through structured transition data and browser-level tests.
- Keep `/`, `/flows`, `/preop`, and `/postop` directly reachable and available offline after an initial online load.
- Remove CDN-hosted Workbox and Google Fonts dependencies.
- Publish only static output and host it on a provider with independently verifiable renewable-energy claims and suitable Australian delivery.
- Record transfer size, request count, build output, Lighthouse, accessibility, and PWA behaviour before and after migration.

### Architecture target

Astro will provide layouts and route generation. Static pages will use semantic HTML and CSS. The two clinical decision workflows may use small vanilla JavaScript modules; they will not require React, XState, a framework runtime, or a backend. The service worker will cache a deliberately small set of versioned routes and assets.

The deployed app may contain JavaScript for interaction, but the Astro and framework packages should not remain as browser dependencies. A framework is accepted only for build-time composition or as a tiny island that earns its bundle cost.

### Tradeoffs

- Astro adds a build toolchain, while reducing browser runtime overhead.
- Static routes lose server rendering at runtime, but this app has no API or patient-data requirement.
- Direct route caching improves offline reliability, at the cost of explicit cache and update management.
- A vanilla-JavaScript workflow is more verbose than React/XState, but it removes framework and state-machine runtime weight.

Clinical copy and recommendations remain subject to clinical owner approval and source review. This migration does not replace that responsibility.

## Next Steps

- Revalidate all clinical branches and outcomes against current guidance.
- Establish browser and workflow tests.
- Complete the Astro implementation and compare build/network baselines.
- Add the final PWA manifest and service worker.
- Move deployment configuration to the provider-recognized location.
- Compare Australian static-hosting providers using independently verifiable evidence.

See [the baseline and live-site audit](docs/audits.md) for current findings.
