import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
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
  const [products, setProducts] = useState(
    () => getCachedData("products") || [],
  );
  const [categories, setCategories] = useState(
    () => getCachedData("categories") || [],
  );

  const cachedProducts = getCachedData("products");
  const cachedCategories = getCachedData("categories");
  const hasCache =
    cachedProducts &&
    cachedCategories &&
    cachedProducts.length > 0 &&
    cachedCategories.length > 0;

  const [loading, setLoading] = useState(!hasCache);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  const CACHE_DURATION = 5 * 60 * 1000;

  const fetchProducts = useCallback(
    async (force = false) => {
      return deduplicateRequest("products", async () => {
        if (
          !force &&
          lastFetch &&
          Date.now() - lastFetch < CACHE_DURATION &&
          products.length > 0
        ) {
          return products;
        }

        try {
          const response = await api.get("/products");
          const data = Array.isArray(response.data) ? response.data : [];
          setProducts(data);
          setLastFetch(Date.now());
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
        }
      });
    },
    [lastFetch, products],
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
        // Have cache - show immediately, refresh in background
        setLoading(false);
        Promise.all([fetchProducts(), fetchCategories()]);
      } else {
        // No cache - fetch and wait
        setLoading(true);
        await Promise.all([fetchProducts(), fetchCategories()]);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const value = {
    products,
    categories,
    loading,
    error,
    fetchProducts,
    fetchCategories,
    refreshProducts: () => fetchProducts(true),
  };

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
};
