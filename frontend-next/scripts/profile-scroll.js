// Run as a Chrome DevTools Sources snippet on the production-mode local preview.
// Read-only: no application changes, external requests, credentials, or storage.
(() => {
  const duration = 15000;
  if (document.visibilityState !== "visible") {
    console.error("Keep the page visible while measuring.");
    return;
  }
  const frames = [];
  const tasks = [];
  let observer;
  let hidden = false;
  const onVisibility = () => { if (document.hidden) hidden = true; };
  document.addEventListener("visibilitychange", onVisibility);
  const supported = PerformanceObserver.supportedEntryTypes || [];
  if (supported.includes("longtask")) {
    observer = new PerformanceObserver(list => {
      for (const item of list.getEntries()) tasks.push({start:item.startTime,duration:item.duration});
    });
    observer.observe({type:"longtask",buffered:false});
  }
  const start = performance.now();
  let previous;
  let startY = window.scrollY;
  let distance = 0;
  let lastY = startY;
  let raf;
  const round = n => Math.round(n * 100) / 100;
  const percentile = (arr,p) => arr.length ? round(arr[Math.ceil(arr.length*p)-1]) : null;
  function frame(now) {
    if (previous !== undefined) frames.push(now - previous);
    previous = now;
    const y = window.scrollY;
    distance += Math.abs(y-lastY);
    lastY=y;
    if (performance.now()-start < duration) raf=requestAnimationFrame(frame);
  }
  console.log("Recording for 15 seconds. Scroll naturally through the selected section now.");
  raf=requestAnimationFrame(frame);
  setTimeout(() => {
    cancelAnimationFrame(raf);
    if (observer) {
      for (const item of observer.takeRecords()) tasks.push({start:item.startTime,duration:item.duration});
      observer.disconnect();
    }
    document.removeEventListener("visibilitychange",onVisibility);
    const sorted=[...frames].sort((a,b)=>a-b);
    const total=frames.reduce((a,b)=>a+b,0);
    const nav=performance.getEntriesByType("navigation")[0];
    const resources=performance.getEntriesByType("resource");
    const report={
      pathname:location.pathname,
      viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},
      sampleMs:round(performance.now()-start),
      valid:!hidden && frames.length>0,
      scrollDistancePx:round(distance),
      frameSamples:frames.length,
      estimatedRafFps:total?round(frames.length*1000/total):null,
      frameIntervalMs:{median:percentile(sorted,.5),p95:percentile(sorted,.95),max:sorted.length?round(sorted.at(-1)):null},
      intervalsOver33ms:frames.filter(x=>x>33.33).length,
      intervalsOver50ms:frames.filter(x=>x>50).length,
      longTasks:observer?{count:tasks.length,totalMs:round(tasks.reduce((s,x)=>s+x.duration,0)),maxMs:round(Math.max(0,...tasks.map(x=>x.duration)))}:null,
      navigation:nav?{ttfbMs:round(nav.responseStart-nav.startTime),domContentLoadedMs:round(nav.domContentLoadedEventEnd-nav.startTime),loadMs:nav.loadEventEnd?round(nav.loadEventEnd-nav.startTime):null}:null,
      resourcesObserved:resources.length,
      scriptTransferBytesObserved:resources.filter(x=>x.initiatorType==="script").reduce((sum,x)=>sum+x.transferSize,0)
    };
    console.log("JIRJIRAK PERFORMANCE BASELINE");
    console.log(JSON.stringify(report,null,2));
    if(hidden) console.warn("Invalid run: page hidden during measurement.");
    if(distance===0) console.warn("No scroll movement recorded; label this as idle or repeat.");
  },duration);
})();
