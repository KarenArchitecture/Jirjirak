import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {isLocale} from "../../lib/locales";
import {localizedMetadata} from "../../lib/seo";
import {JsonLd,homeSchema} from "../../lib/structured-data";
import {HomeVisual} from "./home-visual";
import {getPublishedProjects, allowPreviewDemoProjects} from "../../lib/projects";
export const dynamic = "force-dynamic";
type Props={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))notFound();
 return localizedMetadata({locale,suffix:"",...(locale==="fa"?{title:"جیرجیرک | ایده‌ها سزاوار دیده‌شدن هستند",description:"طراحی وب، سئو و تحلیل داده، برندینگ و بازاریابی دیجیتال"}:{title:"Jirjirak Studio | Ideas Deserve to Be Seen",description:"Web design, SEO and analytics, branding, and digital marketing."})});
}
export default async function Home({params}:Props){
 const {locale}=await params;if(!isLocale(locale))notFound();
 return <><JsonLd nodes={homeSchema(locale)}/><HomeVisual projects={await getPublishedProjects()} allowDemoProjects={allowPreviewDemoProjects()}/></>;
}
