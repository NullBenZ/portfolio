import type gsap from "gsap";
import { Dim, animateDim } from "./punch";

const BLACK = "#000000";
const SILVER = "#CEBEC2";
const CRIMSON = "#E63946";
const MASK = "#ECE6E8";
const RIFT_WIDTH = "min(42vw, 48svh, 510px)";
const MOBILE_RIFT_WIDTH = "min(56vw, 37svh, 280px)";
const RIFT_ASPECT = 3 / 4;
const RIM_PX = 1.5;
const OUTLINE_PX = 1.6;
const CRACK_PX = 2;
const SLIT_PX = 3;
const SLIT_WIDTH = 0.012;
const MASK_SCALE = 1;
const TOOTH_WIDTH = 3;
const SLIT_HEIGHT = 0.92;
const CRACK_START = 0.4;
const RISE_SCALE = 0.7;
const CREATURE_SCALE = 1;
const MOBILE_CREATURE_SCALE = 0.87;
const RISE_PERCENT = 28;
const DIVE_SCALE = 1.85;
const COVER_MARGIN = 1.06;
const PROJECTS_SCALE = 1.08;

// Fractions of the one-shot duration.
const DIM_IN = 0.16;
const SLIT = 0.08;
const OPEN = 0.19;
const OPENED = 0.38;
const RISE = 0.3;
const RAISED = 0.48;
const DIVE = 0.57;
export const BLACKOUT = 0.74;
const REVEAL = 0.77;
const DIM_OUT = 0.91;

