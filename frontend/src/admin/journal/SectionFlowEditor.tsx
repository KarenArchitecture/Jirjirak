import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Image as ImageIcon, Lightbulb, List, Plus, Quote, Text, Trash2 } from 'lucide-react';
import { RichParagraphEditor, type LinkChoice } from './RichParagraphEditor';
import { JournalCallout } from '../../features/journal/components/JournalSectionExtras';
import { JOURNAL_ARTICLES } from '../../features/journal/data/journalData';
import { blockText, insertBlock, localImage, moveBodyBlock, newBlock, type BodyBlock } from '../../features/journal/editorialBody';
import type { Locale } from './articleDemo';

const control='w-full min-w-0 rounded-xl border border-white/10 bg-[#1c1c1c] px-3 py-2.5 text-sm text-[#e9e9e9] outline-none focus:border-[#fff083]';
const small='inline-flex shrink-0 items-center justify-center rounded-lg border border-white/10 p-2 text-neutral-300 hover:border-[#fff083] hover:text-[#fff083] focus-visible:outline focus-visible:outline-[#fff083] disabled:opacity-30';
const kinds=[
  {kind:'paragraph',label:'پاراگراف',Icon:Text},
  {kind:'image',label:'تصویر',Icon:ImageIcon},
  {kind:'quote',label:'نقل‌قول',Icon:Quote},
  {kind:'callout',label:'نکته / بینش / هشدار',Icon:Lightbulb},
  {kind:'list',label:'فهرست نکات',Icon:List},
] as const;

function Field({label,children}:{label:string;children:ReactNode}){
  return <label className="grid gap-2 text-sm text-neutral-300">{label}{children}</label>;
}
function Insertion({onAdd,position}:{onAdd:(kind:BodyBlock['kind'])=>void;position:number}){
  return <div className="flex items-center gap-2 py-1">
    <span className="h-px flex-1 bg-white/10"/>
    <label className="relative flex items-center gap-1 rounded-lg border border-dashed border-white/20 bg-[#222] px-2 hover:border-[#fff083]">
      <Plus size={14} className="text-[#fff083]"/>
      <select aria-label={'افزودن بلوک در موقعیت '+(position+1)} value="" className="max-w-[210px] bg-[#222] py-2 text-xs text-neutral-300 outline-none focus:text-[#fff083]" onChange={e=>{if(e.target.value)onAdd(e.target.value as BodyBlock['kind']);}}>
        <option value="">افزودن بلوک اینجا</option>
        {kinds.map(k=><option key={k.kind} value={k.kind}>{k.label}</option>)}
      </select>
    </label>
    <span className="h-px flex-1 bg-white/10"/>
  </div>;
}

