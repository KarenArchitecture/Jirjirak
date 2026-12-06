import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {isLocale} from "../../lib/locales";
import {HomeVisual} from "./home-visual";
type Props={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale}=await params;if(!isLocale(locale))notFound();
 return locale==="fa"?{title:"جیرجیرک | ایده‌ها سزاوار دیده‌شدن هستند",description:"طراحی وب، سئو و تحلیل داده، برندینگ و بازاریابی دیجیتال"}:{title:"Jirjirak Studio | Ideas Deserve to Be Seen",description:"Web design, SEO and analytics, branding, and digital marketing."};
}
export default function Home(){return <HomeVisual/>;}
