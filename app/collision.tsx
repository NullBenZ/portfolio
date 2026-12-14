import gsap from "gsap";
import { Dim, Lines, Shockwave, animateDim, shake } from "./punch";
import Chidori, { zapProgress } from "./Chidori";
import Rasenshuriken, { blowProgress } from "./Rasenshuriken";

const ORB_SIZE = "min(100vw, 74svh, 820px)";
const MOBILE_ORB_SIZE = "min(90vw, 60svh)";
const CHIDORI_SIZE = 0.6;
const CHIDORI_INTENSITY = 0.46;
const WIND_SIZE = 0.56;
const CONTACT_OFFSET = 0.04;
const CENTER = 0.5;
const ENTRY_EASE = "power1.in";
const ENTRY_SCALE = 0.82;
const PRESS_PX = 1.5;
const PRESS_CYCLES = 3;
const WIND_FLARE = 1.24;
const BOLT_PRIME = 0.08;
const SPARK_SCALE = 1.7;
const RAY_SIZE = 1.15;
const RAY_COUNT = 12;
const MOBILE_RAY_COUNT = 6;
const RING_SIZE = 1.8;
const RING_ASPECT = 1.65;
const RING_START = 0.12;
const RING_PEAK = 0.42;
const FLASH_INTERVAL_MS = 1000 / 3;
const FLASH_PEAK = 0.7;
const FLASH_COLOR = "#FFFFFF";
const SHAKE_PX = 3;
// Normalized times within the collision timeline.
const DIM_IN = 0.16;
const ENTER = 0.04;
const CONTACT = 0.43;
const HIT = 0.54;
const BEAT = 0.04;
export const COLLISION_COVER = HIT + BEAT;
const ZAP_END = 0.71;
const SHRED_END = 0.8;
const FADE_START = 0.67;
const REVEALED = 0.86;
let lastFlash = -Infinity;

function orbStyle(size: number, offset: number) {
  return {
    width: size + "em",
    left: offset - size / 2 + "em",
    top: -size / 2 + "em",
  };
}

export function CollisionEffects() {
  return (
    <div
      className="collision-effects absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      <Dim />
      <div
        className="collision-axis absolute top-0"
        style={{ left: CENTER * 100 + "%" }}
      >
        <div
          className="collision-rays absolute"
          style={{ inset: -RAY_SIZE / 2 + "em" }}
        >
          <div className="hidden md:block">
            <Lines count={RAY_COUNT} />
          </div>
          <div className="md:hidden">
            <Lines count={MOBILE_RAY_COUNT} />
          </div>
        </div>
        <div className="collision-ring absolute">
          <div
            className="absolute"
            style={{ transform: `scaleX(${RING_ASPECT})` }}
          >
            <Shockwave size={RING_SIZE} />
            <div className="absolute" style={{ transform: "rotate(180deg)" }}>
              <Shockwave size={RING_SIZE} />
            </div>
          </div>
        </div>
        <div
          className="collision-wind absolute"
          style={orbStyle(WIND_SIZE, -CONTACT_OFFSET)}
        >
          <Rasenshuriken scrub />
        </div>
        <div
          className="collision-lightning absolute"
          style={orbStyle(CHIDORI_SIZE, CONTACT_OFFSET)}
        >
          <Chidori scrub intensity={CHIDORI_INTENSITY} />
        </div>
      </div>
      <div className="collision-flash absolute inset-0" style={{ opacity: 0 }}>
        <div className="size-full" style={{ background: FLASH_COLOR }} />
      </div>
    </div>
  );
}

