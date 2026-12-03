"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  rows: readonly (readonly string[])[];
  className?: string;
  speed?: number;
};

const SEPARATOR = "✦";

export default function VelocityMarquee({ rows, className = "", speed = 60 }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tracks = [...root.querySelectorAll<HTMLElement>("[data-track]")];
    const offsets = tracks.map(() => 0);
    let direction = 1;
    let boost = 0;
    let skew = 0;
    let visible = false;

    const st = ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (visible = self.isActive),
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.abs(v) > 30) direction = v > 0 ? 1 : -1;
        boost = Math.min(Math.abs(v) / 120, 14);
      },
    });

    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      const s = dt / 1000;
      boost *= 0.92;
      const targetSkew = gsap.utils.clamp(-8, 8, boost * direction * 0.9);
      skew += (targetSkew - skew) * 0.12;
      tracks.forEach((track, i) => {
        const half = track.scrollWidth / 2;
        if (!half) return;
        const dir = i % 2 === 0 ? -1 : 1;
        offsets[i] = gsap.utils.wrap(-half, 0, offsets[i] + dir * direction * speed * (1 + boost) * s);
        track.style.transform = `translate3d(${offsets[i]}px,0,0) skewX(${-skew * dir}deg)`;
      });
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, [speed]);

  return (
    <div ref={rootRef} aria-hidden lang="en" className={`select-none overflow-hidden ${className}`}>
      {rows.map((words, i) => {
        const run = words.map((w) => (
          <span key={w} className="flex items-center gap-[0.35em] pr-[0.35em]">
            <span>{w}</span>
            <span className="text-[0.45em] text-[#ADADAD]">{SEPARATOR}</span>
          </span>
        ));
        return (
          <div key={i} data-track className="flex w-max will-change-transform">
            <div className="flex">{run}</div>
            <div className="flex">{run}</div>
          </div>
        );
      })}
    </div>
  );
}
