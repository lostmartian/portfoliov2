"use client";

// Desktop only, the mirror of the title's move. The line under the title ("Fintech · 6 min
// read") slides to the top of the right-hand rail as you scroll in, while the title slides to
// the left. The rail opens room for it only as it arrives. Scrolling back up plays it in reverse.
//
// It lands in the byline under the author's name, below the date.
//
// The line keeps its size, so it simply travels: a copy in a fixed layer glides from the line's
// place under the title to its docked place, moving right first and then down so it never
// crosses the article. At either end the real line (top) or the real docked line (bottom) shows,
// laid out exactly where the copy lands. Same scroll range as the title, so both move together.

import { useEffect, useRef, type ReactNode } from "react";

const SPREAD = 340;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function MetaDock({ sourceId, children }: { sourceId: string; children: ReactNode }) {
  const dock = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const source = document.getElementById(sourceId);
    const target = dock.current;
    const room = slot.current;
    const aside = target?.closest("aside");
    if (!source || !target || !room || !aside) return;
    const line = target.firstElementChild as HTMLElement | null;
    if (!line) return;

    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "40", visibility: "hidden", contain: "strict" });
    const copy = source.cloneNode(true) as HTMLElement;
    copy.removeAttribute("id");
    Object.assign(copy.style, { position: "absolute", left: "0", top: "0", margin: "0", width: "max-content", willChange: "transform" });
    layer.append(copy);
    document.body.append(layer);

    const desktop = matchMedia("(min-width: 1024px)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let start = 0;
    let end = 1;
    let roomHeight = 0;
    let raf = 0;
    let mode = "";

    const show = (next: "top" | "flight" | "docked" | "off", e: number) => {
      room.style.height = `${roomHeight * e}px`;
      if (next === mode) return;
      mode = next;
      source.style.visibility = next === "top" || next === "off" ? "" : "hidden";
      target.style.visibility = next === "docked" ? "visible" : "hidden";
      layer.style.visibility = next === "flight" ? "visible" : "hidden";
    };

    const measure = () => {
      roomHeight = target.offsetHeight;
      end = Math.max(1, aside.getBoundingClientRect().top + scrollY - 48);
      start = Math.max(0, end - SPREAD);
      if (end - start < 120) start = Math.max(0, end - 120);
    };

    const frame = () => {
      raf = 0;
      if (!desktop.matches) return show("off", 0);
      let p = clamp((scrollY - start) / (end - start));
      if (reduce.matches) p = p < 0.5 ? 0 : 1;
      if (p <= 0) return show("top", 0);
      if (p >= 1) return show("docked", 1);
      const e = ease(p);
      const eX = ease(clamp(p / 0.8));
      show("flight", e);
      const a = source.getBoundingClientRect();
      const z = line.getBoundingClientRect();
      // land on the docked line's text, below any padding it has
      const top = z.top + parseFloat(getComputedStyle(line).paddingTop);
      copy.style.transform = `translate3d(${lerp(a.left, z.left, eX)}px, ${lerp(a.top, top, e)}px, 0)`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const refresh = () => {
      measure();
      mode = "";
      schedule();
    };

    refresh();
    document.fonts?.ready.then(refresh);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", refresh);
    desktop.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", refresh);
      desktop.removeEventListener("change", refresh);
      layer.remove();
      source.style.visibility = "";
    };
  }, [sourceId]);

  // the slot starts closed, so the rail holds no space for the line until it arrives
  return (
    <div ref={slot} style={{ height: 0 }}>
      <div ref={dock} aria-hidden style={{ visibility: "hidden" }}>
        {children}
      </div>
    </div>
  );
}
