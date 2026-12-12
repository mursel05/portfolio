import Footer from "@/components/layout/Footer";
import BuildIntro from "@/components/layout/BuildIntro";
import Hero from "@/components/pages/home/Hero";
import Projects from "@/components/pages/home/Projects";
import Subdomains from "@/components/pages/home/Subdomains";
import Services from "@/components/pages/home/Services";
import Experience from "@/components/pages/home/Experience";
import VelocityMarquee from "@/components/ui/VelocityMarquee";
import { NAME, pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({
    title: `${NAME} | ${t("jobTitle")}`,
    description: t("home.description"),
    path: "",
    locale,
  });
}

const MARQUEE = [
  ["Next.js", "NestJS", "PostgreSQL", "TypeScript", "Redis", "Docker"],
  ["Full-stack", "APIs", "WebSockets", "Prisma", "React", "Node.js"],
] as const;

const HomePage = () => {
  return (
    <div className="w-full min-w-0">
      <BuildIntro />
      <Hero />
      <VelocityMarquee
        rows={MARQUEE}
        className="border-b border-[#D7D9DB] py-4 font-anton uppercase leading-[0.95] text-[#0A0A0A] text-[17vw] md:py-6 md:text-[9vw] [&>[data-track]:nth-child(2)]:text-transparent [&>[data-track]:nth-child(2)]:[-webkit-text-stroke:1.5px_#0A0A0A]"
      />
      <Projects />
      <Subdomains />
      <Services />
      <Experience />
      <Footer />
    </div>
  );
};

export default HomePage;
