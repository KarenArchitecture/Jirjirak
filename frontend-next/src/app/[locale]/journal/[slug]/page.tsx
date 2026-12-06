import type {Metadata} from "next";
import {notFound} from "next/navigation";
import JournalDetail from "../../../../legacy/pages/JournalDetail";
import {JOURNAL_ARTICLES} from "../../../../legacy/features/journal/data/journalData";
import {isLocale} from "../../../../lib/locales";
import {localizedMetadata} from "../../../../lib/seo";
import {JsonLd,articleSchema} from "../../../../lib/structured-data";

type Props={params:Promise<{locale:string;slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return JOURNAL_ARTICLES.map(article=>({slug:article.slug}));}
async function resolve(params:Props["params"]){
 const {locale,slug}=await params;
 const article=JOURNAL_ARTICLES.find(item=>item.slug===slug);
 if(!isLocale(locale)||!article)notFound();
 return {locale,article};
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale,article}=await resolve(params);
 return localizedMetadata({locale,suffix:"/journal/"+article.slug,title:locale==="fa"?article.titleFa:article.titleEn,description:locale==="fa"?article.excerptFa:article.excerptEn,image:article.image,type:"article"});
}
export default async function Page({params}:Props){
 const {locale,article}=await resolve(params);
 return <><JsonLd nodes={articleSchema(locale,article)}/><JournalDetail key={article.slug} slug={article.slug}/></>;
}
