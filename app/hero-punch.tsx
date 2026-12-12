"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const SCROLL_LENGTH_VH = 100;
const MOBILE_LENGTH_VH = 55;
const SHAKE_PX = 3;
const FIST_SIZE_PX = 192;
const IMPACT = 0.4;
const ENTRY_EASE = "power2.in";
const PUNCH_EASE = "back.out(1.15)";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function Fist() {
  return (
    <div className="grid size-full place-items-center bg-surface text-center font-mono text-sm">
      FIST: placeholder
    </div>
  );
}

export default function HeroPunch({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = frame.current!;
      const stage = root.querySelector<HTMLElement>(".punch-stage")!;
      const hero = stage.querySelector<HTMLElement>("#hero")!;
      const about = stage.querySelector<HTMLElement>("#about")!;
      const fist = stage.querySelector<HTMLElement>(".punch-fist")!;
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
            const measure = () => {
              const width = document.documentElement.clientWidth;
              root.style.marginInline = `calc(50% - ${width / 2}px)`;
            };
            measure();
            root.classList.add("punch-enabled");
            gsap.set(fist, { width: `min(${FIST_SIZE_PX}px, 34vw)` });
            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: root,
                pin: stage,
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
                onRefreshInit: measure,
                onToggle: ({ isActive }) => {
                  for (const layer of [hero, about, fist]) {
                    layer.style.willChange = isActive
                      ? "transform, opacity"
                      : "";
                  }
                },
              },
            });
            pin = timeline.scrollTrigger;
            const impactX = () => {
              const name = hero.querySelector("h1")!;
              return name.offsetLeft + name.offsetWidth - stage.clientWidth;
            };
            timeline
              .to(fist, { x: impactX, duration: IMPACT, ease: ENTRY_EASE }, 0)
              .to(
                hero,
                {
                  x: () => -innerWidth,
                  duration: 1 - IMPACT,
                  ease: PUNCH_EASE,
                },
                IMPACT,
              )
              .to(
                fist,
                {
                  x: () => -innerWidth - fist.offsetWidth,
                  duration: 1 - IMPACT,
                  ease: PUNCH_EASE,
                },
                IMPACT,
              )
              .from(
                about,
                {
                  opacity: 0,
                  scale: 0.96,
                  duration: 1 - IMPACT,
                  ease: "power2.out",
                },
                IMPACT,
              );
            if (!mobile) {
              timeline
                .to(
                  [hero, about, fist],
                  { y: SHAKE_PX, duration: 0.018, ease: "none" },
                  IMPACT,
                )
                .to(
                  [hero, about, fist],
                  { y: 0, duration: 0.032, ease: "power1.out" },
                  IMPACT + 0.018,
                );
            }
          }

          function land(target: Element) {
            if (hero.contains(target)) window.scrollTo(0, 0);
            else if (about.contains(target) && pin) window.scrollTo(0, pin.end);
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
            if (about.contains(target) && (!pin || pin.progress < 1))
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
                'a[href="#hero"],a[href="#about"]',
              );
            if (!link) return;
            event.preventDefault();
            const target = link.hash === "#hero" ? hero : about;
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
            root.classList.remove("punch-enabled");
            root.style.marginInline = "";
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
        <div className="punch-fist" aria-hidden="true">
          <Fist />
        </div>
      </div>
    </div>
  );
}
