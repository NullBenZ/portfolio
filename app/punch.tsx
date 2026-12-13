import gsap from "gsap";

export const IMPACT = 0.24;
const ENTRY_EASE = "none";
// Start pushing immediately on contact, then brake smoothly.
const PUSH_EASE = (t: number) => t * (1.5 - 0.5 * t * t);
const HAND_SIZE = "min(12vw, 18vh)";
const MOBILE_SIZE = "min(20vw, 13vh)";
const PIXEL_STEPS = 25;
const ARM_LENGTH = 2.35;
const CONTACT_GAP = 0.06;
const PREVIEW_CONTACT = 0.58;
const SILVER = "#CEBEC2";
const CRIMSON = "#E63946";
const LINES = {
  count: 14,
  mobile: 7,
  accentEvery: 7,
  opacity: 0.7,
  rise: 0.07,
  scale: 0.4,
  burst: 1.18,
  radius: 96,
  tip: 48,
  variation: 20,
  halfWidth: 1.1,
  jitter: 0.18,
  fade: 0.18,
};
const SMOKE = {
  count: 6,
  mobile: 3,
  fill: "#ECE6E8",
  radiusX: 49,
  radiusY: 48,
  spread: 2.72,
  stroke: 1.2,
  outline: "#372732",
  burst: 1.18,
  opacity: 1,
  rise: 0.09,
  fade: 0.15,
};
const RING = {
  size: 1.55,
  color: "#FFF4F7",
  start: 0.45,
  burst: 1.3,
  opacity: 1,
  rise: 0.055,
  fade: 0.18,
};
const TRAIL = {
  ghosts: 2,
  offset: 0.16,
  opacity: 0.22,
  start: 0.1,
  rise: 0.13,
  streak: 0.7,
  drop: 0.12,
  fade: 0.41,
  streakBox: { left: "0.2em", top: "-0.41em", width: "3em", height: "1.2em" },
};

// One em is the height of the hand. The cropped source is 1127 × 433.
const SPRITE = { width: 1127 / 433, x: 0, y: -0.5, wrist: 1.02 };

function Sprite({ ghost = false }) {
  return (
    <div
      className={ghost ? "punch-ghost" : undefined}
      style={{
        position: "absolute",
        left: SPRITE.x + "em",
        top: SPRITE.y + "em",
        width: SPRITE.width + "em",
        height: "1em",
        imageRendering: "pixelated",
        maskImage: `linear-gradient(to right, black 1.25em, transparent ${ARM_LENGTH}em)`,
        background: "url(/sprites/fist.png) center / 100% 100% no-repeat",
      }}
    />
  );
}

function Lines({ count }: { count: number }) {
  return (
    <svg
      className="absolute inset-0 size-full"
      viewBox="-100 -100 200 200"
      preserveAspectRatio="none"
    >
      {Array.from({ length: count }, (_, i) => {
        const angle = ((i + LINES.jitter * Math.sin(i * 7)) * 360) / count;
        const tip = LINES.tip + ((i * 13) % LINES.variation);
        const half = LINES.halfWidth + (i % 4) * 0.55;
        return (
          <polygon
            key={i}
            fill={i % LINES.accentEvery === 1 ? CRIMSON : SILVER}
            transform={`rotate(${angle.toFixed(3)})`}
            points={`${tip},0 ${LINES.radius},${half} ${LINES.radius},${-half}`}
          />
        );
      })}
    </svg>
  );
}

function Smoke({ count }: { count: number }) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="absolute"
      style={{ left: "-1em", top: "-1em", width: "2em", height: "2em" }}
    >
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / (count - 1) - 0.5) * SMOKE.spread;
        return (
          <g
            key={i}
            transform={`translate(${(-SMOKE.radiusX * Math.cos(angle)).toFixed(3)} ${(SMOKE.radiusY * Math.sin(angle)).toFixed(3)}) rotate(${(-angle * 180) / Math.PI})`}
          >
            <path
              d="M 9 -16 C -1 -23 -17 -14 -15 -5 C -24 1 -16 15 -8 14 Q -2 21 11 15 Z"
              fill={SMOKE.fill}
              stroke={SMOKE.outline}
              strokeWidth={SMOKE.stroke}
            />
          </g>
        );
      })}
    </svg>
  );
}

