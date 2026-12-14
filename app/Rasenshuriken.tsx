"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
} from "react";
import "./rasenshuriken.css";

const WHITE = "#FFFFFF";
const ICE = "#E8FAFF";
const WIND = "#8FD8FF";
const LIGHT_RIM = "#4FA3E0";
const RADIUS = 400;
const CORE = 64;
const HALO = 205;
const BLADES = 4;
const SPIN_MS = 250;
const LEADING_EDGE = "M-46 10 C-140 -126 -68 -311 119 -365";
const BLADE = LEADING_EDGE + " C37 -284 138 -170 56 -47 Q20 13 -46 10Z";
const EDGE_WIDTH = 3;
const RIM_WIDTH = 2;
const RIPPLE = {
  count: 4,
  radius: 345,
  width: 1.8,
  ms: 3250,
  start: 0.34,
  opacity: 0.32,
};
const WIND_LAYERS = [
  { radius: 105, ms: 1550, width: 4, reverse: false },
  { radius: 196, ms: 3300, width: 2.8, reverse: true },
  { radius: 294, ms: 4600, width: 2, reverse: false },
];
const ARCS_PER_LAYER = 4;
const ARC_SPACING = 17;
const ARC_SWEEP = 72;
const ARC_SHORTEN = 8;
const LAYER_ANGLE = 47;
const SPECKS = { count: 18, radius: 3.2, distance: 345, ms: 2200 };
const BLOW = {
  ms: 720,
  strips: 22,
  shearX: "-8%",
  shearWidth: 1.35,
  shearHeight: 0.32,
  distance: 1280,
  spread: 145,
  angle: 9,
  stretch: 2.7,
  thin: 0.065,
  stagger: 0.16,
  coreScale: 0.1,
  rippleScale: 2.45,
};
const TURN = 360;
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const stripHeight = (RADIUS * 2) / BLOW.strips;
const indices = (count: number) => Array.from({ length: count }, (_, i) => i);

// Integer endpoints keep the initial server and browser SVG identical.
function arc(radius: number, sweep: number) {
  const angle = radians(sweep / 2);
  const x = Math.round(radius * Math.sin(angle));
  const y = -Math.round(radius * Math.cos(angle));
  return `M${-x} ${y} A${radius} ${radius} 0 0 1 ${x} ${y}`;
}

function flight(index: number, y: number) {
  const delay = (BLOW.stagger * ((index * 7) % 13)) / 13;
  return {
    transformOrigin: `0px ${y}px`,
    "--flight-time": Math.round(BLOW.ms * (1 - delay)) + "ms",
    "--flight-delay": Math.round(BLOW.ms * delay) + "ms",
    "--flight-x": -Math.round(BLOW.distance * (1 + (index % 5) / 10)) + "px",
    "--flight-y": Math.round(BLOW.spread * Math.sin(index * 31)) + "px",
    "--flight-angle": Math.round(BLOW.angle * Math.cos(index * 17)) + "deg",
  } as CSSProperties;
}

// Snapshot the rotor once on contact. Only the one-shot animations are sought.
export function blowProgress(node: SVGSVGElement, progress: number) {
  const blown = progress > 0;
  if (blown !== (node.dataset.blown === "true")) {
    if (blown)
      node.style.setProperty(
        "--phase",
        getComputedStyle(node.querySelector(".rasen-rotor")!).transform,
      );
    node.dataset.blown = String(blown);
  }
  if (!blown) return;
  for (const animation of node.getAnimations({ subtree: true })) {
    if (animation.effect?.getTiming().iterations === 1)
      animation.currentTime = Math.min(progress, 1) * BLOW.ms;
  }
}

type Props = {
  scrub?: boolean;
  size?: number | string;
  intensity?: number;
  light?: boolean;
  paused?: boolean;
  blown?: boolean;
};

