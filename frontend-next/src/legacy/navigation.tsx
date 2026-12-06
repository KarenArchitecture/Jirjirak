"use client";
import NextLink from "next/link";
import {usePathname,useRouter} from "next/navigation";
import type {ComponentProps} from "react";
import {useGlobalStore} from "./stores/globalStore";
function useLocalizedPath() {
  const lang = useGlobalStore(s=>s.currentLang).toLowerCase();
  return (to:string) => to.startsWith("/")&&!to.startsWith("//") ? "/"+lang+(to==="/"?"":to.startsWith("/#")?to.slice(1):to) : to;
}
export function Link({to,...props}:Omit<ComponentProps<typeof NextLink>,"href">&{to:string}) {
  const localize=useLocalizedPath();
  return <NextLink {...props} href={localize(to)} />;
}
export function useNavigate() {const router=useRouter();const localize=useLocalizedPath();return (to:string)=>router.push(localize(to));}
export function useLocation() {return {pathname:usePathname().replace(/^\/(en|fa)(?=\/|$)/,"")||"/"};}
