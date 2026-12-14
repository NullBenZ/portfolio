# Shakti Portfolio: Build Spec (v2)

This replaces all earlier plans (flowers, petals, butterfly, Pokemon/One Piece split themes). Build only what is in this file. Do not add features, copy, sections or decoration that are not listed. Do not run git commands; I handle git myself.

## 1. Goal

A fast, clean developer portfolio with one personality hook: short anime-coded scroll transitions between sections. Content and speed come first. Effects are a polish layer and must never block access to content.

Success looks like:
- Lighthouse 90+ on mobile for performance, accessibility and best practices.
- A recruiter who does not know anime still sees a clean dev portfolio.
- Anyone can jump to any section from the nav with no cutscene.

## 2. Stack (already installed, do not change)

Next.js, TypeScript, Tailwind 4, GSAP + ScrollTrigger, @gsap/react, Lucide.

## 3. Design system

One design system. Dark and light modes differ only in luminance tokens. Layout, type, spacing, motion and accent are identical. The two modes must feel like the same site with the lights on or off, not two themes.

Tokens (defaults, change values in one place only):

| Token | Dark | Light |
|---|---|---|
| bg | #0B080A | #F1E9EB |
| surface | #20151B | #FAF5F6 |
| border | #372732 | #D9CBD0 |
| text | #CEBEC2 | #20151B |
| muted | #927683 | #735462 |
| accent (same in both) | #E63946 | #E63946 |
| accent-text (small text and links only) | #E63946 | #B3202F (about 5.5:1 on the light bg, verify with a checker) |
| rose (tints and hover states only) | #B29BA5 | #735462 |

Accent usage: buttons, large headings, icons, slash arcs, focus rings. White text on the accent is only about 4.2:1, so use bold or large text on accent buttons, or near-black text. Accent as small text on the light bg is about 3.7:1 and fails AA, so use accent-text there.

Rules:
- Contrast must pass WCAG AA in both modes.
- The palette comes from a warm plum-black reference: near-black plum, silver-pink text, mauve mid-tones, and one crimson accent. No cyan, no magenta, no neon glow, no scanlines or CRT effects. No petal or flower imagery (it brings back the old wedding-card look).
- Display font: Bitcount Grid Double, weight 310, `font-variation-settings: "slnt" 0, "CRSV" 0.5, "ELSH" 0, "ELXP" 0`, only for the hero name and headings at 48px and up.
- This spec overrides any design skill or style guide. Do not pick a different "aesthetic direction" or restyle beyond this file.
- Fonts: Hanken Grotesk for UI and body, DM Mono for labels and code. Display font is a sharp grotesk or similar. No ornate serifs, no gold, no maroon, no decorative borders (the old look read as a "shaadi card").
- Mode toggle in the header. Respect `prefers-color-scheme` on first load, then remember the choice.

## 4. Sections and order

Hero, About, Skills, Projects, Experience, Contact (6 sections, so 5 transitions).

- Hero: name "Shakti", one-line intro, socials as plain icon links.
- About: text only, written by me. Placeholder text until I supply it.
- Skills: grid of icon tiles (Git, JavaScript, Python, Rust [marked learning], C, C++, Linux, HTML, CSS, Networking). Icons must be fixed-size, never full width.
- Projects: alternating rows. Eidolon first (screenshot on one half; number, name, GitHub icon link, paragraph on the other). No tech tags, no arrows.
- Experience: placeholder list until I supply content.
- Contact: name, email, message form forwarded through a form service (provider TBD), plus socials.

All content must exist in the DOM and be readable without the animations running.

## 5. Scroll transitions (5)

