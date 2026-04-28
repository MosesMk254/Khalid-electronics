import { useState, useEffect } from 'react';
import { optimizeImageUrl, createBlurDataURL } from '../../utils/imageOptimizer';

/**
 * Progressive Image Component
 * Loads a tiny blur placeholder first, then the full image
 * Perfect for hero images and large banners
 */
export default function ProgressiveImage({
  src,
  alt,
  className = '',
  width,
  height,
  priority = false,
}) {
  const [currentSrc, setCurrentSrc] = useState(createBlurDataURL());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!src) return;

    // Load optimized image
    const img = new Image();
    const optimizedSrc = optimizeImageUrl(src, { 
      width: parseInt(width) || 1200, 
      quality: 90 
    });
    
    img.src = optimizedSrc;
    
    img.onload = () => {
      setCurrentSrc(optimizedSrc);
      setIsLoaded(true);
    };

    img.onerror = () => {
      setCurrentSrc(src); // Fallback to original
      setIsLoaded(true);
    };
  }, [src, width]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={currentSrc}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        className={`w-full h-full object-cover transition-all duration-700 ${
          isLoaded ? 'blur-0 scale-100' : 'blur-lg scale-105'
        }`}
      />
      
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
      )}
    </div>
  );
}
