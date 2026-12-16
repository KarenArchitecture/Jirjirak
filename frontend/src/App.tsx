/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Jirjirak Studio - Core Master Application Entry Point
 */
import React, { Component, ReactNode, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { gsap, ScrollTrigger } from './animations/gsap';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Work from './pages/Work';
import Contact from './pages/Contact';
import Journal from './pages/Journal';
import JournalDetail from './pages/JournalDetail';
import DepartmentDetail from './pages/DepartmentDetail';
import AdminPanel from './admin/AdminPanel';
import ArticlePreviewPage from './admin/journal/ArticlePreviewPage';

const queryClient = new QueryClient({defaultOptions:{queries:{refetchOnWindowFocus:false,staleTime:1000*60*5}}});
function NativeScrollSetup(){
 const lenis=useLenis();
 useEffect(()=>{if(!lenis)return;const update=()=>ScrollTrigger.update();lenis.on('scroll',update);
  const tick=(time:number)=>lenis.raf(time*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
  return()=>{lenis.off('scroll',update);gsap.ticker.remove(tick);};
 },[lenis]);
 useEffect(()=>{const click=(e:MouseEvent)=>{const target=e.target;if(!(target instanceof Element))return;const a=target.closest('a');const href=a?.getAttribute('href');if(!href?.startsWith('#')||href==='#')return;const el=document.querySelector(href);if(el){e.preventDefault();lenis?lenis.scrollTo(el,{offset:-20,duration:1.2}):el.scrollIntoView({behavior:'smooth',block:'start'});}};
  document.addEventListener('click',click);return()=>document.removeEventListener('click',click);
 },[lenis]);
 return null;
}
function RouteError(){return <div className="flex min-h-screen flex-col items-center justify-center bg-[#1c1c1c] p-6 text-center text-white"><h2 className="mb-4 text-2xl font-bold text-[#fff083]">Something went wrong</h2><p className="mb-6 text-neutral-400">Return to Jirjirak Home</p><Link to="/" className="rounded-full bg-[#fff083] px-6 py-2.5 font-semibold text-[#222]">Back to Home</Link></div>}
const router=createBrowserRouter([
 {path:'/admin/journal-preview',element:<ArticlePreviewPage/>,errorElement:<RouteError/>},
 {path:'/admin/*',element:<AdminPanel/>,errorElement:<RouteError/>},
 {path:'/',element:<MainLayout/>,errorElement:<RouteError/>,children:[
  {index:true,element:<Home/>},{path:'home',element:<Home/>},{path:'about',element:<About/>},{path:'services',element:<Services/>},
  {path:'work',element:<Work/>},{path:'contact',element:<Contact/>},{path:'journal',element:<Journal/>},
  {path:'journal/:slug',element:<JournalDetail/>},{path:'departments/:slug',element:<DepartmentDetail/>},{path:'*',element:<Home/>}
 ]},
 {path:'*',element:<MainLayout/>,errorElement:<RouteError/>,children:[{path:'*',element:<Home/>}]}
]);
interface ErrorBoundaryProps{children:ReactNode}
interface ErrorBoundaryState{hasError:boolean;error:Error|null}
class ErrorBoundary extends Component<ErrorBoundaryProps,ErrorBoundaryState>{
 constructor(props:ErrorBoundaryProps){super(props);this.state={hasError:false,error:null};}
 static getDerivedStateFromError(error:Error):ErrorBoundaryState{return{hasError:true,error};}
 componentDidCatch(error:Error,errorInfo:React.ErrorInfo){console.error('App ErrorBoundary caught:',error,errorInfo);}
 render(){if(this.state.hasError)return <div style={{padding:40,backgroundColor:'#1c1c1c',color:'#fff',minHeight:'100vh',fontFamily:'sans-serif'}}><h1 style={{color:'#fff083',fontSize:24,marginBottom:16}}>Application Render Error</h1><p style={{color:'#ff6b6b',marginBottom:20}}>{this.state.error?.message}</p><pre style={{background:'#2c2c2c',padding:16,borderRadius:8,overflowX:'auto',fontSize:13}}>{this.state.error?.stack}</pre><button onClick={()=>window.location.reload()} style={{marginTop:20,padding:'10px 24px',backgroundColor:'#fff083',color:'#222',border:0,borderRadius:24,fontWeight:'bold',cursor:'pointer'}}>Reload Page</button></div>;return this.props.children;}
}
export default function App(){return <ErrorBoundary><QueryClientProvider client={queryClient}><ReactLenis root autoRaf={false} options={{lerp:.08,smoothWheel:true}}><NativeScrollSetup/><RouterProvider router={router}/></ReactLenis></QueryClientProvider></ErrorBoundary>}
