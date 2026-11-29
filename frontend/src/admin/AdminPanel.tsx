import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BriefcaseBusiness, Check, ExternalLink, FolderKanban, Image, LayoutDashboard, LogOut, Pencil, Plus, Search, ShieldCheck, Trash2, X } from 'lucide-react';

type Metric={labelEn:string;labelFa:string;value:string};
type Project={id:string;slug:string;department:string;titleEn:string;titleFa:string;categoryEn:string;categoryFa:string;descriptionEn:string;descriptionFa:string;imageUrl:string;accentColor:string;projectUrl:string|null;year:string|null;client:string|null;techStack:string[];metrics:Metric[];isPublished:boolean;displayOrder:number;createdAt:string;updatedAt:string};
type Draft=Omit<Project,'id'|'createdAt'|'updatedAt'>;
const blank:Draft={slug:'',department:'web-dev',titleEn:'',titleFa:'',categoryEn:'',categoryFa:'',descriptionEn:'',descriptionFa:'',imageUrl:'',accentColor:'#fff083',projectUrl:'',year:'',client:'',techStack:[],metrics:[],isPublished:false,displayOrder:0};
const categories=[['web-dev','وب و توسعه'],['branding','برندینگ و هویت'],['game','بازی و سه‌بعدی'],['seo-analytics','سئو و رشد'],['creative','استودیو خلاقیت'],['marketing','دیجیتال مارکتینگ'],['academy','آموزش و آکادمی']] as const;
const fieldClass='mt-2 w-full rounded-xl border border-white/10 bg-[#1c1c1c] px-3 py-3 text-[#e9e9e9] outline-none focus:border-[#fff083]';

