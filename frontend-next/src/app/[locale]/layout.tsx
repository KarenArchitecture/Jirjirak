import type {Metadata} from "next";
import {existsSync} from "node:fs";
import {join} from "node:path";
import type {ReactNode} from "react";
import {notFound} from "next/navigation";
import {isLocale,locales} from "../../lib/locales";
import {VisualShell} from "./visual-shell";
import "lenis/dist/lenis.css";
import "../../legacy/index.css";
export const metadata:Metadata={robots:{index:false,follow:false},icons:{icon:"/favicon.svg"}};
export const dynamicParams=false;
export function generateStaticParams(){return locales.map(locale=>({locale}));}
export default async function LocaleLayout({children,params}:{children:ReactNode;params:Promise<{locale:string}>}){
  const {locale}=await params;if(!isLocale(locale))notFound();
  // The original custom font is optional in the repository. Do not emit
  // a broken URL when it was not included in the build's public directory.
  // Retain the same family and display mode when the real asset is supplied.
  const hasStudioFont=existsSync(join(process.cwd(),"public","fonts","MomoTrustDisplay.ttf"));
  return <html lang={locale} dir={locale==="fa"?"rtl":"ltr"} className="dark" data-theme="night">
    <head>{hasStudioFont && <style>{`@font-face {font-family:'Momo Trust Display';src:url('/fonts/MomoTrustDisplay.ttf') format('truetype');font-weight:100 900;font-style:normal;font-display:swap;}`}</style>}</head>
    <body><VisualShell locale={locale}>{children}</VisualShell></body>
  </html>;
}
