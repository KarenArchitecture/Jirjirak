import { useEffect, useId, useRef, useState } from 'react';
import { Image as ImageIcon, Search, Upload, X, Crop, Check, Library, Trash2 } from 'lucide-react';
import { cropGeometry, fileSize, type CropRatio, type CropSettings } from './mediaGeometry';
import { decodeMedia, drawCrop, encodeWebP } from './mediaProcessing';
import type { MediaLibrary } from './mediaLibrary';

const control='w-full min-w-0 rounded-xl border border-white/10 bg-[#1c1c1c] px-3 py-2.5 text-sm text-[#e9e9e9] outline-none focus:border-[#fff083]';
const secondary='inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm hover:border-[#fff083] hover:text-[#fff083] disabled:opacity-40';
const primary='inline-flex items-center justify-center gap-2 rounded-xl bg-[#fff083] px-4 py-2.5 text-sm font-bold text-[#222] hover:bg-white disabled:opacity-40';
type Props={library:MediaLibrary;value:string;onSelect:(ref:string)=>void;defaultRatio:CropRatio;onClose:()=>void};

export function MediaPicker({library,value,onSelect,defaultRatio,onClose}:Props){
  const dialog=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const bitmapRef=useRef<ImageBitmap|null>(null),generation=useRef(0);
  const titleId=useId();
  const [selected,setSelected]=useState(value);
  const [query,setQuery]=useState('');
  const [group,setGroup]=useState('all');
  const [source,setSource]=useState<{name:string;bytes:number;width:number;height:number}|null>(null);
  const [dimensions,setDimensions]=useState<{ref:string;width:number;height:number}|null>(null);
  const [settings,setSettings]=useState<CropSettings>({ratio:defaultRatio,zoom:1,x:50,y:50,maxSide:defaultRatio==='1:1'?512:1920});
  const [quality,setQuality]=useState(.82);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [dragging,setDragging]=useState(false);
  useEffect(()=>{
    const el=dialog.current;
    el?.showModal();
    return()=>{generation.current++;bitmapRef.current?.close();bitmapRef.current=null;el?.close();};
  },[]);
  useEffect(()=>{
    if(source&&bitmapRef.current&&canvas.current){
      try{drawCrop(canvas.current,bitmapRef.current,settings,true);}catch(e){setError(e instanceof Error?e.message:'خطا در پیش‌نمایش تصویر');}
    }
  },[source,settings]);
  function setting<K extends keyof CropSettings>(key:K,value:CropSettings[K]){setSettings(s=>({...s,[key]:value}));}
  async function importFile(file:Blob,name:string){
    const ticket=++generation.current;setBusy(true);setError('');
    try{
      const bitmap=await decodeMedia(file);
      if(ticket!==generation.current){bitmap.close();return;}
      bitmapRef.current?.close();bitmapRef.current=bitmap;
      setSource({name,bytes:file.size,width:bitmap.width,height:bitmap.height});
      setSettings({ratio:defaultRatio,zoom:1,x:50,y:50,maxSide:defaultRatio==='1:1'?512:1920});
    }catch(e){if(ticket===generation.current)setError(e instanceof Error?e.message:'تصویر قابل خواندن نیست.');}
    finally{if(ticket===generation.current)setBusy(false);}
  }
  function backToLibrary(){generation.current++;bitmapRef.current?.close();bitmapRef.current=null;setSource(null);setBusy(false);setError('');}
  async function cropExisting(){
    const item=library.lookup(selected);
    if(!item||busy)return;
    const ticket=++generation.current;setBusy(true);setError('');
    try{
      let blob=item.blob;
      if(!blob){
        const response=await fetch(library.resolve(item.ref));
        if(!response.ok)throw new Error('تصویر موجود نیست.');
        blob=await response.blob();
      }
      if(!blob)throw new Error('تصویر قابل خواندن نیست.');
      if(ticket===generation.current)await importFile(blob,item.name);
    }catch(e){if(ticket===generation.current){setError(e instanceof Error?e.message:'تصویر موجود نیست.');setBusy(false);}}
  }
  async function finish(reusable:boolean,apply:boolean){
    if(!bitmapRef.current||!source||busy)return;
    const ticket=++generation.current;setBusy(true);setError('');
    try{
      const result=await encodeWebP(bitmapRef.current,settings,quality);
      if(ticket!==generation.current)return;
      const item=library.add(result.blob,source.name.replace(/\.[^.]+$/,'')+'-optimized.webp',result.width,result.height,reusable);
      if(apply){onSelect(item.ref);onClose();}
      else{backToLibrary();setSelected(item.ref);setGroup('all');setQuery('');}
    }catch(e){if(ticket===generation.current)setError(e instanceof Error?e.message:'بهینه‌سازی انجام نشد.');}
    finally{if(ticket===generation.current)setBusy(false);}
  }
  const item=library.lookup(selected);
  const selectedUrl=library.resolve(selected);
  const listed=library.assets.some(a=>a.ref===selected);
  const visible=library.assets.filter(a=>(group==='all'||a.group===group)&&a.name.toLowerCase().includes(query.trim().toLowerCase()));
  const geometry=source?cropGeometry(source.width,source.height,settings):null;
  return <dialog ref={dialog} aria-labelledby={titleId} dir="rtl" data-lenis-prevent className="m-auto max-h-[92dvh] w-[min(940px,95vw)] max-w-none overflow-y-auto rounded-2xl border border-white/15 bg-[#252525] p-0 text-[#e9e9e9] shadow-2xl backdrop:bg-black/75"
    onCancel={e=>{e.preventDefault();onClose();}}>
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-[#252525] p-4">
      <div><h2 id={titleId} className="font-bold">{source?'برش و بهینه‌سازی تصویر':'کتابخانه تصاویر ژورنال'}</h2><p className="text-xs text-neutral-400">آزمایشی — تصاویر واردشده فقط تا زمان باز بودن پنل در حافظه می‌مانند.</p></div>
      <button type="button" aria-label="بستن" className={secondary} onClick={onClose}><X size={18}/></button>
    </header>
    <div className="space-y-4 p-4 sm:p-5">
      {error&&<div role="alert" className="rounded-xl bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}
      {source&&geometry?<div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 space-y-3">
          <div className="flex h-[clamp(200px,40vh,380px)] w-full min-w-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#181818] p-3"><canvas ref={canvas} role="img" aria-label="پیش‌نمایش برش تصویر" className="block h-full w-full min-w-0 object-contain"/></div>
          <p className="break-all text-xs text-neutral-400" dir="ltr">{source.name} · {source.width} × {source.height} · {fileSize(source.bytes)}</p>
          <p className="text-sm text-[#fff083]" dir="ltr">WebP · {geometry.outWidth} × {geometry.outHeight}</p>
          <p className="text-xs text-neutral-400">حجم فایل خروجی پس از تبدیل مشخص می‌شود. برش روی یک نسخه جدید انجام می‌شود.</p>
        </div>
        <div className="space-y-4">
          <label className="grid gap-2 text-sm">نسبت تصویر<select className={control} value={settings.ratio} onChange={e=>setting('ratio',e.target.value as CropRatio)}>{(['original','21:9','16:9','4:3','1:1'] as const).map(r=><option key={r} value={r}>{r==='original'?'اصلی':r}</option>)}</select></label>
          <label className="grid gap-2 text-sm">بزرگ‌نمایی {settings.zoom.toFixed(2)}×<input type="range" min={1} max={3} step={.05} value={settings.zoom} onChange={e=>setting('zoom',Number(e.target.value))}/></label>
          <label className="grid gap-2 text-sm">موقعیت افقی<input type="range" dir="ltr" min={0} max={100} value={settings.x} onChange={e=>setting('x',Number(e.target.value))}/></label>
          <label className="grid gap-2 text-sm">موقعیت عمودی<input type="range" dir="ltr" min={0} max={100} value={settings.y} onChange={e=>setting('y',Number(e.target.value))}/></label>
          <label className="grid gap-2 text-sm">حداکثر ضلع خروجی<select className={control} value={settings.maxSide} onChange={e=>setting('maxSide',Number(e.target.value))}>{[512,800,1200,1600,1920,2400].map(n=><option key={n} value={n}>{n} px</option>)}</select></label>
          <label className="grid gap-2 text-sm">کیفیت WebP — {Math.round(quality*100)}%<input type="range" min={.4} max={.95} step={.01} value={quality} onChange={e=>setQuality(Number(e.target.value))}/></label>
          <button type="button" disabled={busy} className={secondary+' w-full'} onClick={()=>{setSettings(s=>({...s,zoom:1,x:50,y:50}));}}>بازنشانی موقعیت</button>
        </div>
      </div>:<>
        <div className={'rounded-xl border border-dashed p-5 text-center '+(dragging?'border-[#fff083] bg-[#fff083]/10':'border-white/20')}
          onDragOver={e=>{e.preventDefault();if(!busy)setDragging(true);}} onDragLeave={()=>setDragging(false)}
          onDrop={e=>{e.preventDefault();setDragging(false);if(!busy&&e.dataTransfer.files[0])void importFile(e.dataTransfer.files[0],e.dataTransfer.files[0].name);}}>
          <Upload className="mx-auto mb-2 text-[#fff083]" size={24}/>
          <button type="button" className={secondary} disabled={busy} onClick={()=>input.current?.click()}>انتخاب تصویر از دستگاه</button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file&&!busy)void importFile(file,file.name);}}/>
          <p className="mt-2 text-xs text-neutral-400">یا تصویر را اینجا رها کنید · JPG / PNG / WebP · حداکثر ۲۰ MB</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-[160px] flex-1"><Search size={15} className="absolute right-3 top-3 text-neutral-500"/><input className={control+' pr-9'} aria-label="جستجوی تصاویر" placeholder="جستجوی نام فایل…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <select className={control+' !w-auto'} aria-label="دسته تصاویر" value={group} onChange={e=>setGroup(e.target.value)}><option value="all">همه تصاویر</option><option value="imported">وارد شده</option><option value="journal">ژورنال</option><option value="departments">خدمات</option><option value="projects">پروژه‌ها</option></select>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="grid max-h-[370px] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3" data-lenis-prevent>
            {visible.map(a=><button type="button" key={a.ref} aria-pressed={selected===a.ref} disabled={busy} className={'overflow-hidden rounded-xl border text-start '+(selected===a.ref?'border-[#fff083] bg-[#fff083]/5':'border-white/10 hover:border-white/40')} onClick={()=>{setSelected(a.ref);setDimensions(null);}}>
              <div className="aspect-video w-full overflow-hidden bg-[#181818]"><img src={library.resolve(a.ref)} alt="" loading="lazy" className="block h-full w-full object-cover"/></div>
              <span className="block truncate p-2 text-xs" dir="ltr">{a.name}</span><span className="block px-2 pb-2 text-xs text-neutral-400" dir="ltr">{fileSize(a.bytes)}</span>
            </button>)}
            {!visible.length&&<p className="col-span-full p-4 text-sm text-neutral-400">تصویری یافت نشد.</p>}
          </div>
          <aside className="min-w-0 space-y-2 rounded-xl border border-white/10 p-3">
            {selectedUrl?<><div className="h-44 w-full overflow-hidden rounded-lg bg-[#181818]"><img key={selected} src={selectedUrl} alt="" className="block h-full w-full object-contain" onLoad={e=>setDimensions({ref:selected,width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})}/></div>
              <p className="break-all text-xs" dir="ltr">{item?.name||selected}</p>
              {dimensions?.ref===selected&&<p className="text-xs text-neutral-400" dir="ltr">{dimensions.width} × {dimensions.height} px</p>}
              {item&&<p className="text-xs text-neutral-400" dir="ltr">{fileSize(item.bytes)}</p>}
              {item&&<><button type="button" disabled={busy} className={secondary+' w-full'} onClick={()=>void cropExisting()}><Crop size={15}/>برش / بهینه‌سازی</button>
              <button type="button" disabled={busy} className={secondary+' w-full'} onClick={()=>{if(!listed||window.confirm('از کتابخانه حذف شود؟ تصاویر مقاله‌های فعلی حفظ می‌شوند.'))library.setReusable(selected,!listed);}}>{listed?<Trash2 size={15}/>:<Library size={15}/>} {listed?'حذف از کتابخانه':'افزودن به کتابخانه'}</button></>}
            </>:<div className="py-8 text-center text-xs text-neutral-400"><ImageIcon className="mx-auto mb-2"/>یک تصویر انتخاب کنید</div>}
          </aside>
        </div>
      </>}
      {busy&&<p role="status" className="text-sm text-[#fff083]">در حال پردازش تصویر…</p>}
    </div>
    <footer className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-white/10 bg-[#252525] p-4">
      {source?<><button type="button" className={secondary} disabled={busy} onClick={backToLibrary}>بازگشت به کتابخانه</button><button type="button" className={secondary} disabled={busy} onClick={()=>void finish(true,false)}><Library size={16}/>فقط افزودن به کتابخانه</button><button type="button" className={secondary} disabled={busy} onClick={()=>void finish(true,true)}><Library size={16}/>ذخیره در کتابخانه و استفاده</button><button type="button" className={primary} disabled={busy} onClick={()=>void finish(false,true)}><Check size={16}/>فقط استفاده در مقاله</button></>:<><button type="button" className={secondary} onClick={onClose}>انصراف</button><button type="button" className={primary} disabled={busy||!selectedUrl} onClick={()=>{onSelect(selected);onClose();}}><Check size={16}/>استفاده از تصویر</button></>}
    </footer>
  </dialog>;
}
function MediaFieldPreview({url,portrait}:{url:string;portrait:boolean}){
  const [failed,setFailed]=useState(false);
  const image=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    const el=image.current;
    if(el?.complete&&el.naturalWidth===0)setFailed(true);
  },[]);
  return <>
    <div className={portrait?'h-20 w-20 overflow-hidden rounded-full bg-[#181818]':'h-48 w-full overflow-hidden rounded-lg bg-[#181818] sm:h-56'}>
      {failed?<div className="flex h-full w-full items-center justify-center text-neutral-500"><ImageIcon size={28}/></div>:<img ref={image} src={url} alt="" className="block h-full w-full object-cover" loading="lazy" onError={()=>setFailed(true)}/>}
    </div>
    {failed&&<p role="status" className="text-xs text-amber-200">فایل تصویر یافت نشد یا قابل نمایش نیست. لطفاً تصویر موجود دیگری انتخاب یا وارد کنید.</p>}
  </>;
}

