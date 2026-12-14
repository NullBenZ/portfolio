import { useEffect, useRef } from "react";
import type gsap from "gsap";
import { Dim, animateDim } from "./punch";

const BLACK = "#000000";
const SILVER = "#CEBEC2";
const CRIMSON = "#E63946";
const RIFT_WIDTH = "min(42vw, 48svh, 510px)";
const MOBILE_RIFT_WIDTH = "min(56vw, 37svh, 280px)";
const RIFT_ASPECT = 3 / 4;
const RIM_PX = 1.5;
const CRACK_PX = 2;
const SLIT_PX = 3;
const SLIT_WIDTH = 0.012;

const CREATURE_SCALE = 1;
const MOBILE_CREATURE_SCALE = 0.87;
const DIVE_SCALE = 1.85;
const COVER_MARGIN = 1.06;
const PROJECTS_SCALE = 1.08;

// Seconds on the desktop timeline. Keep the original dive and reveal intervals.
const DASH_LENGTH = 500;
const SLIT_FADE = 0.16;
const DRAW = 0.09;
const SHAKE = 0.24;
const SHAKE_PX = 2;
const SHAKE_BEAT = 0.035;
const BRANCH = 0.26;
const BRANCH_GAP = 0.01;
const POKE = 0.4;
const GRIP = 0.7;
const OPEN = 0.8;
const LEFT_POKE = 0.58;
const BRACE = 0.74;
const OPENED = 1.24;
const MASK_ADVANCE = 1.33;
const LEAN = 1.68;
const PULL_EASE = "power2.inOut";
const FOREHEAD = "259 255";
const EYE_PULSE = 1.58;
const DIVE = 1.8;
const ORIGINAL_SECONDS = 1.8;
const DIM_IN = 0.16 * ORIGINAL_SECONDS;
const afterDive = (fraction: number) =>
  DIVE + (fraction - 0.57) * ORIGINAL_SECONDS;
export const BLACKOUT = afterDive(0.74);
const REVEAL = afterDive(0.77);
const DIM_OUT = afterDive(0.91);
export const RIFT_SECONDS = afterDive(1);
export const MOBILE_RIFT_SECONDS = RIFT_SECONDS * (1.3 / ORIGINAL_SECONDS);

const branches = [
  "M-8 -134 -27 -149 -34 -146 -65 -176",
  "M1 -102 29 -119 27 -111 68 -139",
  "M-5 -50 -39 -66 -53 -62 -92 -84",
  "M5 -30 42 -49 60 -43 88 -58",
  "M-6 33 -33 51 -44 46 -76 68",
  "M5 55 30 73 38 68 84 98",
  "M-3 115 -26 140 -38 138 -59 173",
  "M4 133 27 148 36 145 55 168",
];

// Both torn edges follow the raised artwork in its native coordinates.
const TEAR =
  "M289 61 271 90 237 114 241 104 218 129 207 166 196 177 199 169 179 222 164 263 168 286 159 313 166 305 175 366 198 407 194 394 215 426 242 448 255 479 277 444 303 422 313 399 339 376 347 350 360 344 359 318 381 304 378 280 387 291 377 215 359 165 355 172 341 132 316 103 317 114Z";
const TEAR_ORIGIN = "259 280";

// Static cutouts in the supplied 496 × 619 image's pixel coordinates.
const eyes =
  "M211 339 Q223 330 235 352 Q235 368 216 357Z M298 364 Q303 345 323 347 Q329 361 305 368Z";
const cutouts = {
  body: "M171 290 L186 249 201 208 221 168 225 149 248 128 273 110 289 86 316 117 351 172 Q381 224 375 321 L355 330 351 315 Q335 263 309 256 L249 252 Q178 280 174 338Z",
  mask: "M175 338 Q178 281 249 253 L309 257 Q335 264 350 316 L355 364 341 363 337 388 323 401 325 409 304 418 301 433 270 463 265 477 255 485 246 465 Q184 447 175 338Z",
  eyes,
  left: "M127 83 Q164 102 185 148 L204 181 191 194 181 181 193 216 178 227 160 199 182 247 169 257 Q145 234 127 172 L162 205 125 129 Q121 110 157 154Z M181 109 Q203 122 219 155 L216 164 209 167 202 158Z",
  right:
    "M360 326 Q379 312 383 348 L398 397 Q366 382 358 339Z M344 370 Q357 354 369 382 L401 459 377 439 400 501 Q377 492 352 448 L370 493 Q327 469 305 420 L323 409 337 424 326 397 340 389 358 410Z",
};

