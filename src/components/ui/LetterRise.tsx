"use client";

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { inkMetrics } from "@/lib/textMetrics";

gsap.registerPlugin(ScrollTrigger, SplitText);

type Props = HTMLAttributes<HTMLElement> & {
  /** Plain text only: the element is split into per-letter spans. */
  children: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  href?: string;
  /** Seconds between letters. */
  stagger?: number;
  /** Seconds per letter. */
  duration?: number;
  delay?: number;
  /** Replay every time the element scrolls back into view (Velorn-style). */
  replay?: boolean;
};

/**
 * Letters rise from below a per-line mask and fade in, one after another.
 * Tuned to the velorn.framer.website footer: ~110% offset, ~50ms stagger, expo-style ease-out.
 * Screen readers get the whole text (SplitText `aria: "auto"`); reduced motion shows it statically.
 */
export default function LetterRise({
  children,
  as: Tag = "span",
  className = "",
  stagger = 0.05,
  duration = 0.9,
  delay = 0,
  replay = true,
  ...rest
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const split = SplitText.create(el, {
      type: "lines,chars",
      linesClass: "letter-rise-line",
      charsClass: "letter-rise-char",
      aria: "none",
      autoSplit: true,
      onSplit: (self) => {
        // Headings here often use a line-height far below the font size (e.g. 5rem on a 15vw font),
        // so the line box is shorter than the glyphs. Size the mask from the font's content area
        // (~1.25em, centred on the line box) instead, so nothing is clipped at rest,
        // and start each letter a full content-height below.
        const cs = getComputedStyle(el);
        const fs = parseFloat(cs.fontSize);
        const lh = cs.lineHeight === "normal" ? fs * 1.2 : parseFloat(cs.lineHeight);
        const below = Math.max(0, (fs * 1.25 - lh) / 2);
        for (const line of self.lines as HTMLElement[]) {
          // Deep descenders (a cedilla, a Q tail) can reach past that estimate: extend the mask to the real ink.
          const ink = inkMetrics(line, line.textContent ?? "");
          const lineBelow = Math.max(below, ink ? Math.ceil(ink.inkBelowBox) + 2 : 0);
          line.style.clipPath = `inset(-${fs}px -${0.3 * fs}px -${lineBelow}px -${0.3 * fs}px)`;
        }

        // Inside an element the build intro hasn't revealed yet: hold, then land in place when its
        // box is drawn (the intro types those letters instead of rising them).
        const host = el.closest<HTMLElement>("[data-build]");
        const waiting =
          !!host &&
          document.documentElement.dataset.intro === "running" &&
          !host.dataset.revealed;

        const tween = gsap.from(self.chars, {
          paused: waiting,
          y: lh * 0.5 + below + fs * 0.6,
          opacity: 0,
          duration,
          delay,
          ease: "expo.out",
          stagger,
          scrollTrigger: waiting
            ? undefined
            : {
                trigger: el,
                start: "top 92%",
                toggleActions: replay
                  ? "play none none reset"
                  : "play none none none",
              },
        });
        if (waiting) host.addEventListener("build:reveal", () => tween.progress(1), { once: true });
        return tween;
      },
    });

    return () => split.revert();
  }, [children, stagger, duration, delay, replay]);

  return (
    // key: a text change remounts the element, so React never reconciles DOM that SplitText rewrote.
    <Tag key={children} className={className} {...rest}>
      <span className="sr-only">{children}</span>
      <span ref={ref} aria-hidden>
        {children}
      </span>
    </Tag>
  );
}
