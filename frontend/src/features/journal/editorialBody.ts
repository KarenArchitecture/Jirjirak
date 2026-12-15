// Typed, UI-side editorial content. No raw HTML and no backend contract implied.
export type InlineRun = { text: string; bold?: boolean; italic?: boolean; href?: string };
export type ParagraphBlock = { id: string; kind: 'paragraph'; runs: InlineRun[] };
export type ImageBlock = { id: string; kind: 'image'; src: string; alt: string; caption: string };
export type BodyBlock = ParagraphBlock | ImageBlock;

export function localImage(path: string) {
  return /^\/assets\/images\/[a-zA-Z0-9_/-]+\.(?:webp|png|jpe?g)$/i.test(path) ? path : '';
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
