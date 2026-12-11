"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { GLYPHS } from "@/components/layout/MotionHooks";

gsap.registerPlugin(ScrambleTextPlugin);

const HOLD = 3.2;
const SCRAMBLE = 1.2;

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
    let inView = true;
    const sync = () => {
      if (started && inView) tl.play();
      else tl.pause();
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
    <p lang="en" data-tagline className={`whitespace-nowrap ${className}`} {...rest}>
      <span aria-hidden className="text-white/40">
        {"// "}
      </span>
      <span ref={textRef} data-tagline-text>
        {lines[0]}
      </span>
    </p>
  );
}
