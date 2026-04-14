import { memo } from "react";

function LazyImage({ src, alt, className, width, height, priority = false }) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchpriority={priority ? "high" : "low"}
      decoding="async"
      className={className}
    />
  );
}

export default memo(LazyImage);
