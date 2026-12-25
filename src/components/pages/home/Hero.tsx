import { Link } from "@/i18n/navigation";
import { CV_URL, HERO_TAGLINES, socials } from "@/lib/info";
import Image from "next/image";
import { useTranslations } from "next-intl";
import LocaleSwitcher from "@/components/layout/LocaleSwitcher";
import SoundToggle from "@/components/layout/SoundToggle";
import HeroTagline from "./HeroTagline";

const nav = [
  { key: "work", href: "/work" },
  { key: "info", href: "/info" },
  { key: "contact", href: "/contact" },
] as const;

const small =
  "text-[0.75rem]/[1.05rem] md:text-[0.875rem]/[1.05rem] font-medium tracking-[-0.035rem] uppercase";
const bar =
  "text-[0.875rem] md:text-[1rem] font-semibold tracking-[-0.0625rem] uppercase";

const Hero = () => {
  const t = useTranslations("hero");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const tm = useTranslations("meta");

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

      <div data-build="3" className="absolute right-5 top-5 z-10 flex items-center gap-6 md:right-10 md:top-7 md:gap-10">
        <SoundToggle className={bar} />
        <LocaleSwitcher className={bar} />
      </div>

      <h1 className="sr-only">{`${t("greeting")} ${t("name")}, ${tm("jobTitle")}`}</h1>
      <HeroTagline
        lines={HERO_TAGLINES}
        data-build="2"
        className="relative px-5 md:px-10 pt-20 md:pt-30 font-anton-latin uppercase text-[#F3F0EC] text-[length:calc((100vw_-_2.5rem)/7)] md:text-[length:min(calc((100vw_-_5rem)/9.8),15.625rem)] leading-[0.92] tracking-[-0.02em]"
      />
      <div className="relative mt-auto px-5 md:px-10 pb-10 md:pb-16 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
        <p data-build="4" className={`${small} whitespace-pre-line`}>
          {t("intro")}
        </p>
        <p data-build="5" lang="en" className={`${small} whitespace-pre-line md:text-center`}>
          {
            "Node.js · NestJS · TypeScript\nPostgreSQL · Prisma · Redis\nReact · Next.js · Docker"
          }
        </p>
        <p data-build="6" className={`${small} whitespace-pre-line md:text-end`}>
          {t("background")}
        </p>
      </div>

      <div className="relative px-5 md:px-10 w-full">
        <div data-build="7" className="py-5 md:py-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-t border-white">
          <div className="flex items-center gap-6 md:gap-8">
            <Link href="/playground" data-scramble className={bar}>
              {tn("playground")}
            </Link>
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