export function animateCollision(
  fx: gsap.core.Timeline,
  root: HTMLElement,
  about: HTMLElement,
  skills: HTMLElement,
  mobile: boolean,
  revealScale: number,
) {
  const effects = root.querySelector<HTMLElement>(".collision-effects")!;
  const get = (selector: string) =>
    effects.querySelector<HTMLElement | SVGSVGElement>(selector)!;
  const axis = get(".collision-axis");
  const heading = about.querySelector("h2")!;
  const left = get(".collision-wind");
  const right = get(".collision-lightning");
  const wind = effects.querySelector<SVGSVGElement>(".rasen")!;
  const flash = get(".collision-flash");
  const pulseLayer = get(".collision-flash > div");
  axis.style.fontSize = mobile ? MOBILE_ORB_SIZE : ORB_SIZE;
  blowProgress(wind, 0);
  zapProgress(right, 0);
  const entry = () =>
    root.clientWidth * CENTER +
    parseFloat(getComputedStyle(axis).fontSize) *
      ((CHIDORI_SIZE * ENTRY_SCALE) / 2 - CONTACT_OFFSET);
  fx.set(
    axis,
    {
      y: () =>
        heading.getBoundingClientRect().top -
        about.parentElement!.getBoundingClientRect().top +
        heading.offsetHeight * CENTER,
    },
    0,
  );
  animateDim(fx, get(".punch-dim"), DIM_IN, REVEALED, 1 - REVEALED);
  for (const [orb, sign] of [
    [left, -1],
    [right, 1],
  ] as const) {
    fx.fromTo(
      orb,
      { x: () => sign * entry(), scale: ENTRY_SCALE },
      { x: 0, scale: 1, duration: CONTACT - ENTER, ease: ENTRY_EASE },
      ENTER,
    ).to(
      orb,
      {
        x: sign * PRESS_PX,
        y: -sign * PRESS_PX,
        duration: (HIT - CONTACT) / (PRESS_CYCLES * 2),
        yoyo: true,
        repeat: PRESS_CYCLES * 2 - 1,
        ease: "sine.inOut",
      },
      CONTACT,
    );
  }
  fx.to(
    effects.querySelectorAll(".rasen-orbit path"),
    { scale: WIND_FLARE, svgOrigin: "0 0", duration: HIT - CONTACT },
    CONTACT,
  )
    .fromTo(
      get(".chidori-sparks"),
      { scale: 1 },
      { scale: SPARK_SCALE, svgOrigin: "0 0", duration: ZAP_END - HIT },
      HIT,
    )
    .fromTo(
      right,
      { opacity: 1 },
      { opacity: 0, duration: REVEALED - FADE_START },
      FADE_START,
    )
    .fromTo(
      flash,
      { opacity: 0 },
      {
        opacity: FLASH_PEAK,
        duration: BEAT,
        ease: "sine.inOut",
        repeat: 1,
        yoyo: true,
      },
      HIT,
    );
  if (!mobile) shake(fx, [axis], HIT, SHAKE_PX);
  for (const node of [get(".collision-ring"), get(".collision-rays")]) {
    fx.fromTo(
      node,
      { scale: RING_START, opacity: 0 },
      { scale: RING_PEAK, opacity: 1, duration: BEAT },
      HIT,
    ).to(
      node,
      { scale: 1, opacity: 0, duration: REVEALED - HIT - BEAT },
      HIT + BEAT,
    );
  }
  // About can still occupy most of the viewport when scrolling stops.
  fx.to(
    about,
    {
      opacity: 0,
      scale: revealScale,
      duration: REVEALED - HIT,
      ease: "sine.inOut",
    },
    HIT,
  )
    .to(
      about,
      { opacity: 1, scale: 1, duration: 1 - REVEALED, ease: "sine.out" },
      REVEALED,
    )
    .fromTo(
      skills,
      { opacity: 0, scale: revealScale },
      { opacity: 1, scale: 1, duration: REVEALED - HIT, ease: "sine.inOut" },
      HIT,
    );

  const phase = { zap: 0, blow: 0 };
  fx.to(
    phase,
    {
      zap: BOLT_PRIME,
      duration: HIT - CONTACT,
      ease: "none",
      onUpdate: () => zapProgress(right, phase.zap),
    },
    CONTACT,
  )
    .to(
      phase,
      {
        zap: 1,
        duration: ZAP_END - HIT,
        ease: "none",
        onUpdate: () => zapProgress(right, phase.zap),
      },
      HIT,
    )
    .to(
      phase,
      {
        blow: 1,
        duration: SHRED_END - HIT,
        ease: "none",
        onUpdate: () => blowProgress(wind, phase.blow),
      },
      HIT,
    );
  fx.call(
    () => {
      const now = performance.now();
      const allowed = now - lastFlash >= FLASH_INTERVAL_MS;
      pulseLayer.style.opacity = allowed ? "1" : "0";
      if (allowed) lastFlash = now;
    },
    [],
    HIT,
  );
}
