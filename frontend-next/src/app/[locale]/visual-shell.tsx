"use client";
import {useEffect,type ReactNode} from "react";
import {useRouter} from "next/navigation";
import {ReactLenis,useLenis} from "lenis/react";
import {gsap,ScrollTrigger} from "../../legacy/animations/gsap";
import {GlobalStoreProvider} from "../../legacy/stores/globalStore";
import {Header} from "../../legacy/components/layout/Header";
import {Footer} from "../../legacy/components/layout/Footer";
import {ScreenTransitionCurtain} from "../../legacy/components/ui/ScreenTransitionCurtain";
import {VintageJazzCapsule} from "../../legacy/components/ui/VintageJazzCapsule";
import {StudioToolboxDock} from "../../legacy/components/ui/StudioToolboxDock";
import type {Locale} from "../../lib/locales";
function ScrollSetup(){
  const lenis=useLenis();
  useEffect(()=>{if(!lenis)return;const update=()=>ScrollTrigger.update();const tick=(time:number)=>lenis.raf(time*1000);lenis.on("scroll",update);gsap.ticker.add(tick);return()=>{lenis.off("scroll",update);gsap.ticker.remove(tick);};},[lenis]);
  return null;
}
export function VisualShell({locale,children}:{locale:Locale;children:ReactNode}){
  const router=useRouter();
  return <GlobalStoreProvider key={locale} lang={locale==="fa"?"FA":"EN"} navigateLocale={lang=>{
    const path=window.location.pathname.replace(/^\/(en|fa)(?=\/|$)/,"");
    router.push("/"+lang.toLowerCase()+path+window.location.hash);
  }}>
    <ReactLenis root autoRaf={false} options={{lerp:.08,smoothWheel:true}}>
      <ScrollSetup />
      <div className="min-h-screen flex flex-col relative bg-brand-dark text-brand-light overflow-x-clip w-full max-w-full">
        <ScreenTransitionCurtain/><VintageJazzCapsule/><StudioToolboxDock/><Header/>
        <main className="flex-grow w-full relative z-10">{children}</main><Footer/>
      </div>
    </ReactLenis>
  </GlobalStoreProvider>;
}
