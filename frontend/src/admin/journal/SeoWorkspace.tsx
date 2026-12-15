import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, AlertTriangle, Search, Share2, X } from 'lucide-react';
import { MediaField } from './MediaPicker';
import type { MediaLibrary } from './mediaLibrary';
import { suggestSlug, type DemoArticle, type Locale, type Translation } from './articleDemo';
import { articlePath, auditLinks, projectedAlternates, publicationReview, seoDisplay, type ReviewItem, type LinkFinding } from './seoReview';

const panel='min-w-0 space-y-4 rounded-2xl border border-white/10 bg-[#2c2c2c] p-4 sm:p-5';
const input='w-full min-w-0 rounded-xl border border-white/10 bg-[#1c1c1c] px-3 py-2.5 text-sm text-[#e9e9e9] outline-none focus:border-[#fff083]';
const button='rounded-xl border border-white/15 px-4 py-2.5 text-sm hover:border-[#fff083] hover:text-[#fff083]';
type Props={draft:Translation;locale:Locale;id:string;articles:DemoArticle[];library:MediaLibrary;onChange:<K extends keyof Translation>(key:K,value:Translation[K])=>void};
function Field({label,hint,children}:{label:string;hint?:string;children:ReactNode}){
  return <label className="grid gap-2 text-sm text-neutral-300">{label}{children}{hint&&<small className="text-xs text-neutral-400">{hint}</small>}</label>;
}
const linkLabels:Record<LinkFinding['status'],string>={known:'مسیر شناخته‌شده',draft:'مقصد پیش‌نویس',unknown:'مقصد ناشناخته',self:'لینک به همین مقاله','cross-language':'زبان متفاوت',external:'خارجی — بررسی نشده',unsafe:'آدرس نامعتبر'};
function ReviewList({items}:{items:ReviewItem[]}){
  return <ul className="space-y-2">{items.map((item,i)=><li key={i} className="flex items-start gap-2 text-sm">
    {item.ok?<Check size={16} className="mt-0.5 shrink-0 text-emerald-300"/>:<AlertTriangle size={16} className={'mt-0.5 shrink-0 '+(item.required?'text-red-300':'text-amber-200')}/>}
    <span>{item.label}<span className="sr-only">{item.ok?' — تکمیل':' — نیاز به بررسی'}</span>{item.required&&!item.ok&&<span className="ms-2 text-xs text-red-300">الزامی</span>}</span>
  </li>)}</ul>;
}
export function SeoWorkspace({draft,locale,id,articles,library,onChange}:Props){
  const [tab,setTab]=useState<'search'|'social'|'review'>('search');
  const dir=locale==='fa'?'rtl':'ltr';
  const seo=seoDisplay(draft),path=articlePath(locale,draft.slug),alternates=projectedAlternates(draft,locale,id,articles);
  const reviews=publicationReview(draft,locale,id,articles,library.resolve);
  const links=auditLinks(draft,locale,id,articles);
  const image=library.resolve(seo.socialImage);
  return <div className="space-y-4">
    <nav aria-label="تنظیمات سئو" className="flex flex-wrap gap-2">
      {([['search','جست‌وجو'],['social','اشتراک‌گذاری'],['review','بررسی لینک‌ها و انتشار']] as const).map(([key,label])=><button key={key} type="button" aria-pressed={tab===key} className={button+' flex-1 '+(tab===key?'!border-[#fff083] !text-[#fff083]':'')} onClick={()=>setTab(key)}>{label}</button>)}
    </nav>
    {tab==='search'&&<div className="grid gap-4 xl:grid-cols-2">
      <section className={panel}><h3 className="font-bold">عنوان، توضیحات و نشانی مقاله</h3>
        <Field label="شناسه URL"><input className={input} dir="ltr" maxLength={120} value={draft.slug} onChange={e=>onChange('slug',e.target.value)}/></Field>
        <button type="button" className={button} onClick={()=>onChange('slug',suggestSlug(draft.title,locale))}>ساخت شناسه از عنوان</button>
        <Field label="عنوان SEO" hint={seo.title.length+' نویسه · خالی باشد از عنوان مقاله استفاده می‌شود.'}><input className={input} dir={dir} maxLength={200} value={draft.seoTitle} onChange={e=>onChange('seoTitle',e.target.value)}/></Field>
        <Field label="توضیحات SEO" hint={seo.description.length+' نویسه · خالی باشد از خلاصه استفاده می‌شود.'}><textarea className={input} dir={dir} maxLength={500} rows={4} value={draft.seoDescription} onChange={e=>onChange('seoDescription',e.target.value)}/></Field>
        <p className="text-xs leading-relaxed text-neutral-400">طول متن صرفاً راهنمای ویرایشی است. نمایش واقعی نتیجه جست‌وجو ممکن است متفاوت باشد.</p>
      </section>
      <section className={panel}><h3 className="flex items-center gap-2 font-bold"><Search size={17}/>پیش‌نمایش نتیجه جست‌وجو</h3>
        <div lang={locale} dir={dir} className="space-y-2 rounded-xl bg-[#191919] p-4"><p className="text-xs text-neutral-400">{locale==='en'?'Jirjirak Studio':'استودیو جیرجیرک'}</p><p dir="ltr" className="break-all text-xs text-emerald-300">{path||'—'}</p><p className="break-words text-lg text-blue-300">{seo.title||'—'}</p><p className="break-words text-sm text-neutral-300">{seo.description||'—'}</p></div>
        <div className="space-y-2 border-t border-white/10 pt-3"><h4 className="text-sm font-semibold">نشانی اصلی (Canonical)</h4><p dir="ltr" className="break-all rounded-lg bg-[#191919] p-2 text-xs">{path||'شناسه نامعتبر'}</p>
        <h4 className="text-sm font-semibold">زبان‌های جایگزین (hreflang) پس از انتشار آزمایشی</h4>
        {alternates.length?alternates.map(a=><div key={a.locale} className="flex flex-wrap gap-2 rounded-lg bg-[#191919] p-2 text-xs" dir="ltr"><b>{a.locale}</b><span className="min-w-0 break-all text-neutral-300">{a.path}</span></div>):<p className="text-xs text-amber-200">ابتدا شناسه معتبر و یکتا تعیین کنید.</p>}
        <p className="text-xs leading-relaxed text-neutral-400">فقط نسخه فعلی در صورت انتشار و ترجمه‌های منتشرشده آزمایشی در این پیش‌نمایش لحاظ می‌شوند. دامنه واقعی در زمان استقرار تعیین می‌شود. هیچ متادیتا یا ایندکسی تغییر نمی‌کند.</p></div>
      </section>
    </div>}
    {tab==='social'&&<div className="grid gap-4 xl:grid-cols-2">
      <section className={panel}><h3 className="font-bold">متادیتای اشتراک‌گذاری (Open Graph / X)</h3>
        <Field label="عنوان اشتراک‌گذاری" hint="اختیاری؛ پیش‌فرض عنوان SEO"><input className={input} dir={dir} maxLength={200} value={draft.socialTitle} onChange={e=>onChange('socialTitle',e.target.value)}/></Field>
        <Field label="توضیحات اشتراک‌گذاری" hint="اختیاری؛ پیش‌فرض توضیحات SEO"><textarea className={input} dir={dir} maxLength={500} rows={3} value={draft.socialDescription} onChange={e=>onChange('socialDescription',e.target.value)}/></Field>
        <MediaField library={library} value={draft.socialImage} onChange={value=>onChange('socialImage',value)} label="تصویر اختصاصی اشتراک‌گذاری (اختیاری)" ratio="16:9"/>
        {draft.socialImage?<Field label="متن جایگزین تصویر اشتراک‌گذاری"><input className={input} dir={dir} maxLength={300} value={draft.socialImageAlt} onChange={e=>onChange('socialImageAlt',e.target.value)}/></Field>:<p className="text-xs text-neutral-400">از تصویر شاخص و متن جایگزین آن استفاده می‌شود.</p>}
      </section>
      <section className={panel}><h3 className="flex items-center gap-2 font-bold"><Share2 size={17}/>پیش‌نمایش کارت شبکه اجتماعی</h3>
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#191919]" lang={locale} dir={dir}>
          <div className="aspect-[1.91/1] w-full overflow-hidden bg-[#151515]">{image?<img src={image} alt={seo.socialImageAlt} className="block h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-xs text-neutral-400">تصویر انتخاب نشده</div>}</div>
          <div className="space-y-2 p-4"><p className="text-xs text-neutral-400">{locale==='en'?'Jirjirak Studio':'استودیو جیرجیرک'}</p><p className="break-words font-bold">{seo.socialTitle||'—'}</p><p className="break-words text-sm text-neutral-300">{seo.socialDescription||'—'}</p><p dir="ltr" className="break-all text-xs text-neutral-400">{path||'—'}</p></div>
        </div><p className="text-xs text-neutral-400">نمایش تقریبی کارت بزرگ تصویر؛ هر شبکه اجتماعی ممکن است آن را متفاوت نمایش دهد. تصویر موقت باید پیش از انتشار واقعی به سرور منتقل شود.</p>
      </section>
    </div>}
    {tab==='review'&&<div className="grid gap-4 xl:grid-cols-2">
      <section className={panel}><h3 className="font-bold">بررسی قبل از انتشار</h3><ReviewList items={reviews}/><p className="text-xs text-neutral-400">موارد غیرالزامی توصیه ویرایشی هستند، نه امتیاز رتبه‌بندی. وضعیت دسترسی واقعی تصاویر، ریدایرکت‌ها و ایندکس باید پس از اتصال API بررسی شود.</p></section>
      <section className={panel}><h3 className="font-bold">لینک‌های داخل مقاله ({links.length})</h3>
        {!links.length&&<p className="text-sm text-neutral-400">لینکی در پاراگراف‌ها درج نشده است.</p>}
        <div className="max-h-[480px] space-y-2 overflow-y-auto">{links.map((link,i)=><div key={i} className="rounded-lg border border-white/10 p-3"><div className="flex flex-wrap justify-between gap-2"><b dir="auto" className="min-w-0 break-words text-sm">{link.anchor}</b><span className={'text-xs '+(link.status==='known'?'text-emerald-300':'text-amber-200')}>{linkLabels[link.status]}</span></div><p className="mt-1 break-all text-xs text-neutral-400" dir="ltr">{link.href}</p></div>)}</div>
        <p className="text-xs leading-relaxed text-neutral-400">مسیرهای داخلی با فهرست صفحات و وضعیت انتشار آزمایشی مقایسه می‌شوند. درخواست شبکه ارسال نمی‌شود؛ لینک‌های خارجی و صحت پاسخ HTTP بررسی نشده‌اند.</p>
      </section>
    </div>}
  </div>;
}
export function PublicationDialog({items,onClose,onConfirm}:{items:ReviewItem[];onClose:()=>void;onConfirm:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  const blocked=items.some(i=>i.required&&!i.ok);
  useEffect(()=>{const el=ref.current;el?.showModal();return()=>el?.close();},[]);
  return <dialog ref={ref} dir="rtl" aria-label="بررسی انتشار آزمایشی" onCancel={e=>{e.preventDefault();onClose();}} className="m-auto max-h-[90dvh] w-[min(620px,95vw)] max-w-none overflow-y-auto rounded-2xl border border-white/15 bg-[#252525] p-0 text-[#e9e9e9] backdrop:bg-black/70">
    <header className="sticky top-0 flex items-center justify-between gap-2 border-b border-white/10 bg-[#252525] p-4"><h3 className="font-bold">بررسی نهایی انتشار آزمایشی</h3><button type="button" aria-label="بستن" className={button} onClick={onClose}><X size={16}/></button></header>
    <div className="space-y-4 p-5"><p className="text-sm text-neutral-300">این عملیات فقط وضعیت زبان انتخاب‌شده را در داده آزمایشی تغییر می‌دهد؛ هیچ مقاله‌ای در سایت منتشر نمی‌شود.</p><ReviewList items={items}/>{blocked&&<p role="alert" className="text-sm text-red-300">موارد الزامی را پیش از انتشار تکمیل کنید.</p>}</div>
    <footer className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-white/10 bg-[#252525] p-4"><button type="button" className={button} onClick={onClose}>بازگشت به ویرایش</button><button type="button" disabled={blocked} className="rounded-xl bg-[#fff083] px-4 py-2.5 text-sm font-bold text-[#222] disabled:opacity-40" onClick={onConfirm}>تأیید انتشار آزمایشی</button></footer>
  </dialog>;
}
