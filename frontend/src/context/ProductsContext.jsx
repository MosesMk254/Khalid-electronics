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
  
  const [products, setProducts] = useState(() => {
    const cached = getCachedData("products");
    return cached?.data || [];
  });
  const [categories, setCategories] = useState(() => {
    const cached = getCachedData("categories");
    return cached?.data || [];
  });

  const cachedProducts = getCachedData("products");
  const cachedCategories = getCachedData("categories");
  const hasCache = cachedProducts?.data && cachedCategories?.data;
  const isStale = cachedProducts?.isStale || cachedCategories?.isStale;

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
    const hasData = products.length > 0 && categories.length > 0;
    
    if (hasData) {
      setLoading(false);
      
      if (isStale) {
        Promise.all([fetchProducts(), fetchCategories()]);
      }
    } else {
      setLoading(true);
      Promise.all([fetchProducts(), fetchCategories()]).then(() => {
        setLoading(false);
      });
    }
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
