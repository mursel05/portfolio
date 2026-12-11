import { Link } from "@/i18n/navigation";
import { CV_URL, EMAIL, HERO_TAGLINES, socials } from "@/lib/info";
import Image from "next/image";
import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import LocaleSwitcher from "@/components/layout/LocaleSwitcher";
import SoundToggle from "@/components/layout/SoundToggle";
import LetterRise from "@/components/ui/LetterRise";
import HeroTagline from "./HeroTagline";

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
const MOBILE_VW: Record<string, number> = { en: 28.5, az: 20, ru: 22 };

const small =
  "text-[0.75rem]/[1.05rem] md:text-[0.875rem]/[1.05rem] font-medium tracking-[-0.035rem] uppercase";
const subline =
  "block font-anton uppercase text-[clamp(1.375rem,2.6vw,2.75rem)] leading-[1.1] tracking-[-0.01em]";
const bar =
  "text-[0.875rem] md:text-[1rem] font-semibold tracking-[-0.0625rem] uppercase";

const Hero = () => {
  const t = useTranslations("hero");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const tm = useTranslations("meta");
  const locale = useLocale();
  const headingSize = `clamp(4rem, ${HEADING_VW[locale] ?? 15.5}vw, 15.625rem)`;

  return (
    <section className="on-dark relative w-full bg-[#0A0A0A] min-h-svh overflow-hidden flex flex-col text-white">
      <div data-build="1" data-build-instant className="absolute inset-0">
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

      <div className="absolute right-5 top-5 z-10 flex items-center gap-6 md:right-10 md:top-7 md:gap-10">
        <SoundToggle className={bar} />
        <LocaleSwitcher className={bar} />
      </div>

      <h1
        className="relative px-5 md:px-10 pt-20 md:pt-30 font-anton uppercase text-[#F3F0EC] text-(length:--h-m) leading-[0.98] md:text-(length:--h-d) md:leading-20 tracking-[-0.02em]"
        style={{ "--h-m": `${MOBILE_VW[locale] ?? 27}vw`, "--h-d": headingSize } as CSSProperties}>
        <span data-build="2" className="block">
          <span className="sr-only">{`${t("greeting")} ${t("name")}`}</span>
          <LetterRise aria-hidden stagger={0.05} delay={0.15} className="block md:hidden">
            {`${t("greeting")}\n${t("name")}`}
          </LetterRise>
          <LetterRise aria-hidden stagger={0.04} delay={0.15} className="hidden md:block">
            {`${t("greeting")} ${t("name")}`}
          </LetterRise>
        </span>
        <span
          data-build="2.1"
          lang="en"
          className={`${subline} mt-5 md:mt-[calc(var(--h-d)*0.38)] w-fit`}>
          {tm("jobTitle")}
        </span>
      </h1>
      <HeroTagline
        lines={HERO_TAGLINES}
        data-build="2.2"
        className={`${subline} relative px-5 md:px-10 mt-1 text-white/70`}
      />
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
          <div className="flex items-center gap-6 md:gap-8">
            <a href={`mailto:${EMAIL}`} data-scramble className={bar}>
              {tc("sayHello")}
            </a>
            <a href={CV_URL} target="_blank" rel="noopener" data-scramble className={bar}>
              {tc("cv")}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 md:gap-x-8 gap-y-2">
            {socials.map((s, i) => (
              <span key={s.label} className="flex items-center gap-4 md:gap-8">
                <a
                  lang="en"
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-scramble className={bar}>
                  {s.label}
                </a>
                {i < socials.length - 1 && <span className={bar}>/</span>}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-x-6 md:gap-x-8 gap-y-2">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} data-scramble className={bar}>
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
