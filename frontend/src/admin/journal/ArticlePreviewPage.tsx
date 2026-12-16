import { useEffect, useState } from 'react';
import { JournalArticleView } from '../../pages/JournalDetail';
import { PREVIEW_DATA, PREVIEW_READY, PREVIEW_ACK, type PreviewPayload } from './ArticlePreview';

// Only the same-origin embedding parent supplies an in-memory draft.
// Nothing is placed in a URL, storage, or API request.
export default function ArticlePreviewPage() {
  const [data,setData]=useState<PreviewPayload|null>(null);
  useEffect(()=>{
    const robots=document.createElement('meta');robots.name='robots';robots.content='noindex, nofollow';document.head.append(robots);
    if(window.parent===window)return()=>robots.remove();
    function receive(event:MessageEvent){
      if(event.origin!==window.location.origin||event.source!==window.parent||event.data?.type!==PREVIEW_DATA)return;
      const payload=event.data.payload as PreviewPayload|undefined;
      if(!payload||!['en','fa'].includes(payload.locale)||!payload.article?.contentEn||!payload.article?.contentFa)return;
      setData(payload);
      window.parent.postMessage({type:PREVIEW_ACK},window.location.origin);
    }
    window.addEventListener('message',receive);
    window.parent.postMessage({type:PREVIEW_READY},window.location.origin);
    return()=>{window.removeEventListener('message',receive);robots.remove();};
  },[]);
  if(!data)return <div className="min-h-screen bg-[#222] p-6 text-neutral-300">Article preview only.</div>;
  return <JournalArticleView key={data.article.id+'-'+data.locale} article={data.article} isFa={data.locale==='fa'} preview={{coverAlt:data.coverAlt,dateIso:data.dateIso,authorBio:data.authorBio,authorBadge:data.authorBadge}}/>;
}
