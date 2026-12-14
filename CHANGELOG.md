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

## 2026-12-12 — 10 · Section 3 restyle

Applied the eight tokens from the supplied v2 spec in `app/globals.css`. The workspace had no separate SPEC.md. Removed the cyan and magenta styling, glow shadows and scanline overlay. Restored Hanken Grotesk through `app/layout.tsx` for UI and body, kept DM Mono for labels and code, and limited the weight-310 Bitcount preset to the hero name and large headings. No layout rules, page content, toggle logic or punch code changed.

**Checks.** Lint, TypeScript and the Webpack production build passed. Rendered the local font at 86px and 151px in both palettes. The dots stayed separate. The surname looked lighter on the light background but remained legible. Crimson against the background measured 4.78:1 dark and 3.49:1 light. Light-mode accent text measured 5.56:1. These were isolated font and contrast checks. Full browser rendering and interaction testing were not performed.

## 2026-12-12 — 11 · Shared display headings

Applied one `.display-heading` class to the hero name and five section headings in `app/page.tsx`. In `app/globals.css`, kept the 310 preset and axes, set a 40px floor and registered the existing self-hosted variable font under its exact family name with swap. Removed the duplicate display font registration from `app/layout.tsx`. Hanken and DM Mono remain unchanged.

**Checks.** Lint, type-check and the Webpack production build passed. Rendered isolated font samples in both palettes at 360px. All five headings fit at 51.84px. Experience measured 311.04px within 316.8px. Live browser layout was not verified.

## 2026-12-12 — 12 · Permanent Marker

Replaced Bitcount in the shared hero and section heading style in `app/globals.css` with Permanent Marker Regular (400), matching the supplied specimen. Added the cached Latin font as `app/permanent-marker.woff2` and its license as `app/permanent-marker-LICENSE.txt`. Preserved swap loading, the 40px minimum, spacing, colors and other typography. The old font file remains unused.

**Checks.** Lint, type-check and the Webpack production build passed. Isolated 360px font samples in light and dark showed all five headings and both name lines fitting. Live browser rendering remains unverified.

## 2026-12-12 — 13 · Milestone 2b, isolated fist preview

- Added `app/dev/fist/art.tsx` with a 32×24 indexed hand grid, separate forearm, four speed lines and three impact silhouettes rendered in crisp SVG with the five requested colors.
- Added `app/dev/fist/Fist.tsx` with whole-number sprite sizing and an exported paused GSAP timeline for wind-up, extension, one-frame impact squash and recovery. Reduced motion shows the resting pose.
- Added `app/dev/fist/page.tsx` and `app/dev/fist/preview.tsx` for a development-only loop with Replay, speed and light-background controls. The home page and punch placeholder are unchanged.

**Checks.** Lint, TypeScript and the Webpack production build passed. Production metadata for /dev/fist reports HTTP 404. Inspected the enlarged hand grid. Temporary jsdom tests with GSAP checked the wrist connection and effect timing forward and backward at simulated widths of 360, 768 and 1440px, plus controls and reduced motion. Live browser playback, device frame rate and actual HTTP requests remain unverified.

## 2026-12-13 — 14 · Portfolio specification

Saved the supplied v2 build plan as requested in the missing root `SPEC.md`. Checked all eleven section headings. No application changes or outstanding documentation checks.

## 2026-12-13 — 15 · Supplied fist artwork

The requested public sprite was missing. Extracted `public/sprites/fist.png` from opaque Image 1 by masking the connected background outside the outline and cropping the frame. Saved its last eight columns as `public/sprites/arm.png` for seamless repetition. Inspected the silhouette against red. ImageMagick compared the masked source crop with the saved PNG and found zero differing pixels. The supplied raster is 1127×433 after cropping, larger than the spec's native sprite guideline. Preserved it at source resolution for fidelity.

## 2026-12-13 — 16 · Milestone 2c, Hero to About

Replaced the placeholder in `app/hero-punch.tsx` and `app/globals.css` with shared artwork and animation in `app/punch.tsx`. The reversible 64/15/21 scrub overlays the exit on the final 11% to preserve the pin length. The sprite tilts up-right as the rotation tween settles. Added the repeating arm, plum dim, 24 wedges, six smoke puffs, twin arcs, gradient and two ghosts. Mobile uses 12 wedges, three puffs and no visible ghosts. Kept the existing shake, knockback, reveal, navigation and fallbacks. Rounded SVG angles to fix a browser hydration warning and lengthened line visibility after inspecting the impact.

**Checks.** ESLint, TypeScript without emit and the Webpack production build passed via local binaries after pnpm hit a read-only store lock. Headless Chromium verified desktop and mobile impact frames, reversal, left knockback, shake, About click and hash reload, forced slow-frame fallback and reduced motion with no pin or overlay. Physical-device frame rates, manual scrolling and other browsers remain unchecked.

## 2026-12-13 — 17 · Milestone 2c preview

