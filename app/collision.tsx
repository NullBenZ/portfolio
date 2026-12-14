import gsap from "gsap";
import { Dim, Lines, Shockwave, animateDim, shake } from "./punch";

const RASENGAN = { light: "#ECE6E8", shade: "#CEBEC2", spiral: "#372732" };
const CHIDORI = { core: "#FFFFFF", bolt: "#E63946" };
const ORB_SIZE = "clamp(104px, min(13vw, 21vh), 192px)";
const MOBILE_ORB_SIZE = "clamp(64px, 20vw, 104px)";
const BOLT_COUNT = 4;
const BOLT_FPS = 8;
const BOLT_SPOKES = 10;
const SPIN_DEG = 130;
const RAY_SIZE = 4;
const FLASH_INTERVAL_MS = 1000 / 3;
const FLASH_PEAK = 0.7;
const FLASH_COLOR = "#FFFFFF";
const SHAKE_PX = 3;
const RING_SIZE = 7;
const RING_ASPECT = 1.65; // Widen the punch's wrist arcs into a circular wave.
const RAY_COUNT = 12;
const MOBILE_RAY_COUNT = 6;
const SCROLL_LENGTH_VH = 100;
const HIT = 0.46;
const BEAT = 0.045;
const POP_SCALE = 1.18;
const REVEAL_SCALE = 0.96;
const SAMPLE_FRAMES = 18;

// Each frame keeps the same white core and a similar area of crimson.
const BOLTS = [
  "M22 -6 L47 -18 43 -9 76 -21 52 -3 57 -15 30 4Z M44 -10 L54 -32 52 -15Z",
  "M22 -6 L52 -4 47 -12 80 -7 56 -5 61 3 24 5Z M48 -5 L66 16 43 -3Z",
  "M22 -6 L45 2 42 -7 73 17 51 5 54 13 21 3Z M51 5 L64 -10 54 8Z",
  "M20 -5 L50 -13 46 -4 79 -13 38 6 42 -4 23 6Z M41 1 L57 18 49 1Z",
];

