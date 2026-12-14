import { useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Check, Eye, FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { blankTranslation, suggestSlug, validSlug, type DemoArticle, type Locale, type Translation } from './articleDemo';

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
function InlineText({text}:{text:string}) {
  return <>{text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part,i)=>part.startsWith('**')&&part.endsWith('**')&&part.length>4?<strong key={i}>{part.slice(2,-2)}</strong>:part.startsWith('*')&&part.endsWith('*')&&part.length>2?<em key={i}>{part.slice(1,-1)}</em>:<span key={i}>{part}</span>)}</>;
}
// Deliberately limited preview. React escapes text; never interpret raw HTML.
function BodyPreview({body}:{body:string}) {
  const lines=body.split(/\r?\n/);
  const nodes:ReactNode[]=[];
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(!line.trim())continue;
    if(/^[-*] /.test(line)){
      const items:ReactNode[]=[];const start=i;
      while(i<lines.length&&/^[-*] /.test(lines[i])){
        items.push(<li key={i}><InlineText text={lines[i].slice(2)}/></li>);i++;
      }
      i--;
      nodes.push(<ul key={start} className="list-disc space-y-1 ps-6">{items}</ul>);
    }else if(line.startsWith('## '))nodes.push(<h2 key={i} className="pt-3 text-xl font-bold"><InlineText text={line.slice(3)}/></h2>);
    else if(line.startsWith('### '))nodes.push(<h3 key={i} className="pt-2 text-lg font-semibold"><InlineText text={line.slice(4)}/></h3>);
    else if(line.startsWith('> '))nodes.push(<blockquote key={i} className="border-s-2 border-[#b3a85c] ps-4 italic"><InlineText text={line.slice(2)}/></blockquote>);
    else nodes.push(<p key={i} className="whitespace-pre-wrap break-words"><InlineText text={line}/></p>);
  }
  return <div className="space-y-3 leading-relaxed">{nodes}</div>;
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
  const bodyRef=useRef<HTMLTextAreaElement>(null);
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
    if(status==='published'&&(!draft.excerpt.trim()||!draft.body.trim())){setError('برای انتشار آزمایشی، خلاصه و متن مقاله را تکمیل کنید.');return;}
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
  function format(prefix:string,suffix=''){
    const el=bodyRef.current;
    if(!el)return;
    const start=el.selectionStart,end=el.selectionEnd;
    const selection=draft.body.slice(start,end);
    const text=selection||(locale==='en'?'Text':'متن');
    change('body',draft.body.slice(0,start)+prefix+text+suffix+draft.body.slice(end));
    requestAnimationFrame(()=>{if(bodyRef.current===el){el.focus();el.setSelectionRange(start+prefix.length,start+prefix.length+text.length);}});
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
  const localCover=/^\/assets\/images\/[a-zA-Z0-9_/-]+\.(?:webp|png|jpe?g)$/i.test(draft.cover)?draft.cover:'';
  return <div className="space-y-5">
    {demoNotice}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" className={secondary} onClick={back}><ArrowRight size={16}/>بازگشت به آرشیو</button>
      <div className="flex flex-wrap gap-2">{languages.map(lang=><button type="button" key={lang} aria-pressed={locale===lang} className={secondary+(locale===lang?' !border-[#fff083] !text-[#fff083]':'')} onClick={()=>switchLanguage(lang)}>{languageName[lang]} <Status translation={editing.translations[lang]}/></button>)}</div>
      <button type="button" className={secondary} aria-pressed={preview} onClick={()=>setPreview(p=>!p)}>{preview?<Pencil size={16}/>:<Eye size={16}/>} {preview?'ویرایش':'پیش‌نمایش'}</button>
    </div>
    {error&&<div role="alert" className="rounded-xl bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}
    {notice&&<div role="status" className="rounded-xl bg-emerald-400/10 p-3 text-sm text-emerald-200">{notice}</div>}
    {preview?<article lang={locale} dir={dir} className="mx-auto max-w-3xl space-y-5 rounded-2xl bg-[#e9e9e9] p-6 text-[#222] sm:p-10">
      <p className="text-sm font-medium text-[#766020]">{draft.category||'Journal'}</p><h2 className="break-words text-3xl font-bold">{draft.title||'—'}</h2>
      <p className="text-lg text-neutral-600">{draft.excerpt}</p>{localCover&&<img src={localCover} alt={draft.coverAlt} className="aspect-video w-full rounded-xl object-cover"/>}
      {draft.author&&<p className="text-sm text-neutral-600">{draft.author}</p>}<BodyPreview body={draft.body}/>
    </article>:<div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className={panel+' space-y-5'}>
        <div className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">محتوای مقاله</h2><span className="text-xs text-neutral-400">{dirty?'تغییرات ذخیره نشده':'بدون تغییر ذخیره‌نشده'}</span></div>
        <Field label="عنوان مقاله"><input className={control+' text-lg font-semibold'} dir={dir} maxLength={200} value={draft.title} onChange={e=>change('title',e.target.value)}/></Field>
        <Field label="خلاصه"><textarea className={control} rows={3} dir={dir} maxLength={1000} value={draft.excerpt} onChange={e=>change('excerpt',e.target.value)}/></Field>
        <div className="space-y-2"><label htmlFor="journal-body" className="text-sm text-neutral-300">متن مقاله</label>
          <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#222] p-2" dir="ltr">
            {([['H2','## ',''],['H3','### ',''],['Bold','**','**'],['Italic','*','*'],['List','- ',''],['Quote','> ','']] as const).map(([label,prefix,suffix])=><button type="button" key={label} className="rounded-lg px-3 py-2 text-xs hover:bg-white/10 focus-visible:outline focus-visible:outline-[#fff083]" onMouseDown={e=>e.preventDefault()} onClick={()=>format(prefix,suffix)}>{label}</button>)}
          </div>
          <textarea id="journal-body" ref={bodyRef} className={control+' min-h-[330px] resize-y leading-relaxed'} dir={dir} lang={locale} maxLength={200000} value={draft.body} onChange={e=>change('body',e.target.value)}/>
          <div className="flex justify-between gap-2 text-xs text-neutral-400"><span>ویرایشگر Markdown ساده با پیش‌نمایش امن</span><span>{draft.body.trim()?draft.body.trim().split(/\s+/).length:0} واژه</span></div>
        </div>
      </div>
      <div className="space-y-4">
        <section className={panel+' space-y-4'}><h3 className="font-bold">مشخصات و تصویر</h3>
          <Field label="دسته‌بندی"><input className={control} dir={dir} maxLength={100} value={draft.category} onChange={e=>change('category',e.target.value)}/></Field>
          <Field label="نویسنده"><input className={control} dir={dir} maxLength={160} value={draft.author} onChange={e=>change('author',e.target.value)}/></Field>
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
      </div>
    </div>}
    <div className={panel+' flex flex-wrap items-center justify-between gap-3'}>
      <div className="flex flex-wrap items-center gap-2"><Status translation={editing.translations[locale]}/>{editing.translations[locale]?.status==='draft'&&<button type="button" className={secondary+' text-red-300'} onClick={removeTranslation}><Trash2 size={15}/>حذف ترجمه</button>}</div>
      <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>save('draft')}><FileText size={16}/>{editing.translations[locale]?.status==='published'?'بازگردانی به پیش‌نویس آزمایشی':'ذخیره پیش‌نویس'}</button><button type="button" className={primary} onClick={()=>save('published')}><Check size={16}/>انتشار آزمایشی</button></div>
    </div>
  </div>;
}
