import type {Locale} from "./locales";
import {absoluteUrl,localeUrl,siteOrigin} from "./seo";
import type {JournalArticle} from "../legacy/features/journal/data/journalData";
import type {DepartmentData} from "../legacy/data/departmentsData";

type SchemaNode = Record<string, unknown>;
const organizationId = () => absoluteUrl("/#organization");
const websiteId = (locale:Locale) => localeUrl(locale)+"#website";
const pageId = (locale:Locale,suffix:string) => localeUrl(locale,suffix)+"#webpage";

export function JsonLd({nodes}:{nodes:SchemaNode[]}) {
  const value = {"@context":"https://schema.org","@graph":nodes};
  // Prevent any content string from closing the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(value).replace(/</g,"\\u003c")}}/>;
}
function organization():SchemaNode {
  return {"@type":"Organization","@id":organizationId(),name:"Jirjirak Studio",alternateName:"جیرجیرک",url:siteOrigin()};
}
function website(locale:Locale):SchemaNode {
  return {"@type":"WebSite","@id":websiteId(locale),name:locale==="fa"?"استودیو جیرجیرک":"Jirjirak Studio",url:localeUrl(locale),inLanguage:locale,publisher:{"@id":organizationId()}};
}
function webPage(locale:Locale,suffix:string,title:string,description:string,type="WebPage"):SchemaNode {
  return {"@type":type,"@id":pageId(locale,suffix),url:localeUrl(locale,suffix),name:title,description,inLanguage:locale,isPartOf:{"@id":websiteId(locale)},publisher:{"@id":organizationId()}};
}
function breadcrumbs(locale:Locale,items:{name:string;suffix:string}[]):SchemaNode {
  return {"@type":"BreadcrumbList",itemListElement:items.map((item,index)=>({"@type":"ListItem",position:index+1,name:item.name,item:localeUrl(locale,item.suffix)}))};
}
export function homeSchema(locale:Locale):SchemaNode[] {
  const fa=locale==="fa";
  return [organization(),website(locale),webPage(locale,"",fa?"ایده‌ها سزاوار دیده‌شدن هستند.":"Ideas Deserve to Be Seen.",fa?"طراحی وب، سئو و تحلیل داده، برندینگ و بازاریابی دیجیتال":"Web design, SEO and analytics, branding, and digital marketing.")];
}
export function articleSchema(locale:Locale,article:JournalArticle):SchemaNode[] {
  const fa=locale==="fa";
  const suffix="/journal/"+article.slug;
  const title=fa?article.titleFa:article.titleEn;
  const description=fa?article.excerptFa:article.excerptEn;
  // Dates come from legacy display copy, not verified publication records.
  // Add ISO publication/modification dates when CMS publication data exists.
  return [organization(),website(locale),webPage(locale,suffix,title,description),
    {"@type":"BlogPosting","@id":localeUrl(locale,suffix)+"#article",headline:title,description,
      inLanguage:locale,image:[absoluteUrl(article.image)],mainEntityOfPage:{"@id":pageId(locale,suffix)},
      author:{"@type":"Person",name:fa?article.author.nameFa:article.author.nameEn},publisher:{"@id":organizationId()}},
    breadcrumbs(locale,[{name:fa?"صفحه اصلی":"Home",suffix:""},{name:fa?"یادداشت‌ها":"Journal",suffix:"/journal"},{name:title,suffix}])];
}
export function departmentSchema(locale:Locale,department:DepartmentData):SchemaNode[] {
  const fa=locale==="fa";
  const suffix="/departments/"+department.slug;
  const name=fa?department.nameFa:department.nameEn;
  const description=fa?department.descriptionFa:department.descriptionEn;
  // Service is semantic markup, not a promise of a Google rich result.
  return [organization(),website(locale),{...webPage(locale,suffix,name,description),mainEntity:{"@id":localeUrl(locale,suffix)+"#service"}},
    {"@type":"Service","@id":localeUrl(locale,suffix)+"#service",name,description,url:localeUrl(locale,suffix),provider:{"@id":organizationId()},image:absoluteUrl(department.image)},
    breadcrumbs(locale,[{name:fa?"صفحه اصلی":"Home",suffix:""},{name:fa?"دپارتمان‌ها":"Departments",suffix:"#services"},{name,suffix}])];
}
