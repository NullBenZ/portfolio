"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { CollisionEffects, setupCollision } from "./collision";
import { Punch, animatePunch, IMPACT, shake } from "./punch";

const SCROLL_LENGTH_VH = 100;
const MOBILE_LENGTH_VH = 55;
const SHAKE_PX = 3;
const SAMPLE_FRAMES = 18;
const FRAME_BUDGET_MS = 1000 / 60;

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function HeroPunch({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = frame.current!;
      const stage = root.querySelector<HTMLElement>(".punch-stage")!;
      const hero = stage.querySelector<HTMLElement>("#hero")!;
      const about = stage.querySelector<HTMLElement>("#about")!;
      const skills = stage.querySelector<HTMLElement>("#skills")!;
      const fist = stage.querySelector<HTMLElement>(".punch-slider")!;
      const media = gsap.matchMedia();
      let initialLoad = true;

      media.add(
        {
          desktop: "(min-width: 768px)",
          mobile: "(max-width: 767.99px)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        ({ conditions }) => {
          const mobile = conditions!.mobile;
          const reduced = conditions!.reduced;
          let pin: ScrollTrigger | undefined;
          let sampleFrames: ((time: number, delta: number) => void) | undefined;

          if (reduced) {
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: about,
                  start: "top 55%",
                  end: "top 30%",
                  scrub: true,
                },
              })
              .to(hero, { opacity: 0, ease: "none" }, 0)
              .from(about, { opacity: 0, ease: "none" }, 0);
          } else {
            root.classList.add("punch-enabled");
            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: root,
                pin: stage,
                toggleClass: { targets: root, className: "punch-pinned" },
                start: "top top",
                end: () =>
                  "+=" +
                  Math.round(
                    (innerHeight *
                      (mobile ? MOBILE_LENGTH_VH : SCROLL_LENGTH_VH)) /
                      100,
                  ),
                scrub: true,
                invalidateOnRefresh: true,
                onToggle: ({ isActive }) => {
                  if (sampleFrames) {
                    if (isActive) gsap.ticker.add(sampleFrames);
                    else gsap.ticker.remove(sampleFrames);
                  }
                  for (const layer of [hero, about, fist]) {
                    layer.style.willChange = isActive
                      ? "transform, opacity"
                      : "";
                  }
                },
              },
            });
            pin = timeline.scrollTrigger;
            animatePunch(timeline, fist, mobile, { hero, about });
            if (mobile) {
              // Keep the current scroll position and pin length when switching to opacity.
              let frames = 0;
              let elapsed = 0;
              const sample = (_time: number, delta: number) => {
                if (!pin?.isActive || document.hidden) {
                  frames = elapsed = 0;
                  return;
                }
                elapsed += delta;
                if (++frames < SAMPLE_FRAMES) return;
                if (elapsed / frames > FRAME_BUDGET_MS + 1) {
                  gsap.ticker.remove(sample);
                  sampleFrames = undefined;
                  fist.hidden = true;
                  const progress = timeline.progress();
                  timeline
                    .progress(0)
                    .clear()
                    .fromTo(
                      hero,
                      { opacity: 1 },
                      { opacity: 0, duration: 1, ease: "none" },
                      0,
                    )
                    .fromTo(
                      about,
                      { opacity: 0, x: 0 },
                      { opacity: 1, duration: 1, ease: "none" },
                      0,
                    )
                    .progress(progress);
                }
                frames = elapsed = 0;
              };
              sampleFrames = sample;
              if (pin?.isActive) gsap.ticker.add(sample);
            } else {
              shake(timeline, [hero, about], IMPACT, SHAKE_PX);
            }
          }
          const collision = setupCollision(root, pin, mobile);

          function land(target: Element) {
            if (hero.contains(target)) window.scrollTo(0, 0);
            else if (about.contains(target) && pin) window.scrollTo(0, pin.end);
            else if (skills.contains(target) && collision)
              window.scrollTo(0, collision.pin.end);
            else target.scrollIntoView();
            ScrollTrigger.update();
          }
          function followHash() {
            const target = document.getElementById(location.hash.slice(1));
            if (target) land(target);
          }
          function focus(event: FocusEvent) {
            const target = event.target;
            if (!(target instanceof Element)) return;
            if (
              skills.contains(target) &&
              collision &&
              collision.pin.progress < 1
            )
              land(skills);
            if (
              about.contains(target) &&
              (!pin || pin.progress < 1 || collision?.pin.progress)
            )
              land(about);
            if (hero.contains(target) && (pin?.progress ?? 1) > 0) land(hero);
          }
          function click(event: MouseEvent) {
            if (
              event.defaultPrevented ||
              event.button ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            const link =
              event.target instanceof Element &&
              event.target.closest<HTMLAnchorElement>(
                'a[href="#hero"],a[href="#about"],a[href="#skills"]',
              );
            if (!link) return;
            event.preventDefault();
            const target =
              link.hash === "#hero"
                ? hero
                : link.hash === "#about"
                  ? about
                  : skills;
            if (location.hash !== link.hash)
              history.pushState(null, "", link.hash);
            land(target);
            target.focus({ preventScroll: true });
          }
          document.addEventListener("click", click);
          root.addEventListener("focusin", focus);
          window.addEventListener("hashchange", followHash);
          window.addEventListener("pageshow", followHash);
          const initial = requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            if (initialLoad) followHash();
            initialLoad = false;
          });
          return () => {
            cancelAnimationFrame(initial);
            document.removeEventListener("click", click);
            root.removeEventListener("focusin", focus);
            window.removeEventListener("hashchange", followHash);
            window.removeEventListener("pageshow", followHash);
            collision?.cleanup();
            fist.hidden = false;
            root.classList.remove("punch-enabled", "punch-pinned");
            if (sampleFrames) gsap.ticker.remove(sampleFrames);
            for (const layer of [hero, about, fist])
              layer.style.willChange = "";
          };
        },
      );
      return () => media.revert();
    },
    { scope: frame },
  );

  return (
    <div ref={frame}>
      <div className="punch-stage">
        {children}
        <Punch />
        <CollisionEffects />
      </div>
    </div>
  );
}
