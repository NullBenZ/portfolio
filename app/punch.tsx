import gsap from "gsap";

export const IMPACT = 0.24;
const ENTRY_EASE = "none";
// Start pushing immediately on contact, then brake smoothly.
const PUSH_EASE = (t: number) => t * (1.5 - 0.5 * t * t);
const HAND_SIZE = "min(12vw, 18vh)";
const MOBILE_SIZE = "min(20vw, 13vh)";
const PIXEL_STEPS = 25;
const IMPACT_SCALE = 1.9;
const MAX_ROTATION_DEG = 0;
const START_OFFSET_EM = 1;
const VERTICAL_POSITION = 0.5;
const FIST_STRETCH_X = 1.25;
const FIST_SQUASH_X = 0.95;
const SQUASH_BEAT = 0.018;
const ARM_WIDTH = "150vw";
const RETRACT_END = 0.65;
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
  stroke: 2.5,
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
// One em is the height of the hand. The cropped source is 1127 × 433.
const SPRITE = { width: 1127 / 433, x: 0, y: -0.5, wrist: 1.02 };

function Sprite() {
  return (
    <div
      className="punch-sprite absolute"
      style={{
        transformOrigin: "left center",
        left: SPRITE.x + "em",
        top: SPRITE.y + "em",
        width: SPRITE.width + "em",
        height: "1em",
        imageRendering: "pixelated",
        background: "url(/sprites/fist.png) center / 100% 100% no-repeat",
      }}
    >
      {/* Overlap the last column to avoid a seam at fractional zoom. */}
      <div
        className="absolute h-full"
        style={{
          left: "calc(100% - 1px)",
          width: ARM_WIDTH,
          background: "url(/sprites/arm.png) left / auto 100% repeat-x",
        }}
      />
    </div>
  );
}

export function Lines({ count }: { count: number }) {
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
              vectorEffect="non-scaling-stroke"
              transform="scale(1.16)"
            />
          </g>
        );
      })}
    </svg>
  );
}

export function Dim() {
  return <div aria-hidden="true" className="punch-dim pointer-events-none" />;
}

export function Shockwave({ size }: { size: number }) {
  return (
    <svg
      className="absolute"
      style={{
        width: size + "em",
        height: size + "em",
        left: -size / 2 + "em",
        top: -size / 2 + "em",
      }}
      viewBox="-50 -50 100 100"
      fill={RING.color}
    >
      <path d="M-21 -30 Q -7 -53 9 -32 L17 -37 L11 -30 Q24 -15 20 8 Q19 -18 6 -29 Q-9 -43 -21 -30" />
      <path d="M20 -6 Q26 20 10 34 L12 39 L7 35 Q-5 44 -19 33 Q-5 39 6 31 Q19 19 20 -6" />
    </svg>
  );
}

export function animateDim(
  tl: gsap.core.Timeline,
  dim: Element,
  rise: number,
  release: number,
  fade: number,
) {
  tl.fromTo(
    dim,
    { opacity: 0 },
    { opacity: 0.85, duration: rise, ease: "none" },
    0,
  ).to(dim, { opacity: 0, duration: fade }, release);
}

export function shake(
  tl: gsap.core.Timeline,
  layers: Element[],
  at: number,
  pixels: number,
) {
  tl.to(layers, { y: pixels, duration: 0.018, ease: "none" }, at).to(
    layers,
    { y: 0, duration: 0.032, ease: "power1.out" },
    at + 0.018,
  );
}

export function Punch() {
  return (
    <>
      <Dim />
      <div
        className="punch-slider absolute pointer-events-none"
        aria-hidden="true"
        style={{
          transformOrigin: "0 0",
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
        <svg
          className="punch-streak absolute"
          style={{
            left: "0.6em",
            top: "-0.55em",
            width: "2em",
            height: "1.1em",
          }}
          viewBox="0 0 200 110"
          fill={SILVER}
        >
          <path d="M0 4 L166 5 L0 7 Z M16 13 L120 14 L16 15 Z M0 105 L180 106 L0 108 Z M26 94 L108 95 L26 97 Z" />
        </svg>
        <Sprite />
        <div
          className="punch-ring absolute"
          style={{ left: SPRITE.wrist + "em" }}
        >
          <Shockwave size={RING.size} />
        </div>
      </div>
    </>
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
      ? Math.min(
          name.offsetLeft + name.offsetWidth + handSize() * CONTACT_GAP,
          stage.clientWidth - handSize() * IMPACT_SCALE,
        )
      : stage.clientWidth * PREVIEW_CONTACT;
  const height = () =>
    name
      ? name.offsetTop + name.offsetHeight * VERTICAL_POSITION
      : stage.clientHeight * VERTICAL_POSITION;
  const startX = () => stage.clientWidth + handSize() * START_OFFSET_EM;

  const distance = () => stage.clientWidth;
  const dim = stage.querySelector(".punch-dim")!;
  animateDim(tl, dim, IMPACT * 0.85, IMPACT + SMOKE.rise, 0.2);
  const push = { duration: 1 - IMPACT, ease: PUSH_EASE };
  tl.fromTo(
    root,
    {
      x: startX,
      y: height,
      rotation: MAX_ROTATION_DEG,
      scale: 0.4,
    },
    {
      x: contact,
      scale: IMPACT_SCALE,
      duration: IMPACT,
      ease: ENTRY_EASE,
    },
    0,
  );

  // Follow the hero until the burst ends, then pull back along the same line.
  const retractAt = IMPACT + LINES.rise + LINES.fade;
  const pushFraction = (retractAt - IMPACT) / push.duration;
  const travel = PUSH_EASE(pushFraction);
  tl.to(
    root,
    {
      x: () => contact() - distance() * travel,
      duration: retractAt - IMPACT,
      ease: (t: number) => PUSH_EASE(t * pushFraction) / travel,
    },
    IMPACT,
  ).to(
    root,
    { x: startX, duration: RETRACT_END - retractAt, ease: "power2.inOut" },
    retractAt,
  );

  // Stretch only the artwork so the burst stays round on the shared centerline.
  const sprite = get("sprite");
  tl.fromTo(
    sprite,
    { scaleX: FIST_STRETCH_X },
    { scaleX: 1, duration: IMPACT, ease: "power2.in" },
    0,
  )
    .to(
      sprite,
      { scaleX: FIST_SQUASH_X, duration: SQUASH_BEAT, ease: "power1.out" },
      IMPACT,
    )
    .to(
      sprite,
      { scaleX: 1, duration: SQUASH_BEAT, ease: "power1.inOut" },
      IMPACT + SQUASH_BEAT,
    );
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
  tl.fromTo(
    get("streak"),
    { opacity: 0 },
    { opacity: 0.7, duration: 0.13 },
    IMPACT - 0.13,
  ).to(get("streak"), { opacity: 0, duration: 0.17 }, IMPACT);
}
