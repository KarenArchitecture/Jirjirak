import { useEffect, useState, type FormEvent } from 'react';
import { BUDGET_TIERS, PROJECT_TIERS, TIMELINE_TIERS } from '../features/landing/components/ContactTiersColumn';

type Category = {
  id: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  displayOrder: number;
  isActive: boolean;
};
type ProjectRequest = {
  id: string;
  name: string;
  email: string;
  mobileNumber: string | null;
  message: string | null;
  createdAt: string;
  scope: number;
  timeline: number | null;
  budget: number | null;
  status: string;
  services: { serviceCategoryId: string; titleFa: string }[];
};
const initialCategory: Category = {
  id: '', titleFa: '', titleEn: '', descFa: '', descEn: '', displayOrder: 0, isActive: true,
};
const statuses = [
  ['new', 'جدید'],
  ['in_review', 'در حال بررسی'],
  ['contacted', 'تماس گرفته شد'],
  ['closed', 'بسته شده'],
];
const control = 'rounded-lg border border-white/20 bg-[#292929] p-2';
const button = control + ' hover:border-[#fff083] disabled:opacity-50';
const card = 'space-y-3 rounded-xl border border-white/10 bg-[#272727] p-4';
const categoryFields = [
  ['titleFa', 'عنوان فارسی', 160],
  ['titleEn', 'عنوان انگلیسی', 160],
  ['descFa', 'توضیح فارسی', 500],
  ['descEn', 'توضیح انگلیسی', 500],
] as const;

function CopyMobile({ number }: { number: string }) {
  const [feedback, setFeedback] = useState('');
  return <span className="inline-flex flex-wrap items-center gap-2">
    <bdi dir="ltr">{number}</bdi>
    <button type="button" className={button} onClick={async () => {
      try {
        await navigator.clipboard.writeText(number);
        setFeedback('کپی شد');
      } catch {
        setFeedback('کپی خودکار انجام نشد.');
      }
    }}>کپی شماره</button>
    <span role="status" className="text-sm text-neutral-300">{feedback}</span>
  </span>;
}

