"use client";
import { Sun, Moon } from "lucide-react";

function toggle() {
  const root = document.documentElement;
  const theme =
    getComputedStyle(root).colorScheme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // The selection still applies when storage is blocked.
  }
}

export default function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Toggle light and dark mode"
      onClick={toggle}
      className="grid size-11 cursor-pointer place-items-center"
    >
      <Sun size={21} />
      <Moon size={21} />
    </button>
  );
}
