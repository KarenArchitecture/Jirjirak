import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isLocale, locales } from "../../lib/locales";
import "../preview.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export default async function LocaleLayout({
  children, params,
}: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <html lang={locale} dir={locale === "fa" ? "rtl" : "ltr"}>
    <body>{children}</body>
  </html>;
}
