import api from "../services/api";
import { getCachedData, setCachedData } from "./apiCache";

const preloadQueue = [];
let isPreloading = false;

const preloadEndpoint = async (endpoint, cacheKey) => {
  const cached = getCachedData(cacheKey);
  if (cached && cached.length > 0) {
    return cached;
  }

  try {
    const response = await api.get(endpoint);
    const data = Array.isArray(response.data) ? response.data : [];
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    console.error(`Preload failed for ${endpoint}:`, error);
    return cached || [];
  }
};

export const preloadCriticalData = async () => {
  if (isPreloading) return;
  isPreloading = true;

  const criticalEndpoints = [
    { endpoint: "/products", cacheKey: "products" },
    { endpoint: "/categories", cacheKey: "categories" },
  ];

  try {
    await Promise.all(
      criticalEndpoints.map(({ endpoint, cacheKey }) =>
        preloadEndpoint(endpoint, cacheKey),
      ),
    );
  } catch (error) {
    console.error("Critical data preload failed:", error);
  } finally {
    isPreloading = false;
  }
};

export const preloadSecondaryData = () => {
  const secondaryEndpoints = [
    { endpoint: "/brands", cacheKey: "brands" },
    { endpoint: "/blogs", cacheKey: "blogs" },
    { endpoint: "/hero-slides", cacheKey: "heroSlides" },
    { endpoint: "/promo-banners", cacheKey: "promoBanners" },
  ];

  secondaryEndpoints.forEach(({ endpoint, cacheKey }) => {
    preloadQueue.push(() => preloadEndpoint(endpoint, cacheKey));
  });
  processPreloadQueue();
};

const processPreloadQueue = async () => {
  while (preloadQueue.length > 0) {
    const task = preloadQueue.shift();
    await task();
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
};

export const warmCache = () => {
  if (typeof window === "undefined") return;

  // Start preloading immediately, don't wait for DOMContentLoaded
  preloadCriticalData();

  // Delay secondary data until after initial render
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(preloadSecondaryData, 100);
    });
  } else {
    setTimeout(preloadSecondaryData, 100);
  }
};
