import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {isLocale} from "./locales";
import {translations} from "../legacy/i18n/translations";
import {localizedMetadata} from "./seo";

export type PageProps = {params: Promise<{locale:string}>};
export async function pageMetadata(params:PageProps["params"], page: "about"|"services"|"contact"|"work"|"journal"):Promise<Metadata>{
  const {locale}=await params;
  if(!isLocale(locale))notFound();
  const t=translations[locale==="fa"?"FA":"EN"];
  const name=locale==="fa"?"جیرجیرک":"Jirjirak Studio";
  if(page==="journal")return localizedMetadata({locale,suffix:"/journal",title:t.nav.journal+" | "+name,description:locale==="fa"?"یادداشت‌های استودیو جیرجیرک درباره طراحی، توسعه و سئو.":"Notes from Jirjirak Studio on design, development and SEO."});
  return localizedMetadata({locale,suffix:"/"+page,title:t.pages[page].title+" | "+name,description:t.pages[page].desc});
}
