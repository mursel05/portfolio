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
};

export default function ScrubReveal({
  children,
  as: Tag = "p",
  className = "",
  from = "#CFCCC8",
  to = "#0A0A0A",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const split = SplitText.create(el, {
      type: "words",
      aria: "auto",
      autoSplit: true,
      onSplit: (self) =>
        gsap.fromTo(
          self.words,
          { color: from, yPercent: 18, filter: "blur(3px)" },
          {
            color: to,
            yPercent: 0,
            filter: "blur(0px)",
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: 0.6 },
          },
        ),
    });

    return () => split.revert();
  }, [children, from, to]);

  return (
    <Tag key={children} ref={ref} className={className} style={{ color: to }}>
      {children}
    </Tag>
  );
}
