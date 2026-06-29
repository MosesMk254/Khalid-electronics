/**
 * PRODUCTION PERFORMANCE UTILITIES
 * For handling millions of users
 */

// ============================================
// 1. DEBOUNCED LOCALSTORAGE (Prevent Blocking)
// ============================================
class DebouncedStorage {
  constructor(delay = 100) {
    this.delay = delay;
    this.timeouts = new Map();
    this.queue = new Map();
  }

  set(key, value) {
    // Clear existing timeout
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
    }

    // Queue the write
    this.queue.set(key, value);

    // Schedule batched write
    const timeoutId = setTimeout(() => {
      this.flush(key);
    }, this.delay);

    this.timeouts.set(key, timeoutId);
  }

  flush(key) {
    if (this.queue.has(key)) {
      try {
        const value = this.queue.get(key);
        localStorage.setItem(key, JSON.stringify(value));
        this.queue.delete(key);
        this.timeouts.delete(key);
      } catch (e) {
        console.error(`Failed to write to localStorage: ${key}`, e);
        // Handle quota exceeded
        if (e.name === 'QuotaExceededError') {
          this.clearOldEntries();
        }
      }
    }
  }

  flushAll() {
    this.queue.forEach((value, key) => {
      this.flush(key);
    });
  }

  clearOldEntries() {
    // Clear old cache entries to free up space
    const keys = Object.keys(localStorage);
    const cacheKeys = keys.filter(k => k.includes('cache'));
    cacheKeys.forEach(key => {
      try {
        const item = JSON.parse(localStorage.getItem(key));
        if (item.timestamp && Date.now() - item.timestamp > 24 * 60 * 60 * 1000) {
          localStorage.removeItem(key);
        }
      } catch (e) {
        localStorage.removeItem(key);
      }
    });
  }
}

export const debouncedStorage = new DebouncedStorage(100);

// Flush on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    debouncedStorage.flushAll();
  });
}

// ============================================
// 2. REQUEST QUEUE (Prevent API Overload)
// ============================================
class RequestQueue {
  constructor(maxConcurrent = 6) {
    this.maxConcurrent = maxConcurrent;
    this.queue = [];
    this.running = 0;
  }

  async add(requestFn) {
    return new Promise((resolve, reject) => {
      this.queue.push({ requestFn, resolve, reject });
      this.process();
    });
  }

  async process() {
    if (this.running >= this.maxConcurrent || this.queue.length === 0) {
      return;
    }

    this.running++;
    const { requestFn, resolve, reject } = this.queue.shift();

    try {
      const result = await requestFn();
      resolve(result);
    } catch (error) {
      reject(error);
    } finally {
      this.running--;
      this.process();
    }
  }
}

export const requestQueue = new RequestQueue(6);

// ============================================
// 3. INTERSECTION OBSERVER POOL (Memory Efficient)
// ============================================
class ObserverPool {
  constructor() {
    this.observers = new Map();
  }

  getObserver(options = {}) {
    const key = JSON.stringify(options);
    
    if (!this.observers.has(key)) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const callback = this.callbacks.get(entry.target);
          if (callback) {
            callback(entry);
          }
        });
      }, options);
      
      this.observers.set(key, observer);
      this.callbacks = new Map();
    }
    
    return this.observers.get(key);
  }

  observe(element, callback, options = {}) {
    const observer = this.getObserver(options);
    this.callbacks.set(element, callback);
    observer.observe(element);
  }

  unobserve(element, options = {}) {
    const observer = this.getObserver(options);
    this.callbacks.delete(element);
    observer.unobserve(element);
  }
}

export const observerPool = new ObserverPool();

// ============================================
// 4. VIRTUAL SCROLLING HELPER
// ============================================
export const calculateVisibleRange = (scrollTop, itemHeight, containerHeight, totalItems, overscan = 3) => {
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    totalItems - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );
  
  return { startIndex, endIndex };
};

// ============================================
// 5. MEMORY LEAK DETECTOR
// ============================================
export class MemoryMonitor {
  constructor() {
    this.measurements = [];
    this.interval = null;
  }

