"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const INTERACTIVE =
  "a, button, input, textarea, select, label, [role='button'], summary";

type State = "default" | "link" | "text";

/** Whole-cursor rotation per state: tilted at rest, upright on links and over text. */
const ROTATE: Record<State, number> = { default: 45, link: 0, text: 0 };

/*
 * The cursor is drawn as SVG rather than the "</>" glyph so it looks the same on every OS (the system monospace
 * font differs). Each part is a fixed shape that only moves, rotates, scales and fades: over text the slash swings
 * upright into a tall caret while the chevrons step outward, shrink and dim, so the caret leads ("‹ | ›") and the
 * text state can't be mistaken for the upright link "</>".
 * Geometry (viewBox 30×20, centre 15,10): chevron tips at x=2.4 and x=27.6; the bar is drawn as the full
 * tip-to-tip shaft and shrunk/tilted into the slash or the caret.
 */
const TIP_L = 2.4;
const TIP_R = 27.6;
const SHAFT = TIP_R - TIP_L;
const SLASH = { angle: -67.8, length: 14.26 }; // the "/" of a bold monospace glyph at this size
const CARET = { angle: -90, length: 24 }; // upright, clearly taller than the chevrons
const CHEVRON_TEXT = { shift: 2.3, scale: 0.7, opacity: 0.5 }; // chevrons over text: outward, smaller, dimmer
const CHEVRON_ORIGIN = { left: "5.5 10", right: "24.5 10" }; // each chevron's own centre

function hasOwnText(el: Element) {
  for (const n of el.childNodes) if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) return true;
  return false;
}

function stateOf(target: EventTarget | null): State {
  if (!(target instanceof Element)) return "default";
  if (target.closest(INTERACTIVE)) return "link";
  return hasOwnText(target) ? "text" : "default";
}

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<SVGLineElement>(null);
  const leftRef = useRef<SVGPathElement>(null);
  const rightRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const el = cursorRef.current!;
    const bar = barRef.current!;
    const left = leftRef.current!;
    const right = rightRef.current!;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");
    const morph = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.3;

    gsap.set(el, {
      xPercent: -50,
      yPercent: -50,
      rotate: ROTATE.default,
      opacity: 0,
    });
    gsap.set(bar, { rotation: SLASH.angle, scaleX: SLASH.length / SHAFT, svgOrigin: "15 10" });
    gsap.set(left, { svgOrigin: CHEVRON_ORIGIN.left });
    gsap.set(right, { svgOrigin: CHEVRON_ORIGIN.right });

    // Position goes straight to the CSS `translate` property on every move: no easing, so the cursor
    // stays glued to the pointer. (rotate/scale stay on GSAP's `transform`, which composes on top.)
    const place = (x: number, y: number) => {
      el.style.translate = `${x}px ${y}px`;
    };

    let visible = false;
    let state: State = "default";

    const onMove = (e: PointerEvent) => {
      place(e.clientX, e.clientY);
      if (!visible) {
        gsap.to(el, { opacity: 1, duration: 0.2 });
        visible = true;
      }
    };

    const onOver = (e: PointerEvent) => {
      const next = stateOf(e.target);
      if (next === state) return;
      const wasText = state === "text";
      state = next;
      el.dataset.cursorState = next;
      gsap.to(el, {
        rotate: ROTATE[next],
        duration: morph,
        ease: "power3.out",
        overwrite: "auto",
      });
      const isText = next === "text";
      if (wasText !== isText) {
        const tween = { duration: morph, ease: "power3.out", overwrite: "auto" } as const;
        gsap.to(bar, {
          rotation: isText ? CARET.angle : SLASH.angle,
          scaleX: (isText ? CARET.length : SLASH.length) / SHAFT,
          svgOrigin: "15 10",
          ...tween,
        });
        const chevron = (side: -1 | 1) => ({
          x: isText ? side * CHEVRON_TEXT.shift : 0,
          scale: isText ? CHEVRON_TEXT.scale : 1,
          opacity: isText ? CHEVRON_TEXT.opacity : 1,
          svgOrigin: side < 0 ? CHEVRON_ORIGIN.left : CHEVRON_ORIGIN.right,
          ...tween,
        });
        gsap.to(left, chevron(-1));
        gsap.to(right, chevron(1));
      }
    };

    const onDown = () =>
      gsap.to(el, { scale: 0.8, duration: 0.15, overwrite: "auto" });
    const onUp = () =>
      gsap.to(el, { scale: 1, duration: 0.2, overwrite: "auto" });

    const onLeave = () => {
      visible = false;
      gsap.to(el, { opacity: 0, duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    root.addEventListener("pointerleave", onLeave);

    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden
      data-cursor-state="default"
      className="pointer-events-none fixed left-0 top-0 z-10000 hidden select-none text-white opacity-0 mix-blend-difference [@media(hover:hover)_and_(pointer:fine)]:block">
      <svg width="30" height="20" viewBox="0 0 30 20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="butt" strokeLinejoin="miter" className="block overflow-visible">
        <path ref={leftRef} d={`M8.6 5.7 L${TIP_L} 10 L8.6 14.3`} />
        <path ref={rightRef} d={`M21.4 5.7 L${TIP_R} 10 L21.4 14.3`} />
        <line ref={barRef} x1={TIP_L} y1="10" x2={TIP_R} y2="10" />
      </svg>
    </div>
  );
}