export function SectionFlowEditor({blocks,onChange,locale,choices}:{blocks:BodyBlock[];onChange:(blocks:BodyBlock[])=>void;locale:Locale;choices:LinkChoice[]}){
  const [expanded,setExpanded]=useState<string|null>(null);
  const dir=locale==='fa'?'rtl':'ltr';
  function add(index:number,kind:BodyBlock['kind']){
    const block=newBlock(kind);
    onChange(insertBlock(blocks,index,block));setExpanded(block.id);
  }
  function update(block:BodyBlock){onChange(blocks.map(b=>b.id===block.id?block:b));}
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="text-sm font-bold">ترتیب محتوای بخش</h4>
      <span className="text-xs text-neutral-400">{blocks.length} بلوک</span>
    </div>
    <p className="text-xs leading-relaxed text-neutral-400">هر نوع بلوک را در هر فاصله اضافه کنید. برای ویرایش روی کارت آن کلیک کنید؛ فلش‌ها ترتیب نمایش را تغییر می‌دهند.</p>
    <Insertion position={0} onAdd={kind=>add(0,kind)}/>
    {blocks.map((block,index)=>{
      const spec=kinds.find(k=>k.kind===block.kind)!;
      const Icon=spec.Icon,open=expanded===block.id;
      const summary=block.kind==='image'?(block.caption||block.alt||block.src):blockText(block);
      return <div key={block.id} className="space-y-2">
        <div className={'overflow-hidden rounded-xl border bg-[#222] '+(open?'border-[#fff083]/45':'border-white/10')}>
          <div className="flex items-center gap-2 p-2 sm:p-3">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 text-start hover:bg-white/5 focus-visible:outline focus-visible:outline-[#fff083]" aria-expanded={open} onClick={()=>setExpanded(open?null:block.id)}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#fff083]"><Icon size={17}/></span>
              <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-neutral-300">{index+1}. {spec.label}</span><span className="block truncate text-sm text-neutral-400" dir="auto">{summary.trim()||'بلوک خالی'}</span></span>
              <ChevronDown size={15} className={'shrink-0 text-neutral-400 '+(open?'rotate-180':'')}/>
            </button>
            <button type="button" className={small} aria-label="انتقال بلوک به بالا" disabled={index===0} onClick={()=>onChange(moveBodyBlock(blocks,index,-1))}><ArrowUp size={15}/></button>
            <button type="button" className={small} aria-label="انتقال بلوک به پایین" disabled={index===blocks.length-1} onClick={()=>onChange(moveBodyBlock(blocks,index,1))}><ArrowDown size={15}/></button>
            <button type="button" className={small+' hover:!border-red-400 hover:!text-red-300'} aria-label="حذف بلوک" onClick={()=>{if(window.confirm('این بلوک حذف شود؟')){onChange(blocks.filter(b=>b.id!==block.id));if(open)setExpanded(null);}}}><Trash2 size={15}/></button>
          </div>
          {open&&<div className="space-y-4 border-t border-white/10 p-3 sm:p-4">
            {block.kind==='paragraph'&&<RichParagraphEditor runs={block.runs} dir={dir} choices={choices} onChange={runs=>update({...block,runs})}/>}
            {block.kind==='image'&&<>
              <Field label="انتخاب تصویر موجود"><select className={control} dir="ltr" value={JOURNAL_ARTICLES.some(a=>a.image===block.src)?block.src:''} onChange={e=>{if(e.target.value)update({...block,src:e.target.value});}}><option value="">انتخاب از تصاویر ژورنال…</option>{JOURNAL_ARTICLES.map(a=><option key={a.id} value={a.image}>{a.titleEn}</option>)}</select></Field>
              <Field label="مسیر تصویر محلی"><input className={control} dir="ltr" maxLength={2048} placeholder="/assets/images/…" value={block.src} onChange={e=>update({...block,src:e.target.value})}/></Field>
              {localImage(block.src)&&<img src={localImage(block.src)} alt={block.alt} className="max-h-56 w-full rounded-lg object-contain" loading="lazy"/>}
              <Field label="متن جایگزین تصویر"><input className={control} dir={dir} maxLength={300} value={block.alt} onChange={e=>update({...block,alt:e.target.value})}/></Field>
              <Field label="شرح تصویر"><input className={control} dir={dir} maxLength={500} value={block.caption} onChange={e=>update({...block,caption:e.target.value})}/></Field>
            </>}
            {block.kind==='quote'&&<>
              <Field label="نقل‌قول"><textarea className={control} dir={dir} rows={4} maxLength={3000} value={block.text} onChange={e=>update({...block,text:e.target.value})}/></Field>
              <Field label="منبع / گوینده"><input className={control} dir={dir} maxLength={300} value={block.citation} onChange={e=>update({...block,citation:e.target.value})}/></Field>
            </>}
            {block.kind==='callout'&&<>
              <Field label="نوع"><select className={control} value={block.type} onChange={e=>update({...block,type:e.target.value as typeof block.type})}><option value="tip">Tip — راهنما</option><option value="insight">Insight — بینش</option><option value="warning">Warning — هشدار</option></select></Field>
              <Field label="عنوان نکته"><input className={control} dir={dir} maxLength={200} value={block.title} onChange={e=>update({...block,title:e.target.value})}/></Field>
              <Field label="متن نکته"><textarea className={control} dir={dir} rows={3} maxLength={3000} value={block.text} onChange={e=>update({...block,text:e.target.value})}/></Field>
              <div className="rounded-xl bg-[#e9e9e9] px-3 py-1" dir={dir}><JournalCallout isFa={locale==='fa'} callout={{type:block.type,title:block.title,text:block.text||(locale==='fa'?'نمونه متن':'Example text')}}/></div>
            </>}
            {block.kind==='list'&&<>
              <Field label="عنوان فهرست (اختیاری)"><input className={control} dir={dir} maxLength={200} value={block.title} onChange={e=>update({...block,title:e.target.value})}/></Field>
              <Field label="توضیح پیش از فهرست (اختیاری)"><textarea className={control} dir={dir} rows={3} maxLength={3000} value={block.intro} onChange={e=>update({...block,intro:e.target.value})}/></Field>
              <Field label="موارد فهرست — هر مورد در یک خط"><textarea className={control} dir={dir} rows={4} maxLength={10000} value={block.items.join('\n')} onChange={e=>update({...block,items:e.target.value.split('\n')})}/></Field>
            </>}
          </div>}
        </div>
        <Insertion position={index+1} onAdd={kind=>add(index+1,kind)}/>
      </div>;
    })}
  </div>;
}
