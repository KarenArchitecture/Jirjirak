import { JOURNAL_ARTICLES, type JournalArticle } from '../../features/journal/data/journalData';

import { localImage, runText, safeHref, cleanBlock, blockText, type BodyBlock } from '../../features/journal/editorialBody';
export { localImage };

// UI-only editorial model, not a proposed API or database schema.
export type Locale = 'en' | 'fa';
export type Category = JournalArticle['category'];
export const categories = [
  ['DESIGN','Design','طراحی'],['BUILD','Build','توسعه'],
  ['GROW','Grow','رشد'],['EXPERIMENT','Experiment','تجربه']
] as const;
export type Section = {
  id:string; heading:string; paragraphs:string; bullets:string;
  bulletTitle:string; bulletIntro:string;
  blocks?:BodyBlock[];
  // Once present, flow is authoritative; legacy fields remain only for imported content.
  flow?:BodyBlock[];
  quote:string; citation:string;
  calloutType:''|'tip'|'insight'|'warning'; calloutTitle:string; calloutText:string;
};
export type Translation = {
  title:string; slug:string; excerpt:string; lead:string; sections:Section[];
  category:Category; author:string; authorRole:string; authorAvatar:string; authorBio:string; authorBadge:string;
  tags:string; cover:string; coverAlt:string; date:string; featured:boolean;
  seoTitle:string; seoDescription:string; socialTitle:string; socialDescription:string; socialImage:string; socialImageAlt:string; status:'draft'|'published'; updatedAt:string;
};
export type DemoArticle = { id:string; translations:Partial<Record<Locale,Translation>> };
export function blankSection():Section {
  return {id:crypto.randomUUID(),heading:'',paragraphs:'',bullets:'',bulletTitle:'',bulletIntro:'',quote:'',citation:'',calloutType:'',calloutTitle:'',calloutText:''};
}
export function blankTranslation():Translation {
  return {title:'',slug:'',excerpt:'',lead:'',sections:[],category:'DESIGN',author:'',authorRole:'',authorAvatar:'',authorBio:'',authorBadge:'',
    tags:'',cover:'',coverAlt:'',date:'',featured:false,seoTitle:'',seoDescription:'',socialTitle:'',socialDescription:'',socialImage:'',socialImageAlt:'',status:'draft',updatedAt:''};
}
export function createDemoArticles():DemoArticle[] {
  // Clone the four existing static articles into the isolated mock archive.
  return JOURNAL_ARTICLES.map(a=>{
    const translations:DemoArticle['translations']={};
    for(const locale of ['en','fa'] as const){
      const fa=locale==='fa', content=fa?a.contentFa:a.contentEn;
      translations[locale]={...blankTranslation(),
        title:fa?a.titleFa:a.titleEn,slug:a.slug,excerpt:fa?a.excerptFa:a.excerptEn,
        lead:content.lead, category:a.category, author:fa?a.author.nameFa:a.author.nameEn,
        authorRole:fa?a.author.roleFa:a.author.roleEn,authorAvatar:a.author.avatar,
        authorBadge:fa?'هم‌بنیان‌گذار جیرجیرک':'Jirjirak Co-Founder',
        authorBio:fa?'علاقه‌مند به کاوش در مرزهای مشترک هنر و تکنولوژی، معماری نرم‌افزارهای پایدار و خلق تجارب تعاملی که فراتر از ابزارهای معمولی حس برانگیزند.':'Exploring the intersection of tactile design, durable engineering, and software that makes people feel alive.',
        tags:(fa?a.tagsFa:a.tagsEn).join(', '),cover:a.image,coverAlt:fa?a.titleFa:a.titleEn,
        date:new Date(a.dateEn+' UTC').toISOString().slice(0,10),featured:!!a.featured,status:'published',
        sections:content.sections.map((s,i)=>({id:s.headingId||'section-'+i,heading:s.heading||'',
          paragraphs:s.paragraphs.join('\n\n'),bullets:(s.bulletPoints||[]).join('\n'),bulletTitle:s.bulletTitle||'',bulletIntro:s.bulletIntro||'',
          quote:s.quote?.text||'',citation:s.quote?.citation||'',
          calloutType:s.callout?.type||'',calloutTitle:s.callout?.title||'',calloutText:s.callout?.text||''}))
      };
    }
    return {id:'demo-copy-'+a.id,translations};
  });
}
export function sectionBlocks(s:Section):BodyBlock[] {
  if(s.flow!==undefined)return s.flow;
  return s.blocks ?? paragraphs(s.paragraphs).map((text,i)=>({id:s.id+'-p-'+i,kind:'paragraph',runs:[{text}]}));
}
export function sectionFlow(s:Section):BodyBlock[] {
  if(s.flow!==undefined)return s.flow;
  const result=[...sectionBlocks(s)];
  if(s.quote.trim())result.push({id:s.id+'-legacy-quote',kind:'quote',text:s.quote,citation:s.citation});
  if(s.calloutType&&s.calloutText.trim())result.push({id:s.id+'-legacy-callout',kind:'callout',type:s.calloutType,title:s.calloutTitle,text:s.calloutText});
  if(s.bullets.trim())result.push({id:s.id+'-legacy-list',kind:'list',title:s.bulletTitle,intro:s.bulletIntro,items:bullets(s.bullets)});
  return result;
}
export function sectionText(s:Section,resolveImage=localImage) {
  return sectionFlow(s).map(b=>blockText(b,resolveImage)).join('\n\n');
}
export function sectionHasContent(s:Section,resolveImage=localImage) {
  return sectionFlow(s).some(b=>!!blockText(b,resolveImage).trim()||(b.kind==='image'&&!!resolveImage(b.src)));
}
export function editorialChecks(t:Translation,locale:Locale,resolveImage=localImage) {
  const blocks=t.sections.flatMap(sectionFlow);
  return [
    {label:'عنوان و شناسه معتبر',ok:!!t.title.trim()&&validSlug(t.slug.trim().normalize('NFC'),locale)},
    {label:'خلاصه و مقدمه',ok:!!t.excerpt.trim()&&!!t.lead.trim()},
    {label:'متن مقاله و سرفصل‌ها',ok:t.sections.some(s=>sectionHasContent(s,resolveImage))&&t.sections.some(s=>!!s.heading.trim())},
    {label:'عنوان اختصاصی SEO',ok:!!t.seoTitle.trim()},
    {label:'توضیحات اختصاصی SEO',ok:!!t.seoDescription.trim()},
    {label:'تصویر شاخص و متن جایگزین',ok:!!resolveImage(t.cover)&&!!t.coverAlt.trim()},
    {label:'تصاویر درون متن و متن جایگزین',ok:blocks.every(b=>b.kind!=='image'||!!resolveImage(b.src)&&!!b.alt.trim())},
    {label:'حداقل یک لینک داخلی',ok:blocks.some(b=>b.kind==='paragraph'&&b.runs.some(r=>safeHref(r.href||'').startsWith('/')))},
    {label:'نام نویسنده و تاریخ',ok:!!t.author.trim()&&!!t.date}
  ];
}
export function wordCount(t:Translation,resolveImage=localImage) {
  const words=[t.lead,...t.sections.flatMap(s=>[s.heading,sectionText(s,resolveImage)])].join(' ').trim();
  return words?words.split(/\s+/).length:0;
}
export function readingMinutes(t:Translation,resolveImage=localImage) {return Math.max(1,Math.ceil(wordCount(t,resolveImage)/200));}
const paragraphs=(value:string)=>value.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
const bullets=(value:string)=>value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
export function toPreviewArticle(t:Translation, id:string,resolveImage=localImage):JournalArticle {
  const category=categories.find(c=>c[0]===t.category)||categories[0];
  const content:JournalArticle['contentEn']={lead:t.lead,sections:t.sections.map(s=>({
    headingId:'cms-'+s.id,heading:s.heading.trim()||undefined,
    paragraphs:sectionBlocks(s).filter(b=>b.kind==='paragraph').map(b=>runText(b.runs)).filter(text=>text.trim()),
    ...((s.flow!==undefined||s.blocks!==undefined)?{bodyBlocks:sectionFlow(s).map(b=>cleanBlock(b,resolveImage))}:{}),
    ...(s.flow===undefined&&s.quote.trim()?{quote:{text:s.quote,citation:s.citation}}:{}),
    ...(s.flow===undefined&&s.calloutType&&s.calloutText.trim()?{callout:{type:s.calloutType,title:s.calloutTitle,text:s.calloutText}}:{}),
    ...(s.flow===undefined&&s.bullets.trim()?{bulletPoints:bullets(s.bullets),
      ...(s.bulletTitle.trim()?{bulletTitle:s.bulletTitle.trim()}:{}),
      ...(s.bulletIntro.trim()?{bulletIntro:s.bulletIntro.trim()}:{})}:{})
  }))};
  const date=new Date(t.date+'T12:00:00Z');
  const validDate=!!t.date&&!Number.isNaN(date.getTime());
  return {id,slug:t.slug,category:t.category,categoryLabelEn:category[1],categoryLabelFa:category[2],
    titleEn:t.title||'Untitled',titleFa:t.title||'بدون عنوان',excerptEn:t.excerpt,excerptFa:t.excerpt,
    readTimeEn:readingMinutes(t,resolveImage)+' min read',readTimeFa:readingMinutes(t,resolveImage).toLocaleString('fa-IR')+' دقیقه مطالعه',
    dateEn:validDate?date.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):'Unscheduled',
    dateFa:validDate?date.toLocaleDateString('fa-IR',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):'بدون تاریخ',
    featured:t.featured,image:resolveImage(t.cover),author:{nameEn:t.author,nameFa:t.author,roleEn:t.authorRole,roleFa:t.authorRole,avatar:resolveImage(t.authorAvatar)},
    tagsEn:t.tags.split(/[,،]/).map(s=>s.trim()).filter(Boolean),tagsFa:t.tags.split(/[,،]/).map(s=>s.trim()).filter(Boolean),
    headings:t.sections.filter(s=>s.heading.trim()).map(s=>({id:'cms-'+s.id,titleEn:s.heading,titleFa:s.heading})),
    contentEn:content,contentFa:content};
}
export function suggestSlug(title: string, locale: Locale) {
  const normalized=title.normalize('NFC').trim().toLowerCase();
  return (locale==='en' ? normalized.replace(/[^a-z0-9]+/g,'-') : normalized.replace(/[^\p{L}\p{M}\p{Nd}]+/gu,'-'))
    .replace(/^-+|-+$/g,'').slice(0,120).replace(/-+$/g,'');
}
export function validSlug(value:string, locale:Locale) {
  return value.length<=120 && (locale==='en' ? /^[a-z0-9]+(?:-[a-z0-9]+)*$/ : /^[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*(?:-[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*)*$/u).test(value);
}
