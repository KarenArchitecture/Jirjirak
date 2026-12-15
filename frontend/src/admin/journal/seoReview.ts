import { DEPARTMENTS } from '../../data/departmentsData';
import { safeHref, localImage } from '../../features/journal/editorialBody';
import { sectionFlow, sectionHasContent, editorialChecks, validSlug, type DemoArticle, type Translation, type Locale } from './articleDemo';

const locales=['en','fa'] as const;
const trimSlug=(slug:string)=>slug.trim().normalize('NFC');
export function articlePath(locale:Locale,slug:string){
  const value=trimSlug(slug);
  return validSlug(value,locale)?'/'+locale+'/journal/'+encodeURIComponent(value):'';
}
export function slugConflict(articles:DemoArticle[],id:string,locale:Locale,slug:string){
  return articles.some(a=>a.id!==id&&a.translations[locale]&&trimSlug(a.translations[locale]!.slug)===trimSlug(slug));
}
export function seoDisplay(t:Translation){
  const title=t.seoTitle.trim()||t.title.trim(),description=t.seoDescription.trim()||t.excerpt.trim();
  return {title,description,socialTitle:t.socialTitle.trim()||title,socialDescription:t.socialDescription.trim()||description,
    socialImage:t.socialImage||t.cover,socialImageAlt:t.socialImage?t.socialImageAlt.trim():t.coverAlt.trim()};
}
export function projectedAlternates(t:Translation,locale:Locale,id:string,articles:DemoArticle[]){
  const path=articlePath(locale,t.slug);
  if(!path||slugConflict(articles,id,locale,t.slug))return [];
  const group=articles.find(a=>a.id===id);
  const result:{locale:Locale|'x-default';path:string}[]=[{locale,path}];
  const other:Locale=locale==='en'?'fa':'en';
  const alternate=group?.translations[other];
  if(alternate?.status==='published'&&!slugConflict(articles,id,other,alternate.slug)){
    const target=articlePath(other,alternate.slug);
    if(target)result.push({locale:other,path:target});
  }
  const english=result.find(a=>a.locale==='en');
  if(english)result.push({locale:'x-default',path:english.path});
  return result;
}
export type LinkTarget={label:string;href:string};
const staticPages=[
  {suffix:'',en:'Home',fa:'صفحه اصلی'},
  {suffix:'/services',en:'Services',fa:'خدمات'},
  {suffix:'/work',en:'Portfolio',fa:'نمونه‌کارها'},
  {suffix:'/contact',en:'Contact',fa:'تماس'},
  {suffix:'/about',en:'About',fa:'درباره ما'},
  {suffix:'/journal',en:'Journal',fa:'ژورنال'},
  ...DEPARTMENTS.map(d=>({suffix:'/departments/'+d.slug,en:d.nameEn,fa:d.nameFa}))
];
export function linkTargets(articles:DemoArticle[],locale:Locale,id:string):LinkTarget[]{
  return [
    ...staticPages.map(p=>({label:p[locale],href:'/'+locale+p.suffix})),
    ...articles.flatMap(a=>{
      const t=a.translations[locale];
      const path=t&&articlePath(locale,t.slug);
      return a.id!==id&&t?.status==='published'&&path&&!slugConflict(articles,a.id,locale,t.slug)?[{label:t.title||t.slug,href:path}]:[];
    })
  ];
}
function normalizePath(path:string){
  try{return decodeURIComponent(path).normalize('NFC').replace(/\/$/,'');}catch{return path;}
}
export type LinkFinding={href:string;anchor:string;status:'known'|'draft'|'unknown'|'self'|'cross-language'|'external'|'unsafe'};
export function auditLinks(t:Translation,locale:Locale,id:string,articles:DemoArticle[]):LinkFinding[]{
  const known=new Set(locales.flatMap(l=>linkTargets(articles,l,'').map(p=>normalizePath(p.href))));
  const drafts=new Set(articles.flatMap(a=>locales.flatMap(l=>{
    const item=a.translations[l];
    const path=item&&articlePath(l,item.slug);
    return item?.status==='draft'&&path?[normalizePath(path)]:[];
  })));
  const self=normalizePath(articlePath(locale,t.slug));
  const findings:LinkFinding[]=[];
  for(const block of t.sections.flatMap(sectionFlow)){
    if(block.kind!=='paragraph')continue;
    let last:LinkFinding|undefined;
    for(const run of block.runs){
      if(!run.href){last=undefined;continue;}
      if(!run.text.trim()){if(last?.href===run.href)last.anchor+=run.text;continue;}
      const href=safeHref(run.href),path=normalizePath(href);
      const status:LinkFinding['status']=!href?'unsafe':!href.startsWith('/')?'external':path===self?'self':drafts.has(path)?'draft':!known.has(path)?'unknown':!path.startsWith('/'+locale+'/')&&path!=='/'+locale?'cross-language':'known';
      if(last?.href===run.href&&last.status===status)last.anchor+=run.text;
      else{last={href:run.href,anchor:run.text,status};findings.push(last);}
    }
  }
  return findings;
}
export type ReviewItem={label:string;ok:boolean;required:boolean};
export function publicationReview(t:Translation,locale:Locale,id:string,articles:DemoArticle[],resolveImage=localImage):ReviewItem[]{
  const display=seoDisplay(t), links=auditLinks(t,locale,id,articles);
  const prev=articles.find(a=>a.id===id)?.translations[locale];
  const changed=prev?.status==='published'&&trimSlug(prev.slug)!==trimSlug(t.slug);
  const duplicateTitle=!!display.title&&articles.some(a=>{
    const other=a.translations[locale];
    return a.id!==id&&other?.status==='published'&&seoDisplay(other).title.toLocaleLowerCase()===display.title.toLocaleLowerCase();
  });
  const refs=[t.cover,t.authorAvatar,t.socialImage,...t.sections.flatMap(sectionFlow).flatMap(b=>b.kind==='image'?[b.src]:[])].filter(Boolean);
  const required:ReviewItem[]=[
    {label:'عنوان مقاله و شناسه معتبر و یکتا',ok:!!t.title.trim()&&!!articlePath(locale,t.slug)&&!slugConflict(articles,id,locale,t.slug),required:true},
    {label:'خلاصه، مقدمه و محتوای مقاله',ok:!!t.excerpt.trim()&&!!t.lead.trim()&&t.sections.some(s=>sectionHasContent(s,resolveImage)),required:true},
    {label:'تصویر شاخص، نویسنده و تاریخ',ok:!!resolveImage(t.cover)&&!!t.author.trim()&&!!t.date,required:true}
  ];
  return [...required,
    ...editorialChecks(t,locale,resolveImage).map(c=>({...c,required:false})),
    {label:'عنوان SEO تکراری نیست',ok:!duplicateTitle,required:false},
    {label:'تصویر اشتراک‌گذاری و متن جایگزین',ok:!!resolveImage(display.socialImage)&&!!display.socialImageAlt,required:false},
    {label:'لینک‌های داخلی شناخته‌شده و منتشرشده در داده آزمایشی',ok:!links.some(l=>['draft','unknown','unsafe'].includes(l.status)),required:false},
    {label:'لینک داخلی مفید به محتوای دیگر همین زبان',ok:links.some(l=>l.status==='known'),required:false},
    {label:'نشانی منتشرشده قبلی تغییر نکرده است (تغییر نیاز به بررسی ریدایرکت دارد)',ok:!changed,required:false},
    {label:'هیچ تصویر موقت نیازمند بارگذاری دائمی نیست',ok:!refs.some(r=>r.startsWith('media:')),required:false}
  ];
}