export function IntakePanel({ tab }: { tab: 'categories' | 'requests' }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [requests, setRequests] = useState<ProjectRequest[]>([]);
  const [draft, setDraft] = useState<Category | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [reload, setReload] = useState(0);
  const [keyInput, setKeyInput] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const base = '/api/admin/' + (tab === 'categories' ? 'service-categories' : 'project-requests');

  async function request(path: string, options?: RequestInit) {
    const response = await fetch(base + path, {
      ...options,
      cache: 'no-store',
      headers: {
        ...(adminKey && { 'X-Admin-Key': adminKey }),
        ...(options?.body && { 'Content-Type': 'application/json' }),
      },
    });
    if (response.status === 401) throw new Error('کلید مدیریت را وارد کنید.');
    if (!response.ok) throw new Error('عملیات انجام نشد. دوباره تلاش کنید.');
    return response;
  }

  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError('');
    request(tab === 'requests' ? '?offset=' + offset : '', { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (tab === 'categories') setCategories(data);
        else {
          setRequests(data.items);
          setHasMore(data.hasMore);
        }
      })
      .catch((err: Error) => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [tab, offset, adminKey, reload]);

  async function mutate(path: string, options: RequestInit, onSuccess?: () => void) {
    setBusy(true);
    setError('');
    try {
      await request(path, options);
      onSuccess?.();
      setReload((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات انجام نشد.');
      setBusy(false);
    }
  }

  function saveCategory(event: FormEvent) {
    event.preventDefault();
    if (!draft || busy) return;
    void mutate(draft.id ? '/' + draft.id : '', {
      method: draft.id ? 'PUT' : 'POST',
      body: JSON.stringify(draft),
    }, () => setDraft(null));
  }

  return <div className="space-y-4">
    <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
      event.preventDefault();
      setCategories([]);
      setRequests([]);
      setHasMore(false);
      setAdminKey(keyInput.trim());
      setKeyInput('');
      setReload((value) => value + 1);
    }}>
      <label className="grid gap-1 text-sm">کلید مدیریت در محیط انتشار
        <input className={control} type="password" autoComplete="off" dir="ltr" value={keyInput}
          onChange={(event) => setKeyInput(event.target.value)} />
      </label>
      <button className={button} disabled={busy}>اعمال کلید</button>
      <button className={button} type="button" disabled={busy} onClick={() => setReload((value) => value + 1)}>بارگذاری مجدد</button>
    </form>
    {error && <p role="alert" className="text-red-300">{error}</p>}
    {busy && <p role="status">در حال پردازش…</p>}
    {tab === 'categories' ? <>
      <button className={button} disabled={busy} onClick={() => setDraft({ ...initialCategory })}>افزودن دسته خدمات</button>
      {draft && <form className={card} onSubmit={saveCategory}>
        <div className="grid gap-3 sm:grid-cols-2">
          {categoryFields.map(([field, label, maxLength]) => <label className="grid gap-1" key={field}>{label}
            <input className={control} dir={field.endsWith('En') ? 'ltr' : 'rtl'} maxLength={maxLength}
              required={field.startsWith('title')} value={draft[field]}
              onChange={(event) => setDraft({ ...draft, [field]: event.target.value })} />
          </label>)}
          <label className="grid gap-1">ترتیب نمایش
            <input className={control} type="number" min={0} max={9999} required value={draft.displayOrder}
              onChange={(event) => setDraft({ ...draft, displayOrder: event.target.valueAsNumber })} />
          </label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.isActive}
            onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} /> نمایش در فرم</label>
        </div>
        <div className="flex gap-2">
          <button className={button} disabled={busy}>ذخیره</button>
          <button className={button} type="button" onClick={() => setDraft(null)}>انصراف</button>
        </div>
      </form>}
      {categories.map((item) => <article className={card} key={item.id}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span><b>{item.titleFa}</b> · {item.isActive ? 'فعال' : 'غیرفعال'} · {item.displayOrder}</span>
          <div className="flex gap-2">
            <button className={button} disabled={busy} onClick={() => setDraft({ ...item })}>ویرایش</button>
            {item.isActive && <button className={button} disabled={busy}
              onClick={() => void mutate('/' + item.id, { method: 'DELETE' })}>غیرفعال کردن</button>}
          </div>
        </div>
      </article>)}
    </> : <>
      {!busy && !error && !requests.length && <p>درخواستی در این صفحه وجود ندارد.</p>}
      {requests.map((item) => <article className={card} key={item.id}>
        <div className="flex flex-wrap justify-between gap-2">
          <b>{item.name}</b>
          <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('fa-IR')}</time>
        </div>
        <p><b>ایمیل</b> <bdi>{item.email}</bdi></p>
        <div className="flex flex-wrap items-center gap-2">
          <b>شماره همراه</b>
          {item.mobileNumber ? <CopyMobile number={item.mobileNumber} /> : <span>ثبت نشده</span>}
        </div>
        <p><b>خدمات</b> {item.services.map((service) => service.titleFa).join('، ')}</p>
        <dl className="grid gap-2 sm:grid-cols-3">
          <div><dt>مقیاس</dt><dd>{PROJECT_TIERS[item.scope]?.titleFa ?? '—'}</dd></div>
          <div><dt>زمان‌بندی</dt><dd>{item.timeline === null ? 'مشخص نشده' : TIMELINE_TIERS[item.timeline]?.labelFa}</dd></div>
          <div><dt>بودجه</dt><dd>{item.budget === null ? 'مشخص نشده' : BUDGET_TIERS[item.budget]?.labelFa}</dd></div>
        </dl>
        {item.message && <p className="whitespace-pre-wrap break-words" dir="auto">{item.message}</p>}
        <label className="flex items-center gap-2">وضعیت پیگیری
          <select className={control} value={item.status} disabled={busy} onChange={(event) => {
            void mutate('/' + item.id + '/status', {
              method: 'PATCH',
              body: JSON.stringify({ status: event.target.value }),
            });
          }}>
            {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </article>)}
      <div className="flex gap-2">
        <button className={button} disabled={busy || offset === 0} onClick={() => setOffset(offset - 25)}>صفحه قبل</button>
        <button className={button} disabled={busy || !hasMore} onClick={() => setOffset(offset + 25)}>صفحه بعد</button>
      </div>
    </>}
  </div>;
}