export function Punch() {
  return (
    <div
      className="punch-slider absolute pointer-events-none"
      aria-hidden="true"
      style={{
        fontSize: `round(nearest, var(--hand-size, ${HAND_SIZE}), ${PIXEL_STEPS}px)`,
      }}
    >
      <div
        className="punch-rays absolute"
        style={{ width: "2em", height: "2em", left: "-0.5em", top: "-1em" }}
      >
        <div className="hidden md:block">
          <Lines count={LINES.count} />
        </div>
        <div className="md:hidden">
          <Lines count={LINES.mobile} />
        </div>
      </div>
      <div className="punch-cloud absolute" style={{ left: "0.5em" }}>
        <div className="hidden md:block">
          <Smoke count={SMOKE.count} />
        </div>
        <div className="md:hidden">
          <Smoke count={SMOKE.mobile} />
        </div>
      </div>
      <div
        className="punch-streak absolute"
        style={{
          ...TRAIL.streakBox,
          background: `radial-gradient(ellipse at left center, ${SILVER}, transparent 72%)`,
        }}
      />
      <div className="hidden md:block">
        {Array.from({ length: TRAIL.ghosts }, (_, i) => (
          <Sprite key={i} ghost />
        ))}
      </div>
      <Sprite />
      <div
        className="punch-ring absolute"
        style={{ left: SPRITE.wrist + "em" }}
      >
        <svg
          className="absolute"
          style={{
            width: RING.size + "em",
            height: RING.size + "em",
            left: -RING.size / 2 + "em",
            top: -RING.size / 2 + "em",
          }}
          viewBox="-50 -50 100 100"
          fill={RING.color}
        >
          <path d="M-21 -30 Q -7 -53 9 -32 L17 -37 L11 -30 Q24 -15 20 8 Q19 -18 6 -29 Q-9 -43 -21 -30" />
          <path d="M20 -6 Q26 20 10 34 L12 39 L7 35 Q-5 44 -19 33 Q-5 39 6 31 Q19 19 20 -6" />
        </svg>
      </div>
    </div>
  );
}

export function animatePunch(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  mobile: boolean,
  panels?: { hero: HTMLElement; about: HTMLElement },
) {
  const get = (name: string) =>
    root.querySelector<HTMLElement>(".punch-" + name)!;
  const stage = root.parentElement!;
  const name = panels?.hero.querySelector("h1");
  root.style.setProperty("--hand-size", mobile ? MOBILE_SIZE : HAND_SIZE);
  const handSize = () => parseFloat(getComputedStyle(root).fontSize);
  const contact = () =>
    name
      ? name.offsetLeft + name.offsetWidth + handSize() * CONTACT_GAP
      : stage.clientWidth * PREVIEW_CONTACT;
  const height = () =>
    name ? name.offsetTop + name.offsetHeight / 2 : stage.clientHeight / 2;

  // Keep the incoming copy beyond the forearm, even on narrow screens.
  const distance = () =>
    Math.max(stage.clientWidth, contact() + ARM_LENGTH * handSize());
  const push = { duration: 1 - IMPACT, ease: PUSH_EASE };
  tl.fromTo(
    root,
    { x: () => stage.clientWidth + handSize(), y: height },
    { x: contact, duration: IMPACT, ease: ENTRY_EASE },
    0,
  ).to(root, { x: () => contact() - distance(), ...push }, IMPACT);
  if (panels) {
    tl.fromTo(
      panels.hero,
      { x: 0 },
      { x: () => -distance(), ...push },
      IMPACT,
    ).fromTo(panels.about, { x: distance }, { x: 0, ...push }, IMPACT);
  }
  for (const [node, start, effect] of [
    [get("rays"), LINES.scale, LINES],
    [get("cloud"), 0, SMOKE],
    [get("ring"), RING.start, RING],
  ] as const) {
    tl.fromTo(
      node,
      { scale: start, opacity: 0 },
      {
        scale: 1,
        opacity: effect.opacity,
        duration: effect.rise,
        ease: "power2.out",
      },
      IMPACT,
    ).to(
      node,
      { scale: effect.burst, opacity: 0, duration: effect.fade },
      IMPACT + effect.rise,
    );
  }
  function trail(node: Element, opacity: number, offset: number) {
    tl.fromTo(
      node,
      {
        opacity: 0,
        x: () => handSize() * offset,
        y: () => handSize() * offset * TRAIL.drop,
      },
      { opacity, duration: TRAIL.rise },
      TRAIL.start,
    ).to(
      node,
      {
        x: 0,
        y: 0,
        opacity: 0,
        duration: TRAIL.fade - TRAIL.start - TRAIL.rise,
        ease: "power2.in",
      },
      TRAIL.start + TRAIL.rise,
    );
  }

  trail(get("streak"), TRAIL.streak, 0);
  if (!mobile)
    root
      .querySelectorAll(".punch-ghost")
      .forEach((node, i) =>
        trail(node, TRAIL.opacity / (i + 1), TRAIL.offset * (i + 1)),
      );
}
