"use client";

import { useLayoutEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { CV_URL, EMAIL, PHONE, SOURCE_URL, socials } from "@/lib/info";
import { NAME } from "@/lib/seo";
import LetterRise from "@/components/ui/LetterRise";

const nav = [
  { key: "work", href: "/work" },
  { key: "info", href: "/info" },
  { key: "contact", href: "/contact" },
] as const;

const label =
  "text-[#ADADAD] text-[0.75rem]/[1.05rem] md:text-[0.875rem]/[1.05rem] font-medium tracking-[-0.035rem] uppercase";
const linkClass =
  "text-[#F3F0EC] text-[1rem] font-semibold tracking-[-0.0625rem] uppercase transition-opacity duration-300 hover:opacity-60";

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
      const ratio = wrap.clientWidth / target.scrollWidth;
      target.style.fontSize = `${Math.min(100 * ratio, 420)}px`;
    };

    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [text]);

  return { wrapRef, targetRef };
}

const Footer = () => {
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
              <Link key={n.href} href={n.href} className={linkClass}>
                {tn(n.key)}
              </Link>
            ))}
            <a href={CV_URL} target="_blank" rel="noopener" className={linkClass}>
              {t("cv")} ↗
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
                className={linkClass}>
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
          <p className={label}>{t("phone")}</p>
          <a href={`tel:${PHONE.replace(/\s/g, "")}`} className={linkClass}>
            {PHONE}
          </a>
        </div>
      </div>

      <div ref={wrapRef} className="flex flex-col gap-4 md:gap-6">
        <p className="max-w-md text-[#ADADAD] font-medium text-[1rem]/[1.25rem] md:text-[1.125rem]/[1.3125rem] tracking-[-0.045rem]">
          {t("openTo")}
        </p>
        <a
          ref={targetRef}
          href={`mailto:${EMAIL}`}
          title={EMAIL}
          className="group inline-flex w-max items-end font-anton uppercase text-[#F3F0EC] text-[13vw] leading-[0.85] tracking-[-0.02em] mb-[-0.06em]">
          <LetterRise>{cta}</LetterRise>
          <ArrowUpRight
            aria-hidden
            strokeWidth={2.5}
            className="mb-[0.1em] ml-[0.04em] size-[0.55em] shrink-0 transition-transform duration-500 ease-out group-hover:-translate-y-[0.08em] group-hover:translate-x-[0.08em]"
          />
        </a>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#6D6C6A] py-5 md:py-7">
        <p lang="en" className={label}>
          © {new Date().getFullYear()} {NAME}
        </p>
        <a
          href={SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${label} hidden transition-colors duration-300 hover:text-[#F3F0EC] md:block`}>
          {t("source")} ↗
        </a>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={`${linkClass} flex cursor-pointer items-center gap-2`}>
          {t("top")}
          <ArrowUp size={16} />
        </button>
      </div>
    </footer>
  );
};

export default Footer;
