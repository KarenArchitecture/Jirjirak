import { useEffect, useRef, useState } from 'react';
import { localImage } from '../../features/journal/editorialBody';
export type MediaAsset = { ref:string; name:string; bytes:number; group:string; width?:number; height?:number; url?:string; blob?:Blob; reusable?:boolean };
export const bundledMedia:MediaAsset[] = [
  {
    "ref": "/assets/images/departments/Academy-Learning-Hub.webp",
    "name": "Academy-Learning-Hub.webp",
    "bytes": 219780,
    "group": "departments"
  },
  {
    "ref": "/assets/images/departments/Branding-Identity.webp",
    "name": "Branding-Identity.webp",
    "bytes": 243278,
    "group": "departments"
  },
  {
    "ref": "/assets/images/departments/Creative-Studio.webp",
    "name": "Creative-Studio.webp",
    "bytes": 358380,
    "group": "departments"
  },
  {
    "ref": "/assets/images/departments/Digital-Marketing-Growth.webp",
    "name": "Digital-Marketing-Growth.webp",
    "bytes": 207026,
    "group": "departments"
  },
  {
    "ref": "/assets/images/departments/Game-Studio-Interactive.webp",
    "name": "Game-Studio-Interactive.webp",
    "bytes": 253098,
    "group": "departments"
  },
  {
    "ref": "/assets/images/departments/Seo-Analytics.webp",
    "name": "Seo-Analytics.webp",
    "bytes": 338630,
    "group": "departments"
  },
  {
    "ref": "/assets/images/departments/Web-Development.webp",
    "name": "Web-Development.webp",
    "bytes": 311508,
    "group": "departments"
  },
  {
    "ref": "/assets/images/journal/constraints.webp",
    "name": "constraints.webp",
    "bytes": 110378,
    "group": "journal"
  },
  {
    "ref": "/assets/images/journal/game-craft.webp",
    "name": "game-craft.webp",
    "bytes": 100826,
    "group": "journal"
  },
  {
    "ref": "/assets/images/journal/killed-idea.webp",
    "name": "killed-idea.webp",
    "bytes": 102770,
    "group": "journal"
  },
  {
    "ref": "/assets/images/journal/seo-growth.webp",
    "name": "seo-growth.webp",
    "bytes": 85818,
    "group": "journal"
  },
  {
    "ref": "/assets/images/projects/atelier_sol_web_1791122903757.webp",
    "name": "atelier_sol_web_1791122903757.webp",
    "bytes": 77292,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/cyber_chaharbagh_3d_1791122939827.webp",
    "name": "cyber_chaharbagh_3d_1791122939827.webp",
    "bytes": 215060,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_atelier_sol.webp",
    "name": "project_atelier_sol.webp",
    "bytes": 81322,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_cyber_chaharbagh.webp",
    "name": "project_cyber_chaharbagh.webp",
    "bytes": 222252,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_fintech_1790411153505.webp",
    "name": "project_fintech_1790411153505.webp",
    "bytes": 88618,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_gaming_1790411118596.webp",
    "name": "project_gaming_1790411118596.webp",
    "bytes": 131094,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_kafi_1790411104227.webp",
    "name": "project_kafi_1790411104227.webp",
    "bytes": 127962,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_toyooran.webp",
    "name": "project_toyooran.webp",
    "bytes": 282420,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/project_zirin.webp",
    "name": "project_zirin.webp",
    "bytes": 174014,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/toyooran_brand_gold_1791202442579.webp",
    "name": "toyooran_brand_gold_1791202442579.webp",
    "bytes": 145418,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/toyooran_cad_blueprint_1791202456136.webp",
    "name": "toyooran_cad_blueprint_1791202456136.webp",
    "bytes": 157556,
    "group": "projects"
  },
  {
    "ref": "/assets/images/projects/toyooran_gold_duotone_1791202471558.webp",
    "name": "toyooran_gold_duotone_1791202471558.webp",
    "bytes": 289572,
    "group": "projects"
  }
];
export const MAX_MEDIA_COUNT=24;
export const MAX_MEDIA_BYTES=24*1024*1024;
// Library visibility is separate from ownership of an image used by an article.
export function visibleMedia(imported:MediaAsset[],hiddenBundled:ReadonlySet<string>){
  return [...imported.filter(a=>a.reusable),...bundledMedia.filter(a=>!hiddenBundled.has(a.ref))];
}
export function setReusableMedia(imported:MediaAsset[],ref:string,reusable:boolean){
  return imported.map(a=>a.ref===ref?{...a,reusable}:a);
}
export type MediaLibrary = {
  assets:MediaAsset[];
  resolve:(ref:string)=>string;
  lookup:(ref:string)=>MediaAsset|undefined;
  add:(blob:Blob,name:string,width:number,height:number,reusable:boolean)=>MediaAsset;
  setReusable:(ref:string,reusable:boolean)=>void;
};

export function useMediaLibrary():MediaLibrary {
  const entries=useRef<MediaAsset[]>([]);
  const [assets,setAssets]=useState<MediaAsset[]>([]);
  const [hiddenBundled,setHiddenBundled]=useState<Set<string>>(()=>new Set());
  const alive=useRef(true);
  useEffect(()=>{
    alive.current=true;
    return()=>{alive.current=false;for(const item of entries.current)if(item.url)URL.revokeObjectURL(item.url);entries.current=[];};
  },[]);
  function lookup(ref:string){
    return entries.current.find(item=>item.ref===ref)||bundledMedia.find(item=>item.ref===ref);
  }
  function resolve(ref:string){
    return localImage(ref)||entries.current.find(item=>item.ref===ref)?.url||'';
  }
  function setReusable(ref:string,reusable:boolean){
    if(!alive.current)return;
    if(entries.current.some(a=>a.ref===ref)){
      entries.current=setReusableMedia(entries.current,ref,reusable);
      setAssets(entries.current);
    }else if(bundledMedia.some(a=>a.ref===ref)){
      setHiddenBundled(old=>{const next=new Set(old);if(reusable)next.delete(ref);else next.add(ref);return next;});
    }
  }
  function add(blob:Blob,name:string,width:number,height:number,reusable:boolean){
    if(!alive.current)throw new Error('Media library closed');
    if(blob.type!=='image/webp'||!blob.size)throw new Error('WebP encoding failed');
    if(entries.current.length>=MAX_MEDIA_COUNT||entries.current.reduce((sum,a)=>sum+a.bytes,0)+blob.size>MAX_MEDIA_BYTES)
      throw new Error('فضای موقت تصاویر پر است (۲۴ تصویر یا ۲۴ مگابایت).');
    const item:MediaAsset={ref:'media:'+crypto.randomUUID(),name,bytes:blob.size,group:'imported',width,height,url:URL.createObjectURL(blob),blob,reusable};
    entries.current=[...entries.current,item];setAssets(entries.current);return item;
  }
  return {assets:visibleMedia(assets,hiddenBundled),resolve,lookup,add,setReusable};
}
