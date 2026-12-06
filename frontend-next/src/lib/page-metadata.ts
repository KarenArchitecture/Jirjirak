import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {isLocale} from "./locales";
import {translations} from "../legacy/i18n/translations";

export type PageProps = {params: Promise<{locale:string}>};
export async function pageMetadata(params:PageProps["params"], page: "about"|"services"|"contact"|"work"|"journal"):Promise<Metadata>{
  const {locale}=await params;
  if(!isLocale(locale))notFound();
  const t=translations[locale==="fa"?"FA":"EN"];
  const name=locale==="fa"?"جیرجیرک":"Jirjirak Studio";
  if(page==="journal")return {title:t.nav.journal+" | "+name};
  return {title:t.pages[page].title+" | "+name, description:t.pages[page].desc};
}
