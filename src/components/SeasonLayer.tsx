"use client";

// What the winter season adds over the whole site (lib/season.ts sets data-season on <html>):
// a light snowfall behind the page's content (never over text or pictures), and a string of
// small lights along the very top of the page. Both are drawn
// once and moved by CSS alone (.snow and .lights in globals.css), so nothing runs in JavaScript
// while they play. Neither takes clicks. The snow thins out on phones and is hidden for people
// who ask for reduced motion; the lights then stay on without twinkling.

import { useSyncExternalStore, type CSSProperties } from "react";

const never = () => () => {};
const inSeason = () => document.documentElement.hasAttribute("data-season");

// A fixed seed, so the same flakes fall on every page and every visit.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = seeded(1225);
const between = (min: number, max: number) => min + rand() * (max - min);

const flakes = Array.from({ length: 30 }, (_, i) => {
  const star = i % 5 === 2;
  const fall = between(16, 32);
  return {
    star,
    style: {
      "--fl-left": `${between(0, 100).toFixed(1)}%`,
      "--fl-size": `${(star ? between(11, 17) : between(3, 6.5)).toFixed(1)}px`,
      "--fl-fall": `${fall.toFixed(1)}s`,
      // a negative delay starts each flake part-way down, so the sky is never empty
      "--fl-delay": `${(-rand() * fall).toFixed(1)}s`,
      "--fl-drift": `${between(-60, 60).toFixed(0)}px`,
      "--fl-sway": `${between(8, 22).toFixed(0)}px`,
      "--fl-swing": `${between(3, 6.5).toFixed(1)}s`,
      "--fl-alpha": (star ? between(0.5, 0.8) : between(0.55, 0.95)).toFixed(2),
    } as CSSProperties,
  };
});

const arm = "M12 2.5v19M12 6 9.6 4M12 6l2.4-2M12 18l-2.4 2M12 18l2.4 2";

// The lights: one bulb per 68px, in the site's pastel colours, each on its own twinkle.
const bulbColours = ["#ff8f7a", "#f7c948", "#5fcf8e", "#7d9bff", "#b79cff", "#ff8fbd"];
const bulbs = Array.from({ length: 44 }, (_, i) => ({
  "--bulb": bulbColours[i % bulbColours.length],
  "--tw": `${(-rand() * 3).toFixed(2)}s`,
})) as CSSProperties[];

export function SeasonLayer() {
  const on = useSyncExternalStore(never, inSeason, () => false);
  if (!on) return null;
  return (
    <>
      <div aria-hidden className="lights">
        {bulbs.map((style, i) => (
          <svg key={i} viewBox="0 0 68 24" style={style}>
            <path d="M0 1Q34 13 68 1" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <rect x="31.800" y="6.600" width="4.400" height="3.600" rx="1" fill="currentColor" />
            <ellipse cx="34" cy="14.600" rx="3.800" ry="4.800" />
          </svg>
        ))}
      </div>
      <div aria-hidden className="snow">
        {flakes.map((f, i) => (
          <i key={i} style={f.style}>
            {f.star ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <path d={arm} />
                <path d={arm} transform="rotate(60 12 12)" />
                <path d={arm} transform="rotate(120 12 12)" />
              </svg>
            ) : (
              <b />
            )}
          </i>
        ))}
      </div>
    </>
  );
}
