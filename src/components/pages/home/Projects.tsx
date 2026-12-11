"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { projects } from "@/lib/work";
import LetterRise from "@/components/ui/LetterRise";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_PER_ITEM = 300;
const TOTAL = projects.length;
const pad = (n: number) => String(n).padStart(2, "0");

/** Wipe: the incoming shot is revealed bottom-to-top over the outgoing one, settling from a slight zoom. */
const WIPE = "cubic-bezier(0.77, 0, 0.18, 1)";

const Projects = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: -1 });
  const t = useTranslations("projects");

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current!;

      gsap.to(track, {
        y: () => {
          const items = track.children;
          const first = items[0] as HTMLElement;
          const last = items[items.length - 1] as HTMLElement;
          return -(last.offsetTop - first.offsetTop);
        },
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: `+=${(TOTAL - 1) * SCROLL_PER_ITEM}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = Math.round(self.progress * (TOTAL - 1));
            if (next !== activeRef.current) {
              setSlide({ active: next, prev: activeRef.current });
              activeRef.current = next;
            }
          },
        },
      });
    }, sectionRef);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  // Wipe the incoming shots in on every change. Web Animations (not CSS transitions) so it also plays
  // when scrolling back to the shot that is still visible underneath.
  useEffect(() => {
    if (prev < 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sectionRef.current?.querySelectorAll<HTMLElement>(`[data-shot="${active}"]`).forEach((img) => {
      img.animate(
        [
          { clipPath: "inset(100% 0% 0% 0%)", transform: "scale(1.08)" },
          { clipPath: "inset(0% 0% 0% 0%)", transform: "scale(1)" },
        ],
        { duration: 1000, delay: Number(img.dataset.delay) * 1000, easing: WIPE, fill: "backwards" },
      );
    });
  }, [active, prev]);

  const current = projects[active];

  const shot = (key: "image1" | "image2", label: string, delay: number) => (
    <>
      {projects.map((p, i) => {
        const isActive = i === active;
        const isPrev = i === prev;
        return (
          <Image
            key={p[key]}
            src={p[key]}
            alt={t("screenshot", { name: p.name, n: label })}
            width={2000}
            height={1000}
            sizes="(min-width: 768px) 45vw, 100vw"
            priority={i < 2}
            loading="eager"
            data-shot={i}
            data-delay={delay}
            className="absolute inset-0 h-full w-full object-cover object-top"
            style={{
              zIndex: isActive ? 2 : isPrev ? 1 : 0,
              clipPath: isActive || isPrev ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
            }}
          />
        );
      })}
    </>
  );

  return (
    <div
      ref={sectionRef}
      className="flex h-svh flex-col justify-center gap-4 overflow-hidden px-5 py-6 md:px-10 md:py-10">
      <div className="flex items-end justify-between gap-6">
        <h2 className="text-[#0A0A0A] text-[2.5rem]/[2.25rem] md:text-[5.625rem]/[4.5rem] font-medium tracking-[-0.0313rem] uppercase">
          <LetterRise>{t("title")}</LetterRise>
        </h2>
        <p
          className="flex items-baseline gap-1.5 font-medium tabular-nums text-[#0A0A0A] text-[1.5rem]/[1.5rem] md:text-[2.5rem]/[2.5rem] tracking-[-0.06rem]">
          <span className="sr-only">{`${active + 1} / ${TOTAL}`}</span>
          <span aria-hidden className="relative inline-block overflow-hidden">
            <span key={active} className="inline-block animate-[slide-rise_0.7s_cubic-bezier(0.22,1,0.36,1)]">
              {pad(active + 1)}
            </span>
          </span>
          <span aria-hidden className="text-[#ADADAD]">/ {pad(TOTAL)}</span>
        </p>
      </div>
      <div className="flex flex-col gap-2 md:flex-row md:justify-end">
        <div className="overflow-hidden pb-1.5 md:hidden">
          <a
            key={current.id}
            href={current.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("visit", { name: current.name })}
            lang="en"
            className="inline-block animate-[slide-rise_0.7s_cubic-bezier(0.22,1,0.36,1)] font-anton uppercase text-[#0A0A0A] text-[3.25rem]/[1] tracking-[-0.02em] underline decoration-[#ADADAD] decoration-2 underline-offset-[0.12em]">
            {current.name}
          </a>
        </div>
        <div className="overflow-hidden md:w-80">
          <p
            key={current.id}
            className="animate-[slide-rise_0.8s_cubic-bezier(0.22,1,0.36,1)] md:text-end text-[#0A0A0A] text-[0.875rem]/[1.25rem] md:text-[1rem]/[1.5rem] tracking-[-0.0313rem] whitespace-pre-line">
            {t(`items.${current.id}.description`)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(7rem,11rem)_minmax(0,1fr)] md:items-center md:gap-6">
        <div data-tilt="5" className="relative order-1 aspect-11/5 w-full overflow-hidden">
          {shot("image1", "1", 0)}
        </div>

        <div className="relative order-3 hidden h-(--list-h) overflow-hidden md:block [--list-h:112px] [--gap:28px] md:order-2 md:[--list-h:240px] md:[--gap:44px] lg:[--list-h:320px] lg:[--gap:50px]">
          <div className="pointer-events-none bg-linear-to-b from-[#f5f5f7] from-29% to-transparent z-99 absolute top-0 w-full h-10 md:h-20" />
          <div className="pointer-events-none bg-linear-to-t from-[#f5f5f7] from-29% to-transparent z-99 absolute bottom-0 w-full h-10 md:h-20" />
          <div
            ref={trackRef}
            className="flex flex-col items-center gap-(--gap) pt-[calc(var(--list-h)/2-0.5rem)] pb-[calc(var(--list-h)/2-0.5rem)] will-change-transform">
            {projects.map((p, i) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("visit", { name: p.name })}
                className="pointer-events-auto inline-flex items-center gap-1 font-medium text-[0.9375rem]/[1rem] tracking-[-0.0313rem] underline-offset-4 transition-colors duration-300 hover:underline"
                style={{ color: i === active ? "#212325" : "#ADADAD" }}>
                {p.name}
              </a>
            ))}
          </div>
        </div>

        <div data-tilt="5" className="relative order-2 aspect-11/5 w-full overflow-hidden md:order-3">
          {shot("image2", "2", 0.08)}
        </div>
      </div>
      <div aria-hidden className="flex gap-1.5 md:hidden">
        {projects.map((p, i) => (
          <span key={p.id} className="h-0.75 flex-1 overflow-hidden bg-[#D7D9DB]">
            <span
              className="block h-full origin-left bg-[#0A0A0A] transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default Projects;
