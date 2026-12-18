import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import Playground from "@/components/pages/playground";
import { pageMetadata } from "@/lib/seo";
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
    title: t("playground.title"),
    description: t("playground.description"),
    path: "/playground",
    locale,
  });
}

const PlaygroundPage = () => {
  return (
    <div className="w-full min-w-0">
      <Navbar />
      <Playground />
      <Footer />
    </div>
  );
};

export default PlaygroundPage;
