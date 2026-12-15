// Typed, UI-side editorial content. No raw HTML and no backend contract implied.
export type InlineRun = { text: string; bold?: boolean; italic?: boolean; href?: string };
export type ParagraphBlock = { id: string; kind: 'paragraph'; runs: InlineRun[] };
export type ImageBlock = { id: string; kind: 'image'; src: string; alt: string; caption: string };
export type QuoteBlock = { id:string; kind:'quote'; text:string; citation:string };
export type CalloutBlock = { id:string; kind:'callout'; type:'tip'|'insight'|'warning'; title:string; text:string };
export type ListBlock = { id:string; kind:'list'; title:string; intro:string; items:string[] };
export type BodyBlock = ParagraphBlock | ImageBlock | QuoteBlock | CalloutBlock | ListBlock;

export function newBlock(kind: BodyBlock['kind']): BodyBlock {
  switch(kind) {
    case 'paragraph': return newParagraph();
    case 'image': return newImage();
    case 'quote': return {id:crypto.randomUUID(),kind,text:'',citation:''};
    case 'callout': return {id:crypto.randomUUID(),kind,type:'tip',title:'',text:''};
    case 'list': return {id:crypto.randomUUID(),kind,title:'',intro:'',items:[]};
  }
}
export function insertBlock(blocks: BodyBlock[], index:number, block:BodyBlock):BodyBlock[] {
  const next=[...blocks];
  next.splice(Math.max(0,Math.min(index,next.length)),0,block);
  return next;
}
export function moveBodyBlock(blocks:BodyBlock[], index:number, delta:number):BodyBlock[] {
  const target=index+delta;
  if(index<0||index>=blocks.length||target<0||target>=blocks.length)return blocks;
  const next=[...blocks];
  [next[index],next[target]]=[next[target],next[index]];
  return next;
}
export function blockText(block:BodyBlock,resolveImage=localImage):string {
  switch(block.kind){
    case 'paragraph': return runText(block.runs);
    case 'image': return resolveImage(block.src)?block.caption:'';
    case 'quote': return block.text.trim()?[block.text,block.citation].join(' '):'';
    case 'callout': return block.text.trim()?[block.title,block.text].join(' '):'';
    case 'list': return block.items.some(item=>item.trim())?[block.title,block.intro,...block.items].join(' '):'';
  }
}
export function cleanBlock(block:BodyBlock,resolveImage=localImage):BodyBlock {
  switch(block.kind){
    case 'paragraph': return {...block,runs:normalizeRuns(block.runs)};
    case 'image': return {...block,src:resolveImage(block.src)};
    case 'list': return {...block,items:block.items.map(item=>item.trim()).filter(Boolean)};
    default: return {...block};
  }
}

export function localImage(path: string) {
  return /^\/assets\/images\/[a-zA-Z0-9_/-]+\.(?:webp|png|jpe?g)$/i.test(path) ? path : '';
}

// Object URLs are allowed only in the same-origin, in-memory admin preview.
export function previewImage(path:string,origin:string){
  if(localImage(path))return path;
  const prefix='blob:'+origin+'/';
  if(!path.startsWith(prefix))return '';
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(path.slice(prefix.length))?path:'';
}

// Only localized public URLs or HTTPS links. No schemes such as javascript: or data:,
// protocol-relative destinations, admin URLs, credentials, or path traversal.
export function safeHref(value: string): string {
  const href = value.trim();
  if (!href || /[\u0000-\u0020\u007f\\]/.test(href)) return '';
  try {
    if (href.startsWith('/')) {
      const decoded = decodeURIComponent(href);
      if (decoded.includes('\\') || decoded.includes('//') || decoded.split(/[/?#]/).some(s => s === '..' || s === '.')) return '';
      if (!/^\/(en|fa)(?:\/(?:journal(?:\/[\p{L}\p{M}\p{Nd}_-]+)?|services|work|about|contact|departments\/[\p{L}\p{M}\p{Nd}_-]+))?\/?$/u.test(decoded)) return '';
      return href;
    }
    const url = new URL(href);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function normalizeRuns(runs: InlineRun[]): InlineRun[] {
  const result: InlineRun[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const href = safeHref(run.href || '');
    const next: InlineRun = { text: run.text, ...(run.bold ? { bold: true } : {}), ...(run.italic ? { italic: true } : {}), ...(href ? { href } : {}) };
    const previous = result[result.length - 1];
    if (previous && previous.bold === next.bold && previous.italic === next.italic && previous.href === next.href) previous.text += next.text;
    else result.push(next);
  }
  return result;
}

export const runText = (runs: InlineRun[]) => runs.map(r => r.text).join('');
export type RunMark = 'bold' | 'italic' | 'href';

// Apply a formatting change only to selected character offsets; preserve other marks.
export function markRange(runs: InlineRun[], start: number, end: number, mark: RunMark, value?: string): InlineRun[] {
  const normalized = normalizeRuns(runs);
  start = Math.max(0, start);
  end = Math.min(runText(normalized).length, end);
  if (start >= end) return normalized;
  let cursor = 0;
  const selected = normalized.filter(r => {
    const overlap = cursor < end && cursor + r.text.length > start;
    cursor += r.text.length;
    return overlap;
  });
  const enabled = mark !== 'href' && !selected.every(r => !!r[mark]);
  const href = mark === 'href' ? safeHref(value || '') : '';
  cursor = 0;
  const result: InlineRun[] = [];
  for (const run of normalized) {
    const a = Math.max(0, Math.min(run.text.length, start - cursor));
    const b = Math.max(0, Math.min(run.text.length, end - cursor));
    cursor += run.text.length;
    if (a >= b) { result.push(run); continue; }
    result.push({ ...run, text: run.text.slice(0, a) });
    const middle = { ...run, text: run.text.slice(a, b) };
    if (mark === 'href') { if (href) middle.href = href; else delete middle.href; }
    else if (enabled) middle[mark] = true;
    else delete middle[mark];
    result.push(middle, { ...run, text: run.text.slice(b) });
  }
  return normalizeRuns(result);
}

export function newParagraph(): ParagraphBlock {
  return { id: crypto.randomUUID(), kind: 'paragraph', runs: [] };
}
export function newImage(): ImageBlock {
  return { id: crypto.randomUUID(), kind: 'image', src: '', alt: '', caption: '' };
}
