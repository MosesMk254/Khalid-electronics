const CACHE_CONFIG = {
  products: { key: 'khalid_products_cache', ttl: 30 * 60 * 1000, staleTime: 5 * 60 * 1000 }, // 30min cache, 5min fresh
  categories: { key: 'khalid_categories_cache', ttl: 30 * 60 * 1000, staleTime: 5 * 60 * 1000 },
  brands: { key: 'khalid_brands_cache', ttl: 60 * 60 * 1000, staleTime: 10 * 60 * 1000 }, // 1hr cache
  blogs: { key: 'khalid_blogs_cache', ttl: 30 * 60 * 1000, staleTime: 10 * 60 * 1000 },
  heroSlides: { key: 'khalid_hero_slides', ttl: 60 * 60 * 1000, staleTime: 10 * 60 * 1000 },
  promoBanners: { key: 'khalid_promo_banners', ttl: 60 * 60 * 1000, staleTime: 10 * 60 * 1000 },
  navCategories: { key: 'khalid_nav_categories', ttl: 60 * 60 * 1000, staleTime: 10 * 60 * 1000 },
};

export const getCachedData = (cacheType, options = {}) => {
  try {
    const config = CACHE_CONFIG[cacheType];
    if (!config) return null;

    const storage = cacheType.startsWith('nav') || cacheType.startsWith('hero') || cacheType.startsWith('promo')
      ? sessionStorage
      : localStorage;

    const cached = storage.getItem(config.key);
    if (!cached) return null;

    const { data, timestamp } = JSON.parse(cached);
    const age = Date.now() - timestamp;
    
    if (age > config.ttl) {
      storage.removeItem(config.key);
      return null;
    }

    if (age > config.staleTime && options.returnStale !== false) {
      return { data, isStale: true };
    }

    return { data, isStale: false };
  } catch (e) {
    return null;
  }
};

export const setCachedData = (cacheType, data) => {
  try {
    const config = CACHE_CONFIG[cacheType];
    if (!config) return;

    const storage = cacheType.startsWith('nav') || cacheType.startsWith('hero') || cacheType.startsWith('promo')
      ? sessionStorage
      : localStorage;

    storage.setItem(config.key, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  } catch (e) {}
};

export const clearCache = (cacheType) => {
  try {
    const config = CACHE_CONFIG[cacheType];
    if (!config) return;

    const storage = cacheType.startsWith('nav') || cacheType.startsWith('hero') || cacheType.startsWith('promo')
      ? sessionStorage
      : localStorage;

    storage.removeItem(config.key);
  } catch (e) {}
};

export const clearAllCache = () => {
  Object.keys(CACHE_CONFIG).forEach(clearCache);
};

const pendingRequests = new Map();

export const deduplicateRequest = async (key, requestFn) => {
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = requestFn().finally(() => {
    pendingRequests.delete(key);
  });

  pendingRequests.set(key, promise);
  return promise;
};
