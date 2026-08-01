import { createContext, useContext, useState, useCallback, useRef, useMemo, useEffect } from "react";
import api from "../services/api";
import { getCachedData, setCachedData, deduplicateRequest } from "../utils/apiCache";

const ProductsContext = createContext(null);

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }
  return context;
};

export const StreamingProductsProvider = ({ children }) => {
  const lastFetchRef = useRef(null);
  const isFetchingRef = useRef(false);
  
  // Check for server-injected initial data first
  const getInitialData = () => {
    if (typeof window !== 'undefined' && window.__INITIAL_DATA__) {
      const { products, categories, timestamp } = window.__INITIAL_DATA__;
      console.log('[StreamingProductsContext] Using server-injected initial data', {
        productsCount: products?.length || 0,
        categoriesCount: categories?.length || 0
      });
      // Cache the initial data
      if (products && products.length > 0) {
        setCachedData("products", products);
      }
      if (categories && categories.length > 0) {
        setCachedData("categories", categories);
      }
      return { products: products || [], categories: categories || [] };
    }
    return { products: [], categories: [] };
  };
  
  const initialData = getInitialData();
  
  const [categories, setCategories] = useState(() => {
    if (initialData.categories.length > 0) {
      return initialData.categories;
    }
    const cached = getCachedData("categories");
    return cached?.data || [];
  });
  
  const [products, setProducts] = useState(() => {
    if (initialData.products.length > 0) {
      return initialData.products;
    }
    const cached = getCachedData("products");
    return cached?.data || [];
  });

  const cachedProducts = getCachedData("products");
  const cachedCategories = getCachedData("categories");
  const hasCache = (products.length > 0 && categories.length > 0) || 
                   (cachedProducts?.data && cachedCategories?.data);
  const isStale = cachedProducts?.isStale || cachedCategories?.isStale;

  const [loading, setLoading] = useState(!hasCache);
  const [error, setError] = useState(null);
  const [streamingProgress, setStreamingProgress] = useState(0);

  const CACHE_DURATION = 5 * 60 * 1000;

  const fetchCategoriesStreaming = useCallback(async () => {
    try {
      const response = await api.get("/categories");
      const allCategories = Array.isArray(response.data) ? response.data : [];
      
      if (allCategories.length === 0) {
        setCategories([]);
        setCachedData("categories", []);
        return [];
      }

      setCategories(allCategories);
      setCachedData("categories", allCategories);
      lastFetchRef.current = Date.now();
      
      return allCategories;
    } catch (err) {
      console.error("Failed to load categories:", err);
      setError("Failed to load categories");
      const cached = getCachedData("categories");
      if (cached?.data) {
        setCategories(cached.data);
        return cached.data;
      }
      setCategories([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProducts = useCallback(async (force = false) => {
    return deduplicateRequest("products", async () => {
      if (isFetchingRef.current && !force) {
        return products;
      }

      if (
        !force &&
        lastFetchRef.current &&
        Date.now() - lastFetchRef.current < CACHE_DURATION &&
        products.length > 0
      ) {
        return products;
      }

      isFetchingRef.current = true;

      try {
        const response = await api.get("/products");
        const data = Array.isArray(response.data) ? response.data : [];
        
        // PROGRESSIVE: Show first 20 products immediately for instant display
        if (data.length > 20) {
          const firstBatch = data.slice(0, 20);
          setProducts(firstBatch);
          
          // Load remaining products in next frame (non-blocking)
          requestAnimationFrame(() => {
            setProducts(data);
          });
        } else {
          setProducts(data);
        }
        
        lastFetchRef.current = Date.now();
        setError(null);
        setCachedData("products", data);
        return data;
      } catch (err) {
        setError("Failed to load products");
        const cached = getCachedData("products");
        if (cached?.data) {
          setProducts(cached.data);
          return cached.data;
        }
        setProducts([]);
        return [];
      } finally {
        isFetchingRef.current = false;
        setLoading(false);
      }
    });
  }, [products, CACHE_DURATION]);

  useEffect(() => {
    const hasData = products.length > 0 && categories.length > 0;
    const hasInitialData = typeof window !== 'undefined' && window.__INITIAL_DATA__;
    const allProductsCount = hasInitialData ? window.__INITIAL_DATA__.allProductsCount : 0;
    const needsFullFetch = hasInitialData && products.length < allProductsCount;
    
    if (hasData) {
      setLoading(false);
      
      // If we have initial data but not all products, fetch the rest in background
      if (needsFullFetch) {
        console.log('[StreamingProductsContext] Fetching remaining products in background...', {
          current: products.length,
          total: allProductsCount
        });
        fetchProducts(true); // Force fetch to get all products
      } else if (isStale) {
        Promise.all([fetchProducts(), fetchCategoriesStreaming()]);
      }
    } else {
      setLoading(true);
      
      fetchCategoriesStreaming().then(() => {
        fetchProducts();
      });
    }
  }, []); 

  const value = useMemo(() => ({
    products,
    categories,
    loading,
    error,
    streamingProgress,
    fetchProducts,
    fetchCategories: fetchCategoriesStreaming,
  }), [products, categories, loading, error, streamingProgress, fetchProducts, fetchCategoriesStreaming]);

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
};
