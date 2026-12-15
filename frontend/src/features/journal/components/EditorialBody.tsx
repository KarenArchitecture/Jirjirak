import type { ReactNode } from 'react';
import { localImage, safeHref, type BodyBlock, type InlineRun } from '../editorialBody';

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

export function EditorialBody({ blocks, preview }: { blocks: BodyBlock[]; preview?: boolean }) {
  return <>{blocks.map(block => block.kind === 'paragraph'
    ? <p key={block.id} className="mb-6 whitespace-pre-wrap break-words leading-relaxed text-neutral-700"><InlineContent runs={block.runs} preview={preview}/></p>
    : localImage(block.src) ? <figure key={block.id} className="my-9 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <img src={localImage(block.src)} alt={block.alt} loading="lazy" decoding="async" className="h-auto w-full object-contain"/>
        {block.caption && <figcaption className="px-4 py-3 text-center text-sm text-neutral-600">{block.caption}</figcaption>}
      </figure> : preview ? <p key={block.id} className="my-6 rounded-xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-500">Image not selected</p> : null)}</>;
}
