/** Locale-independent project and experience data. Text lives in the i18n messages under the same ids. */

export const projects = [
  {
    id: "morninx",
    url: "https://morninx.az",
    name: "Morninx",
    stack: "Next.js · Tailwind CSS · Three.js · GSAP",
    image1: "/images/morninx-1.png",
    image2: "/images/morninx-2.png",
  },
  {
    id: "3ssay",
    url: "https://3ssay.tech",
    name: "3ssay",
    stack: "Next.js · TypeScript · NestJS · Prisma · PostgreSQL · Paddle",
    image1: "/images/3ssay-1.png",
    image2: "/images/3ssay-2.png",
  },
  {
    id: "jeff",
    url: "https://jeff.az",
    name: "Jeff",
    stack: "Next.js · NestJS · PostgreSQL · Redis",
    image1: "/images/jeff-1.png",
    image2: "/images/jeff-2.png",
  },
  {
    id: "hiri",
    url: "https://hiri.az",
    name: "Hiri",
    stack: "React · Next.js · Tailwind CSS",
    image1: "/images/hiri-1.png",
    image2: "/images/hiri-2.png",
  },
  {
    id: "storo",
    url: "https://storo.az",
    name: "Storo",
    stack:
      "Next.js · NestJS · TypeScript · Prisma · PostgreSQL · Redis · Tailwind CSS · GSAP",
    image1: "/images/storo-1.png",
    image2: "/images/storo-2.png",
  },
] as const;

export type ProjectId = (typeof projects)[number]["id"];

export const subdomains = [
  {
    id: "saltline",
    host: "saltline.mursal.dev",
    name: "Saltline",
    stack: "Three.js · Vercel",
    screen: "scene",
  },
  {
    id: "mongodb",
    host: "mongodb.mursal.dev",
    name: "MongoDB Shell",
    stack: "Next.js · TypeScript · MongoDB · Vercel",
    screen: "terminal",
  },
  {
    id: "fastchat",
    host: "fastchat.mursal.dev",
    name: "FastChat",
    stack: "Next.js · Node.js · WebSockets · MongoDB · Northflank",
    screen: "chat",
  },
  {
    id: "sticker",
    host: "sticker.mursal.dev",
    name: "VibeSticker",
    stack: "Next.js · NestJS · Socket.IO · FFmpeg · Northflank",
    screen: "stickers",
  },
  {
    id: "detective",
    host: "detective.mursal.dev",
    name: "Detective",
    stack: "Next.js · TypeScript · Gemini · Vercel",
    screen: "case",
  },
  {
    id: "dinomu",
    host: "dinomu.mursal.dev",
    name: "DinomU",
    stack: "TypeScript · PixiJS · Vite · Vercel",
    screen: "arcade",
  },
  {
    id: "secmece",
    host: "secmece.mursal.dev",
    name: "Seçmece",
    stack: "Next.js · TypeScript · Tailwind CSS · Vercel",
    screen: "versus",
  },
] as const;

export type SubdomainScreen = (typeof subdomains)[number]["screen"];

/** Periods are "YYYY-MM"; `end: null` means ongoing. */
export const experience = [
  { id: "microsol", company: "Microsol", start: "2026-02", end: "2026-11" },
  { id: "togetech", company: "TogeTech", start: "2025-09", end: "2026-02" },
  { id: "shi", company: "SHI Studio", start: "2025-04", end: "2025-12" },
  { id: "prepare", company: "Prepare.sh", start: "2024-07", end: "2025-04" },
  { id: "sabah", company: "Sabah.Hub", start: "2023-04", end: "2024-11" },
] as const;

export const education = [
  { id: "master", start: "2026-09", end: null },
  { id: "bachelor", start: "2022-09", end: "2026-06" },
] as const;

export const certificates = [
  { id: "codedamn", issuer: "Codedamn", date: "2023-11", url: "https://drive.google.com/file/d/1aqF9JN2NC56NPUMrKP6GGNqNvUBt57__/view" },
  { id: "restApi", issuer: "HackerRank", date: "2023-10", url: "https://drive.google.com/file/d/1ax3jsyXZxRwTu9hKFLFAULgz2AmYqkc0/view" },
  { id: "figma", issuer: "Coursera", date: "2023-10", url: "https://drive.google.com/file/d/1GDEvE22vGN05_pT4CGkXlZWD8IAiaV5c/view" },
  { id: "javascript", issuer: "HackerRank", date: "2023-10", url: "https://drive.google.com/file/d/1TsCf_Lx8cXW71EQKMr1NgodIZV0I8Bdq/view" },
  { id: "frontend", issuer: "Matrix", date: "2023-08", url: "https://drive.google.com/file/d/1Tmuzcy5Nb7rl8IEjKBYlrYATD3s5L-zj/view" },
] as const;

/** Formats "YYYY-MM" as a short month + year in the given locale, e.g. "Feb 2026". */
export function formatMonth(ym: string, locale: string) {
  const [y, m] = ym.split("-").map(Number);
  const text = new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
  // Some locales add a trailing "г." / period; keep it compact and consistent.
  return text.replace(/\s?г\.$/, "").replace(/\.(?=\s)/, "");
}

export function formatPeriod(
  start: string,
  end: string | null,
  locale: string,
  present: string,
) {
  return `${formatMonth(start, locale)} – ${end ? formatMonth(end, locale) : present}`;
}
