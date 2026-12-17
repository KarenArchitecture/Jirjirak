"use client";
import { useEffect, useRef, useState } from 'react';

// Keep the original avatar dimensions. A missing photo must not render a
// broken-image icon, and changing the source must retry the new image.
function AvatarImage({src,name,className}:{src:string;name:string;className?:string}){
  const [failed,setFailed]=useState(false);
  const image=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    const el=image.current;
    if(el?.complete&&el.naturalWidth===0)setFailed(true);
  },[]);
  const initials=name.trim().split(/\s+/u).filter(Boolean).slice(0,2).map(part=>Array.from(part)[0]).join('').toLocaleUpperCase()||'•';
  return <span className={'relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-neutral-200 align-middle '+(className||'')}>
    {src&&!failed?<img ref={image} src={src} alt={name} loading="lazy" decoding="async" className="block h-full w-full object-cover" onError={()=>setFailed(true)}/>:<svg role="img" aria-label={name} viewBox="0 0 40 40" className="block h-full w-full" aria-hidden={name?'false':true}>
      <rect width="40" height="40" fill="#e5e5e5"/>
      <text x="20" y="21" dominantBaseline="middle" textAnchor="middle" fontSize="18" fontWeight="600" fill="#525252">{initials}</text>
    </svg>}
  </span>;
}
export function AuthorAvatar({src,name,className}:{src:string;name:string;className?:string}){
  return <AvatarImage key={src} src={src} name={name} className={className}/>;
}