  start(intervalMs = 5000) {
    if (!performance.memory) {
      console.warn('Memory monitoring not available in this browser');
      return;
    }

    this.interval = setInterval(() => {
      const { usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit } = performance.memory;
      
      this.measurements.push({
        timestamp: Date.now(),
        used: usedJSHeapSize,
        total: totalJSHeapSize,
        limit: jsHeapSizeLimit,
        percentage: (usedJSHeapSize / jsHeapSizeLimit) * 100,
      });

      // Keep only last 100 measurements
      if (this.measurements.length > 100) {
        this.measurements.shift();
      }

      // Alert if memory usage is high
      if ((usedJSHeapSize / jsHeapSizeLimit) > 0.9) {
        console.warn('⚠️ High memory usage detected:', {
          used: `${(usedJSHeapSize / 1048576).toFixed(2)} MB`,
          limit: `${(jsHeapSizeLimit / 1048576).toFixed(2)} MB`,
        });
      }
    }, intervalMs);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  getReport() {
    if (this.measurements.length === 0) return null;

    const latest = this.measurements[this.measurements.length - 1];
    const oldest = this.measurements[0];
    const growth = latest.used - oldest.used;

    return {
      current: `${(latest.used / 1048576).toFixed(2)} MB`,
      limit: `${(latest.limit / 1048576).toFixed(2)} MB`,
      percentage: `${latest.percentage.toFixed(2)}%`,
      growth: `${(growth / 1048576).toFixed(2)} MB`,
      trend: growth > 0 ? 'increasing' : 'stable',
    };
  }
}

// ============================================
// 6. PERFORMANCE METRICS
// ============================================
export const measurePerformance = () => {
  if (!window.performance) return null;

  const navigation = performance.getEntriesByType('navigation')[0];
  const paint = performance.getEntriesByType('paint');

  return {
    // Core Web Vitals
    FCP: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
    LCP: 0, // Requires PerformanceObserver
    CLS: 0, // Requires PerformanceObserver
    
    // Navigation Timing
    DNS: navigation?.domainLookupEnd - navigation?.domainLookupStart || 0,
    TCP: navigation?.connectEnd - navigation?.connectStart || 0,
    TTFB: navigation?.responseStart - navigation?.requestStart || 0,
    Download: navigation?.responseEnd - navigation?.responseStart || 0,
    DOMInteractive: navigation?.domInteractive || 0,
    DOMComplete: navigation?.domComplete || 0,
    LoadComplete: navigation?.loadEventEnd || 0,
  };
};

// ============================================
// 7. BUNDLE SIZE ANALYZER
// ============================================
export const logBundleSize = () => {
  if (typeof window === 'undefined') return;

  const scripts = Array.from(document.querySelectorAll('script[src]'));
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));

  console.group('📦 Bundle Analysis');
  console.log('Scripts:', scripts.length);
  console.log('Stylesheets:', styles.length);
  
  scripts.forEach(script => {
    console.log(`- ${script.src.split('/').pop()}`);
  });
  
  console.groupEnd();
};

// ============================================
// 8. IDLE CALLBACK WRAPPER
// ============================================
export const runWhenIdle = (callback, options = {}) => {
  if ('requestIdleCallback' in window) {
    return requestIdleCallback(callback, options);
  } else {
    return setTimeout(callback, 1);
  }
};

export const cancelIdle = (id) => {
  if ('cancelIdleCallback' in window) {
    cancelIdleCallback(id);
  } else {
    clearTimeout(id);
  }
};

// ============================================
// 9. IMAGE OPTIMIZATION HELPER
// ============================================
export const getOptimizedImageUrl = (url, width, quality = 80) => {
  if (!url) return '';
  
  // If using a CDN with image optimization (e.g., Cloudinary, Imgix)
  // Add query parameters for optimization
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}w=${width}&q=${quality}&auto=format`;
};

// ============================================
// 10. PREFETCH HELPER
// ============================================
export const prefetchRoute = (path) => {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = path;
  document.head.appendChild(link);
};

export const preconnect = (url) => {
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = url;
  document.head.appendChild(link);
};
