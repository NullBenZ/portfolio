"use client";

import { useCallback, useRef, useState } from "react";
import type gsap from "gsap";
import Fist from "./Fist";

const LOOP_PAUSE = 0.55;

export default function Preview() {
  const player = useRef<gsap.core.Timeline | null>(null);
  const speed = useRef(1);
  const [light, setLight] = useState(false);
  const [playing, setPlaying] = useState(false);
  const play = useCallback((timeline: gsap.core.Timeline | null) => {
    player.current = timeline;
    setPlaying(Boolean(timeline));
    timeline
      ?.repeat(-1)
      .repeatDelay(LOOP_PAUSE)
      .timeScale(speed.current)
      .play();
  }, []);
  return (
    <main
      className="grid min-h-svh grid-rows-[1fr_auto] bg-bg text-text"
      style={{ colorScheme: light ? "light" : "dark" }}
    >
      <div className="grid">
        <Fist onTimeline={play} />
      </div>
      <div className="flex flex-wrap justify-center items-center gap-6 p-8">
        <button
          type="button"
          disabled={!playing}
          onClick={() => player.current?.restart()}
          className="cursor-pointer bg-accent px-5 py-2 font-bold text-[var(--ink)] disabled:opacity-50"
        >
          Replay
        </button>
        <label className="flex items-center gap-3">
          Speed
          <input
            type="range"
            min="0.25"
            max="2"
            step="0.25"
            defaultValue="1"
            disabled={!playing}
            className="accent-accent w-auto! m-0! p-0! border-0! bg-transparent!"
            onChange={(event) => {
              speed.current = event.target.valueAsNumber;
              player.current?.timeScale(speed.current);
            }}
          />
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={light}
            className="accent-accent w-auto! m-0! p-0! border-0! bg-transparent!"
            onChange={(event) => setLight(event.target.checked)}
          />
          Show on light background
        </label>
      </div>
    </main>
  );
}
