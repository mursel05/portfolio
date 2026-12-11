"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { GLYPHS } from "@/components/layout/MotionHooks";

gsap.registerPlugin(ScrambleTextPlugin);

const HOLD = 3.2;
const SCRAMBLE = 1.2;
const FIRST_HOLD = 1.6;

type Props = HTMLAttributes<HTMLParagraphElement> & {
  lines: readonly string[];
};

export default function HeroTagline({ lines, className = "", ...rest }: Props) {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || lines.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline({ paused: true, repeat: -1 });
    lines.forEach((_, i) => {
      tl.to(
        el,
        {
          duration: SCRAMBLE,
          ease: "none",
          scrambleText: { text: lines[(i + 1) % lines.length], chars: GLYPHS, speed: 0.6, revealDelay: 0.25 },
        },
        `+=${HOLD}`,
      );
    });

    let started = false;
    let primed = false;
    let inView = true;
    const sync = () => {
      if (!started || !inView) {
        tl.pause();
        return;
      }
      if (!primed) {
        primed = true;
        tl.play(HOLD - FIRST_HOLD);
        return;
      }
      tl.play();
    };
    const start = () => {
      started = true;
      sync();
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(el);

    const waitForIntro = document.documentElement.dataset.intro === "running";
    if (waitForIntro) window.addEventListener("intro:done", start, { once: true });
    else start();

    return () => {
      window.removeEventListener("intro:done", start);
      observer.disconnect();
      tl.kill();
      el.textContent = lines[0];
    };
  }, [lines]);

  return (
    <p lang="en" data-tagline className={className} {...rest}>
      <span className="relative grid overflow-hidden">
        {lines.map((line) => (
          <span
            key={line}
            aria-hidden
            data-text={line}
            className="invisible [grid-area:1/1] before:content-[attr(data-text)]"
          />
        ))}
        <span ref={textRef} data-tagline-text className="absolute inset-x-0 top-0 [overflow-wrap:anywhere]">
          {lines[0]}
        </span>
      </span>
    </p>
  );
}
