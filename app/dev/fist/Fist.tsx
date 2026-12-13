"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { animatePunch, Punch } from "../../punch";

gsap.registerPlugin(useGSAP);

export default function Fist({
  onTimeline,
}: {
  onTimeline: (timeline: gsap.core.Timeline | null) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        {
          desktop: "(min-width: 768px)",
          mobile: "(max-width: 767.99px)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        ({ conditions }) => {
          if (conditions!.reduced) return;
          const root =
            stage.current!.querySelector<HTMLElement>(".punch-slider")!;
          const timeline = gsap.timeline({ paused: true });
          animatePunch(timeline, root, conditions!.mobile);
          onTimeline(timeline);
          const observer = new ResizeObserver(() =>
            timeline.invalidate().restart(),
          );
          observer.observe(stage.current!);
          return () => {
            observer.disconnect();
            onTimeline(null);
          };
        },
      );
      return () => media.revert();
    },
    { scope: stage },
  );
  return (
    <div className="relative size-full overflow-hidden punch-enabled" ref={stage}>
      <Punch />
    </div>
  );
}
