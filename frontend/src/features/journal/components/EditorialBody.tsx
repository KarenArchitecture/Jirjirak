import type { ReactNode } from 'react';
import { JournalCallout, JournalBulletList } from './JournalSectionExtras';
import { localImage, previewImage, safeHref, type BodyBlock, type InlineRun } from '../editorialBody';

export function InlineContent({ runs, preview = false }: { runs: InlineRun[]; preview?: boolean }) {
  return <>{runs.map((run, index) => {
    let node: ReactNode = run.text;
    if (run.bold) node = <strong>{node}</strong>;
    if (run.italic) node = <em>{node}</em>;
    const href = safeHref(run.href || '');
    if (href) {
      const className = 'font-medium text-[#8f6b00] underline underline-offset-4 break-words';
      node = preview ? <span className={className} title={href}>{node}</span>
        : <a className={className} href={href} rel={href.startsWith('/') ? undefined : 'noopener noreferrer'}>{node}</a>;
    }
    return <span key={index}>{node}</span>;
  })}</>;
}

export function EditorialBody({ blocks, preview, isFa = false }: { blocks: BodyBlock[]; preview?: boolean; isFa?: boolean }) {
  const imageSource=(src:string)=>preview&&typeof window!=='undefined'?previewImage(src,window.location.origin):localImage(src);
  return <>{blocks.map(block => {
    switch(block.kind) {
      case 'paragraph': return <p key={block.id} className="mb-6 whitespace-pre-wrap break-words leading-relaxed text-neutral-700"><InlineContent runs={block.runs} preview={preview}/></p>;
      case 'image': return imageSource(block.src) ? <figure key={block.id} className="my-9 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="aspect-video w-full overflow-hidden bg-neutral-100"><img src={imageSource(block.src)} alt={block.alt} loading="lazy" decoding="async" className="block h-full w-full object-cover object-center"/></div>
        {block.caption && <figcaption className="px-4 py-3 text-center text-sm text-neutral-600">{block.caption}</figcaption>}
      </figure> : preview ? <p key={block.id} className="my-6 rounded-xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-500">{isFa?'تصویر انتخاب نشده':'Image not selected'}</p> : null;
      case 'quote': return block.text.trim() ? <figure key={block.id} className="my-10 p-6 sm:p-8 rounded-2xl border-s-4 border-[#8f6b00] bg-white border-t border-b border-r border-neutral-200/80 text-neutral-800 relative overflow-hidden shadow-md">
        <blockquote className="text-lg sm:text-xl font-serif italic mb-3 leading-relaxed text-neutral-900">“{block.text}”</blockquote>
        {block.citation.trim()&&<figcaption className="text-xs font-mono uppercase tracking-widest text-[#8f6b00] font-semibold">— {block.citation}</figcaption>}
      </figure> : null;
      case 'callout': return block.text.trim()?<JournalCallout key={block.id} callout={block} isFa={isFa}/>:null;
      case 'list': return <JournalBulletList key={block.id} items={block.items} title={block.title} intro={block.intro}/>;
    }
  })}</>;
}
