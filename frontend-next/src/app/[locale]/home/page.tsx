import {notFound,redirect} from "next/navigation";
import {isLocale} from "../../../lib/locales";
export default async function HomeAlias({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();redirect("/"+locale);
}
