export type CropRatio = 'original' | '21:9' | '16:9' | '4:3' | '1:1';
export type CropSettings = { ratio: CropRatio; zoom: number; x: number; y: number; maxSide: number };
export const ratios: Record<CropRatio,number|null> = {original:null,'21:9':21/9,'16:9':16/9,'4:3':4/3,'1:1':1};
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));

export function cropGeometry(width:number,height:number,settings:CropSettings){
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)throw new Error('Invalid image dimensions');
  const ratio=ratios[settings.ratio]??width/height;
  const zoom=clamp(settings.zoom,1,3);
  const baseWidth=Math.min(width,height*ratio);
  const baseHeight=baseWidth/ratio;
  const cropWidth=baseWidth/zoom,cropHeight=baseHeight/zoom;
  const x=(width-cropWidth)*clamp(settings.x,0,100)/100;
  const y=(height-cropHeight)*clamp(settings.y,0,100)/100;
  const scale=Math.min(1,clamp(settings.maxSide,1,2400)/Math.max(cropWidth,cropHeight));
  return {x,y,width:cropWidth,height:cropHeight,outWidth:Math.max(1,Math.round(cropWidth*scale)),outHeight:Math.max(1,Math.round(cropHeight*scale))};
}
export function fileSize(bytes:number){
  return bytes>=1024*1024?(bytes/(1024*1024)).toFixed(2)+' MB':Math.max(1,Math.round(bytes/1024))+' KB';
}
