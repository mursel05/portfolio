"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { experience, formatPeriod } from "@/lib/work";
import LetterRise from "@/components/ui/LetterRise";

gsap.registerPlugin(ScrollTrigger);

const months = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};

const FIRST_YEAR = 2023;
const LAST_YEAR = 2026;
const MIN = FIRST_YEAR * 12;
const SPAN = (LAST_YEAR + 1) * 12 - MIN;
const years = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

const eyebrow =
  "text-[#212325] text-[0.75rem]/[1.05rem] md:text-[0.875rem]/[1.05rem] font-medium tracking-[-0.035rem] uppercase";

export default function Experience() {
  const t = useTranslations("work");
  const tc = useTranslations("common");
  const th = useTranslations("home");
  const locale = useLocale();
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bars = list.querySelectorAll("[data-bar]");
    const tween = gsap.from(bars, {
      scaleX: 0,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.12,
      scrollTrigger: { trigger: list, start: "top 80%", toggleActions: "play none none reverse" },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section aria-labelledby="home-experience-title" className="flex flex-col gap-6 px-5 py-6 md:gap-10 md:px-10 md:py-10">
      <div className="flex flex-col gap-3 border-b border-[#6D6C6A] pb-8 md:flex-row md:items-end md:justify-between md:pb-15">
        <h2
          id="home-experience-title"
          className="text-[#0A0A0A] text-[3rem]/[2.5rem] md:text-[5.625rem]/[4.5rem] font-medium tracking-[-0.0313rem] uppercase">
          <LetterRise>{t("experience")}</LetterRise>
        </h2>
        <Link
          href="/work"
          data-scramble
          className="self-start text-[#0A0A0A] text-[0.875rem] md:text-[1rem] font-semibold tracking-[-0.0625rem] uppercase underline decoration-[#ADADAD] underline-offset-4 transition-colors duration-300 hover:decoration-[#0A0A0A] md:self-auto">
          {th("allWork")}
        </Link>
      </div>

      <div ref={listRef} className="group/list flex flex-col">
        <div aria-hidden className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-6 pb-3 md:grid">
          <span />
          <div className="grid grid-cols-4">
            {years.map((y) => (
              <span key={y} className={`${eyebrow} border-l border-[#D7D9DB] pl-2 text-[#ADADAD]`}>
                {y}
              </span>
            ))}
          </div>
        </div>

        {experience.map((e) => {
          const left = ((months(e.start) - MIN) / SPAN) * 100;
          const width = ((months(e.end) - months(e.start) + 1) / SPAN) * 100;
          return (
            <div
              key={e.id}
              className="group/row grid grid-cols-1 gap-3 border-b border-[#D7D9DB] py-5 transition-opacity duration-300 group-hover/list:opacity-40 hover:opacity-100! md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center md:gap-6 md:py-6">
              <div className="flex items-baseline justify-between gap-4 md:justify-start">
                <h3
                  lang="en"
                  data-scramble
                  className="text-[#0A0A0A] text-[1.5rem]/[1.75rem] md:text-[2rem]/[2.25rem] font-medium tracking-[-0.0625rem] uppercase">
                  {e.company}
                </h3>
                <p className={`${eyebrow} text-end md:hidden`}>{formatPeriod(e.start, e.end, locale, tc("present"))}</p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="relative h-3 bg-[#ECEBE8] md:h-4">
                  <div
                    data-bar
                    className="absolute inset-y-0 origin-left bg-[#ADADAD] transition-colors duration-300 group-hover/row:bg-[#0A0A0A]"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <p className={eyebrow}>{t(`items.${e.id}.role`)}</p>
                  <p className={`${eyebrow} hidden text-[#ADADAD] md:block`}>
                    {formatPeriod(e.start, e.end, locale, tc("present"))}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
