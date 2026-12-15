import { useEffect, useMemo, useRef, useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { toPreviewArticle, type Locale, type Translation } from './articleDemo';
import type { JournalArticle } from '../../features/journal/data/journalData';

export const PREVIEW_READY='jirjirak-journal-preview-ready';
export const PREVIEW_DATA='jirjirak-journal-preview-data';
export const PREVIEW_ACK='jirjirak-journal-preview-ack';
export type PreviewPayload = {
  article: JournalArticle; locale: Locale; coverAlt: string; dateIso: string; authorBio: string; authorBadge: string;
};
export function ArticlePreview({draft,id,locale,resolveImage}:{draft:Translation;id:string;locale:Locale;resolveImage:(ref:string)=>string}) {
  const iframe=useRef<HTMLIFrameElement>(null);
  const [device,setDevice]=useState<'desktop'|'tablet'|'mobile'>('desktop');
  const [ready,setReady]=useState(false);
  const payload=useMemo<PreviewPayload>(()=>({article:toPreviewArticle(draft,id,resolveImage),locale,coverAlt:draft.coverAlt,dateIso:draft.date,authorBio:draft.authorBio,authorBadge:draft.authorBadge}),[draft,id,locale,resolveImage]);
  useEffect(()=>{
    function receive(event:MessageEvent){
      if(event.origin!==window.location.origin||event.source!==iframe.current?.contentWindow)return;
      if(event.data?.type===PREVIEW_ACK){setReady(true);return;}
      if(event.data?.type!==PREVIEW_READY)return;
      iframe.current?.contentWindow?.postMessage({type:PREVIEW_DATA,payload},window.location.origin);
    }
    window.addEventListener('message',receive);
    return()=>window.removeEventListener('message',receive);
  },[payload]);
  useEffect(()=>{
    if(ready)iframe.current?.contentWindow?.postMessage({type:PREVIEW_DATA,payload},window.location.origin);
  },[ready,payload]);
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-neutral-400">قالب واقعی ژورنال Vite · پیش‌نمایش واکنش‌گرا · لینک‌ها غیرفعال</p>
      <div className="flex flex-wrap gap-1" dir="ltr">
        {([{key:'desktop',label:'Desktop',Icon:Monitor},{key:'tablet',label:'Tablet',Icon:Tablet},{key:'mobile',label:'Mobile',Icon:Smartphone}] as const).map(({key,label,Icon})=><button type="button" key={key} aria-pressed={device===key} onClick={()=>setDevice(key)} className={'flex items-center gap-2 rounded-lg border px-3 py-2 text-xs '+(device===key?'border-[#fff083] text-[#fff083]':'border-white/10 text-neutral-300')}><Icon size={15}/>{label}</button>)}
      </div>
    </div>
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#151515] p-2 sm:p-3">
      <iframe ref={iframe} src="/admin/journal-preview" title="پیش‌نمایش مقاله" className="mx-auto block h-[78vh] min-h-[500px] border-0 bg-[#222]" style={{width:device==='desktop'?'100%':device==='tablet'?768:390,maxWidth:'100%'}} onLoad={()=>iframe.current?.contentWindow?.postMessage({type:PREVIEW_DATA,payload},window.location.origin)}/>
    </div>
    {!ready&&<p role="status" className="text-xs text-neutral-400">در حال آماده‌سازی پیش‌نمایش…</p>}
  </div>;
}
