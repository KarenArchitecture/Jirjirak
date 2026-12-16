import { useLayoutEffect, useRef, useState, type ClipboardEvent } from 'react';
import { Bold, Italic, Link2, Unlink } from 'lucide-react';
import { markRange, normalizeRuns, runText, safeHref, type InlineRun, type RunMark } from '../../features/journal/editorialBody';

export type LinkChoice = { label: string; href: string };

function readRuns(root: HTMLElement): InlineRun[] {
  const runs: InlineRun[] = [];
  function walk(node: Node, marks: Omit<InlineRun, 'text'>) {
    if (node.nodeType === Node.TEXT_NODE) { runs.push({ ...marks, text: node.textContent || '' }); return; }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === 'BR') { runs.push({ ...marks, text: '\n' }); return; }
    const next = { ...marks };
    if (node.tagName === 'B' || node.tagName === 'STRONG') next.bold = true;
    if (node.tagName === 'I' || node.tagName === 'EM') next.italic = true;
    if (node.dataset.href) next.href = node.dataset.href;
    node.childNodes.forEach(child => walk(child, next));
  }
  root.childNodes.forEach(node => walk(node, {}));
  return normalizeRuns(runs);
}
function writeRuns(root: HTMLElement, runs: InlineRun[]) {
  const doc = root.ownerDocument;
  const nodes = normalizeRuns(runs).map(run => {
    let node: Node = doc.createTextNode(run.text);
    if (run.bold) { const mark = doc.createElement('strong'); mark.append(node); node = mark; }
    if (run.italic) { const mark = doc.createElement('em'); mark.append(node); node = mark; }
    if (run.href) {
      const mark = doc.createElement('span');
      mark.dataset.href = run.href;
      mark.className = 'text-[#fff083] underline underline-offset-4';
      mark.append(node); node = mark;
    }
    return node;
  });
  root.replaceChildren(...nodes);
}
function selectedOffsets(root: HTMLElement) {
  const selection = root.ownerDocument.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
  const before = range.cloneRange();
  before.selectNodeContents(root); before.setEnd(range.startContainer, range.startOffset);
  const start = before.toString().length;
  return { start, end: start + range.toString().length };
}
function restoreSelection(root: HTMLElement, start: number, end: number) {
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  function point(offset: number): [Node, number] {
    walker.currentNode = root;
    let node: Node | null;
    let remaining = offset;
    while ((node = walker.nextNode())) {
      const length = node.textContent?.length || 0;
      if (remaining <= length) return [node, remaining];
      remaining -= length;
    }
    return [root, root.childNodes.length];
  }
  const a = point(start), b = point(end), range = doc.createRange();
  range.setStart(...a); range.setEnd(...b);
  const selection = doc.getSelection();
  selection?.removeAllRanges(); selection?.addRange(range);
}
const toolbarButton = 'rounded-lg border border-white/10 p-2 hover:border-[#fff083] hover:text-[#fff083] focus-visible:outline focus-visible:outline-[#fff083]';
export function RichParagraphEditor({ runs, dir, onChange, choices }: {
  runs: InlineRun[]; dir: 'ltr' | 'rtl'; onChange: (runs: InlineRun[]) => void; choices: LinkChoice[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const savedSelection = useRef<{ start: number; end: number } | null>(null);
  const [message, setMessage] = useState('');
  useLayoutEffect(() => {
    const root = ref.current;
    if (root && JSON.stringify(readRuns(root)) !== JSON.stringify(normalizeRuns(runs))) writeRuns(root, runs);
  }, [runs]);
  function remember() {
    if (ref.current) {
      const selection = selectedOffsets(ref.current);
      if (selection) savedSelection.current = selection;
    }
  }
  function update() {
    const root = ref.current;
    if (!root) return;
    const next = readRuns(root);
    if (runText(next).length > 50000) {
      writeRuns(root, runs); setMessage('حداکثر طول پاراگراف ۵۰٬۰۰۰ نویسه است.'); return;
    }
    setMessage(''); remember(); onChange(next);
  }
  function apply(mark: RunMark, href?: string) {
    const root = ref.current;
    if (!root) return;
    const range = selectedOffsets(root) || savedSelection.current;
    if (!range || range.start === range.end) { setMessage('ابتدا بخشی از متن را انتخاب کنید.'); return; }
    if (mark === 'href' && href === undefined) {
      const input = window.prompt('آدرس داخلی /en/… یا /fa/… یا لینک HTTPS');
      if (input === null) return;
      href = safeHref(input);
      if (!href) { setMessage('آدرس مجاز نیست. از مسیر عمومی سایت یا HTTPS استفاده کنید.'); return; }
    }
    const next = markRange(readRuns(root), range.start, range.end, mark, href);
    writeRuns(root, next); root.focus(); restoreSelection(root, range.start, range.end);
    savedSelection.current = range; setMessage(''); onChange(next);
  }
  function pasteText(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    const root = ref.current, selection = root?.ownerDocument.getSelection();
    if (!root || !selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return;
    const text = event.clipboardData.getData('text/plain').replace(/\r?\n/g, ' ');
    if (runText(readRuns(root)).length - range.toString().length + text.length > 50000) {
      setMessage('متن چسبانده‌شده بیش از حد طولانی است.'); return;
    }
    range.deleteContents();
    const node = root.ownerDocument.createTextNode(text);
    range.insertNode(node); range.setStartAfter(node); range.collapse(true);
    selection.removeAllRanges(); selection.addRange(range); update();
  }
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center gap-1.5" dir="ltr" onMouseDown={event => { if ((event.target as HTMLElement).closest('button')) event.preventDefault(); }}>
      <button type="button" title="Bold" aria-label="Bold" className={toolbarButton} onClick={()=>apply('bold')}><Bold size={16}/></button>
      <button type="button" title="Italic" aria-label="Italic" className={toolbarButton} onClick={()=>apply('italic')}><Italic size={16}/></button>
      <button type="button" title="Insert link" aria-label="Insert link" className={toolbarButton} onClick={()=>apply('href')}><Link2 size={16}/></button>
      <button type="button" title="Remove link" aria-label="Remove link" className={toolbarButton} onClick={()=>apply('href','')}><Unlink size={16}/></button>
      <select aria-label="Insert internal link" className="min-w-0 max-w-full rounded-lg border border-white/10 bg-[#1c1c1c] p-2 text-xs" value="" onMouseDown={remember} onFocus={remember}
        onChange={e=>{if(e.target.value)apply('href',e.target.value);}}>
        <option value="">Internal link…</option>{choices.map(c=><option key={c.href} value={c.href}>{c.label}</option>)}
      </select>
    </div>
    <div ref={ref} dir={dir} contentEditable suppressContentEditableWarning role="textbox" aria-label="متن پاراگراف" aria-multiline="false"
      className="min-h-24 whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#1c1c1c] p-3 text-sm leading-relaxed outline-none focus:border-[#fff083]"
      onInput={update} onMouseUp={remember} onKeyUp={remember} onBlur={remember}
      onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();setMessage('برای پاراگراف جدید، دکمه افزودن پاراگراف را بزنید.');}if((e.ctrlKey||e.metaKey)&&['b','i'].includes(e.key.toLowerCase())){e.preventDefault();apply(e.key.toLowerCase()==='b'?'bold':'italic');}}}
      onPaste={pasteText} onDrop={e=>e.preventDefault()}/>
    {message&&<p role="status" className="text-xs text-amber-200">{message}</p>}
  </div>;
}
