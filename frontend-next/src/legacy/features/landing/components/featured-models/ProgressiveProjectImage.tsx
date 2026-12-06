import { useState, useEffect, useRef, useCallback } from 'react';

interface ProgressiveProjectImageProps {
  id: string;
  image: string;
  title: string;
  accentColor?: string;
  isActive: boolean;
  priority?: boolean;
}

export function ProgressiveProjectImage(props: ProgressiveProjectImageProps) {
  return <ImageReveal key={props.image} {...props} />;
}

function ImageReveal({image, title, accentColor = '#fff083', priority = false}: ProgressiveProjectImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [unblurred, setUnblurred] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleLoad = useCallback(() => {
    setIsLoaded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setUnblurred(true), 400);
  }, []);
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) handleLoad();
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [handleLoad]);
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-neutral-950 pointer-events-none">
      <div className="absolute inset-0 opacity-40 pointer-events-none transition-opacity duration-700"
        style={{background: `radial-gradient(ellipse 90% 80% at 50% 45%, ${accentColor}40 0%, #171717 80%, #0a0a0a 100%)`}} />
      <picture className="absolute inset-0 w-full h-full block">
        <img ref={imgRef} src={image} alt={title}
          loading={priority ? 'eager' : 'lazy'} decoding="async" onLoad={handleLoad}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-all duration-500 ease-out"
          style={{filter: unblurred ? 'none' : isLoaded ? 'blur(0px)' : 'blur(12px)', opacity: isLoaded ? 1 : 0.65, transform: isLoaded ? 'scale(1)' : 'scale(1.05)', transformOrigin: 'center center'}} />
      </picture>
    </div>
  );
}
