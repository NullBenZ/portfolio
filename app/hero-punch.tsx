"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Observer } from "gsap/Observer";

import {
  RiftEffects,
  animateRift,
  BLACKOUT,
  RIFT_SECONDS,
  MOBILE_RIFT_SECONDS,
} from "./rift";
import {
  CollisionEffects,
  animateCollision,
  COLLISION_COVER,
} from "./collision";
import { Punch, animatePunch, IMPACT, shake } from "./punch";

const PLAY_ONCE = false;
const ALLOW_SKIP = true;
const INTENT_PX = 10;
const EDGE_PX = 5;
const ARROW_STEP_PX = 40;
const PAGE_STEP_RATIO = 0.875;
const QUIET_MS = 250;
const SKIP_DELAY_MS = 300;
const WATCHDOG_GRACE_MS = 500;
const MOBILE_WIDTH = 768;
const PUNCH_SECONDS = 1.1;
const COLLISION_SECONDS = 1.6;
const MOBILE_PUNCH_SECONDS = 0.8;
const MOBILE_COLLISION_SECONDS = 1.15;
const SHAKE_PX = 3;
const REVEAL_SCALE = 0.96;
const PUNCH_REVEAL_END = 0.8;
const HERO_RETURN = 0.72;

gsap.registerPlugin(useGSAP, Observer);

// Keep the real links and layout in the document. Only the inert overlay copy
// travels left, so stopping at the trigger cannot strand the hero off-screen.
function punchScene(
  tl: gsap.core.Timeline,
  overlay: HTMLElement,
  hero: HTMLElement,
  about: HTMLElement,
  mobile: boolean,
) {
  const copy = hero.cloneNode(true) as HTMLElement;
  const rect = hero.getBoundingClientRect();
  copy.inert = true;
  Object.assign(copy.style, {
    position: "absolute",
    left: rect.left + "px",
    top: rect.top + "px",
    width: rect.width + "px",
  });
  overlay.prepend(copy);
  const fist = overlay.querySelector<HTMLElement>(".punch-slider")!;
  animatePunch(tl, fist, mobile, copy);
  if (!mobile) shake(tl, [copy, fist], IMPACT, SHAKE_PX);
  tl.set(hero, { opacity: 0 }, 0)
    .to(hero, { opacity: 1, duration: 1 - HERO_RETURN }, HERO_RETURN)
    .fromTo(
      about,
      { opacity: 0, scale: REVEAL_SCALE },
      {
        opacity: 1,
        scale: 1,
        duration: PUNCH_REVEAL_END - IMPACT,
        ease: "sine.inOut",
      },
      IMPACT,
    );
  return copy;
}

