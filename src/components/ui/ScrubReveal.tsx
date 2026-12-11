"use client";

import { useLayoutEffect, useRef, type ElementType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

type Props = {
  children: string;
  as?: ElementType;
  className?: string;
  from?: string;
  to?: string;
  play?: boolean;
};

export default function ScrubReveal({
  children,
  as: Tag = "p",
  className = "",
  from = "#CFCCC8",
  to = "#0A0A0A",
  play = false,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const split = SplitText.create(el, {
      type: "words",
      aria: "none",
      autoSplit: true,
      onSplit: (self) =>
        gsap.fromTo(
          self.words,
          { color: from, yPercent: 18, filter: "blur(3px)" },
          {
            color: to,
            yPercent: 0,
            filter: "blur(0px)",
            stagger: play ? 0.035 : 0.08,
            duration: play ? 0.6 : 0.5,
            delay: play ? 0.2 : 0,
            ease: play ? "power2.out" : "none",
            scrollTrigger: play
              ? { trigger: el, start: "top 95%" }
              : { trigger: el, start: "top 85%", end: "bottom 45%", scrub: 0.6 },
          },
        ),
    });

    return () => split.revert();
  }, [children, from, to, play]);

  return (
    <Tag key={children} className={className} style={{ color: to }}>
      <span className="sr-only">{children}</span>
      <span ref={ref} aria-hidden>
        {children}
      </span>
    </Tag>
  );
}
