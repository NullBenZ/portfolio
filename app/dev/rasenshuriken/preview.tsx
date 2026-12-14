"use client";

import { useState } from "react";
import Rasenshuriken from "../../Rasenshuriken";

const SIZE = { min: 35, max: 100, initial: 78 };
const INTENSITY = { min: 10, max: 100, initial: 100 };
const DARK = "#0B080A";
const LIGHT = "#F1E9EB";
const slider =
  "m-0! p-0! border-0! bg-transparent! accent-accent cursor-pointer";
const button =
  "h-11 px-4 border border-current rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-default";

export default function Preview() {
  const [size, setSize] = useState(SIZE.initial);
  const [intensity, setIntensity] = useState(INTENSITY.initial);
  const [light, setLight] = useState(false);
  const [paused, setPaused] = useState(false);
  const [blown, setBlown] = useState(false);
  return (
    <main
      className="grid min-h-svh grid-rows-[1fr_auto]"
      style={{
        background: light ? LIGHT : DARK,
        color: light ? DARK : LIGHT,
        colorScheme: light ? "light" : "dark",
      }}
    >
      <div className="grid place-items-center overflow-clip min-h-64 [container-type:size]">
        <Rasenshuriken
          size={`${size}cqmin`}
          intensity={intensity / 100}
          paused={paused}
          light={light}
          blown={blown}
        />
      </div>
      <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-5 px-5 pb-8 pt-4">
        <div className="grid grid-cols-2 gap-6 w-full max-w-sm">
          <label className="grid gap-2 text-inherit!">
            <span className="flex justify-between">
              Size <output>{size}%</output>
            </span>
            <input
              type="range"
              className={slider}
              min={SIZE.min}
              max={SIZE.max}
              value={size}
              onChange={(e) => setSize(e.target.valueAsNumber)}
            />
          </label>
          <label className="grid gap-2 text-inherit!">
            <span className="flex justify-between">
              Intensity <output>{intensity}%</output>
            </span>
            <input
              type="range"
              className={slider}
              min={INTENSITY.min}
              max={INTENSITY.max}
              value={intensity}
              onChange={(e) => setIntensity(e.target.valueAsNumber)}
            />
          </label>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-3">
          <button
            className={button}
            aria-pressed={light}
            onClick={() => setLight(!light)}
          >
            Light background
          </button>
          <button
            className={button + " motion-reduce:hidden"}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            className={
              button +
              " motion-reduce:hidden bg-accent border-transparent font-bold text-[var(--ink)]"
            }
            disabled={paused && !blown}
            onClick={() => {
              setBlown(!blown);
              setPaused(false);
            }}
          >
            {blown ? "Reset" : "Blow away"}
          </button>
          <span className="motion-safe:hidden">Reduced motion</span>
        </div>
      </div>
    </main>
  );
}
