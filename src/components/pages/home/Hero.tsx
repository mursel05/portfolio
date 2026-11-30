import { Link } from "@/i18n/navigation";
import { CV_URL, EMAIL, socials } from "@/lib/info";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import LocaleSwitcher from "@/components/layout/LocaleSwitcher";
import LetterRise from "@/components/ui/LetterRise";

const nav = [
  { key: "work", href: "/work" },
  { key: "info", href: "/info" },
  { key: "contact", href: "/contact" },
] as const;

/**
 * Desktop heading size per locale so "greeting + name" stays on one line
 * (az/ru greetings are ~1.45x wider than "Hi, I'm"). Mobile always wraps and uses the 4rem floor.
 */
const HEADING_VW: Record<string, number> = { en: 15.5, az: 10.6, ru: 10.6 };

const small =
  "text-[0.75rem]/[1.05rem] md:text-[0.875rem]/[1.05rem] font-medium tracking-[-0.035rem] uppercase";
const bar =
  "text-[0.875rem] md:text-[1rem] font-semibold tracking-[-0.0625rem] uppercase";

const Hero = () => {
  const t = useTranslations("hero");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const locale = useLocale();
  const headingSize = `clamp(4rem, ${HEADING_VW[locale] ?? 15.5}vw, 15.625rem)`;

  return (
    <section className="on-dark relative w-full bg-[#0A0A0A] min-h-svh overflow-hidden flex flex-col text-white">
      <div data-build="1" className="absolute inset-0">
      <Image
        src="/images/bg-hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <Image
        src="/images/bg-hero-overlay.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-5"
      />
      </div>

      <LocaleSwitcher
        className={`${bar} absolute right-5 top-5 z-10 md:right-10 md:top-7`}
      />

      <h1 data-build="2" className="relative px-5 md:px-10 pt-24 md:pt-30 font-anton uppercase text-[#F3F0EC] leading-20 tracking-[-0.02em]"
        style={{
          fontSize: headingSize,
        }}>
        <LetterRise stagger={0.04} delay={0.15}>
          {`${t("greeting")} ${t("name")}`}
        </LetterRise>
      </h1>

      <div
        data-build="2.5"
        // The h1 line box (5rem) is shorter than its glyphs (~0.92em), which overflow below it:
        // start this row under the glyphs, not under the line box.
        style={{ marginTop: `max(1.25rem, calc((${headingSize} * 0.92 - 5rem) / 2 + 1.25rem))` }}
        className="relative flex flex-col gap-4 px-5 md:flex-row md:items-end md:justify-between md:px-10">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2.5 text-[1rem] md:text-[1.375rem] font-semibold uppercase tracking-[-0.04rem] text-[#F3F0EC]">
            <span aria-hidden className="relative flex size-2.5 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#4CD07D] opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#4CD07D]" />
            </span>
            {t("tagline")}
          </p>
          <p className={`${small} text-[#F3F0EC]/70`}>{t("timezone")}</p>
        </div>
        <div className="flex gap-3">
          <a
            href={`mailto:${EMAIL}`}
            className="bg-[#F3F0EC] px-5 py-3 text-[0.875rem] font-semibold uppercase tracking-[-0.03rem] text-[#0A0A0A] transition-opacity duration-300 hover:opacity-80">
            {t("emailMe")}
          </a>
          <a
            href={CV_URL}
            target="_blank"
            rel="noopener"
            className="border border-[#F3F0EC]/60 px-5 py-3 text-[0.875rem] font-semibold uppercase tracking-[-0.03rem] text-[#F3F0EC] transition-colors duration-300 hover:bg-[#F3F0EC] hover:text-[#0A0A0A]">
            {t("viewCv")} ↗
          </a>
        </div>
      </div>

      <div className="relative mt-auto px-5 md:px-10 pb-10 md:pb-16 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
        <p data-build="3" className={`${small} whitespace-pre-line`}>
          {t("intro")}
        </p>
        <p data-build="4" lang="en" className={`${small} whitespace-pre-line md:text-center`}>
          {
            "Node.js · NestJS · TypeScript\nPostgreSQL · Prisma · Redis\nReact · Next.js · Docker"
          }
        </p>
        <p data-build="5" className={`${small} whitespace-pre-line md:text-end`}>
          {t("background")}
        </p>
      </div>

      <div className="relative px-5 md:px-10 w-full">
        <div data-build="6" className="py-5 md:py-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-t border-white">
          <a href={`mailto:${EMAIL}`} className={bar}>
            {tc("sayHello")}
          </a>

          <div className="flex flex-wrap items-center gap-x-4 md:gap-x-8 gap-y-2">
            {socials.map((s, i) => (
              <span key={s.label} className="flex items-center gap-4 md:gap-8">
                <a
                  lang="en"
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={bar}>
                  {s.label}
                </a>
                {i < socials.length - 1 && <span className={bar}>/</span>}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-x-6 md:gap-x-8 gap-y-2">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={bar}>
                {tn(n.key)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
