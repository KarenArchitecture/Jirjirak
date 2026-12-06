import type {Metadata} from "next";
import {notFound,redirect} from "next/navigation";
import DepartmentDetail from "../../../../legacy/pages/DepartmentDetail";
import {DEPARTMENTS} from "../../../../legacy/data/departmentsData";
import {isLocale} from "../../../../lib/locales";
import {localizedMetadata} from "../../../../lib/seo";
import {JsonLd,departmentSchema} from "../../../../lib/structured-data";
type Props={params:Promise<{locale:string;slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){
 return [...new Set(DEPARTMENTS.flatMap(d=>[d.slug,d.id]))].map(slug=>({slug}));
}
async function resolve(params:Props["params"]){
 const {locale,slug}=await params;
 const department=DEPARTMENTS.find(d=>d.slug===slug||d.id===slug);
 if(!isLocale(locale)||!department)notFound();
 if(slug!==department.slug)redirect(`/${locale}/departments/${department.slug}`);
 return {locale,department};
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {locale,department}=await resolve(params);
 return localizedMetadata({locale,suffix:"/departments/"+department.slug,title:locale==="fa"?department.nameFa:department.nameEn,description:locale==="fa"?department.descriptionFa:department.descriptionEn,image:department.image});
}
export default async function Page({params}:Props){
 const {locale,department}=await resolve(params);
 return <><JsonLd nodes={departmentSchema(locale,department)}/><DepartmentDetail key={department.slug} slug={department.slug}/></>;
}
