import { Lightbulb, Info, TriangleAlert } from 'lucide-react';

export type Callout = { type: 'tip' | 'insight' | 'warning'; title: string; text: string };

const variants = {
  tip: {
    Icon: Lightbulb,
    labelEn: 'Tip', labelFa: 'نکته',
    box: 'border-emerald-200 bg-emerald-50/80',
    icon: 'bg-emerald-700 text-white',
    title: 'text-emerald-800',
  },
  insight: {
    Icon: Info,
    labelEn: 'Insight', labelFa: 'بینش',
    box: 'border-sky-200 bg-sky-50/80',
    icon: 'bg-sky-700 text-white',
    title: 'text-sky-800',
  },
  warning: {
    Icon: TriangleAlert,
    labelEn: 'Warning', labelFa: 'هشدار',
    box: 'border-amber-300 bg-amber-50/80',
    icon: 'bg-amber-700 text-white',
    title: 'text-amber-900',
  },
} as const;

export function JournalCallout({ callout, isFa }: { callout: Callout; isFa: boolean }) {
  const variant = variants[callout.type] || variants.insight;
  const label = isFa ? variant.labelFa : variant.labelEn;
  const Icon = variant.Icon;
  return (
    <aside data-callout-type={callout.type} aria-label={label}
      className={'my-8 flex items-start gap-4 rounded-2xl border p-6 shadow-sm ' + variant.box}>
      <span className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-full ' + variant.icon}>
        <Icon size={18} strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={'mb-1 text-[11px] font-mono font-semibold uppercase tracking-wider ' + variant.title}>{label}</p>
        {callout.title.trim() && <h3 className={'mb-1 text-sm font-bold tracking-wide break-words ' + variant.title}>{callout.title}</h3>}
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-neutral-800">{callout.text}</p>
      </div>
    </aside>
  );
}

export function JournalBulletList({ items, title, intro }: { items?: string[]; title?: string; intro?: string }) {
  const points = (items || []).filter(item => item.trim());
  if (!points.length) return null;
  return (
    <div className="my-8">
      {title?.trim() && <h3 className="mb-3 text-lg font-bold tracking-tight text-neutral-900">{title}</h3>}
      {intro?.trim() && <p className="mb-4 whitespace-pre-wrap break-words leading-relaxed text-neutral-700">{intro}</p>}
      <ul className="space-y-3 ps-2">
        {points.map((point, index) => (
          <li key={index} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#8f6b00]" />
            <span className="min-w-0 break-words text-neutral-700">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
