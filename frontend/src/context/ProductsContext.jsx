import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../services/api";

const ProductsContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }
  return context;
};

export const ProductsProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  const CACHE_DURATION = 5 * 60 * 1000;

  const fetchProducts = useCallback(
    async (force = false) => {
      if (
        !force &&
        lastFetch &&
        Date.now() - lastFetch < CACHE_DURATION &&
        products.length > 0
      ) {
        return products;
      }

      try {
        setLoading(true);
        const response = await api.get("/products");
        const data = Array.isArray(response.data) ? response.data : [];
        setProducts(data);
        setLastFetch(Date.now());
        setError(null);
        return data;
      } catch (err) {
        setError("Failed to load products");
        setProducts([]);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [lastFetch, products],
  );

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get("/categories");
      const data = Array.isArray(response.data) ? response.data : [];
      setCategories(data);
    } catch (err) {
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()]);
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
