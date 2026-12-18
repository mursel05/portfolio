"use client";

import { useLayoutEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { CV_URL, EMAIL, PHONE, socials } from "@/lib/info";
import { NAME } from "@/lib/seo";
import LetterRise from "@/components/ui/LetterRise";
import WarpGrid from "@/components/ui/WarpGrid";
import { hookToTop } from "@/lib/hookToTop";
import { inkMetrics } from "@/lib/textMetrics";
import { noteAt, playNote } from "@/lib/sound";

const nav = [
  { key: "work", href: "/work" },
  { key: "info", href: "/info" },
  { key: "contact", href: "/contact" },
] as const;

const label =
  "text-[#ADADAD] text-[0.75rem]/[1.05rem] md:text-[0.875rem]/[1.05rem] font-medium tracking-[-0.035rem] uppercase";
const linkClass =
  "text-[#F3F0EC] text-[1rem] font-semibold tracking-[-0.0625rem] uppercase transition-opacity duration-300 hover:opacity-60";

const CTA_MARGIN_EM = -0.06; // the class's mb-[-0.06em]: the CTA sits tight on the divider
const OVERSHOOT_EM = 0.03; // round letters (S, O) dip a little below the baseline; that isn't a descender

/**
 * The tight fit only works for letters that end on the baseline. Descenders (the cedilla and Q tail in
 * "DANIŞAQ", the legs of "Д" in "ОБСУДИМ") would hang through the divider into the row below, so push the
 * divider down by exactly how much deeper they reach than a flat capital. Baseline letters keep today's spacing.
 */
function reserveDescenders(target: HTMLElement, text: string) {
  const m = inkMetrics(target, text);
  if (!m || m.extraDescent <= OVERSHOOT_EM * m.fontSize) return;
  target.style.marginBottom = `${Math.ceil(CTA_MARGIN_EM * m.fontSize + m.extraDescent)}px`;
}

/** Sizes the CTA so it spans the full footer width in any locale ("Let's talk" / "Danışaq" / "Обсудим"). */
function useFitWidth(text: string) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const target = targetRef.current;
    if (!wrap || !target) return;

    const fit = () => {
      target.style.fontSize = "100px";
      target.style.marginBottom = "";
      const ratio = wrap.clientWidth / target.scrollWidth;
      target.style.fontSize = `${Math.min(100 * ratio, 420)}px`;
      reserveDescenders(target, text);
    };

    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [text]);

  return { wrapRef, targetRef };
}

/** Hovering a letter of the CTA plays its note (pentatonic, left to right) once sound is enabled. */
function playLetter(e: React.PointerEvent<HTMLElement>, last: React.RefObject<Element | null>) {
  const char = (e.target as Element).closest(".letter-rise-char");
  if (!char || char === last.current) return;
  last.current = char;
  const chars = [...e.currentTarget.querySelectorAll(".letter-rise-char")];
  playNote(noteAt(chars.indexOf(char)), { volume: 0.045, duration: 1.1 });
}

const Footer = () => {
  const lastLetter = useRef<Element | null>(null);
  const t = useTranslations("common");
  const tn = useTranslations("nav");
  const cta = t("cta");
  const { wrapRef, targetRef } = useFitWidth(cta);

  return (
    <footer className="on-dark flex flex-col gap-10 overflow-hidden bg-[#0A0A0A] px-5 pt-10 md:gap-15 md:px-10 md:pt-15">
      <div className="relative grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5 md:gap-10">
        <div className="col-span-2 flex flex-col gap-3 md:col-span-2">
          <p className={label}>{t("sayHello")}</p>
          <a
            href={`mailto:${EMAIL}`}
            className="break-all text-[#F3F0EC] text-[1.25rem]/[1.5rem] font-medium tracking-[-0.0625rem] transition-opacity duration-300 hover:opacity-60 md:text-[1.5rem]/[1.75rem]">
            {EMAIL}
          </a>
        </div>

        <div className="flex flex-col gap-3">
          <p className={label}>{t("navigate")}</p>
          <div className="flex flex-col gap-2">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} data-scramble className={linkClass}>
                {tn(n.key)}
              </Link>
            ))}
            <a href={CV_URL} target="_blank" rel="noopener" data-scramble className={linkClass}>
              {t("cv")}
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className={label}>{t("social")}</p>
          <div className="flex flex-col gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                lang="en"
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                data-scramble className={linkClass}>
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
          <p className={label}>{t("phone")}</p>
          <a href={`tel:${PHONE.replace(/\s/g, "")}`} data-scramble className={linkClass}>
            {PHONE}
          </a>
        </div>
      </div>

      <div ref={wrapRef} className="relative flex flex-col gap-4 md:gap-6">
        <WarpGrid className="-top-10 md:-top-15" />
        <p className="relative max-w-md text-[#ADADAD] font-medium text-[1rem]/[1.25rem] md:text-[1.125rem]/[1.3125rem] tracking-[-0.045rem]">
          {t("openTo")}
        </p>
        <a
          ref={targetRef}
          href={`mailto:${EMAIL}`}
          title={EMAIL}
          onPointerOver={(e) => playLetter(e, lastLetter)}
          onPointerLeave={() => (lastLetter.current = null)}
          className="group relative inline-flex w-max items-end font-anton uppercase text-[#F3F0EC] text-[13vw] leading-[0.85] tracking-[-0.02em] mb-[-0.06em]">
          <LetterRise>{cta}</LetterRise>
        </a>
      </div>

      {/* The CTA's descenders (e.g. the cedilla in "Danışaq") hang into this row and Chromium hit-tests text by the
          font's full height, so these items sit above it (z-10) to stay clickable. Not on the row itself, so the
          divider keeps drawing under the glyphs. */}
      <div className="flex items-center justify-between gap-4 border-t border-[#6D6C6A] py-5 md:py-7">
        <p lang="en" className={`${label} relative z-10`}>
          © {new Date().getFullYear()} {NAME}
        </p>
        <p className={`${label} relative z-10 hidden md:block`}>{t("role")}</p>
        <button
          type="button"
          data-hook
          onClick={(e) => hookToTop(e.currentTarget)}
          className={`${linkClass} relative z-10 flex cursor-pointer items-center gap-2`}>
          {t("top")}
          <ArrowUp size={16} />
        </button>
      </div>
    </footer>
  );
};

export default Footer;
