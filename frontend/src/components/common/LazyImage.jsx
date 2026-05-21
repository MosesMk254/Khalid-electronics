import { useState, useEffect, useRef } from "react";
import {
  optimizeImageUrl,
  generateSrcSet,
  createBlurDataURL,
} from "../../utils/imageOptimizer";

export default function LazyImage({
  src,
  alt,
  className = "",
  width,
  height,
  priority = false,
  objectFit = "contain",
  responsive = true,
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const [error, setError] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (priority) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: "200px",
        threshold: 0.01,
      },
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current);
      }
    };
  }, [priority]);

  const optimizedSrc = optimizeImageUrl(src, {
    width: parseInt(width) || 800,
    quality: priority ? 85 : 75,
  });

  const srcSet =
    responsive && width ? generateSrcSet(src, parseInt(width)) : null;

  const aspectRatio = width && height ? `${width} / ${height}` : "auto";

  return (
    <div
      ref={imgRef}
      className={`relative overflow-hidden bg-gray-100 ${className}`}
      style={{
        width: width || "100%",
        aspectRatio,
        minHeight: height || "auto",
        contain: "layout style paint",
      }}
    >
      {!isLoaded && !error && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200"
          style={{
            backgroundImage: `url("${createBlurDataURL()}")`,
            backgroundSize: "cover",
            animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
          }}
        />
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <svg
            className="w-12 h-12 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
      )}

      {isInView && !error && (
        <img
          src={optimizedSrc}
          srcSet={srcSet}
          sizes={
            responsive
              ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              : undefined
          }
          alt={alt}
          width={width || 800}
          height={height || 800}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchpriority={priority ? "high" : "low"}
          onLoad={() => setIsLoaded(true)}
          onError={() => setError(true)}
          className={`w-full h-full transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
          style={{ objectFit }}
        />
      )}
    </div>
  );
}