export default function HeroPunch({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const root = frame.current!;
      const get = (selector: string) =>
        root.querySelector<HTMLElement>(selector)!;
      const hero = get(".hero-content");
      const about = get(".about-content");
      const skills = get(".skills-content");
      const projects = get(".projects-content");
      const scenes = [
        {
          from: get("#hero"),
          to: get("#about"),
          overlay: get(".punch-overlay"),
          cover: IMPACT,
          desktop: PUNCH_SECONDS,
          mobile: MOBILE_PUNCH_SECONDS,
        },
        {
          from: get("#about"),
          to: get("#skills"),
          overlay: get(".wind-overlay"),
          cover: COLLISION_COVER,
          desktop: COLLISION_SECONDS,
          mobile: MOBILE_COLLISION_SECONDS,
        },
        {
          from: get("#skills"),
          to: get("#projects"),
          overlay: get(".rift-overlay"),
          cover: BLACKOUT,
          desktop: RIFT_SECONDS,
          mobile: MOBILE_RIFT_SECONDS,
        },
      ];
      type Scene = (typeof scenes)[number];
      const played = new Set<Scene>();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      let observer: Observer | undefined;
      let failed = false;
      let lastInput = -Infinity;
      let quietUntil = 0;
      let distance = 0;
      let canSkipGesture = false;
      let dragConsumed = false;
      let watchdog: number | undefined;
      let current:
        | {
            scene: Scene;
            timeline: gsap.core.Timeline;
            started: number;
            scrollTop: number;
            copy?: HTMLElement;
          }
        | undefined;

      function release() {
        const run = current;
        current = undefined;
        window.clearTimeout(watchdog);
        if (!run) return;
        run.scene.overlay.hidden = true;
        run.copy?.remove();
        run.timeline.revert();
      }
      function cancel() {
        quietUntil = distance = 0;
        lastInput = -Infinity;
        release();
      }
      function fail() {
        failed = true;
        observer?.kill();
        cancel();
      }
      function land() {
        if (!current) return;
        const { to } = current.scene;
        window.scrollTo({
          top: window.scrollY + to.getBoundingClientRect().top,
          behavior: "instant",
        });
        current.scrollTop = window.scrollY;
      }
      function complete() {
        if (!current) return;
        try {
          if (Math.abs(current.scene.to.getBoundingClientRect().top) > EDGE_PX)
            land();
          played.add(current.scene);
          quietUntil = performance.now() + QUIET_MS;
          release();
        } catch (error) {
          fail();
          console.error(error);
        }
      }
      function play(scene: Scene) {
        const mobile = innerWidth < MOBILE_WIDTH;
        const duration = mobile ? scene.mobile : scene.desktop;
        const timeline = gsap.timeline({ paused: true, onComplete: complete });
        current = {
          scene,
          timeline,
          started: performance.now(),
          scrollTop: window.scrollY,
        };
        scene.overlay.hidden = false;
        if (scene === scenes[0]) {
          current.copy = punchScene(
            timeline,
            scene.overlay,
            hero,
            about,
            mobile,
          );
        } else if (scene === scenes[1]) {
          animateCollision(
            timeline,
            scene.overlay,
            about,
            skills,
            mobile,
            REVEAL_SCALE,
          );
        } else {
          animateRift(timeline, scene.overlay, skills, projects, mobile);
        }
        timeline.call(land, [], scene.cover).duration(duration).play();
        watchdog = window.setTimeout(fail, duration * 1000 + WATCHDOG_GRACE_MS);
      }

      // The header and hero share the first viewport. All other stops are
      // measured from the sections themselves, including restored positions.
      function source() {
        return scenes.find((scene, i) => {
          const rect = scene.from.getBoundingClientRect();
          const top = i === 0 ? -window.scrollY : rect.top;
          return top <= EDGE_PX && rect.bottom > EDGE_PX;
        });
      }
      function down(event: Event, amount: number, repeat = false) {
        if (
          failed ||
          reduced.matches ||
          event.defaultPrevented ||
          !event.cancelable
        )
          return;
        const now = performance.now();
        const fresh = now - lastInput >= QUIET_MS;
        lastInput = now;
        if (fresh) {
          distance = 0;
          canSkipGesture = !!current && now - current.started >= SKIP_DELAY_MS;
        }
        if (now < quietUntil) {
          event.preventDefault();
          quietUntil = now + QUIET_MS;
          return;
        }
        if (current) {
          event.preventDefault();
          distance += amount;
          if (ALLOW_SKIP && canSkipGesture && !repeat && distance >= INTENT_PX)
            complete();
          return;
        }
        const scene = source();
        if (!scene || (PLAY_ONCE && played.has(scene))) return;
        const bounds = scene.from.getBoundingClientRect();
        const top = scene === scenes[0] ? -window.scrollY : bounds.top;
        const remaining = bounds.bottom - innerHeight;
        if (remaining > EDGE_PX) {
          // Keep native scrolling inside tall sections. Stop the last step
          // at the edge and require a new gesture to leave the section.
          if (
            amount >= remaining - EDGE_PX &&
            (event.type === "wheel" || event.type === "keydown")
          ) {
            event.preventDefault();
            window.scrollBy({ top: remaining, behavior: "instant" });
            quietUntil = now + QUIET_MS;
          }
          return;
        }
        if (
          bounds.bottom - top <= innerHeight + EDGE_PX &&
          Math.abs(top) > EDGE_PX
        )
          return;
        if (repeat) {
          event.preventDefault();
          return;
        }
        distance += amount;
        if (distance < INTENT_PX) {
          event.preventDefault();
          return;
        }
        try {
          play(scene);
          event.preventDefault();
          distance = 0;
        } catch (error) {
          fail();
          console.error(error);
        }
      }
      function motion(self: Observer) {
        const event = self.event;
        const wheel = event.type === "wheel";
        if (
          event.defaultPrevented ||
          Math.abs(self.deltaX) > Math.abs(self.deltaY)
        )
          return;
        if (
          wheel &&
          ((event as WheelEvent).ctrlKey || (event as WheelEvent).shiftKey)
        )
          return;
        const dy = wheel ? self.deltaY : -self.deltaY;
        if (dy < 0) {
          cancel();
          return;
        }
        if (!wheel && dragConsumed) {
          if (event.cancelable) event.preventDefault();
          return;
        }
        down(event, dy);
        if (
          !wheel &&
          event.defaultPrevented &&
          (current || quietUntil > performance.now())
        )
          dragConsumed = true;
      }
      function keydown(event: KeyboardEvent) {
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.isComposing
        )
          return;
        if (event.key === "Escape" && ALLOW_SKIP && current) {
          event.preventDefault();
          complete();
          return;
        }
        if (
          event.target instanceof Element &&
          event.target.closest(
            "input,textarea,select,button,[contenteditable],[role=button]",
          )
        )
          return;
        if (
          event.key === "PageUp" ||
          event.key === "ArrowUp" ||
          (event.key === " " && event.shiftKey)
        ) {
          cancel();
          return;
        }
        if ([" ", "PageDown", "ArrowDown"].includes(event.key))
          down(
            event,
            event.key === "ArrowDown"
              ? ARROW_STEP_PX
              : innerHeight * PAGE_STEP_RATIO,
            event.repeat,
          );
      }

      // Never steer browser history, anchor navigation, focus or scrollbar drags.
      function scroll() {
        if (current && Math.abs(window.scrollY - current.scrollTop) > EDGE_PX)
          cancel();
      }
      function navigate(event: MouseEvent) {
        if (event.target instanceof Element && event.target.closest("a[href]"))
          cancel();
      }
      function configure() {
        observer?.kill();
        cancel();
        if (reduced.matches || failed) return;
        const options = {
          target: window,
          type: "wheel,pointer",
          // Native touch inertia can pass a tall section's end without
          // another cancelable move. Leave swipes entirely to the browser.
          ignoreCheck: (event: Event) =>
            event.type.startsWith("touch") ||
            ("pointerType" in event && event.pointerType === "touch"),
          debounce: false,
          passive: false,
          onPress: () => {
            dragConsumed = false;
            distance = 0;
          },
          onChangeY: motion,
        };
        observer = Observer.create(options);
      }
      function onError() {
        if (current) fail();
      }
      configure();
      window.addEventListener("error", onError);
      window.addEventListener("keydown", keydown);
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("pageshow", cancel);
      window.addEventListener("pagehide", cancel);
      window.addEventListener("hashchange", cancel);
      window.addEventListener("popstate", cancel);
      window.addEventListener("resize", cancel);
      document.addEventListener("click", navigate);
      document.addEventListener("focusin", cancel);
      reduced.addEventListener("change", configure);
      return () => {
        observer?.kill();
        window.removeEventListener("error", onError);
        window.removeEventListener("keydown", keydown);
        window.removeEventListener("scroll", scroll);
        window.removeEventListener("pageshow", cancel);
        window.removeEventListener("pagehide", cancel);
        window.removeEventListener("hashchange", cancel);
        window.removeEventListener("popstate", cancel);
        window.removeEventListener("resize", cancel);
        document.removeEventListener("click", navigate);
        document.removeEventListener("focusin", cancel);
        reduced.removeEventListener("change", configure);
        cancel();
      };
    },
    { scope: frame },
  );
  return (
    <div ref={frame}>
      {children}
      <div
        hidden
        aria-hidden="true"
        className="cutscene-overlay punch-overlay punch-enabled"
      >
        <Punch />
      </div>
      <div
        hidden
        aria-hidden="true"
        className="cutscene-overlay wind-overlay punch-enabled"
      >
        <CollisionEffects />
      </div>
      <div
        hidden
        aria-hidden="true"
        className="cutscene-overlay rift-overlay punch-enabled"
      >
        <RiftEffects />
      </div>
    </div>
  );
}
