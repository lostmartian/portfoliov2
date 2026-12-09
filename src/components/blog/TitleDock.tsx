"use client";

// Desktop only. As you scroll into a post, its big centered title travels to the left column
// and settles on top of "On this page", where it stays pinned. Scrolling back up plays it in
// reverse.
//
// How it moves: while in flight, the title is drawn as real text in a fixed layer on top of the
// page. Every frame its box glides from the heading's place to the docked place, narrowing from
// the heading's width to the column's and shrinking from the heading's size to the docked size,
// and the text reflows inside it like a window being resized. Lines ease from centered to
// left-aligned on the way. When a word wraps to another line it doesn't jump: it glides to its
// new spot on a short spring. At either end the layer is exactly the real heading or the real
// docked title, so the swap between them can't be seen. Only one copy is ever visible.
// The space above "On this page" opens in step with the title's arrival, pushing the list down.
//
// Progress follows the scroll position, so it moves at the reader's pace. Reduced motion: the
// title simply swaps halfway.

import { useEffect, useRef } from "react";
import { Words } from "@/components/blog/Words";

/** Pixels of scrolling the move takes; it finishes as the left column pins. */
const SPREAD = 340;
/** Spring stiffness for a word gliding to a new line (critically damped, settles in ~0.2s). */
const OMEGA = 24;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** One step of a critically damped spring, solved exactly, so it is stable at any frame time. */
const settle = (x: number, v: number, dt: number) => {
  const decay = Math.exp(-OMEGA * dt);
  const c = v + OMEGA * x;
  return [(x + c * dt) * decay, (v - OMEGA * c * dt) * decay];
};

type Glide = { x: number; y: number; vx: number; vy: number; px: number; py: number };