export function CollisionEffects() {
  return (
    <div
      className="collision-effects absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      <Dim />
      <div className="collision-axis absolute left-1/2 top-0">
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
        <div className="collision-orbs absolute">
          <svg
            className="rasengan absolute"
            style={{ width: "1em", height: "1em", top: "-0.5em", right: 0 }}
            viewBox="-50 -50 100 100"
          >
            <defs>
              <radialGradient id="silver-orb" cx="38%" cy="32%" r="68%">
                <stop stopColor={RASENGAN.light} />
                <stop offset="1" stopColor={RASENGAN.shade} />
              </radialGradient>
            </defs>
            <circle
              r="49"
              fill="url(#silver-orb)"
              stroke={RASENGAN.light}
              strokeWidth="2"
            />
            <g fill={RASENGAN.spiral}>
              {[0, 90, 180, 270].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle})`}
                  d="M-46 0C-41 -41 11 -52 30 -18C7 -46 -33 -35 -46 0 M-35 0C-27 -35 20 -34 17 -2C14 -28 -21 -30 -35 0 M-16 0Q-8 -16 4 -6 Q-6 -12 -16 0"
                />
              ))}
            </g>
            <circle r="5" fill={RASENGAN.light} />
          </svg>
          <svg
            className="chidori absolute overflow-visible"
            style={{ width: "1em", height: "1em", top: "-0.5em", left: 0 }}
            viewBox="-50 -50 100 100"
          >
            {BOLTS.slice(0, BOLT_COUNT).map((_, frame) => (
              <g key={frame} opacity={frame === 0 ? 1 : 0} fill={CHIDORI.bolt}>
                {Array.from({ length: BOLT_SPOKES }, (_, i) => (
                  <path
                    key={i}
                    transform={`rotate(${((i * 360) / BOLT_SPOKES).toFixed(3)}) scale(${i % 2 ? 0.84 : 1})`}
                    d={BOLTS[(frame + i) % BOLT_COUNT]}
                  />
                ))}
              </g>
            ))}
            <path
              fill={CHIDORI.core}
              d="M-50 0L-29 -9 -41 -28 -17 -22 -12 -46 1 -29 20 -43 18 -23 44 -23 29 -6 49 4 27 11 37 32 14 24 7 46 -4 30 -25 42 -20 21 -45 21 -29 6Z"
            />
            <circle r="30" fill={CHIDORI.core} />
          </svg>
        </div>
      </div>
      <div className="collision-flash absolute inset-0" style={{ opacity: 0 }}>
        <div className="size-full" style={{ background: FLASH_COLOR }} />
      </div>
    </div>
  );
}

export function setupCollision(
  root: HTMLElement,
  first: ScrollTrigger | undefined,
  mobile: boolean,
) {
  const about = root.querySelector<HTMLElement>(".about-layer")!;
  const skills = root.querySelector<HTMLElement>("#skills")!;
  if (!first) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: skills,
          start: "top 90%",
          end: "top 55%",
          scrub: true,
        },
      })
      .to(about, { opacity: 0, ease: "none" }, 0)
      .fromTo(skills, { opacity: 0 }, { opacity: 1, ease: "none" }, 0);
    return;
  }

  const effects = root.querySelector<HTMLElement>(".collision-effects")!;
  const get = (selector: string) =>
    effects.querySelector<HTMLElement | SVGSVGElement>(selector)!;
  const axis = get(".collision-axis");
  const heading = about.querySelector("h2")!;
  const left = get(".rasengan"),
    right = get(".chidori");
  const frames = right.querySelectorAll("g");
  const flash = get(".collision-flash");
  const pulseLayer = get(".collision-flash > div");
  axis.style.fontSize = mobile ? MOBILE_ORB_SIZE : ORB_SIZE;
  const layers = [about, skills, left, right];
  let elapsed = 0,
    samples = 0,
    fallback = false;
  let frame = 0,
    lastPulse = -Infinity,
    inPulse = false;
  // Resolve the same frame in either direction. Coalesce fast wheel updates.
  let pendingFrame = 0;
  let lastSwap = -Infinity;
  let swapTimer: number | undefined;
  function swapBolts() {
    swapTimer = undefined;
    if (pendingFrame === frame) return;
    frames[frame].style.opacity = "0";
    frames[pendingFrame].style.opacity = "1";
    frame = pendingFrame;
    lastSwap = performance.now();
  }
  function sample(_: number, delta: number) {
    if (document.hidden || !tl.scrollTrigger?.isActive) return;
    elapsed += delta;
    if (++samples < SAMPLE_FRAMES) return;
    if (elapsed / samples > 1000 / 60 + 1) {
      fallback = true;
      gsap.ticker.remove(sample);
      effects.style.opacity = "0";
      const progress = tl.progress();
      tl.progress(0)
        .clear()
        .fromTo(
          about,
          { opacity: 1, scale: 1 },
          { opacity: 0, duration: 1, ease: "none" },
          0,
        )
        .fromTo(
          skills,
          { opacity: 0, scale: 1 },
          { opacity: 1, duration: 1, ease: "none" },
          0,
        )
        .progress(progress);
    }
    elapsed = samples = 0;
  }
  // Pin the outer frame at the punch's end, leaving its stage transform alone.
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: root,
      pin: root,
      start: () => first.end,
      end: () => "+=" + Math.round((innerHeight * SCROLL_LENGTH_VH) / 100),
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: ({ isActive }) => {
        for (const layer of layers)
          layer.style.willChange = isActive ? "transform, opacity" : "";
        if (mobile && !fallback) {
          elapsed = samples = 0;
          if (isActive) gsap.ticker.add(sample);
          else gsap.ticker.remove(sample);
        }
      },
      onUpdate: ({ progress }) => {
        // Let the revealed Skills text receive pointer selection through About.
        about.style.pointerEvents = progress === 1 ? "none" : "";
        if (fallback) return;
        const now = performance.now();
        pendingFrame = Math.floor((progress * BOLT_FPS) / HIT) % frames.length;
        if (pendingFrame !== frame && swapTimer === undefined) {
          const delay = 1000 / BOLT_FPS - (now - lastSwap);
          if (delay <= 0) swapBolts();
          else swapTimer = window.setTimeout(swapBolts, Math.ceil(delay));
        }
        // Suppress repeated crossings of the flash during rapid wheel reversals.
        const pulse = progress > HIT && progress < HIT + 2 * BEAT;
        if (pulse && !inPulse) {
          const allowed = now - lastPulse >= FLASH_INTERVAL_MS;
          pulseLayer.style.opacity = allowed ? "1" : "0";
          if (allowed) lastPulse = now;
        }
        inPulse = pulse;
      },
    },
  });
  const entry = () =>
    root.clientWidth / 2 + parseFloat(getComputedStyle(axis).fontSize);
  tl.set(axis, { y: () => heading.offsetTop + heading.offsetHeight / 2 }, 0);
  animateDim(tl, get(".punch-dim"), 0.24, 0.78, 0.22);
  tl.fromTo(
    left,
    { x: () => -entry(), rotation: 0 },
    { x: 0, rotation: SPIN_DEG, duration: HIT, ease: "none" },
    0,
  )
    .fromTo(right, { x: entry }, { x: 0, duration: HIT, ease: "none" }, 0)
    .fromTo(
      [left, right],
      { scale: 1 },
      { scale: POP_SCALE, duration: BEAT },
      HIT,
    )
    .to([left, right], { scale: 1, duration: BEAT }, HIT + BEAT)
    .fromTo(
      get(".collision-orbs"),
      { opacity: 1 },
      { opacity: 0, duration: 0.12 },
      HIT + BEAT,
    )
    .fromTo(
      flash,
      { opacity: 0 },
      {
        opacity: FLASH_PEAK,
        duration: BEAT,
        ease: "sine.inOut",
        yoyo: true,
        repeat: 1,
      },
      HIT,
    );
  if (!mobile) shake(tl, [about, skills], HIT, SHAKE_PX);
  for (const node of [get(".collision-ring"), get(".collision-rays")]) {
    tl.fromTo(
      node,
      { scale: 0.16, opacity: 0 },
      { scale: 0.5, opacity: 1, duration: BEAT },
      HIT,
    ).to(node, { scale: 1, opacity: 0, duration: 0.29 }, HIT + BEAT);
  }
  tl.fromTo(
    about,
    { opacity: 1, scale: 1 },
    { opacity: 0, scale: REVEAL_SCALE, duration: 0.24 },
    HIT,
  ).fromTo(
    skills,
    { opacity: 0, scale: REVEAL_SCALE },
    { opacity: 1, scale: 1, duration: 0.32 },
    HIT,
  );
  return {
    pin: tl.scrollTrigger!,
    cleanup() {
      gsap.ticker.remove(sample);
      window.clearTimeout(swapTimer);
      about.style.pointerEvents = "";
      effects.style.opacity = pulseLayer.style.opacity = "";
      for (const layer of layers) layer.style.willChange = "";
      frames.forEach((node) => (node.style.opacity = ""));
    },
  };
}