function Creature() {
  return (
    <svg
      className="rift-creature absolute inset-0 size-full overflow-visible"
      viewBox="-150 -200 300 400"
    >
      <path
        fill={BLACK}
        stroke={SILVER}
        strokeWidth={OUTLINE_PX}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        d="M0 -153 Q-48 -150 -52 -96 L-56 -58 -89 -84 -81 -49 -127 -65 -109 -30 -158 -5 -180 71 -151 47 -157 100 -119 79 -132 135 -74 117 -51 153 -25 139 0 178 25 139 51 153 74 117 132 135 119 79 157 100 151 47 180 71 158 -5 109 -30 127 -65 81 -49 89 -84 56 -58 52 -96 Q48 -150 0 -153Z"
      />
      <g transform={`translate(0 -66) scale(${MASK_SCALE})`}>
        <path
          fill={MASK}
          d="M0 -68 C-43 -68 -49 -32 -37 10 Q-30 47 -15 65 Q0 76 15 65 Q30 47 37 10 C49 -32 43 -68 0 -68Z"
        />
        <g fill={BLACK}>
          <path d="M-33 -23 Q-7 -20 -5 -3 Q-8 10 -24 1 Q-32 -5 -33 -23Z" />
          <path d="M33 -23 Q7 -20 5 -3 Q8 10 24 1 Q32 -5 33 -23Z" />
          <path d="M0 5 L-5 24 0 21 5 24Z" />
        </g>
        <path
          d="M-26 34 Q0 44 26 34 M0 39 V61 M-10 38 L-8 58 M10 38 L8 58 M-19 36 L-15 52 M19 36 L15 52"
          fill="none"
          stroke={BLACK}
          strokeWidth={TOOTH_WIDTH}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function RiftEffects() {
  return (
    <>
      <Dim />
      <div className="absolute inset-0 grid place-items-center">
        <div
          className="rift-frame relative"
          style={{ aspectRatio: RIFT_ASPECT }}
        >
          <svg
            className="rift-slit absolute inset-0 size-full"
            viewBox="-150 -200 300 400"
          >
            <path
              d="M1 -199 -10 -115 4 -129 -6 -39 9 -52 -9 49 7 35 -5 129 6 114 -2 199"
              stroke={SILVER}
              strokeWidth={SLIT_PX}
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg
            className="rift-cracks hidden md:block absolute inset-0 size-full overflow-visible"
            viewBox="-150 -200 300 400"
          >
            <path
              d="M-76 -140 -115 -163 -112 -151 -171 -196 M-114 -159 -138 -197 M-124 -60 -165 -94 -163 -78 -216 -110 M-125 36 -189 69 -179 49 -238 71 M-187 67 -211 103 M104 -116 143 -154 141 -136 185 -168 M135 -40 189 -78 179 -56 241 -97 M193 -65 230 -61 M103 88 171 112 159 94 212 127 M165 109 186 149"
              stroke={CRIMSON}
              strokeWidth={CRACK_PX}
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div
            className="rift-mouth absolute inset-0"
            style={{
              background: BLACK,
              border: `${RIM_PX}px solid ${SILVER}`,
              borderRadius: "50%",
            }}
          />
          <Creature />
        </div>
      </div>
    </>
  );
}

export function animateRift(
  tl: gsap.core.Timeline,
  overlay: HTMLElement,
  skills: HTMLElement,
  projects: HTMLElement,
  mobile: boolean,
) {
  const get = (name: string) =>
    overlay.querySelector<HTMLElement | SVGSVGElement>(".rift-" + name)!;
  const frame = get("frame");
  const mouth = get("mouth");
  const creature = get("creature");
  const scale = mobile ? MOBILE_CREATURE_SCALE : CREATURE_SCALE;
  frame.style.width = mobile ? MOBILE_RIFT_WIDTH : RIFT_WIDTH;
  // An ellipse covers the corners when the normalized half-diagonal fits.
  const cover =
    COVER_MARGIN *
    Math.hypot(
      overlay.clientWidth / frame.clientWidth,
      overlay.clientHeight / frame.clientHeight,
    );

  animateDim(
    tl,
    overlay.querySelector(".punch-dim")!,
    DIM_IN,
    DIM_OUT,
    1 - DIM_OUT,
  );
  tl.fromTo(
    get("slit"),
    { scaleY: 0, opacity: 0 },
    { scaleY: 1, opacity: 1, duration: OPEN - SLIT, ease: "power2.out" },
    SLIT,
  )
    .to(get("slit"), { opacity: 0, duration: (OPENED - OPEN) / 2 }, OPEN)
    .fromTo(
      mouth,
      { scaleX: SLIT_WIDTH, scaleY: SLIT_HEIGHT, opacity: 0 },
      {
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        duration: OPENED - OPEN,
        ease: "power2.out",
      },
      OPEN,
    )
    .fromTo(
      creature,
      { yPercent: RISE_PERCENT, scale: scale * RISE_SCALE, opacity: 0 },
      {
        yPercent: 0,
        scale,
        opacity: 1,
        duration: RAISED - RISE,
        ease: "power2.out",
      },
      RISE,
    )
    .to(
      mouth,
      { scale: cover, duration: BLACKOUT - DIVE, ease: "power2.inOut" },
      DIVE,
    )
    .to(
      creature,
      {
        scale: scale * DIVE_SCALE,
        opacity: 0,
        duration: BLACKOUT - DIVE,
        ease: "power2.in",
      },
      DIVE,
    )
    .to(skills, { opacity: 0, duration: BLACKOUT - DIVE }, DIVE)
    // A stopped scroll can leave Skills in view. Restore under opaque black.
    .set(skills, { opacity: 1 }, BLACKOUT)
    .to(
      mouth,
      { opacity: 0, duration: DIM_OUT - REVEAL, ease: "sine.inOut" },
      REVEAL,
    )
    .fromTo(
      projects,
      { opacity: 0, scale: PROJECTS_SCALE },
      { opacity: 1, scale: 1, duration: 1 - REVEAL, ease: "power2.out" },
      REVEAL,
    );
  if (!mobile)
    tl.fromTo(
      get("cracks"),
      { scaleX: CRACK_START, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: OPENED - OPEN },
      OPEN,
    ).to(get("cracks"), { opacity: 0, duration: BLACKOUT - DIVE }, DIVE);
}