Replaced the standalone preview animation in `app/dev/fist/Fist.tsx`, removed the superseded `app/dev/fist/art.tsx` and sized the stage in `app/dev/fist/preview.tsx`. The development page plays the same punch as the home page. Headless Chromium exercised Replay, 0.5× speed and the light toggle. Inspected a captured impact frame. The same lint, type and production checks passed. Chromium logged graphics buffer errors at shutdown. Hardware smoothness remains unverified.

## 2026-12-13 — 18 · Sideways Hero to About push

Updated `app/punch.tsx`, `app/hero-punch.tsx`, `app/globals.css` and `app/dev/fist/Fist.tsx` to replace the full-screen punch with the requested horizontal slide. The fist meets the right edge of the name at 24% and moves left in sync with Hero and About. Removed the dim layer, confined the burst to the hand and faded the trailing forearm so the incoming copy stays clear. The original sprite files remain unchanged. The isolated preview shares the new sideways motion.

**Checks.** ESLint, TypeScript and the Webpack production build passed. Inspected headless Chromium captures of the slide at 1280px and 390px and the isolated preview. Confirmed About hash refresh, reduced motion without a pin and mobile fallback under forced slow frames. Physical-device smoothness remains unverified.

## 2026-12-14 — 19 · Hero to About impact corrections

Updated `app/punch.tsx` and `app/globals.css` for the requested impact review. Entry 18 removed the dim and masked the arm. Restored a pinned #0B080A layer that reaches 0.85 before contact in both themes. Set the diagonal entry to −22° and the adjustable impact scale to 1.9. Repeated the existing arm strip, replaced the gradient and ghosts with thin streaks, and lifted the solid arm out after the burst to clear About. Enlarged puffs by 16% with 2.5px #372732 outlines. Added stage paint containment and a clipped one-pixel dim overlap at each side. Confirmed the shared display font remains Permanent Marker 400 from entry 12.

**Checks.** ESLint, TypeScript without emit and the Webpack production build passed. Headless Chromium sampled forward and reverse scrolling in both modes at 360, 390, 768, 769, 1280 and 1920px using the measured pin length. At contact and mid-burst the dim measured 0.85. The stage met the content edge with no document overflow. Inspected light and dark captures. The reported line could not be reproduced separately from the native scrollbar. Other engines, physical devices and exact mockup matching remain unverified.

## 2026-12-14 — 20 · Horizontal punch and rubber stretch

Changed only the fist path and shape in `app/punch.tsx` as requested. The fist enters at 0° on the hero name’s midpoint, follows the unchanged knock-left through the burst, then retracts to the right to clear About without lifting or fading. Extended the repeating forearm to 150vw. The pixelated sprite stretches to 1.25× on entry, returns to normal at contact, squashes to 0.95× for one beat and recovers. The existing effects share the horizontal path and stay outside the stretch transform. Added named tuning constants. Left the dim, effect timing, panel motion, shake, fallbacks and anchor handling untouched.

**Checks.** ESLint, TypeScript without emit and the Webpack production build passed. Sampled forward and reverse scroll in headless Chromium at 1280×800 and 390×844 and inspected screenshots. Measured zero rotation and vertical drift, aligned effect centers, 0.95 squash and arm coverage past the right edge. The arm briefly overlaps the incoming About heading on desktop before retracting. Physical devices, other engines and individual zoom levels remain unverified. Fallback and anchor behavior were not retested.

## 2026-12-14 — 21 · Skill precedence

Added the requested rule to `AGENTS.md` to keep installed skills subordinate to `SPEC.md` and limited to implementation. Checked the appended wording against the request. No open documentation issues.

## 2026-12-14 — 22 · Milestone 3, About to Skills only

Built the requested reversible 100vh collision in `app/collision.tsx`. The silver spiral and white core with four precomputed crimson bolt patterns meet on the About heading line. Bolt swaps follow scroll with an 8fps cap. The single pulse has a rapid re-entry guard. About shrinks and fades as the ring expands and Skills fades up from 0.96 scale. Added smaller mobile artwork, fewer rays, no mobile shake, a slow-frame opacity fallback preserving pin progress, and an unpinned reduced-motion crossfade.

Shared the dim, speed lines, wrist arcs and shake in `app/punch.tsx` and `app/hero-punch.tsx`. Kept the punch timeline and artwork intact. Added the second pin and Skills anchor handling in `app/hero-punch.tsx`, stacked the existing sections in `app/page.tsx` and scoped the layout in `app/globals.css`. Browser testing caught the outer pin offsetting the fixed punch. Disabled the outer transform while the punch is pinned and verified the correction in both directions. No later transitions, cursor, cards, font or content changes.

**Checks.** ESLint, TypeScript without emit and the Webpack production build passed. Headless Chromium at 1280×800 light and 390×844 dark verified forward and reverse pin handoff, heading alignment, dim and flash peaks, rapid repeat suppression, desktop-only shake, will-change cleanup and zero measured horizontal overflow. Skills landed fully revealed from Hero, Contact and a #skills refresh. Verified the forced slow-frame fallback, unpinned reduced motion and readable sections with JavaScript disabled. Physical device frame rates, other browser engines and a formal flash safety assessment remain unverified.