General rules for every transition:
- Stepped cutscenes going DOWN. Sections stay in normal page flow with no pin spacers and no dead scroll. When the user is at the bottom of the current section (for a normal 100vh section, that is its top) and tries to scroll DOWN (mouse wheel, trackpad, touch swipe, or the keys Space, PageDown, ArrowDown), the cutscene starts immediately, takes over scrolling only for its duration (about 1 to 1.8s, a named constant), and lands the page exactly at the top of the next section. The scroll position is moved instantly at the moment the effects cover the screen (for example at the impact flash), so no scrolling is ever seen. Input is ignored while the cutscene runs and until the wheel or trackpad has been quiet for about 250ms, so momentum scrolling cannot chain into the next transition. Within a section taller than the viewport, scrolling is normal until the bottom is reached. Scrolling is only taken over for the cutscene and is never trapped: Esc or a fresh scroll gesture after 300ms (ALLOW_SKIP, default true) skips to the end.
- The cutscene effects (fist, orbs, dim layer, speed lines, rings, flashes) live on fixed overlay layers with pointer-events: none. Only the outgoing section's content is moved (for example the hero knocked left) and the incoming section's content is revealed (fade and scale).
- Animate transform and opacity wherever possible. Use `clip-path` only if tested smooth on a mid-range phone; otherwise scale a circle element instead.
- Nav and anchor links jump straight to the target section and skip the transition entirely.
- `prefers-reduced-motion`: replace every transition with a short crossfade. Sprites hidden or shown static.
- Mobile (under 768px): lighter version of the same move, or crossfade if it does not hold 60fps.
- No flashing faster than 3 times per second. No spinning or rotating camera.
- Direction rule: scrolling UP is completely normal scrolling. No cutscene, no reverse animation, no teleport, no crossfade jump. The sections simply scroll back into view like a regular page. Any transition state (the hero knocked off to the left, the next section hidden before its reveal) is reset only while that content is fully off-screen, so the user never sees a pop. A constant PLAY_ONCE (default false) makes each cutscene play only the first time it is crossed per page load; after that the sections simply scroll.

