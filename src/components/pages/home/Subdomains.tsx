"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { subdomains, type SubdomainScreen } from "@/lib/work";
import LetterRise from "@/components/ui/LetterRise";

const TOTAL = subdomains.length;
const pad = (n: number) => String(n).padStart(2, "0");
const OPEN = "cubic-bezier(0.22, 1, 0.36, 1)";
const TYPE_MS = 45;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WAVES = [
  "M2 20 Q12 4 22 20 T42 20 T62 20 T82 20 T102 20 T118 20",
  "M2 20 L14 8 L26 32 L38 12 L50 28 L62 6 L74 30 L86 14 L98 26 L118 20",
  "M2 20 Q20 2 38 20 Q56 38 74 20 Q92 2 118 20",
  "M2 20 h10 l6 -14 l8 28 l6 -20 l6 12 h20 l6 -16 l8 24 l6 -8 h36",
];

const VOICE_BARS = [4, 12, 7, 16, 9, 3, 14, 7, 11, 4, 12, 7, 16, 5, 11, 14, 7, 3];

const Screen = ({ kind }: { kind: SubdomainScreen }) => {
  if (kind === "terminal") {
    return (
      <div lang="en" className="absolute inset-0 flex flex-col bg-[#0A0A0A] p-4 font-mono text-[0.6875rem]/[1.25rem] text-[#F3F0EC] md:p-6 md:text-[0.8125rem]/[1.375rem]">
        <span className="text-[#ADADAD]">connected · mongodb shell</span>
        <span>&gt; show dbs</span>
        <span className="text-[#ADADAD]">admin · local · demo</span>
        <span>&gt; use demo</span>
        <span>&gt; db.notes.find().limit(2)</span>
        <span className="truncate text-[#ADADAD]">{'[ { _id: ObjectId(…), title: "…" }, … ]'}</span>
        <span>
          &gt; <span className="inline-block h-3 w-0.5 translate-y-0.5 animate-[caret-blink_0.9s_steps(1)_infinite] motion-reduce:animate-none bg-[#F3F0EC]" />
        </span>
      </div>
    );
  }

  if (kind === "chat") {
    return (
      <div className="absolute inset-0 flex">
        <div className="hidden w-1/4 flex-col gap-2.5 border-r border-[#D7D9DB] p-3 md:flex">
          <span className="h-7 bg-[#F5F5F7]" />
          <span className="h-7 bg-[#0A0A0A]" />
          <span className="h-7 bg-[#F5F5F7]" />
          <span className="h-7 bg-[#F5F5F7]" />
        </div>
        <div className="flex flex-1 flex-col justify-end gap-2.5 p-3 md:p-5">
          <span className="h-6 w-1/2 self-start bg-[#F5F5F7] md:h-8" />
          <span className="h-6 w-2/5 self-end bg-[#0A0A0A] md:h-8" />
          <span className="flex h-6 w-3/5 items-center gap-0.75 self-start bg-[#F5F5F7] px-2.5 md:h-8">
            {VOICE_BARS.map((h, i) => (
              <span key={i} className="w-0.5 bg-[#0A0A0A]" style={{ height: `${h * 0.06}rem` }} />
            ))}
          </span>
          <span className="h-6 w-1/3 self-end bg-[#0A0A0A] md:h-8" />
          <span className="mt-1 h-7 border border-[#0A0A0A] md:h-9" />
        </div>
      </div>
    );
  }

  if (kind === "stickers") {
    return (
      <div className="absolute inset-0 grid grid-cols-3 gap-2.5 bg-[#FAF8F5] p-3 md:grid-cols-4 md:gap-4 md:p-6">
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className={`flex flex-col justify-between border border-[#0A0A0A] bg-white p-2 md:p-3 ${i > 5 ? "hidden md:flex" : ""}`}>
            <svg viewBox="0 0 120 40" className="h-6 w-full md:h-9" aria-hidden>
              <path d={WAVES[i % WAVES.length]} fill="none" stroke="#0A0A0A" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span lang="en" className="font-mono text-[0.625rem] text-[#6D6C6A] md:text-[0.6875rem]">
              sticker {pad(i + 1)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "case") {
    return (
      <div className="absolute inset-0 flex gap-3 bg-[#FAF8F5] p-3 md:gap-5 md:p-5">
        <div className="flex w-1/3 flex-col gap-2 md:gap-3">
          {["A", "B", "C"].map((s, i) => (
            <div key={s} className={`flex items-center gap-2 border p-1.5 md:p-2 ${i === 1 ? "border-[#0A0A0A] bg-white" : "border-[#D7D9DB]"}`}>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] font-anton text-[0.625rem] text-[#F3F0EC] md:size-8 md:text-[0.75rem]">
                {s}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="h-1.5 w-4/5 bg-[#ADADAD]" />
                <span className="h-1.5 w-1/2 bg-[#D7D9DB]" />
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-1 flex-col justify-end gap-2 md:gap-3">
          <span className="h-6 w-3/5 self-end bg-[#0A0A0A] md:h-8" />
          <span className="h-10 w-4/5 self-start border border-[#D7D9DB] bg-white md:h-14" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex h-8 flex-1 items-center justify-center border border-dashed border-[#6D6C6A] md:h-11">
                <svg viewBox="0 0 24 24" className="size-3.5 md:size-4" aria-hidden>
                  <circle cx="10" cy="10" r="6" fill="none" stroke="#0A0A0A" strokeWidth="2" />
                  <path d="M15 15l6 6" stroke="#0A0A0A" strokeWidth="2" />
                </svg>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "arcade") {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#212325]">
        <div lang="en" className="absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[0.625rem] text-[#F3F0EC] md:inset-x-5 md:top-4 md:text-[0.75rem]">
          <span>SCORE 012</span>
          <span aria-hidden className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <svg key={i} viewBox="0 0 16 14" className="h-2.5 w-3 md:h-3 md:w-3.5">
                <path d="M8 13L1.5 6.5A3.5 3.5 0 0 1 8 2.5a3.5 3.5 0 0 1 6.5 4z" fill={i < 2 ? "#F3F0EC" : "none"} stroke="#F3F0EC" strokeWidth="1.2" />
              </svg>
            ))}
          </span>
        </div>
        <svg viewBox="0 0 400 200" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="186" y="116" width="28" height="28" fill="#F3F0EC" />
          {[
            [70, 60],
            [300, 52],
            [120, 150],
            [330, 140],
            [240, 86],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="16" height="16" fill="none" stroke="#ADADAD" strokeWidth="2" />
          ))}
          <path d="M104 112 L96 104 a4 4 0 0 1 8 -6 a4 4 0 0 1 8 6 z" fill="#F3F0EC" />
        </svg>
      </div>
    );
  }

  if (kind === "versus") {
    return (
      <div className="absolute inset-0 flex items-center justify-center gap-3 bg-[#FAF8F5] p-4 md:gap-6 md:p-8">
        {["01", "02"].map((n, i) => (
          <div key={n} className={`flex h-full max-h-56 flex-1 flex-col border border-[#0A0A0A] ${i === 0 ? "bg-white" : "bg-[#0A0A0A]"}`}>
            <div className={`m-2 flex-1 md:m-3 ${i === 0 ? "bg-[#D7D9DB]" : "bg-[#6D6C6A]"}`} />
            <span className={`mx-2 mb-2 h-2 w-1/2 md:mx-3 md:mb-3 ${i === 0 ? "bg-[#0A0A0A]" : "bg-[#F3F0EC]"}`} />
          </div>
        ))}
        <span lang="en" className="absolute flex size-9 items-center justify-center rounded-full bg-[#F3F0EC] font-anton text-[0.875rem] text-[#0A0A0A] ring-1 ring-[#0A0A0A] md:size-12 md:text-[1.125rem]">
          VS
        </span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#F3F0EC]">
      <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect x="0" y="150" width="400" height="50" fill="#D7D9DB" />
        {[
          [20, 96, 70, 54],
          [96, 70, 60, 80],
          [162, 110, 84, 40],
          [252, 84, 56, 66],
          [314, 104, 70, 46],
          [40, 62, 46, 34],
          [270, 52, 40, 32],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill={i % 3 === 0 ? "#0A0A0A" : i % 3 === 1 ? "#6D6C6A" : "#ADADAD"} />
            {Array.from({ length: Math.floor(w / 10) }, (_, j) => (
              <line key={j} x1={x + 6 + j * 10} y1={y + 4} x2={x + 6 + j * 10} y2={y + h - 4} stroke="#F3F0EC" strokeOpacity="0.25" />
            ))}
          </g>
        ))}
        <path d="M200 92 v16 M192 100 h16" stroke="#0A0A0A" strokeWidth="2" />
        <circle cx="200" cy="100" r="5" fill="none" stroke="#0A0A0A" strokeWidth="1.5" />
      </svg>
      <span lang="en" className="absolute left-3 top-3 font-mono text-[0.625rem] text-[#6D6C6A] md:text-[0.6875rem]">
        port · seed 4821
      </span>
    </div>
  );
};

const Subdomains = () => {
  const t = useTranslations("subdomains");
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState<number>(subdomains[0].host.length);
  const windowRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const current = subdomains[active];
  const url = `https://${current.host}`;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (prefersReducedMotion()) return;
    windowRef.current?.animate(
      [
        { clipPath: "inset(0% 0% 100% 0%)", transform: "translateY(0.75rem) scale(0.97)" },
        { clipPath: "inset(0% 0% 0% 0%)", transform: "translateY(0) scale(1)" },
      ],
      { duration: 700, easing: OPEN, fill: "backwards" },
    );
    const id = window.setInterval(() => {
      setTyped((n) => {
        if (n >= current.host.length) {
          window.clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, TYPE_MS);
    return () => window.clearInterval(id);
  }, [active, current.host.length]);

  const pick = (i: number) => {
    if (i === active) return;
    setActive(i);
    setTyped(prefersReducedMotion() ? subdomains[i].host.length : 0);
  };

  return (
    <section
      data-subdomains
      aria-labelledby="subdomains-title"
      className="flex flex-col gap-6 px-5 py-12 md:gap-8 md:px-10 md:py-16">
      <div className="flex items-end justify-between gap-6">
        <h2
          id="subdomains-title"
          className="text-[#0A0A0A] text-[2.5rem]/[2.25rem] md:text-[5.625rem]/[4.5rem] font-medium tracking-[-0.0313rem] uppercase">
          <LetterRise>{t("title")}</LetterRise>
        </h2>
        <p className="flex items-baseline gap-1.5 font-medium tabular-nums text-[#0A0A0A] text-[1.5rem]/[1.5rem] md:text-[2.5rem]/[2.5rem] tracking-[-0.06rem]">
          <span className="sr-only">{`${active + 1} / ${TOTAL}`}</span>
          <span aria-hidden className="relative inline-block overflow-hidden">
            <span key={active} className="inline-block animate-[slide-rise_0.7s_cubic-bezier(0.22,1,0.36,1)]">
              {pad(active + 1)}
            </span>
          </span>
          <span aria-hidden className="text-[#ADADAD]">/ {pad(TOTAL)}</span>
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
        <div className="flex w-full flex-col items-center lg:w-[62%] lg:shrink-0">
          <div className="w-full rounded-[0.875rem] bg-[#0A0A0A] p-2 md:p-3.5">
            <div
              data-screen
              className="relative aspect-4/3 overflow-hidden rounded-sm bg-[#F3F0EC] bg-[linear-gradient(#E4E0DA_1px,transparent_1px),linear-gradient(90deg,#E4E0DA_1px,transparent_1px)] bg-size-[2rem_2rem] md:aspect-5/3">
              <div className="absolute left-4 top-4 hidden grid-flow-col grid-rows-4 gap-x-2 gap-y-3.5 md:grid">
                {subdomains.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    onClick={() => pick(i)}
                    className={`flex w-[4.75rem] flex-col items-center gap-1.5 py-1.5 transition-colors duration-300 ${i === active ? "bg-[#E4E0DA]" : "hover:bg-[#E4E0DA]/60"}`}>
                    <span className="flex size-10 items-center justify-center bg-[#0A0A0A] font-anton text-[1.25rem] uppercase text-[#F3F0EC]">
                      {s.name.charAt(0)}
                    </span>
                    <span lang="en" className="text-[0.6875rem]/[0.8125rem] text-[#0A0A0A]">
                      {s.host.split(".")[0]}
                    </span>
                  </button>
                ))}
              </div>

              <div
                ref={windowRef}
                data-window
                className="absolute inset-x-2 top-2 bottom-12 flex flex-col border border-[#0A0A0A] bg-white shadow-[0.375rem_0.375rem_0_#0A0A0A] md:left-[12.25rem] md:right-8 md:top-6 md:bottom-16 md:shadow-[0.5rem_0.5rem_0_#0A0A0A]">
                <div className="flex h-8 shrink-0 items-center justify-between border-b border-[#0A0A0A] px-3">
                  <span lang="en" className="text-[0.75rem] font-medium text-[#0A0A0A]">
                    {current.name}
                  </span>
                  <span aria-hidden className="flex gap-1.5">
                    <span className="size-3 border border-[#0A0A0A]" />
                    <span className="size-3 border border-[#0A0A0A]" />
                    <span className="size-3 bg-[#0A0A0A]" />
                  </span>
                </div>
                <div className="flex h-9 shrink-0 items-center border-b border-[#D7D9DB] px-3">
                  <span
                    lang="en"
                    className="flex h-6 min-w-0 flex-1 items-center bg-[#F5F5F7] px-2.5 font-mono text-[0.6875rem] text-[#0A0A0A] md:text-[0.75rem]">
                    <span className="text-[#6D6C6A]">https://</span>
                    <span data-address className="truncate">
                      {current.host.slice(0, typed)}
                    </span>
                    <span aria-hidden className="ml-0.5 inline-block h-3 w-0.5 animate-[caret-blink_0.9s_steps(1)_infinite] motion-reduce:animate-none bg-[#0A0A0A]" />
                  </span>
                </div>
                <div role="img" aria-label={t("screen", { name: current.name })} className="relative min-h-0 flex-1 overflow-hidden">
                  <Screen kind={current.screen} />
                </div>
              </div>

              <div
                role="toolbar"
                aria-label={t("apps")}
                className="absolute inset-x-0 bottom-0 flex h-10 items-center gap-1.5 overflow-x-auto bg-[#0A0A0A] px-2">
                <span lang="en" aria-hidden className="shrink-0 bg-[#F3F0EC] px-2.5 py-1 text-[0.75rem] font-semibold text-[#0A0A0A]">
                  M OS
                </span>
                {subdomains.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    lang="en"
                    aria-pressed={i === active}
                    onClick={() => pick(i)}
                    className={`shrink-0 px-2.5 py-1.5 font-mono text-[0.6875rem] transition-colors duration-300 ${i === active ? "bg-[#F3F0EC] text-[#0A0A0A]" : "bg-[#262626] text-[#F3F0EC] hover:bg-[#3a3a3a]"}`}>
                    {s.host.split(".")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div aria-hidden className="h-6 w-16 bg-[#0A0A0A] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)] md:h-9 md:w-24" />
          <div aria-hidden className="h-2 w-48 bg-[#0A0A0A] md:h-2.5 md:w-72" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-5 lg:pt-2">
          <div className="overflow-hidden pb-1">
            <p
              key={current.id}
              lang="en"
              className="animate-[slide-rise_0.7s_cubic-bezier(0.22,1,0.36,1)] font-anton uppercase text-[#0A0A0A] text-[3rem]/[1] md:text-[4rem]/[1] tracking-[-0.02em]">
              {current.name}
            </p>
          </div>
          <div className="overflow-hidden">
            <p
              key={current.id}
              className="animate-[slide-rise_0.8s_cubic-bezier(0.22,1,0.36,1)] text-[#0A0A0A] text-[0.875rem]/[1.25rem] md:text-[1rem]/[1.5rem] tracking-[-0.0313rem]">
              {t(`items.${current.id}.description`)}
            </p>
          </div>
          <p lang="en" className="font-mono text-[0.75rem]/[1.25rem] text-[#6D6C6A] md:text-[0.8125rem]">
            {current.stack}
          </p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("visit", { host: current.host })}
            className="inline-flex min-h-11 items-center gap-2 self-start bg-[#0A0A0A] px-5 font-medium text-[0.9375rem] text-[#F3F0EC] transition-colors duration-300 hover:bg-[#212325]">
            {t("open", { host: current.host })}
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
              <path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
          <ul className="mt-2 flex flex-col border-t border-[#D7D9DB] pt-3">
            {subdomains.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  lang="en"
                  aria-pressed={i === active}
                  onClick={() => pick(i)}
                  className="min-h-11 text-start font-medium text-[0.9375rem] tracking-[-0.0313rem] transition-colors duration-300 hover:text-[#212325]"
                  style={{ color: i === active ? "#0A0A0A" : "#6D6C6A" }}>
                  {s.host}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Subdomains;
