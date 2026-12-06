import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "../../lib/locales";

const copy = {
  en: {
    title: "Jirjirak — migration preview",
    intro: "Next.js is being introduced alongside the existing website. This is a technical checkpoint, not a new design.",
    health: "Check backend connectivity",
    language: "فارسی",
  },
  fa: {
    title: "جیرجیرک — پیش‌نمایش مهاجرت",
    intro: "این صفحه صرفاً برای آزمایش زیرساخت جدید است و جایگزین طراحی فعلی سایت نیست.",
    health: "بررسی ارتباط با بک‌اند",
    language: "English",
  },
} as const;
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { title: copy[locale].title, description: copy[locale].intro };
}

export default async function Preview({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const text = copy[locale];
  const alternate = locale === "en" ? "fa" : "en";
  return <main>
    <h1>{text.title}</h1>
    <p>{text.intro}</p>
    <nav aria-label={locale === "fa" ? "پیوندهای آزمایش" : "Preview links"}>
      <Link href={`/${alternate}`} lang={alternate} hrefLang={alternate}>{text.language}</Link>
      <a href="/api/health">{text.health}</a>
    </nav>
  </main>;
}
