import { useState } from 'react';
import { ChevronDown, FolderKanban, Inbox, Tags, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const groups = [
  {
    id: 'content',
    label: 'مدیریت محتوا',
    items: [
      { id: 'projects', label: 'پروژه‌ها (پورتفولیو)', Icon: FolderKanban },
      { id: 'journal', label: 'مقالات (ژورنال)', Icon: BookOpen },
      { id: 'categories', label: 'دسته‌های خدمات', Icon: Tags },
    ],
  },
  {
    id: 'business',
    label: 'کسب‌وکار',
    items: [{ id: 'requests', label: 'درخواست‌ها', Icon: Inbox }],
  },
] as const;

export type AdminTab = (typeof groups)[number]['items'][number]['id'];

export function adminTabLabel(tab: AdminTab) {
  for (const group of groups) {
    const item = group.items.find((entry) => entry.id === tab);
    if (item) return item.label;
  }
}

export function AdminSidebar({ tab, onSelect }: { tab: AdminTab; onSelect: (tab: AdminTab) => void }) {
  const [expanded, setExpanded] = useState({ content: true, business: true });
  return (
    <aside className="select-none border-b border-white/10 bg-[#1b1b1b] p-5 lg:fixed lg:inset-y-0 lg:right-0 lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-l">
      <Link to="/" className="mb-6 flex items-center gap-3 lg:mb-10">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#222]">
          <img src="/favicon.svg" alt="" className="h-7 w-7 object-contain" />
        </span>
        <span><b className="block">JIRJIRAK</b><small className="text-neutral-400">پنل مدیریت استودیو</small></span>
      </Link>
      <nav aria-label="بخش‌های مدیریت" className="space-y-4">
        {groups.map((group) => (
          <section key={group.id} className="border-t border-white/10 pt-3">
            <button type="button" aria-expanded={expanded[group.id]} aria-controls={`admin-nav-${group.id}`}
              onClick={() => setExpanded((current) => ({ ...current, [group.id]: !current[group.id] }))}
              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-neutral-300 hover:bg-white/5 focus-visible:outline focus-visible:outline-[#fff083]">
              {group.label}
              <ChevronDown size={16} aria-hidden="true"
                className={`transition-transform motion-reduce:transition-none ${expanded[group.id] ? 'rotate-180' : ''}`} />
            </button>
            <div id={`admin-nav-${group.id}`} inert={!expanded[group.id]}
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-in-out motion-reduce:transition-none ${expanded[group.id]
                ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
              <div className="min-h-0 overflow-hidden">
                <ul className="mt-1 space-y-1">
              {group.items.map(({ id, label, Icon }) => (
                <li key={id}>
                  <button type="button" aria-current={tab === id ? 'page' : undefined}
                    onClick={() => onSelect(id)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-start text-sm ${tab === id
                      ? 'border-[#fff083]/20 bg-[#fff083]/10 text-[#fff083]'
                      : 'border-transparent text-neutral-300 hover:bg-white/5'}`}>
                    <Icon size={17} aria-hidden="true" />
                    {label}
                  </button>
                </li>
              ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}
