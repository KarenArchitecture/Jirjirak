import { useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Check, Eye, FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { blankTranslation, blankSection, categories, editorialChecks, localImage, readingMinutes, sectionBlocks, sectionHasContent, suggestSlug, validSlug, wordCount, type Category, type DemoArticle, type Locale, type Section, type Translation } from './articleDemo';
import { RichParagraphEditor, type LinkChoice } from './RichParagraphEditor';
import { JournalCallout } from '../../features/journal/components/JournalSectionExtras';
import { ArticlePreview } from './ArticlePreview';
import { newImage, newParagraph, type BodyBlock } from '../../features/journal/editorialBody';
import { JOURNAL_ARTICLES } from '../../features/journal/data/journalData';

const control='w-full min-w-0 rounded-xl border border-white/10 bg-[#1c1c1c] px-3 py-2.5 text-sm text-[#e9e9e9] outline-none focus:border-[#fff083]';
const secondary='inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm hover:border-[#fff083] hover:text-[#fff083] disabled:opacity-50';
const primary='inline-flex items-center justify-center gap-2 rounded-xl bg-[#fff083] px-4 py-2.5 text-sm font-bold text-[#222] hover:bg-white disabled:opacity-50';
const panel='rounded-2xl border border-white/10 bg-[#2c2c2c] p-4 sm:p-5';
const languages:Locale[]=['en','fa'];
const languageName={en:'English',fa:'فارسی'};
type Props={articles:DemoArticle[];onChange:(articles:DemoArticle[])=>void};

function Field({label,children,hint}:{label:string;children:ReactNode;hint?:string}) {
  return <label className="grid gap-2 text-sm text-neutral-300">{label}{children}{hint&&<small className="text-xs text-neutral-400">{hint}</small>}</label>;
}
function Status({translation}:{translation?:Translation}) {
  return <span className={'inline-flex w-fit rounded-full px-2.5 py-1 text-xs '+(!translation?'bg-white/5 text-neutral-400':translation.status==='published'?'bg-emerald-400/10 text-emerald-300':'bg-amber-300/10 text-amber-200')}>
    {!translation?'ایجاد نشده':translation.status==='published'?'انتشار آزمایشی':'پیش‌نویس'}
  </span>;
}
export function JournalAdminPanel({articles,onChange}:Props) {
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState<'all'|'draft'|'published'|'missing'>('all');
  const [localeFilter,setLocaleFilter]=useState<'all'|Locale>('all');
  const [editing,setEditing]=useState<DemoArticle|null>(null);
  const [locale,setLocale]=useState<Locale>('en');
  const [draft,setDraft]=useState<Translation>(blankTranslation);
  const [preview,setPreview]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [dirty,setDirty]=useState(false);
  const translations=articles.flatMap(a=>languages.flatMap(l=>a.translations[l]?[a.translations[l]!]:[]));
  const visible=articles.filter(a=>{
    const q=query.trim().toLocaleLowerCase();
    const locales=localeFilter==='all'?languages:[localeFilter];
    return locales.some(l=>{
      const t=a.translations[l];
      const search=!q||[t?.title,t?.slug,t?.category,t?.author].some(x=>x?.toLocaleLowerCase().includes(q));
      return search&&(filter==='all'?(localeFilter==='all'||!!t):filter==='missing'?!t:t?.status===filter);
    });
  });
  function open(article?:DemoArticle,lang:Locale='en'){
    const item=article??{id:crypto.randomUUID(),translations:{}};
    setEditing(item);setLocale(lang);setDraft({...blankTranslation(),...item.translations[lang]});
    setPreview(false);setError('');setNotice('');setDirty(false);
  }
  function change<K extends keyof Translation>(key:K,value:Translation[K]){
    setDraft(d=>({...d,[key]:value}));setDirty(true);setError('');setNotice('');
  }
  function canDiscard(){return !dirty||window.confirm('تغییرات ذخیره‌نشده کنار گذاشته شود؟');}
  function switchLanguage(lang:Locale){
    if(!editing||lang===locale||!canDiscard())return;
    setLocale(lang);setDraft({...blankTranslation(),...editing.translations[lang]});setDirty(false);setError('');setNotice('');
  }
  function back(){if(canDiscard()){setEditing(null);setDirty(false);setError('');}}
  function save(status:Translation['status']){
    if(!editing)return;
    const slug=draft.slug.trim().normalize('NFC');
    if(!draft.title.trim()||!validSlug(slug,locale)){setError('عنوان و شناسه معتبر الزامی است.');return;}
    if(articles.some(a=>a.id!==editing.id&&a.translations[locale]?.slug===slug)){setError('این شناسه در زبان انتخاب‌شده تکراری است.');return;}
    if(status==='published'&&(!draft.excerpt.trim()||!draft.lead.trim()||!draft.sections.some(sectionHasContent)||!localImage(draft.cover)||!draft.author.trim()||!draft.date)){setError('برای انتشار آزمایشی، خلاصه، مقدمه، متن بخش‌ها، تصویر محلی، نویسنده و تاریخ را تکمیل کنید.');return;}
    if(status==='published'&&!window.confirm('انتشار فقط در محیط آزمایشی شبیه‌سازی می‌شود. ادامه می‌دهید؟'))return;
    const saved:Translation={...draft,title:draft.title.trim(),slug,status,updatedAt:new Date().toISOString()};
    const next:DemoArticle={...editing,translations:{...editing.translations,[locale]:saved}};
    onChange(articles.some(a=>a.id===next.id)?articles.map(a=>a.id===next.id?next:a):[next,...articles]);
    setEditing(next);setDraft(saved);setDirty(false);setError('');setNotice(status==='published'?'انتشار آزمایشی ثبت شد. هیچ محتوایی در سایت منتشر نشده است.':'پیش‌نویس آزمایشی ذخیره شد.');
  }
  function removeTranslation(){
    if(!editing?.translations[locale]||editing.translations[locale]?.status==='published')return;
    if(!window.confirm('این ترجمه آزمایشی حذف شود؟'))return;
    const next={...editing,translations:{...editing.translations}};
    delete next.translations[locale];
    onChange(languages.some(l=>next.translations[l])?articles.map(a=>a.id===next.id?next:a):articles.filter(a=>a.id!==next.id));
    setEditing(null);setDirty(false);setError('');setNotice('ترجمه آزمایشی حذف شد.');
  }
  function editSection(id:string,patch:Partial<Section>){
    change('sections',draft.sections.map(s=>s.id===id?{...s,...patch}:s));
  }
  function updateBlock(section:Section,block:BodyBlock){
    editSection(section.id,{blocks:sectionBlocks(section).map(b=>b.id===block.id?block:b)});
  }
  function moveBlock(section:Section,index:number,delta:number){
    const blocks=[...sectionBlocks(section)],target=index+delta;
    if(target<0||target>=blocks.length)return;
    [blocks[index],blocks[target]]=[blocks[target],blocks[index]];
    editSection(section.id,{blocks});
  }
  function moveSection(index:number,delta:number){
    const next=[...draft.sections],target=index+delta;
    if(target<0||target>=next.length)return;
    [next[index],next[target]]=[next[target],next[index]];
    change('sections',next);
  }
  const demoNotice=<div role="note" className="rounded-xl border border-[#fff083]/20 bg-[#fff083]/5 px-4 py-3 text-sm text-[#fff083]">نسخه آزمایشی رابط کاربری — داده‌ها فقط در حافظه این صفحه مدیریت می‌شوند. با بارگذاری مجدد از بین می‌روند؛ هیچ درخواست API یا انتشار واقعی انجام نمی‌شود.</div>;
  if(!editing)return <div className="space-y-6">
    {demoNotice}
    {notice&&<p role="status" className="text-sm text-emerald-300">{notice}</p>}
    <div className="grid gap-3 sm:grid-cols-3">
      {[['کل مقاله‌ها',articles.length],['ترجمه‌های منتشرشده آزمایشی',translations.filter(t=>t.status==='published').length],['پیش‌نویس‌ها',translations.filter(t=>t.status==='draft').length]].map(([label,count])=><div key={label} className={panel}><p className="text-sm text-neutral-400">{label}</p><b className="mt-2 block text-3xl text-[#fff083]">{count}</b></div>)}
    </div>
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-bold">آرشیو مقالات</h2><p className="mt-1 text-sm text-neutral-400">مدیریت مستقل نسخه انگلیسی و فارسی هر مقاله</p></div><button type="button" className={primary} onClick={()=>open()}><Plus size={17}/>مقاله جدید</button></div>
    <div className={panel+' grid gap-3 md:grid-cols-[minmax(0,1fr)_160px_190px]'}>
      <label className="relative"><Search size={16} className="absolute right-3 top-3 text-neutral-500"/><input aria-label="جست‌وجوی مقاله" type="search" className={control+' pr-9'} placeholder="جست‌وجوی عنوان، شناسه یا نویسنده…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <select aria-label="زبان" className={control} value={localeFilter} onChange={e=>setLocaleFilter(e.target.value as typeof localeFilter)}><option value="all">همه زبان‌ها</option><option value="en">English</option><option value="fa">فارسی</option></select>
      <select aria-label="وضعیت" className={control} value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">همه وضعیت‌ها</option><option value="draft">پیش‌نویس</option><option value="published">انتشار آزمایشی</option><option value="missing">ترجمه ایجاد نشده</option></select>
    </div>
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#2c2c2c]">
      <div className="hidden grid-cols-[minmax(0,1fr)_170px_170px] gap-4 border-b border-white/10 px-5 py-3 text-xs text-neutral-400 lg:grid"><span>مقاله</span><span>English</span><span>فارسی</span></div>
      {!visible.length&&<div className="p-10 text-center text-neutral-400"><BookOpen className="mx-auto mb-3"/><p>مقاله‌ای مطابق فیلترها یافت نشد.</p></div>}
      {visible.map(a=><article key={a.id} className="grid gap-4 border-b border-white/10 p-5 last:border-0 lg:grid-cols-[minmax(0,1fr)_170px_170px] lg:items-center">
        <div className="min-w-0"><p className="break-words font-bold" dir="auto">{a.translations.en?.title||a.translations.fa?.title||'بدون عنوان'}</p><p className="mt-1 break-all text-xs text-neutral-400" dir="ltr">/{a.translations.en?.slug||a.translations.fa?.slug}</p></div>
        {languages.map(lang=><div key={lang} className="flex flex-wrap items-center gap-2"><span className="text-xs text-neutral-400 lg:hidden">{languageName[lang]}</span><Status translation={a.translations[lang]}/><button className={secondary+' !px-2 !py-1.5'} type="button" aria-label={(a.translations[lang]?'ویرایش ':'ایجاد ')+languageName[lang]} onClick={()=>open(a,lang)}>{a.translations[lang]?<Pencil size={14}/>:<Plus size={14}/>}</button></div>)}
      </article>)}
    </div>
  </div>;
  const dir=locale==='en'?'ltr':'rtl';
  const localCover=localImage(draft.cover);
  const checks=editorialChecks(draft,locale);
  const linkChoices:LinkChoice[]=[
    ...(['services','work','contact','about','journal'] as const).map((path)=>({label:path,href:'/'+locale+'/'+path})),
    ...JOURNAL_ARTICLES.map(item=>({label:locale==='fa'?item.titleFa:item.titleEn,href:'/'+locale+'/journal/'+item.slug}))
  ];
  return <div className="space-y-5">
    {demoNotice}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" className={secondary} onClick={back}><ArrowRight size={16}/>بازگشت به آرشیو</button>
      <div className="flex flex-wrap gap-2">{languages.map(lang=><button type="button" key={lang} aria-pressed={locale===lang} className={secondary+(locale===lang?' !border-[#fff083] !text-[#fff083]':'')} onClick={()=>switchLanguage(lang)}>{languageName[lang]} <Status translation={editing.translations[lang]}/></button>)}</div>
      <button type="button" className={secondary} aria-pressed={preview} onClick={()=>setPreview(p=>!p)}>{preview?<Pencil size={16}/>:<Eye size={16}/>} {preview?'ویرایش':'پیش‌نمایش'}</button>
    </div>
    {error&&<div role="alert" className="rounded-xl bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}
    {notice&&<div role="status" className="rounded-xl bg-emerald-400/10 p-3 text-sm text-emerald-200">{notice}</div>}
    {preview?<div className="space-y-2">
      <ArticlePreview key={editing.id+'-'+locale} draft={draft} id={editing.id} locale={locale}/>
    </div>:<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className={panel+' space-y-5'}>
        <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">محتوای مقاله</h2><span className="text-xs text-neutral-400">{dirty?'تغییرات ذخیره نشده':'بدون تغییر ذخیره‌نشده'}</span></div>
        <Field label="عنوان مقاله"><input className={control+' text-lg font-semibold'} dir={dir} maxLength={200} value={draft.title} onChange={e=>change('title',e.target.value)}/></Field>
        <Field label="خلاصه"><textarea className={control} rows={3} dir={dir} maxLength={1000} value={draft.excerpt} onChange={e=>change('excerpt',e.target.value)}/></Field>
        <Field label="مقدمه مقاله"><textarea className={control} dir={dir} rows={4} maxLength={5000} value={draft.lead} onChange={e=>change('lead',e.target.value)}/></Field>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4"><h3 className="font-bold">بخش‌های مقاله</h3><span className="text-xs text-neutral-400">{wordCount(draft)} واژه · حدود {readingMinutes(draft)} دقیقه</span></div>
        <p className="text-xs text-neutral-400">سرفصل‌ها به‌صورت خودکار فهرست مطالب را می‌سازند. هر بخش با قالب اصلی ژورنال نمایش داده می‌شود.</p>
        {draft.sections.map((section,index)=><section key={locale+section.id} className="space-y-4 rounded-xl border border-white/10 bg-[#252525] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><b className="text-sm">بخش {index+1}</b><div className="flex gap-1">
            <button type="button" aria-label="انتقال بخش به بالا" disabled={index===0} className={secondary+' !px-2 !py-1'} onClick={()=>moveSection(index,-1)}>↑</button>
            <button type="button" aria-label="انتقال بخش به پایین" disabled={index===draft.sections.length-1} className={secondary+' !px-2 !py-1'} onClick={()=>moveSection(index,1)}>↓</button>
            <button type="button" aria-label="حذف بخش" className={secondary+' !px-2 !py-1 text-red-300'} onClick={()=>{if(window.confirm('این بخش حذف شود؟'))change('sections',draft.sections.filter(s=>s.id!==section.id));}}><Trash2 size={15}/></button>
          </div></div>
          <Field label="سرفصل (اختیاری)"><input className={control} dir={dir} maxLength={200} value={section.heading} onChange={e=>editSection(section.id,{heading:e.target.value})}/></Field>
          <div className="space-y-3">
            <h4 className="text-sm font-bold">متن و تصاویر بخش</h4>
            <p className="text-xs text-neutral-400">برای قالب‌بندی یا درج لینک، متن را انتخاب کنید. ترتیب پاراگراف‌ها و تصاویر قابل تغییر است.</p>
            {sectionBlocks(section).map((block,blockIndex)=><div key={block.id} className="space-y-3 rounded-xl border border-white/10 bg-[#222] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-neutral-400">{block.kind==='paragraph'?'پاراگراف':'تصویر'} {blockIndex+1}</span><div className="flex gap-1">
                <button type="button" aria-label="انتقال بلوک به بالا" disabled={blockIndex===0} className={secondary+' !px-2 !py-1'} onClick={()=>moveBlock(section,blockIndex,-1)}>↑</button>
                <button type="button" aria-label="انتقال بلوک به پایین" disabled={blockIndex===sectionBlocks(section).length-1} className={secondary+' !px-2 !py-1'} onClick={()=>moveBlock(section,blockIndex,1)}>↓</button>
                <button type="button" aria-label="حذف بلوک" className={secondary+' !px-2 !py-1 text-red-300'} onClick={()=>{if(window.confirm('این بلوک حذف شود؟'))editSection(section.id,{blocks:sectionBlocks(section).filter(b=>b.id!==block.id)});}}><Trash2 size={14}/></button>
              </div></div>
              {block.kind==='paragraph'?<RichParagraphEditor runs={block.runs} dir={dir} choices={linkChoices} onChange={runs=>updateBlock(section,{...block,runs})}/>:<>
                <Field label="انتخاب تصویر موجود"><select className={control} dir="ltr" value={JOURNAL_ARTICLES.some(item=>item.image===block.src)?block.src:''} onChange={e=>{if(e.target.value)updateBlock(section,{...block,src:e.target.value});}}><option value="">انتخاب از تصاویر ژورنال…</option>{JOURNAL_ARTICLES.map(item=><option key={item.id} value={item.image}>{item.titleEn}</option>)}</select></Field>
                <Field label="مسیر تصویر محلی"><input className={control} dir="ltr" maxLength={2048} placeholder="/assets/images/…" value={block.src} onChange={e=>updateBlock(section,{...block,src:e.target.value})}/></Field>
                {localImage(block.src)&&<img src={localImage(block.src)} alt={block.alt} className="max-h-56 w-full rounded-lg object-contain" loading="lazy"/>}
                <Field label="متن جایگزین تصویر"><input className={control} dir={dir} maxLength={300} value={block.alt} onChange={e=>updateBlock(section,{...block,alt:e.target.value})}/></Field>
                <Field label="شرح تصویر"><input className={control} dir={dir} maxLength={500} value={block.caption} onChange={e=>updateBlock(section,{...block,caption:e.target.value})}/></Field>
              </>}
            </div>)}
            <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>editSection(section.id,{blocks:[...sectionBlocks(section),newParagraph()]})}><Plus size={15}/>افزودن پاراگراف</button><button type="button" className={secondary} onClick={()=>editSection(section.id,{blocks:[...sectionBlocks(section),newImage()]})}><Plus size={15}/>افزودن تصویر</button></div>
          </div>
          <details className="rounded-xl border border-white/10 p-3">
            <summary className="cursor-pointer text-sm text-neutral-200">نقل‌قول و منبع{section.quote?' •':''}</summary>
            <div className="mt-3 space-y-3"><Field label="نقل‌قول"><textarea className={control} dir={dir} rows={3} maxLength={3000} value={section.quote} onChange={e=>editSection(section.id,{quote:e.target.value})}/></Field><Field label="منبع / گوینده"><input className={control} dir={dir} maxLength={300} value={section.citation} onChange={e=>editSection(section.id,{citation:e.target.value})}/></Field></div>
          </details>
          <details className="rounded-xl border border-white/10 p-3">
            <summary className="cursor-pointer text-sm text-neutral-200">نکته برجسته{section.calloutType?' •':''}</summary>
            <div className="mt-3 space-y-3"><Field label="نوع"><select className={control} value={section.calloutType} onChange={e=>editSection(section.id,{calloutType:e.target.value as Section['calloutType']})}><option value="">بدون نکته</option><option value="tip">Tip — راهنما</option><option value="insight">Insight — بینش</option><option value="warning">Warning — هشدار</option></select></Field>{section.calloutType&&<><Field label="عنوان نکته"><input className={control} dir={dir} maxLength={200} value={section.calloutTitle} onChange={e=>editSection(section.id,{calloutTitle:e.target.value})}/></Field><Field label="متن نکته"><textarea className={control} dir={dir} rows={3} maxLength={3000} value={section.calloutText} onChange={e=>editSection(section.id,{calloutText:e.target.value})}/></Field>
              <div className="rounded-xl bg-[#e9e9e9] px-3 py-1" dir={dir}><JournalCallout isFa={locale==='fa'} callout={{type:section.calloutType,title:section.calloutTitle,text:section.calloutText||(locale==='fa'?'نمونه متن':'Example text')}}/></div></>}</div>
          </details>
          <div className="space-y-3 rounded-xl border border-white/10 p-3">
            <h4 className="text-sm font-bold">فهرست نکات</h4>
            <Field label="عنوان فهرست (اختیاری)"><input className={control} dir={dir} maxLength={200} value={section.bulletTitle} onChange={e=>editSection(section.id,{bulletTitle:e.target.value})}/></Field>
            <Field label="توضیح پیش از فهرست (اختیاری)"><textarea className={control} dir={dir} rows={3} maxLength={3000} value={section.bulletIntro} onChange={e=>editSection(section.id,{bulletIntro:e.target.value})}/></Field>
            <Field label="موارد فهرست" hint="هر نکته در یک خط. عنوان و توضیح فقط همراه فهرست نمایش داده می‌شوند."><textarea className={control} dir={dir} rows={3} maxLength={10000} value={section.bullets} onChange={e=>editSection(section.id,{bullets:e.target.value})}/></Field>
          </div>
        </section>)}
        <button type="button" className={secondary+' w-full border-dashed'} onClick={()=>change('sections',[...draft.sections,blankSection()])}><Plus size={16}/>افزودن بخش</button>
      </div>
      <div className="space-y-4">
        <section className={panel+' space-y-4'}><h3 className="font-bold">مشخصات و تصویر</h3>
          <Field label="دسته‌بندی"><select className={control} value={draft.category} onChange={e=>change('category',e.target.value as Category)}>{categories.map(c=><option key={c[0]} value={c[0]}>{c[1]} — {c[2]}</option>)}</select></Field>
          <Field label="تاریخ انتشار آزمایشی"><input className={control} type="date" dir="ltr" value={draft.date} onChange={e=>change('date',e.target.value)}/></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.featured} onChange={e=>change('featured',e.target.checked)}/>مقاله ویژه (آزمایشی)</label>
          <Field label="نویسنده"><input className={control} dir={dir} maxLength={160} value={draft.author} onChange={e=>change('author',e.target.value)}/></Field>
          <Field label="نقش حرفه‌ای نویسنده"><input className={control} dir={dir} maxLength={160} value={draft.authorRole} onChange={e=>change('authorRole',e.target.value)}/></Field>
          <Field label="تصویر نویسنده (مسیر محلی)"><input className={control} dir="ltr" maxLength={2048} value={draft.authorAvatar} onChange={e=>change('authorAvatar',e.target.value)}/></Field>
          {localImage(draft.authorAvatar)&&<img src={localImage(draft.authorAvatar)} alt={draft.author} className="h-16 w-16 rounded-full object-cover"/>}
          <Field label="نشان نویسنده"><input className={control} dir={dir} maxLength={160} value={draft.authorBadge} onChange={e=>change('authorBadge',e.target.value)}/></Field>
          <Field label="معرفی نویسنده"><textarea className={control} dir={dir} rows={4} maxLength={2000} value={draft.authorBio} onChange={e=>change('authorBio',e.target.value)}/></Field>
          <Field label="برچسب‌ها" hint="با ویرگول جدا کنید."><input className={control} dir={dir} maxLength={500} value={draft.tags} onChange={e=>change('tags',e.target.value)}/></Field>
          <Field label="مسیر تصویر نمونه" hint="فقط تصاویر محلی موجود؛ بارگذاری واقعی هنوز فعال نیست."><input className={control} dir="ltr" placeholder="/assets/images/…" maxLength={2048} value={draft.cover} onChange={e=>change('cover',e.target.value)}/></Field>
          {localCover&&<img src={localCover} alt={draft.coverAlt} className="aspect-video w-full rounded-lg object-cover"/>}
          <Field label="متن جایگزین تصویر"><input className={control} dir={dir} maxLength={300} value={draft.coverAlt} onChange={e=>change('coverAlt',e.target.value)}/></Field>
        </section>
        <section className={panel+' space-y-4'}><h3 className="font-bold">تنظیمات SEO</h3>
          <Field label="شناسه URL"><input className={control} dir="ltr" maxLength={120} value={draft.slug} onChange={e=>change('slug',e.target.value)}/></Field>
          <button type="button" className={secondary+' w-full'} onClick={()=>change('slug',suggestSlug(draft.title,locale))}>ساخت شناسه از عنوان</button>
          <Field label="عنوان SEO" hint={draft.seoTitle.length+' / 60 (راهنمای تقریبی)'}><input className={control} dir={dir} maxLength={200} value={draft.seoTitle} onChange={e=>change('seoTitle',e.target.value)}/></Field>
          <Field label="توضیحات SEO" hint={draft.seoDescription.length+' / 160 (راهنمای تقریبی)'}><textarea className={control} dir={dir} maxLength={500} rows={3} value={draft.seoDescription} onChange={e=>change('seoDescription',e.target.value)}/></Field>
          <div className="space-y-1 rounded-xl bg-[#1c1c1c] p-3" dir={dir}><p className="text-xs text-neutral-400">پیش‌نمایش تقریبی نتیجه جست‌وجو</p><p dir="ltr" className="break-all text-xs text-emerald-300">/{locale}/journal/{draft.slug||'…'}</p><p className="break-words text-base font-semibold text-blue-300">{draft.seoTitle||draft.title||'—'}</p><p className="break-words text-xs text-neutral-300">{draft.seoDescription||draft.excerpt||'—'}</p></div>
        </section>
        <section className={panel+' space-y-3'} aria-label="چک‌لیست محتوایی و SEO">
          <div className="flex items-center justify-between gap-2"><h3 className="font-bold">آمادگی محتوا و SEO</h3><span className="text-sm text-[#fff083]">{checks.filter(c=>c.ok).length}/{checks.length}</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#fff083]" style={{width:(checks.filter(c=>c.ok).length/checks.length*100)+'%'}}/></div>
          <ul className="space-y-2 text-sm">{checks.map(c=><li key={c.label} className="flex items-start gap-2"><span aria-hidden="true" className={c.ok?'text-emerald-300':'text-amber-200'}>{c.ok?'✓':'○'}</span><span>{c.label}<span className="sr-only">{c.ok?' — تکمیل شده':' — نیاز به بررسی'}</span></span></li>)}</ul>
          <p className="text-xs leading-relaxed text-neutral-400">راهنمای ویرایشی است، نه امتیاز گوگل. ایندکس، کیفیت لینک و در دسترس بودن تصاویر در انتشار واقعی باید جداگانه بررسی شود.</p>
        </section>
      </div>
    </div>}
    <div className={panel+' flex flex-wrap items-center justify-between gap-3'}>
      <div className="flex flex-wrap items-center gap-2"><Status translation={editing.translations[locale]}/>{editing.translations[locale]?.status==='draft'&&<button type="button" className={secondary+' text-red-300'} onClick={removeTranslation}><Trash2 size={15}/>حذف ترجمه</button>}</div>
      <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>save('draft')}><FileText size={16}/>{editing.translations[locale]?.status==='published'?'بازگردانی به پیش‌نویس آزمایشی':'ذخیره پیش‌نویس'}</button><button type="button" className={primary} onClick={()=>save('published')}><Check size={16}/>انتشار آزمایشی</button></div>
    </div>
  </div>;
}