export function TitleDock({ title, titleId }: { title: string; titleId: string }) {
  const dock = useRef<HTMLParagraphElement>(null);
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h1 = document.getElementById(titleId);
    const target = dock.current;
    const room = slot.current;
    const aside = target?.closest("aside");
    if (!h1 || !target || !room || !aside) return;
    const texts = [...h1.querySelectorAll<HTMLElement>("[data-w]")].map((w) => w.textContent ?? "");
    if (!texts.length) return;

    // the flying title lives in a fixed layer on <body>, away from any transformed ancestor
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    Object.assign(layer.style, {
      position: "fixed",
      inset: "0",
      pointerEvents: "none",
      zIndex: "40",
      visibility: "hidden",
      contain: "strict",
    });
    const box = document.createElement("div");
    box.className = "font-display";
    Object.assign(box.style, { position: "absolute", left: "0", top: "0", textAlign: "left", willChange: "transform" });
    box.style.setProperty("text-wrap", "balance");
    const spans = texts.map((t, i) => {
      if (i) box.append(" ");
      const s = document.createElement("span");
      s.textContent = t;
      s.style.display = "inline-block";
      box.append(s);
      return s;
    });
    layer.append(box);
    document.body.append(layer);

    const desktop = matchMedia("(min-width: 1024px)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const glide: Glide[] = spans.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, px: NaN, py: NaN }));
    let start = 0;
    let end = 1;
    let big = 1;
    let small = 1;
    let lhBig = 1;
    let lhSmall = 1;
    let roomHeight = 0; // the docked title's full height, opened up as it arrives
    let raf = 0;
    let last = 0;
    let mode = "";

    const open = (e: number) => {
      room.style.height = `${roomHeight * e}px`;
    };

    const show = (next: "top" | "flight" | "docked" | "off") => {
      if (next === "top" || next === "off") open(0);
      if (next === "docked") open(1);
      if (next === mode) return;
      mode = next;
      h1.style.visibility = next === "top" || next === "off" ? "" : "hidden";
      target.style.visibility = next === "docked" ? "visible" : "hidden";
      layer.style.visibility = next === "flight" ? "visible" : "hidden";
    };

    const reset = () => {
      for (const g of glide) Object.assign(g, { x: 0, y: 0, vx: 0, vy: 0, px: NaN, py: NaN });
      last = 0;
    };

    const measure = () => {
      const a = getComputedStyle(h1);
      const z = getComputedStyle(target);
      big = parseFloat(a.fontSize);
      small = parseFloat(z.fontSize);
      lhBig = parseFloat(a.lineHeight);
      lhSmall = parseFloat(z.lineHeight);
      layer.style.color = a.color;
      roomHeight = target.offsetHeight + parseFloat(z.marginBottom);
      // the move ends exactly when the left column pins (its sticky top is 48px)
      end = Math.max(1, aside.getBoundingClientRect().top + scrollY - 48);
      start = Math.max(0, end - SPREAD);
      if (end - start < 120) start = Math.max(0, end - 120);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!desktop.matches) {
        reset();
        return show("off");
      }
      let p = clamp((scrollY - start) / (end - start));
      if (reduce.matches) p = p < 0.5 ? 0 : 1;
      const still = glide.every((g) => Math.abs(g.x) < 0.25 && Math.abs(g.y) < 0.25 && Math.abs(g.vx) < 4 && Math.abs(g.vy) < 4);
      if ((p <= 0 || p >= 1) && still) {
        reset();
        return show(p <= 0 ? "top" : "docked");
      }

      // staged so the title never sweeps across the article: it shrinks and narrows first, moves
      // left a little later, and drops into the column last
      const e = ease(p);
      const eSize = ease(clamp(p / 0.7));
      const eX = ease(clamp(p / 0.85));
      // "On this page" slides down to make room as the title comes in, never before
      open(e);
      const a = h1.getBoundingClientRect();
      const z = target.getBoundingClientRect();
      const width = lerp(a.width, z.width, eSize);
      const size = lerp(big, small, eSize);
      const lh = lerp(lhBig, lhSmall, eSize);
      box.style.width = `${width}px`;
      box.style.fontSize = `${size}px`;
      box.style.lineHeight = `${lh}px`;
      box.style.transform = `translate3d(${lerp(a.left, z.left, eX)}px, ${lerp(a.top, z.top, e)}px, 0)`;

      // where the text lays itself out at this width, then each line eased from centered to left
      const pos = spans.map((s) => [s.offsetLeft, s.offsetTop, s.offsetWidth]);
      const lines = new Map<number, [number, number]>();
      for (const [l, t, w] of pos) {
        const k = Math.round(t);
        const line = lines.get(k);
        lines.set(k, line ? [Math.min(line[0], l), Math.max(line[1], l + w)] : [l, l + w]);
      }
      let moving = false;
      for (let i = 0; i < spans.length; i++) {
        const [l, t] = pos[i];
        const [L, R] = lines.get(Math.round(t))!;
        const shift = ((width - (R - L)) / 2 - L) * (1 - eSize);
        const nx = l + shift;
        const ny = t;
        const g = glide[i];
        // a sudden change in place (a word wrapping to another line, or its line re-centering)
        // is absorbed and then sprung away, so the word glides instead of jumping
        if (!Number.isNaN(g.px)) {
          const dx = nx - g.px;
          const dy = ny - g.py;
          if (Math.abs(dx) > size * 0.4 || Math.abs(dy) > lh * 0.4) {
            g.x -= dx;
            g.y -= dy;
          }
        }
        g.px = nx;
        g.py = ny;
        [g.x, g.vx] = settle(g.x, g.vx, dt);
        [g.y, g.vy] = settle(g.y, g.vy, dt);
        if (Math.abs(g.x) > 0.25 || Math.abs(g.y) > 0.25) moving = true;
        spans[i].style.transform = `translate3d(${shift + g.x}px, ${g.y}px, 0)`;
      }
      show("flight");
      // keep animating while a word is still gliding, even if the page has stopped scrolling
      if (moving || p <= 0 || p >= 1) raf = requestAnimationFrame(frame);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const refresh = () => {
      measure();
      reset();
      mode = "";
      schedule();
    };

    // the theme switch changes the title colour
    const themed = new MutationObserver(refresh);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });

    refresh();
    document.fonts?.ready.then(refresh);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", refresh);
    desktop.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(raf);
      themed.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", refresh);
      desktop.removeEventListener("change", refresh);
      layer.remove();
      h1.style.visibility = "";
    };
  }, [titleId]);

  // the slot starts closed, so no space is held for the title until it actually arrives
  return (
    <div ref={slot} style={{ height: 0 }}>
      <p
        ref={dock}
        aria-hidden
        style={{ visibility: "hidden" }}
        className="mb-8 font-display text-[1.4rem] leading-[1.15] [text-wrap:balance]"
      >
        <Words text={title} />
      </p>
    </div>
  );
}
