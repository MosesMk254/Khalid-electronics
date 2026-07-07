import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import api from "../services/api";
import {
  getCachedData,
  setCachedData,
  deduplicateRequest,
} from "../utils/apiCache";

const ProductsContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }
  return context;
};

export const ProductsProvider = ({ children }) => {
  const lastFetchRef = useRef(null);
  const isFetchingRef = useRef(false);
  
  // Check for server-injected initial data first
  const getInitialData = () => {
    if (typeof window !== 'undefined' && window.__INITIAL_DATA__) {
      const { products, categories, timestamp } = window.__INITIAL_DATA__;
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
  
  const [products, setProducts] = useState(
    () => initialData.products.length > 0 ? initialData.products : (getCachedData("products")?.data || []),
  );
  const [categories, setCategories] = useState(
    () => initialData.categories.length > 0 ? initialData.categories : (getCachedData("categories")?.data || []),
  );

  const cachedProducts = getCachedData("products");
  const cachedCategories = getCachedData("categories");
  const hasCache =
    (products.length > 0 && categories.length > 0) ||
    (cachedProducts?.data &&
    cachedCategories?.data &&
    cachedProducts.data.length > 0 &&
    cachedCategories.data.length > 0);

  const [loading, setLoading] = useState(!hasCache);
  const [error, setError] = useState(null);

  const CACHE_DURATION = 5 * 60 * 1000;

  const fetchProducts = useCallback(
    async (force = false) => {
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
          setProducts(data);
          lastFetchRef.current = Date.now();
          setError(null);
          setCachedData("products", data);
          return data;
        } catch (err) {
          setError("Failed to load products");
          const cached = getCachedData("products");
          if (cached) {
            setProducts(cached);
            return cached;
          }
          setProducts([]);
          return [];
        } finally {
          isFetchingRef.current = false;
        }
      });
    },
    [], 
  );

  const fetchCategories = useCallback(async () => {
    return deduplicateRequest("categories", async () => {
      try {
        const response = await api.get("/categories");
        const data = Array.isArray(response.data) ? response.data : [];
        setCategories(data);
        setCachedData("categories", data);
        return data;
      } catch (err) {
        const cached = getCachedData("categories");
        if (cached) {
          setCategories(cached);
          return cached;
        }
        setCategories([]);
        return [];
      }
    });
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (products.length > 0 && categories.length > 0) {
        setLoading(false);
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => {
            Promise.all([fetchProducts(), fetchCategories()]);
          });
        } else {
          setTimeout(() => {
            Promise.all([fetchProducts(), fetchCategories()]);
          }, 1000);
        }
      } else {
        setLoading(true);
        await Promise.all([fetchProducts(), fetchCategories()]);
        setLoading(false);
      }
    };

    loadData();
  }, []); 

  const value = useMemo(() => ({
    products,
    categories,
    loading,
    error,
    fetchProducts,
    fetchCategories,
    refreshProducts: () => fetchProducts(true),
  }), [products, categories, loading, error, fetchProducts, fetchCategories]);

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
};