| # | From → To | Anchor character | Move |
|---|---|---|---|
| 1 | Hero → About | Luffy | Comic-impact punch. My pixel fist (public/sprites/fist.png, side view with a long forearm) flies in diagonally from the top-right to the lower-middle (scale 0.4 to 1.6, rotate -20 to 0), the arm trailing up-right. On impact (scale pop to 1.8) the hero layer is knocked off to the left with a 3px one-beat shake, and About is revealed. Effects, all built in code on a fixed dark plum dim layer (#0B080A at about 0.85, in both modes): radial speed lines (silver-pink #CEBEC2 plus a few crimson #E63946), 5 to 7 off-white cartoon smoke puffs with a plum outline, two white-pink shockwave arcs around the wrist, and a light motion streak along the arm. No animated CSS blur: use the streak gradient and 2 to 3 low-opacity ghost copies instead. The forearm is extended by repeating the sprite's rightmost columns so it always runs off-screen. |
| 2 | About → Skills | Naruto | Chidori vs Rasenshuriken collision. See the Naruto section below. |
| 3 | Skills → Projects | Bleach | A rift (Garganta) opens as a black shape in the center. A large black silhouette creature with a white mask (Menos Grande) emerges. The camera dives into the rift: the rift circle scales to fill the screen and Projects appears from inside it. |
| 4 | Projects → Experience | One Piece | A small pirate ship sprite (Going Merry) crosses the screen, bobbing. An SVG rope runs from the ship to the edge of the current layer and drags it away sideways. Experience slides in behind. |
| 5 | Experience → Contact | Ichigo + Sanji | Two slash arcs cross the screen: a crescent (Ichigo-coded) from the left and a flame arc (Sanji-coded) from the right. They cross in the middle and Contact reveals through the cut. Vector or CSS only, no character sprites. |

### Naruto transition (#2): Chidori vs Rasenshuriken collision

Built one piece at a time, each reviewed alone before the next (preview pages at /dev/chidori and /dev/rasenshuriken, then the collision).
1. Chidori (enters from the right): a small white-hot core with a blue-white halo and many long, thin, forked lightning bolts radiating in all directions, drawn as a bright white line over a wider blue glow stroke, plus tiny flying sparks. Bolts re-shape by swapping between pre-made sets at about 8 fps (no whole-screen flashing).
2. Rasenshuriken (enters from the left): a glowing white-blue core sphere inside a four-bladed curved wind shuriken (pinwheel) with thin concentric ripple rings around it. The blades spin slowly and wind streaks swirl around it.
3. They meet in the center. Chidori side: the lightning spikes outward and zaps. Rasenshuriken side: the blades shred and blow away into wind streaks flying off to the left. One soft flash (single pulse, no strobe), one shockwave ring, 3px shake for one beat.
4. As the ring expands, About fades out and Skills comes in behind it.
Effect color exception: only these two effects may use electric blue and cyan-white (Chidori #7FB6FF / #FFFFFF, wind #8FD8FF / #E8FAFF), because the characters have to stay recognizable. The exception does not apply to anything else on the site.
Characters are not drawn. Effects are SVG and CSS only. No animated CSS filter blur: fake glow with stacked strokes and radial gradients.

## 6. Character art (low-res chibi pixel art) and assets

- Chibi characters are low-res pixel art: head-and-shoulders busts, flat colors, soft outlines, cute proportions. Reference: small chibi portrait cards with a name tag bottom-left and a "BOOP" label bottom-right.
- Native size 32x32 to 48x48 for chibi busts. Larger pieces (fist, Menos, ship) up to 128px native. Scale by integer multiples only, with `image-rendering: pixelated`.
- Sprite sheets: one PNG per character, frames in a single row, frame size in the filename (example: `luffy-bust-48.png`).
- Frames: idle (1 to 2 frames, blink or bob) and boop reaction (2 to 3 frames). Play with CSS `steps()` or GSAP.
- Palette: 8 to 12 colors per character.
- Block or ASCII characters may be used only for background texture or a ground line, never for the characters.
- Effects (rift, slash arcs, shockwave ring) stay CSS or SVG.
- Already made by me: the fist sprite (public/sprites/fist.png). Do not redraw or recolor it.
- Asset list: Luffy (idle + fist), Naruto, Sasuke (silhouettes ok), Ichigo, Sanji, Zoro, Menos silhouette, Going Merry, effects (fist, Rasengan, Chidori, rift, slash arc, flame arc).
- Total asset weight under 300 KB. Lazy-load each transition's assets when its section is within one screen.
- I will generate and clean the sprites myself. Use simple placeholder rectangles with labels until the real files arrive.

## 7. Cursor follower (desktop only)

- Dark mode: Zoro-coded abstract mark (crossed blades or three-blade glyph).
- Light mode: Sanji-coded abstract mark (flame or kick arc).
- Abstract symbols, not character art.
- States: default, link, project card, text. Small slash or flame transition when the mode toggles.
- Never hide the native cursor over inputs, textareas or the contact form.
- Disabled on touch devices and when reduced motion is on.
- Built as an isolated component that can be turned off with one flag.

## 8. Chibi crew cards and easter eggs (build last)

- Three small cards: Luffy, Naruto, Ichigo. Each shows the chibi bust, a name tag bottom-left and a "BOOP" label bottom-right.
- Hover: small reaction (blink or bob). Click or tap: boop reaction animation plus a boop counter.
- Hidden hints unlock from booping (for example, after a few boops a hint line appears pointing to a hidden feature).
- Cards live in one place (above the footer or in About), not floating over content. Optional: a character may peek in once per section, small, dismissable, never over content.
- Touch devices: tap works the same as click.

## 9. Performance and accessibility budget

- Animate transform and opacity only where possible; avoid layout-affecting properties.
- No large canvas or particle systems. The rift and shockwave are CSS or SVG.
- Use `will-change` only during an active transition.
- Keyboard focus visible everywhere; all interactive elements reachable by keyboard.
- Respect reduced motion everywhere (section 5).
- Optimize images, add an OG image, set proper titles and meta.

## 10. Milestones (do in order, stop after each for review)

1. Static skeleton: all six sections with placeholder content, both modes working, no animation. It must look good static.
2. Transition 1 (Luffy punch). Status: skeleton and placeholder punch done; real sprite and comic-impact effects in progress (see section 5). Tune it until it feels right before touching others.
3. Transitions 2 to 5, one at a time.
4. Cursor layer.
5. Chibi mascots and easter eggs.
6. Polish: reduced motion audit, contrast check, Lighthouse pass, contact form wiring, deploy.

## 11. Rules for the agent

- Work one milestone at a time. Do not build ahead.
- Before writing any animation, explain the approach in a few lines (what moves, what is scrubbed, what the fallback is).
- Only what is asked. No extra sections, copy, effects or "nice to have" additions.
- Report anything skipped or unchecked at the end of each reply.
- Do not run git commands.
