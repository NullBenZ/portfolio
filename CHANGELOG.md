# Shakti portfolio changelog

Entries run oldest to newest. Dates use Asia/Kolkata. The first five entries were reconstructed from the project conversation and checked against the current files.

## 2026-12-12 — 01 · Static portfolio

The v2 specification replaced the flower, petal and butterfly design. Work stopped at milestone 1 for review.

- **Project setup.** The initial `benv3` workspace had no application files. Reused the installed dependencies and configuration from `../benzene`, leaving the original project and artwork untouched. Copied `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `eslint.config.mjs`, `next.config.ts` and `.gitignore`. Set the package name to `benv3`.
- **Theme and type.** Added `app/layout.tsx`, `app/globals.css`, `app/theme-toggle.tsx`, `app/hanken.woff2` and `app/dm-mono.woff2`. Wired the light and dark tokens into Tailwind 4. Used the system preference until a saved choice exists, and restored that choice before paint. Added visible keyboard focus. Hanken Grotesk initially covered the display text too.
- **Content.** Added `app/page.tsx` with anchor navigation, the two-line hero, About, ten fixed-size skill icons, the Eidolon project, Experience and Contact. Used placeholder copy and a screenshot placeholder. Reused social destinations from `../portfolio`. Submit is disabled pending form integration.
- **Build configuration.** Added a Webpack fallback using the Tailwind loader and adjusted Next worker and TypeScript settings after sandbox restrictions blocked Turbopack port binding and child process execution.

**Checks.** Lint, TypeScript and the Webpack production build passed. Verified the generated section order and skill names. The red accent `#E63946` measured 4.60:1 on dark and 3.73:1 on light. Light-mode small accent text uses `#BC2130` at 5.53:1.

**Open.** Headless Firefox crashed. Browser checks at 360px, theme persistence and the Discord destination remain unverified. Motion, cursor, character cards, form delivery, Lighthouse and deployment were outside this milestone.

## 2026-12-12 — 02 · Display font

Changed `app/layout.tsx` and `app/globals.css` to load variable Bitcount Grid Double through `next/font/google` with Latin preloading and swap. Applied it to the hero name and section headings at 48px and above. Kept selectable text, Hanken Grotesk and system fallbacks. Retained the original accent.

**Checks.** Lint and TypeScript passed. The Webpack production build failed because Google Fonts DNS resolution failed. The light-mode appearance could not be verified in the browser.

## 2026-12-12 — 03 · Separate the dots

The hero letters were merging. In `app/layout.tsx`, requested the element shape and expansion axes. In `app/globals.css`, set the display variation values to `wght 280`, `ELSH 0` and `ELXP 0`. Left letter spacing unchanged.

**Checks.** Compared weights 220, 280 and 350 using cached font samples in both palettes at 180px, 48px and 80px. At 280 the dots separated, though “singh” still looked crowded. Verified Next requested the three axes. Lint and TypeScript passed. Google Fonts DNS failure blocked the build and full browser verification.

## 2026-12-12 — 04 · Google Fonts preset

Updated `app/layout.tsx` and `app/globals.css` to use the supplied preset. Set optical sizing to auto, style to normal, weight to 280 and explicit variations to `slnt 0`, `CRSV 0.5`, `ELSH 0` and `ELXP 0`.

**Checks.** Verified that Next generated a request for all five axes including weight. Lint and TypeScript passed. Google Fonts DNS failure blocked the build. The full five-axis font remains unverified in a browser.

## 2026-12-12 — 05 · Denser hero dots

Changed only the Bitcount hero weight in `app/globals.css` from 280 to 310. Section headings stayed at 280. Layout, spacing, colors and content stayed unchanged.

**Checks.** Compared cached 104px samples in both palettes. The heavier dots retained visible gaps. Lint and TypeScript passed. Google Fonts DNS failure still blocked the production build.

## 2026-12-12 — 06 · Project history

Created `CHANGELOG.md` to preserve the earlier work and verification results. Added `AGENTS.md` to instruct future agents to append an entry after each change and leave Git to the user.

**Checks.** Reviewed the recorded settings against the current font and build configuration. No application files changed. Application checks were skipped for this documentation update.

## 2026-12-12 — 07 · Milestone 2, Hero to About

- Added `app/hero-punch.tsx`. One reversible GSAP ScrollTrigger pins the stage for 100vh. The replaceable labeled fist enters from the right, hits at 40% and carries the hero left with a slight overshoot. About fades and scales from 0.96 to 1. Desktop gets one 3px shake. Below 768px the pin lasts 55vh with no shake. Reduced motion uses an unpinned crossfade.
- Wrapped only Hero and About in `app/page.tsx`. Added programmatic focus targets, hash and focus handling, and cleanup on media changes or unmount. Both sections stay in the server HTML.
- Added scoped stacking and clipping rules to `app/globals.css`. The placeholder is hidden before enhancement and during reduced motion.

**Checks.** Lint and TypeScript passed. The normal Webpack build failed on Google Fonts DNS. A production Webpack build passed with the Google Fonts response supplied from the existing local Next cache. A temporary jsdom test with simulated geometry and real GSAP passed for desktop, mobile and reduced motion. It covered initial #about loading, jumps from below, keyboard focus, reversal, impact and shake values, and trigger disposal.

**Open.** Chromium could not start in the sandbox. Real browser hash refresh, visual timing, horizontal overflow and device frame rates remain unverified. Mobile uses the lighter version. No automatic frame-rate fallback was tested. Later milestones remain untouched.

## 2026-12-12 — 08 · Milestone 1 redesign

Rebuilt the six sections in `app/page.tsx` and `app/globals.css` using the requested frontend-design guidance. Chose Retro-Futuristic with a cyan and magenta dot display, subtle scanlines, an indented surname and DM Mono UI. Kept the light toggle with darker foreground variants. Reused portfolio text and project facts from the previous projects. Experience describes Eidolon work without claiming employment. Converted the existing CLI capture to `app/eidolon.webp`. The form remains disabled and the inherited Discord link is unverified.

Changed `app/layout.tsx` to serve `app/bitcount-grid-double.woff2` locally through Next. Verified the cached Latin Google font includes all five axes. The display uses weight 310, automatic optical sizing, normal style, slant 0, cursive 0.5, shape 0 and expansion 0. The earlier Hanken asset remains on disk.

**Checks.** Lint, TypeScript and the Webpack production build passed offline. Checked the production HTML section order and base palette contrast. Browser appearance and actual mobile rendering remain unverified because of the sandbox browser startup restriction.

## 2026-12-12 — 09 · Milestone 2 redesign

Updated `app/hero-punch.tsx` and `app/globals.css` to use a full-width clipped stage, align the labeled fist to the name, and allow room for its entry. Retained the single reversible impact, direct navigation, focus handling and unpinned reduced-motion crossfade. Added mobile frame sampling during the pin. Sustained slow frames switch the remaining scrub to opacity while preserving scroll progress.

**Checks.** Lint, TypeScript and the Webpack build passed. Temporary jsdom tests with GSAP passed for simulated desktop, mobile, reduced motion and forced 33ms frames. Checked initial About hash, jumps from below, keyboard focus, reversal, impact, shake and cleanup. Actual device performance, visual timing, browser hash restoration and overflow remain unverified. No later milestones were added.
