"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import "./chidori.css";

const BLUE = "#7FB6FF";
const WHITE = "#FFFFFF";
const ICE = "#E5F3FF";
const VIEW_RADIUS = 420;
const CORE_RADIUS = 50;
const HALO_RADIUS = 240;
const PULSE = { min: 0.96, max: 1.04, seconds: 2.8 };
const ZAP_SCALE = 1.6;
export const ZAP_MS = 400;
const SEED = 7183;
const BOLTS = 21;
const SETS = 6;
const FPS = 8;
const BANKS = 3;
const TRUNK = { steps: 18, min: 200, max: 400, jitter: 0.047 };
const FORK = { steps: 7, min: 2, max: 3, length: 0.32, jitter: 0.075 };
const TAPER = [1, 0.63, 0.32];
const STROKES = [
  { color: BLUE, width: 12, opacity: 0.15 },
  { color: BLUE, width: 5, opacity: 0.9 },
  { color: WHITE, width: 2.4, opacity: 1 },
];
const SPARKS = { count: 26, radius: 3.7, distance: 325, seconds: 2.2 };
const TURN = Math.PI * 2;

function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

type Point = [number, number];

// Keep the endpoints near their original sectors while changing the forks and bends.
function boltSet(index: number) {
  const random = randomSequence(SEED + index);
  const paths = Array.from({ length: BANKS }, () => TAPER.map(() => ""));
  for (let i = 0; i < BOLTS; i++) {
    const bank = paths[i % BANKS];
    const angle = ((i + random() * 0.48) * TURN) / BOLTS;
    const length =
      TRUNK.min + ((TRUNK.max - TRUNK.min) * (((i * 7) % 11) + random())) / 11;
    function arc([x, y]: Point, direction: number, span: number, fork = false) {
      const { steps, jitter } = fork ? FORK : TRUNK;
      const points: Point[] = [[x, y]];
      const drift = (random() - 0.5) * span * 0.32;
      const cos = Math.cos(direction),
        sin = Math.sin(direction);
      let previousBand = -1;
      for (let step = 1; step <= steps; step++) {
        const t = step / steps;
        const forward = (t + ((random() - 0.5) * 0.85) / steps) * span;
        const side =
          (random() * 2 - 1) * span * jitter + Math.sin(t * Math.PI) * drift;
        const point: Point = [
          Math.round(x + forward * cos - side * sin),
          Math.round(y + forward * sin + side * cos),
        ];
        const band = Math.min(
          TAPER.length - 1,
          Math.floor(((step - 1) * TAPER.length) / steps) + (fork ? 1 : 0),
        );
        if (band !== previousBand) bank[band] += `M${points[step - 1]}`;
        bank[band] += `L${point}`;
        previousBand = band;
        points.push(point);
      }
      return points;
    }
    const main = arc([0, 0], angle, length);
    const branches =
      FORK.min + Math.floor(random() * (FORK.max - FORK.min + 1));
    for (let j = 0; j < branches; j++) {
      const start = Math.floor(
        TRUNK.steps * (0.22 + (0.52 * (j + random())) / branches),
      );
      const turn = (j % 2 ? 1 : -1) * (0.43 + random() * 0.75);
      arc(
        main[start],
        angle + turn,
        length * FORK.length * (0.56 + random() * 0.58),
        true,
      );
    }
  }
  return paths;
}
const frames = Array.from({ length: SETS }, (_, i) => boltSet(i));
const random = randomSequence(SEED);
const sparks = Array.from({ length: SPARKS.count }, (_, i) => {
  const angle = (TURN * i) / SPARKS.count;
  const distance = SPARKS.distance * (0.45 + random() * 0.55);
  return {
    r: (SPARKS.radius * (0.4 + 0.6 * random())).toFixed(2),
    style: {
      "--dx": Math.round(distance * Math.cos(angle)) + "px",
      "--dy": Math.round(distance * Math.sin(angle)) + "px",
      animationDuration:
        (SPARKS.seconds * (0.7 + random() * 0.6)).toFixed(2) + "s",
      animationDelay: (-random() * SPARKS.seconds).toFixed(2) + "s",
    } as CSSProperties,
  };
});