function Creature() {
  const art = useRef<SVGImageElement>(null);
  useEffect(() => {
    const skills = document.getElementById("skills");
    const image = art.current;
    if (!skills || !image) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        image.setAttribute("href", "/sprites/hollow.png");
        observer.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(skills);
    return () => observer.disconnect();
  }, []);
  return (
    <svg
      className="rift-creature absolute inset-0 size-full overflow-visible"
      viewBox="109 80 300 400"
    >
      <defs>
        <image id="hollow-art" ref={art} width="496" height="619" />
        {Object.entries(cutouts).map(([name, path]) => (
          <clipPath key={name} id={`hollow-${name}`}>
            <path clipRule="evenodd" d={name === "mask" ? path + eyes : path} />
          </clipPath>
        ))}
        <clipPath id="hollow-opening">
          <path d={TEAR} />
        </clipPath>
        <clipPath id="hollow-edge-right">
          <rect x="305" width="220" height="619" />
        </clipPath>
        <clipPath id="hollow-edge-left">
          <rect width="219" height="619" />
        </clipPath>
      </defs>
      <g className="rift-edges" fill="none" strokeLinejoin="bevel">
        <path
          d={TEAR}
          fill={BLACK}
          stroke={SILVER}
          strokeWidth={RIM_PX}
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="hidden md:block"
          stroke={CRIMSON}
          strokeWidth={CRACK_PX}
          vectorEffect="non-scaling-stroke"
          d="M218 129 201 109 202 117 160 74 M183 98 178 78 M179 222 147 202 151 213 109 186 M164 263 127 289 132 279 86 301 M127 289 107 315 M198 407 163 420 167 411 128 441 M341 132 376 106 374 118 412 82 M376 106 383 84 M377 215 411 193 405 206 454 175 M411 193 439 192 M381 304 417 322 411 312 457 340 M303 422 337 443 333 433 365 467"
        />
      </g>
      <g clipPath="url(#hollow-opening)">
        <g className="rift-body">
          <use href="#hollow-art" clipPath="url(#hollow-body)" />
        </g>
      </g>
      {/* The face passes in front of the torn edge, behind the gripping hands. */}
      <g className="rift-mask">
        <use href="#hollow-art" clipPath="url(#hollow-mask)" />
        <use
          className="rift-eyes"
          href="#hollow-art"
          clipPath="url(#hollow-eyes)"
        />
      </g>
      {(["left", "right"] as const).map((side) => (
        <g key={side} className={`rift-hand-${side}`}>
          <g clipPath={`url(#hollow-edge-${side})`}>
            <g className={`rift-fingers-${side}`}>
              <use href="#hollow-art" clipPath={`url(#hollow-${side})`} />
            </g>
          </g>
        </g>
      ))}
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
              className="rift-line"
              pathLength={DASH_LENGTH}
              strokeDasharray={DASH_LENGTH}
              d="M1 -199 -10 -115 4 -129 -6 -39 9 -52 -9 49 7 35 -5 129 6 114 -2 199"
              stroke={SILVER}
              strokeWidth={SLIT_PX}
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
            {branches.map((d, i) => (
              <path
                key={d}
                d={d}
                className={
                  i % 4 < 2 ? "rift-branch" : "rift-branch hidden md:block"
                }
                stroke={SILVER}
                fill="none"
              />
            ))}
          </svg>
          <svg
            className="rift-mouth absolute inset-0 size-full overflow-visible"
            viewBox="109 80 300 400"
          >
            <path d={TEAR} fill={BLACK} />
          </svg>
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
    overlay.querySelector<HTMLElement | SVGElement>(".rift-" + name)!;
  const frame = get("frame");
  const mouth = get("mouth");
  const creature = get("creature");
  const scale = mobile ? MOBILE_CREATURE_SCALE : CREATURE_SCALE;
  frame.style.width = mobile ? MOBILE_RIFT_WIDTH : RIFT_WIDTH;
  // The tear contains a 140 × 180 rectangle centered on the frame.
  // Scale that interior rectangle past every corner before landing.
  const cover =
    COVER_MARGIN *
    Math.max(
      (overlay.clientWidth * 300) / (frame.clientWidth * 140),
      (overlay.clientHeight * 400) / (frame.clientHeight * 180),
    );

  animateDim(
    tl,
    overlay.querySelector(".punch-dim")!,
    DIM_IN,
    DIM_OUT,
    RIFT_SECONDS - DIM_OUT,
  );
  const branchPaths = overlay.querySelectorAll(".rift-branch");
  tl.fromTo(
    get("line"),
    { strokeDashoffset: DASH_LENGTH },
    { strokeDashoffset: 0, duration: SHAKE - DRAW, ease: "none" },
    DRAW,
  )
    .to(frame, { x: SHAKE_PX, duration: SHAKE_BEAT }, SHAKE)
    .to(frame, { x: -SHAKE_PX, duration: SHAKE_BEAT }, SHAKE + SHAKE_BEAT)
    .to(frame, { x: 0, duration: SHAKE_BEAT }, SHAKE + 2 * SHAKE_BEAT)
    .fromTo(
      branchPaths,
      {
        opacity: 0,
        scaleX: 0.2,
        transformOrigin: (i: number) =>
          i % 2 ? "left center" : "right center",
      },
      {
        opacity: 1,
        scaleX: 1,
        duration: POKE - BRANCH - BRANCH_GAP * (branches.length - 1),
        stagger: BRANCH_GAP,
      },
      BRANCH,
    )
    .to(get("slit"), { opacity: 0, duration: SLIT_FADE }, OPEN)
    .fromTo(
      get("edges"),
      { scaleX: SLIT_WIDTH, svgOrigin: TEAR_ORIGIN, opacity: 0 },
      { opacity: 1, duration: OPEN - GRIP },
      GRIP,
    )
    .to(
      get("edges"),
      { scaleX: 1, duration: OPENED - OPEN, ease: PULL_EASE },
      OPEN,
    )
    .fromTo(
      mouth,
      { opacity: 0, scale },
      { opacity: 1, duration: (BLACKOUT - DIVE) / 2 },
      DIVE,
    )
    .set(creature, { scale }, 0);

  // Hook the fingers around the seam, then pull both wrists with the edges.
  for (const side of ["right", "left"] as const) {
    const right = side === "right";
    const start = right ? POKE : LEFT_POKE;
    const grip = right ? GRIP : BRACE;
    const direction = right ? 1 : -1;
    const fingers = get("fingers-" + side);
    tl.fromTo(
      fingers,
      { x: -direction * 105, svgOrigin: right ? "305 410" : "219 175" },
      { x: 0, duration: grip - start, ease: "sine.out" },
      start,
    )
      .to(
        fingers,
        {
          scaleX: 0.72,
          rotation: -direction * 9,
          duration: OPEN - grip,
          ease: "sine.inOut",
        },
        grip,
      )
      .to(
        fingers,
        {
          scaleX: 1,
          rotation: 0,
          duration: OPENED - OPEN,
          ease: PULL_EASE,
        },
        OPEN,
      )
      .fromTo(
        get("hand-" + side),
        { x: right ? -46 : 40, y: right ? -93 : 70 },
        {
          x: right ? 18 : -16,
          y: right ? -46 : 32,
          duration: OPENED - OPEN,
          ease: PULL_EASE,
        },
        OPEN,
      );
  }

  // Keep the crown inside the opening. Pivot the mask at the forehead
  // so the nose travels farther toward the viewer than the head.
  tl.fromTo(
    get("body"),
    { svgOrigin: FOREHEAD, scale: 0.9, y: 14, opacity: 0 },
    {
      scale: 1,
      y: -18,
      opacity: 1,
      duration: LEAN - OPENED,
      ease: "power2.out",
    },
    OPENED,
  )
    .fromTo(
      get("mask"),
      { svgOrigin: FOREHEAD, scaleX: 0.84, scaleY: 0.62, y: -8, opacity: 0 },
      {
        scaleX: 1.12,
        scaleY: 1.15,
        y: -18,
        opacity: 1,
        duration: LEAN - MASK_ADVANCE,
        ease: "sine.inOut",
      },
      MASK_ADVANCE,
    )
    .to(
      get("mask"),
      { scaleX: 1.08, scaleY: 1.1, duration: DIVE - LEAN, ease: "sine.out" },
      LEAN,
    );
  tl.fromTo(
    get("eyes"),
    { opacity: 0.45 },
    {
      opacity: 1,
      duration: (DIVE - EYE_PULSE) / 2,
      repeat: 1,
      yoyo: true,
      ease: "sine.inOut",
    },
    EYE_PULSE,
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
      {
        opacity: 1,
        scale: 1,
        duration: RIFT_SECONDS - REVEAL,
        ease: "power2.out",
      },
      REVEAL,
    );
}
