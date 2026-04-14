import React, { useState, useEffect, useRef } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {}

export const SafeImage: React.FC<SafeImageProps> = ({ className, alt, ...props }) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (props.src) {
      setLoading(true);
      setError(false);
    }
  }, [props.src]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '200px', // Start loading when image is 200px from viewport
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  if (error || !props.src) {
    return (
      <div className={`flex flex-col items-center justify-center bg-dark-gray/5 text-dark-gray/40 p-4 text-center ${className || ''}`}>
        <ImageOff size={32} className="mb-2 opacity-50" />
        <span className="text-sm font-medium">Image indisponible</span>
        {alt && <span className="text-xs mt-1 opacity-70 line-clamp-1">({alt})</span>}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className || ''}`}>
      {(loading || !isVisible) && (
        <div className="absolute inset-0 flex items-center justify-center bg-dark-gray/5 animate-pulse">
          <Loader2 className="animate-spin text-gold/30" size={24} />
        </div>
      )}
      {isVisible && (
        <img
          {...props}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`}
          src={props.src}
          onLoad={() => setLoading(false)}
          onError={() => {
            setError(true);
            setLoading(false);
          }}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      )}
    </div>
  );
};