export default function AdminPanel(){
 const [key,setKey]=useState(()=>sessionStorage.getItem('jirjirak-admin-key')||'local-dev-admin-key');
 const [ok,setOk]=useState(false),[projects,setProjects]=useState<Project[]>([]),[busy,setBusy]=useState(false);
 const [error,setError]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState('all');
 const [editing,setEditing]=useState<Project|null|undefined>(undefined),[draft,setDraft]=useState<Draft>(blank),[saving,setSaving]=useState(false);
 const request=useCallback(async(path:string,init?:RequestInit)=>{
   const res=await fetch(path,{...init,headers:{'Content-Type':'application/json','X-Admin-Key':key,...init?.headers}});
   if(res.status===401)throw new Error('کلید مدیر معتبر نیست.');
   if(!res.ok){const data=await res.json().catch(()=>({}));throw new Error(data.error||'درخواست ناموفق بود. API را بررسی کنید.');}
   return res.status===204?null:res.json();
 },[key]);
 const load=useCallback(async()=>{
   setBusy(true);setError('');
   try{const data=await request('/api/admin/projects');setProjects(data);setOk(true);sessionStorage.setItem('jirjirak-admin-key',key);}
   catch(e){setOk(false);setError(e instanceof Error?e.message:'اتصال API برقرار نشد.');}
   finally{setBusy(false);}
 },[key,request]);
 useEffect(()=>{if(sessionStorage.getItem('jirjirak-admin-key'))void load();},[]);
 const visible=useMemo(()=>projects.filter(p=>{
   const q=query.trim().toLocaleLowerCase();
   const match=!q||[p.titleFa,p.titleEn,p.client,p.slug].some(x=>x?.toLocaleLowerCase().includes(q));
   return match&&(filter==='all'||(filter==='published'?p.isPublished:!p.isPublished));
 }),[projects,query,filter]);
 const edit=(p?:Project)=>{setDraft(p?{...p,techStack:[...p.techStack],metrics:[...p.metrics]}:{...blank});setEditing(p??null);};
 const logout=()=>{sessionStorage.removeItem('jirjirak-admin-key');setOk(false);setProjects([]);setError('');};
 async function save(e:FormEvent){
   e.preventDefault();setSaving(true);setError('');
   try{
     const result=await request(editing?'/api/admin/projects/'+editing.id:'/api/admin/projects',{method:editing?'PUT':'POST',body:JSON.stringify({...draft,projectUrl:draft.projectUrl||null,year:draft.year||null,client:draft.client||null})});
     setProjects(old=>editing?old.map(x=>x.id===result.id?result:x):[result,...old]);setEditing(undefined);
   }catch(ex){setError(ex instanceof Error?ex.message:'ذخیره ناموفق بود.');}finally{setSaving(false);}
 }
 async function remove(p:Project){
   if(!window.confirm('پروژه «'+p.titleFa+'» حذف شود؟'))return;
   try{await request('/api/admin/projects/'+p.id,{method:'DELETE'});setProjects(old=>old.filter(x=>x.id!==p.id));}
   catch(ex){setError(ex instanceof Error?ex.message:'حذف ناموفق بود.');}
 }
 const set=<K extends keyof Draft>(name:K,value:Draft[K])=>setDraft(d=>({...d,[name]:value}));
 if(!ok)return <main dir="rtl" className="min-h-screen bg-[#222] px-5 py-12 text-[#e9e9e9]"><div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#2c2c2c] p-8 shadow-2xl">
   <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#fff083]"><ArrowLeft size={16}/>بازگشت به سایت</Link><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff083]/10 text-[#fff083]"><ShieldCheck/></div>
   <p className="text-xs tracking-[.22em] text-[#b3a85c]">JIRJIRAK STUDIO</p><h1 className="mt-2 text-2xl font-bold">ورود به پنل مدیریت</h1><p className="mb-6 mt-2 text-sm text-neutral-400">کلید مدیر را از تنظیمات پروژه وارد کنید.</p>
   <form onSubmit={e=>{e.preventDefault();void load();}}><label className="text-sm">کلید مدیر<input type="password" autoFocus value={key} onChange={e=>setKey(e.target.value)} className={fieldClass}/></label>{error&&<p className="mt-3 text-sm text-red-300">{error}</p>}<button disabled={busy||!key} className="mt-5 w-full rounded-xl bg-[#fff083] px-4 py-3 font-bold text-[#222] disabled:opacity-50">{busy?'در حال اتصال…':'ورود امن'}</button></form>
 </div></main>;
 return <div dir="rtl" className="min-h-screen bg-[#222] text-[#e9e9e9]">
   <aside className="fixed inset-y-0 right-0 hidden w-64 border-l border-white/10 bg-[#1b1b1b] p-5 lg:block"><Link to="/" className="mb-12 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff083] text-[#222]"><BriefcaseBusiness size={20}/></span><span><b className="block">JIRJIRAK</b><small className="text-neutral-500">پنل مدیریت استودیو</small></span></Link><p className="mb-3 px-3 text-xs text-neutral-500">مدیریت محتوا</p><div className="flex items-center gap-3 rounded-xl border border-[#fff083]/20 bg-[#fff083]/10 px-3 py-3 text-[#fff083]"><FolderKanban size={18}/>پروژه‌ها</div><button onClick={logout} className="mt-8 flex w-full items-center gap-3 border-t border-white/10 px-3 pt-5 text-neutral-400 hover:text-white"><LogOut size={17}/>خروج از پنل</button></aside>
   <main className="lg:mr-64"><header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#222]/90 px-5 py-4 backdrop-blur-xl sm:px-8"><div><small className="text-[#b3a85c]">مدیریت وب‌سایت</small><h1 className="font-bold">پروژه‌ها</h1></div><Link to="/" className="rounded-lg border border-white/10 p-2 hover:border-[#fff083] hover:text-[#fff083]" title="مشاهده سایت"><ExternalLink size={18}/></Link></header>
   <section className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
     {error&&<div className="flex items-center justify-between rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}<button onClick={()=>setError('')}><X size={16}/></button></div>}
     <div className="grid gap-4 sm:grid-cols-3"><Stat icon={<FolderKanban/>} label="کل پروژه‌ها" n={projects.length}/><Stat icon={<Check/>} label="منتشرشده" n={projects.filter(p=>p.isPublished).length}/><Stat icon={<LayoutDashboard/>} label="پیش‌نویس" n={projects.filter(p=>!p.isPublished).length}/></div>
     <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-neutral-400">نمونه‌کارها و اطلاعات قابل نمایش سایت را مدیریت کنید.</p><h2 className="mt-1 text-2xl font-bold">آرشیو پروژه‌ها</h2></div><button onClick={()=>edit()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#fff083] px-5 py-3 font-bold text-[#222] hover:bg-white"><Plus size={18}/>افزودن پروژه</button></div>
     <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#2c2c2c] p-4 sm:flex-row"><label className="relative flex-1"><Search className="absolute right-3 top-3 text-neutral-500" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جست‌وجوی نام، مشتری یا شناسه…" className={fieldClass+' mt-0 pr-10'}/></label><select value={filter} onChange={e=>setFilter(e.target.value)} className={fieldClass+' mt-0 sm:w-48'}><option value="all">همه وضعیت‌ها</option><option value="published">منتشرشده</option><option value="draft">پیش‌نویس</option></select><button onClick={()=>void load()} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:border-[#fff083]">بارگذاری مجدد</button></div>
     <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#2c2c2c]"><div className="hidden grid-cols-[minmax(240px,2fr)_1fr_80px_100px_90px] gap-3 border-b border-white/10 px-5 py-3 text-xs text-neutral-500 md:grid"><span>پروژه</span><span>دسته / مشتری</span><span>سال</span><span>وضعیت</span><span>عملیات</span></div>
     {busy?<div className="p-12 text-center text-neutral-400">در حال دریافت…</div>:visible.length===0?<div className="p-12 text-center"><Image className="mx-auto mb-3 text-[#fff083]"/><h3 className="font-bold">{projects.length?'موردی پیدا نشد':'هنوز پروژه‌ای ثبت نشده'}</h3><p className="mt-2 text-sm text-neutral-500">با افزودن پروژه، اطلاعات در PostgreSQL ذخیره می‌شود.</p>{!projects.length&&<button onClick={()=>edit()} className="mt-5 rounded-xl bg-[#fff083] px-4 py-2 font-bold text-[#222]">افزودن اولین پروژه</button>}</div>:visible.map(p=><article key={p.id} className="grid gap-3 border-b border-white/5 p-4 last:border-0 md:grid-cols-[minmax(240px,2fr)_1fr_80px_100px_90px] md:items-center md:gap-3 md:px-5"><div className="flex min-w-0 items-center gap-3"><img src={p.imageUrl} alt="" className="h-14 w-20 rounded-lg border border-white/10 object-cover"/><div className="min-w-0"><b className="block truncate">{p.titleFa}</b><small className="block truncate text-neutral-500">{p.titleEn} · /{p.slug}</small></div></div><div><span>{categories.find(c=>c[0]===p.department)?.[1]||p.department}</span><small className="block text-neutral-500">{p.client||'بدون مشتری'}</small></div><span>{p.year||'—'}</span><span className={'w-fit rounded-full px-3 py-1 text-xs '+(p.isPublished?'bg-emerald-400/10 text-emerald-300':'bg-amber-300/10 text-amber-200')}>{p.isPublished?'منتشرشده':'پیش‌نویس'}</span><div className="flex gap-2"><button onClick={()=>edit(p)} title="ویرایش" className="rounded-lg border border-white/10 p-2 hover:border-[#fff083] hover:text-[#fff083]"><Pencil size={16}/></button><button onClick={()=>void remove(p)} title="حذف" className="rounded-lg border border-white/10 p-2 hover:border-red-400 hover:text-red-300"><Trash2 size={16}/></button></div></article>)}</div>
   </section></main>
   {editing!==undefined&&<div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={e=>{if(e.target===e.currentTarget)setEditing(undefined);}}><form onSubmit={save} className="custom-scrollbar max-h-[95vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/10 bg-[#252525] shadow-2xl">
     <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#252525]/95 px-5 py-4"><div><small className="text-[#b3a85c]">آرشیو نمونه‌کار</small><h2 className="font-bold">{editing?'ویرایش پروژه':'پروژه جدید'}</h2></div><button type="button" onClick={()=>setEditing(undefined)}><X/></button></div>
     <div className="grid gap-4 p-5 md:grid-cols-2">
       <Field label="شناسه آدرس (انگلیسی)"><input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={draft.slug} onChange={e=>set('slug',e.target.value)}/></Field>
       <Field label="دسته‌بندی"><select value={draft.department} onChange={e=>set('department',e.target.value)}>{categories.map(c=><option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></Field>
       <Field label="عنوان فارسی"><input required value={draft.titleFa} onChange={e=>set('titleFa',e.target.value)}/></Field>
       <Field label="عنوان انگلیسی"><input required dir="ltr" value={draft.titleEn} onChange={e=>set('titleEn',e.target.value)}/></Field>
       <Field label="دسته‌بندی فارسی"><input required value={draft.categoryFa} onChange={e=>set('categoryFa',e.target.value)}/></Field>
       <Field label="دسته‌بندی انگلیسی"><input required dir="ltr" value={draft.categoryEn} onChange={e=>set('categoryEn',e.target.value)}/></Field>
       <Field label="توضیح فارسی"><textarea required rows={3} value={draft.descriptionFa} onChange={e=>set('descriptionFa',e.target.value)}/></Field>
       <Field label="توضیح انگلیسی"><textarea required rows={3} dir="ltr" value={draft.descriptionEn} onChange={e=>set('descriptionEn',e.target.value)}/></Field>
       <Field label="آدرس تصویر (URL یا مسیر فایل)"><input required dir="ltr" value={draft.imageUrl} onChange={e=>set('imageUrl',e.target.value)} placeholder="/assets/images/projects/example.jpg"/></Field>
       <Field label="لینک پروژه"><input dir="ltr" value={draft.projectUrl||''} onChange={e=>set('projectUrl',e.target.value)} placeholder="https://…"/></Field>
       <Field label="مشتری"><input value={draft.client||''} onChange={e=>set('client',e.target.value)}/></Field>
       <div className="grid grid-cols-2 gap-3"><Field label="سال"><input maxLength={4} value={draft.year||''} onChange={e=>set('year',e.target.value)}/></Field><Field label="ترتیب نمایش"><input type="number" min={0} value={draft.displayOrder} onChange={e=>set('displayOrder',Number(e.target.value))}/></Field></div>
       <Field label="رنگ"><input type="color" value={draft.accentColor} onChange={e=>set('accentColor',e.target.value)}/></Field>
       <Field label="فناوری‌ها (با ویرگول جدا کنید)"><input value={draft.techStack.join(', ')} onChange={e=>set('techStack',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))}/></Field>
       <Field label="شاخص‌ها؛ هر خط: English | فارسی | مقدار"><textarea rows={3} dir="ltr" value={draft.metrics.map(m=>m.labelEn+' | '+m.labelFa+' | '+m.value).join('\n')} onChange={e=>set('metrics',e.target.value.split('\n').filter(Boolean).map(line=>{const [labelEn='',labelFa='',value='']=line.split('|').map(x=>x.trim());return{labelEn,labelFa,value};}))}/></Field>
       <label className="flex items-center gap-3 rounded-xl border border-white/10 p-4"><input type="checkbox" checked={draft.isPublished} onChange={e=>set('isPublished',e.target.checked)} className="accent-[#fff083]"/><span><b className="block">انتشار در سایت</b><small className="text-neutral-500">انتشار باعث نمایش در سایت عمومی می‌شود.</small></span></label>
       {draft.imageUrl&&<div className="flex items-center gap-3 rounded-xl border border-white/10 p-3"><img src={draft.imageUrl} alt="" className="h-16 w-24 rounded-lg object-cover"/><small className="text-neutral-400">پیش‌نمایش تصویر</small></div>}
     </div><div className="sticky bottom-0 flex justify-end gap-3 border-t border-white/10 bg-[#252525]/95 px-5 py-4"><button type="button" onClick={()=>setEditing(undefined)} className="rounded-xl border border-white/10 px-5 py-2.5">انصراف</button><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#fff083] px-5 py-2.5 font-bold text-[#222] disabled:opacity-50">{saving?'در حال ذخیره…':<><Check size={17}/>ذخیره پروژه</>}</button></div>
   </form></div>}
 </div>;
}
function Stat({icon,label,n}:{icon:ReactNode;label:string;n:number}){return <div className="rounded-2xl border border-white/10 bg-[#2c2c2c] p-5"><div className="mb-4 flex justify-between text-sm text-neutral-400">{label}<span className="text-[#fff083]">{icon}</span></div><b className="text-3xl">{n}</b></div>}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="block text-sm text-neutral-300">{label}<span className="mt-2 block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-white/10 [&_input]:bg-[#1c1c1c] [&_input]:px-3 [&_input]:py-3 [&_input]:text-[#e9e9e9] [&_input]:outline-none [&_input]:focus:border-[#fff083] [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-white/10 [&_textarea]:bg-[#1c1c1c] [&_textarea]:px-3 [&_textarea]:py-3 [&_textarea]:text-[#e9e9e9] [&_textarea]:outline-none [&_textarea]:focus:border-[#fff083] [&_select]:w-full [&_select]:rounded-xl [&_select]:border [&_select]:border-white/10 [&_select]:bg-[#1c1c1c] [&_select]:px-3 [&_select]:py-3 [&_select]:text-[#e9e9e9] [&_select]:outline-none [&_select]:focus:border-[#fff083] [&_input[type=color]]:h-12 [&_input[type=color]]:p-1">{children}</span></label>}