export function MediaField({library,value,onChange,label,ratio}:{library:MediaLibrary;value:string;onChange:(value:string)=>void;label:string;ratio:CropRatio}){
  const [open,setOpen]=useState(false);
  const [manual,setManual]=useState(false);
  const url=library.resolve(value);
  const asset=library.lookup(value);
  const listed=library.assets.some(a=>a.ref===value);
  return <div className="min-w-0 space-y-2 rounded-xl border border-white/10 p-3">
    <p className="text-sm font-medium">{label}</p>
    {url?<MediaFieldPreview key={url} url={url} portrait={ratio==='1:1'}/>:value?<p role="status" className="text-xs text-amber-200">تصویر انتخاب‌شده در این نشست در دسترس نیست. لطفاً آن را دوباره انتخاب کنید.</p>:null}
    {value&&<p className="break-all text-xs text-neutral-400" dir="ltr">{asset?.name||value}{asset?' · '+fileSize(asset.bytes):''}</p>}
    {asset&&<p className="text-xs text-neutral-400">{listed?'در کتابخانه':'فقط در مقاله / خارج از کتابخانه'}</p>}
    <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>setOpen(true)}><ImageIcon size={15}/>کتابخانه / وارد کردن تصویر</button>{value&&<button type="button" className={secondary} onClick={()=>onChange('')}>حذف انتخاب</button>}{asset&&<button type="button" className={secondary} onClick={()=>{if(!listed||window.confirm('از کتابخانه حذف شود؟ تصویر مقاله حفظ می‌شود.'))library.setReusable(value,!listed);}}>{listed?<Trash2 size={15}/>:<Library size={15}/>} {listed?'حذف از کتابخانه':'افزودن به کتابخانه'}</button>}<button type="button" className="px-2 text-xs text-neutral-400 hover:text-white" onClick={()=>setManual(m=>!m)}>{manual?'بستن مسیر دستی':'مسیر دستی'}</button></div>
    {manual&&<input className={control} aria-label="مسیر تصویر محلی" dir="ltr" placeholder="/assets/images/…" maxLength={2048} value={value.startsWith('media:')?'':value} onChange={e=>onChange(e.target.value)}/>}
    {open&&<MediaPicker library={library} value={value} onSelect={onChange} defaultRatio={ratio} onClose={()=>setOpen(false)}/>}
  </div>;
}
