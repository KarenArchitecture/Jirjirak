import { cropGeometry, type CropSettings } from './mediaGeometry';
export const MAX_INPUT_BYTES=20*1024*1024;
export const MAX_PIXELS=40_000_000;
export async function decodeMedia(file:Blob){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('فقط تصاویر JPG، PNG و WebP پذیرفته می‌شوند.');
  if(!file.size||file.size>MAX_INPUT_BYTES)throw new Error('حداکثر اندازه فایل ورودی ۲۰ مگابایت است.');
  const bitmap=await createImageBitmap(file);
  if(bitmap.width*bitmap.height>MAX_PIXELS){bitmap.close();throw new Error('حداکثر ابعاد ورودی ۴۰ مگاپیکسل است.');}
  return bitmap;
}
export function drawCrop(canvas:HTMLCanvasElement,bitmap:ImageBitmap,settings:CropSettings,preview=false){
  const geometry=cropGeometry(bitmap.width,bitmap.height,settings);
  const scale=preview?Math.min(1,640/Math.max(geometry.outWidth,geometry.outHeight)):1;
  canvas.width=Math.max(1,Math.round(geometry.outWidth*scale));canvas.height=Math.max(1,Math.round(geometry.outHeight*scale));
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas is unavailable');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(bitmap,geometry.x,geometry.y,geometry.width,geometry.height,0,0,canvas.width,canvas.height);
  return geometry;
}
export async function encodeWebP(bitmap:ImageBitmap,settings:CropSettings,quality:number){
  const canvas=document.createElement('canvas');
  const g=drawCrop(canvas,bitmap,settings);
  try{
    const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(new Error('مرورگر نتوانست WebP تولید کند.')),'image/webp',Math.min(.95,Math.max(.4,quality))));
    return {blob,width:g.outWidth,height:g.outHeight};
  }finally{canvas.width=0;canvas.height=0;}
}