// Seek the same CSS keyframes used by the preview without starting a timer.
export function zapProgress(node: Element, progress: number) {
  const zap = node.querySelector(".chidori-zap")!.getAnimations()[0];
  if (zap) zap.currentTime = Math.max(0, Math.min(1, progress)) * ZAP_MS;
}

type ChidoriProps = {
  scrub?: boolean;
  size?: number | string;
  intensity?: number;
  paused?: boolean;
  /** Increment to trigger a single zap. */
  zap?: number;
};

export default function Chidori({
  size = "100%",
  intensity = 1,
  paused = false,
  zap = 0,
  scrub = false,
}: ChidoriProps) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const tick = useRef(0);
  useEffect(() => {
    const node = svg.current!;
    const paths = node.querySelectorAll("defs path");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    function draw(bank: number, frame: number) {
      frames[frame][bank].forEach((d, i) =>
        paths[bank * TAPER.length + i].setAttribute("d", d),
      );
    }
    function update() {
      window.clearInterval(timer);
      const playing =
        visible && !document.hidden && !paused && !reduced.matches;
      node.dataset.playing = String(playing);
      if (reduced.matches) {
        tick.current = 0;
        frames[0].forEach((_, i) => draw(i, 0));
      }
      if (!playing) return;
      // One interleaved third per tick. A given bolt changes at 8/3 Hz.
      timer = window.setInterval(() => {
        draw(
          tick.current % BANKS,
          (Math.floor(tick.current / BANKS) + 1) % SETS,
        );
        tick.current++;
      }, 1000 / FPS);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
    };
  }, [paused]);

  const pathId = (bank: number, band: number) => `${id}-${bank}-${band}`;
  return (
    <svg
      ref={svg}
      aria-hidden="true"
      className="chidori-effect"
      viewBox={`-${VIEW_RADIUS} -${VIEW_RADIUS} ${VIEW_RADIUS * 2} ${VIEW_RADIUS * 2}`}
      style={
        {
          width: size,
          height: "auto",
          "--pulse-min": PULSE.min,
          "--pulse-max": PULSE.max,
          "--pulse-time": PULSE.seconds + "s",
          "--zap-scale": ZAP_SCALE,
          "--zap-time": ZAP_MS + "ms",
        } as CSSProperties
      }
    >
      <defs>
        <radialGradient id={id + "-halo"}>
          <stop stopColor={BLUE} />
          <stop offset="24%" stopColor={BLUE} stopOpacity=".82" />
          <stop offset="55%" stopColor={BLUE} stopOpacity=".24" />
          <stop offset="100%" stopColor={BLUE} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "-core"}>
          <stop offset="62%" stopColor={WHITE} />
          <stop offset="100%" stopColor={ICE} />
        </radialGradient>
        {frames[0].map((bank, b) =>
          bank.map((d, i) => (
            <path key={pathId(b, i)} id={pathId(b, i)} d={d} />
          )),
        )}
      </defs>
      <circle r={HALO_RADIUS} fill={`url(#${id}-halo)`} opacity={intensity} />
      <g
        key={zap}
        className={scrub || zap ? "chidori-zap" : undefined}
        style={
          scrub
            ? { animationPlayState: "paused", animationFillMode: "both" }
            : undefined
        }
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {STROKES.map(({ color, width, opacity }, layer) => (
          <g key={layer} stroke={color} opacity={opacity * intensity}>
            {frames[0].map((bank, b) =>
              bank.map((_, i) => (
                <use
                  key={pathId(b, i)}
                  href={"#" + pathId(b, i)}
                  strokeWidth={width * TAPER[i]}
                />
              )),
            )}
          </g>
        ))}
      </g>
      <g className="chidori-sparks" fill={ICE} opacity={intensity}>
        {sparks.map(({ r, style }, i) => (
          <circle key={i} r={r} style={style} />
        ))}
      </g>
      <circle
        className="chidori-core"
        r={CORE_RADIUS}
        fill={`url(#${id}-core)`}
      />
    </svg>
  );
}
