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
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const split = SplitText.create(el, {
      type: "lines,chars",
      linesClass: "letter-rise-line",
      charsClass: "letter-rise-char",
      aria: "auto",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.chars, {
          yPercent: 110,
          opacity: 0,
          duration,
          delay,
          ease: "expo.out",
          stagger,
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            toggleActions: replay
              ? "play none none reset"
              : "play none none none",
          },
        }),
    });

    return () => split.revert();
  }, [children, stagger, duration, delay, replay]);

  return (
    // key: a text change remounts the element, so React never reconciles DOM that SplitText rewrote.
    <Tag key={children} ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