export default function Rasenshuriken({
  size = "100%",
  intensity = 1,
  light = false,
  paused = false,
  blown = false,
  scrub = false,
}: Props) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const rotor = useRef<SVGUseElement>(null);
  const url = (name: string) => `url(#${id}-${name})`;
  useEffect(() => {
    const node = svg.current!;
    let visible = false;
    function sync() {
      node.dataset.visible = String(visible && !document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Freeze the actual spin phase so the horizontal slices match the last idle frame.
  useLayoutEffect(() => {
    if (blown)
      svg.current!.style.setProperty(
        "--phase",
        getComputedStyle(rotor.current!).transform,
      );
  }, [blown]);

  return (
    <svg
      ref={svg}
      className="rasen"
      aria-hidden="true"
      data-paused={paused}
      data-blown={blown}
      data-scrub={scrub}
      viewBox={`-${RADIUS} -${RADIUS} ${RADIUS * 2} ${RADIUS * 2}`}
      style={
        {
          width: size,
          height: "auto",
          "--spin": SPIN_MS + "ms",
          "--ripple": RIPPLE.ms + "ms",
          "--start": RIPPLE.start,
          "--peak": RIPPLE.opacity,
          "--blow": BLOW.ms + "ms",
          "--shrink": BLOW.coreScale,
          "--expand": BLOW.rippleScale,
          "--stretch": BLOW.stretch,
          "--thin": BLOW.thin,
          "--shear-x": BLOW.shearX,
          "--shear-width": BLOW.shearWidth,
          "--shear-height": BLOW.shearHeight,
        } as CSSProperties
      }
    >
      <defs>
        <radialGradient id={id + "-sphere"}>
          <stop offset="55%" stopColor={WHITE} />
          <stop offset="100%" stopColor={ICE} />
        </radialGradient>
        <radialGradient id={id + "-halo"}>
          <stop stopColor={WHITE} />
          <stop offset="32%" stopColor={WIND} stopOpacity=".92" />
          <stop offset="100%" stopColor={WIND} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-blade"} x1="0" y1="1" x2="0" y2="0">
          <stop stopColor={WHITE} />
          <stop offset="42%" stopColor={ICE} stopOpacity=".82" />
          <stop offset="78%" stopColor={WIND} stopOpacity=".5" />
          <stop offset="100%" stopColor={WIND} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "-wind"}>
          <stop stopColor={ICE} stopOpacity="0" />
          <stop offset="76%" stopColor={light ? LIGHT_RIM : ICE} />
          <stop offset="100%" stopColor={WIND} stopOpacity="0" />
        </linearGradient>
        <g id={id + "-fin"}>
          <path
            d={BLADE}
            fill={url("blade")}
            stroke={light ? LIGHT_RIM : "none"}
            strokeWidth={RIM_WIDTH}
            strokeLinejoin="round"
          />
          <path
            d={LEADING_EDGE}
            fill="none"
            stroke={light ? LIGHT_RIM : WHITE}
            strokeWidth={EDGE_WIDTH}
          />
        </g>
        <g id={id + "-wheel"}>
          {indices(BLADES).map((i) => (
            <use
              key={i}
              href={"#" + id + "-fin"}
              transform={`rotate(${(i * TURN) / BLADES})`}
            />
          ))}
        </g>
      </defs>
      <g opacity={intensity}>
        <g
          className="rasen-ripples"
          fill="none"
          stroke={light ? LIGHT_RIM : WIND}
          strokeWidth={RIPPLE.width}
        >
          {indices(RIPPLE.count).map((i) => (
            <circle
              key={i}
              r={RIPPLE.radius}
              style={{ animationDelay: (-i * RIPPLE.ms) / RIPPLE.count + "ms" }}
            />
          ))}
        </g>
        <use ref={rotor} className="rasen-rotor" href={"#" + id + "-wheel"} />
        {(blown || scrub) &&
          indices(BLOW.strips).map((i) => {
            const y = i * stripHeight - RADIUS;
            return (
              <g
                key={i}
                className="rasen-strip"
                style={flight(i, y + stripHeight / 2)}
              >
                <svg
                  x={-RADIUS}
                  y={y}
                  width={2 * RADIUS}
                  height={stripHeight}
                  viewBox={`-${RADIUS} ${y} ${2 * RADIUS} ${stripHeight}`}
                  overflow="hidden"
                >
                  <use
                    href={"#" + id + "-wheel"}
                    style={{ transform: "var(--phase)" }}
                  />
                </svg>
              </g>
            );
          })}
        {WIND_LAYERS.map(({ radius, ms, width, reverse }, layer) => (
          <g key={layer} className="rasen-wind" style={flight(layer + 1, 0)}>
            <g
              className="rasen-orbit"
              fill="none"
              stroke={url("wind")}
              strokeWidth={width}
              style={{
                animationDuration: ms + "ms",
                animationDirection: reverse ? "reverse" : "normal",
              }}
            >
              {indices(ARCS_PER_LAYER).map((i) => (
                <path
                  key={i}
                  d={arc(radius + i * ARC_SPACING, ARC_SWEEP - i * ARC_SHORTEN)}
                  transform={`rotate(${layer * LAYER_ANGLE + (i * TURN) / ARCS_PER_LAYER})`}
                />
              ))}
            </g>
          </g>
        ))}
        <g className="rasen-specks" fill={light ? LIGHT_RIM : ICE}>
          {indices(SPECKS.count).map((i) => {
            const angle = radians((i * TURN) / SPECKS.count);
            const d = SPECKS.distance * (0.7 + (i % 4) / 10);
            return (
              <circle
                key={i}
                r={SPECKS.radius * (0.55 + (i % 5) / 10)}
                style={
                  {
                    "--dx": Math.round(Math.cos(angle) * d) + "px",
                    "--dy": Math.round(Math.sin(angle) * d) + "px",
                    animationDelay:
                      (-((i * 7) % SPECKS.count) * SPECKS.ms) / SPECKS.count +
                      "ms",
                    animationDuration: SPECKS.ms + "ms",
                  } as CSSProperties
                }
              />
            );
          })}
        </g>
      </g>
      <g className="rasen-core">
        <circle r={HALO} fill={url("halo")} opacity={intensity} />
        <circle r={CORE} fill={url("sphere")} />
      </g>
    </svg>
  );
}
