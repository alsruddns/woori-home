"use client";

import { usePathname, useRouter } from "next/navigation";
import { getLocalePath, localeNames, publishedLocales, uiLabels, type Locale } from "@/lib/site";

export default function LanguageSelector({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();
  return <select className="language-select" value={locale} onChange={(event) => {
    document.cookie = `woori-locale=${event.target.value}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.push(getLocalePath(pathname ?? `/${locale}`, event.target.value as Locale));
  }} aria-label={uiLabels[locale].language}>{publishedLocales.map((item) => <option key={item} value={item}>{localeNames[item]}</option>)}</select>;
}
