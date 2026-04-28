/**
 * Image URL optimizer - adds query parameters for image optimization
 * Works with most image CDNs and optimization services
 */

/**
 * Optimize image URL with size and quality parameters
 * @param {string} url - Original image URL
 * @param {object} options - Optimization options
 * @returns {string} - Optimized image URL
 */
export const optimizeImageUrl = (url, options = {}) => {
  if (!url || url.includes('placeholder') || url.includes('placehold.co')) {
    return url;
  }

  const {
    width = null,
    height = null,
    quality = 85,
    format = 'auto',
  } = options;

  // If it's an external URL (Unsplash, etc.), add their optimization params
  if (url.includes('unsplash.com')) {
    const params = new URLSearchParams();
    if (width) params.append('w', width);
    if (height) params.append('h', height);
    params.append('q', quality);
    params.append('auto', 'format');
    return `${url}${url.includes('?') ? '&' : '?'}${params.toString()}`;
  }

  // For your backend images, we'll use a proxy service or add params
  // that your backend can implement later
  if (url.includes('khalidelectronics.co.ke')) {
    // Add optimization hints as query params
    // Your backend can implement these later
    const params = new URLSearchParams();
    if (width) params.append('w', width);
    if (height) params.append('h', height);
    params.append('q', quality);
    
    return `${url}${url.includes('?') ? '&' : '?'}${params.toString()}`;
  }

  return url;
};

/**
 * Get responsive image sizes for different screen widths
 */
export const getResponsiveSizes = (baseWidth) => {
  return {
    mobile: Math.round(baseWidth * 0.5),
    tablet: Math.round(baseWidth * 0.75),
    desktop: baseWidth,
  };
};

/**
 * Generate srcset for responsive images
 */
export const generateSrcSet = (url, baseWidth) => {
  const sizes = getResponsiveSizes(baseWidth);
  
  return [
    `${optimizeImageUrl(url, { width: sizes.mobile })} ${sizes.mobile}w`,
    `${optimizeImageUrl(url, { width: sizes.tablet })} ${sizes.tablet}w`,
    `${optimizeImageUrl(url, { width: sizes.desktop })} ${sizes.desktop}w`,
  ].join(', ');
};

/**
 * Preload critical images
 */
export const preloadImage = (url, options = {}) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    if (options.width) img.width = options.width;
    if (options.height) img.height = options.height;
    
    img.onload = () => resolve(img);
    img.onerror = reject;
    
    img.src = optimizeImageUrl(url, options);
  });
};

/**
 * Create a low-quality placeholder (LQIP) effect
 */
export const createBlurDataURL = (width = 10, height = 10) => {
  // Create a tiny SVG blur placeholder
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <filter id="blur">
        <feGaussianBlur stdDeviation="2"/>
      </filter>
      <rect width="100%" height="100%" fill="#e5e7eb" filter="url(#blur)"/>
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};
