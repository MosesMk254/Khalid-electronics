import { createContext, useState, useEffect, useContext, useMemo, useCallback } from "react";
import api from "../services/api";

const CartContext = createContext();

// Debounced localStorage write to prevent main thread blocking
const debouncedLocalStorage = (() => {
  let timeoutId = null;
  return (key, value) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      if (typeof window === 'undefined') return; // SSR-safe
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.error('localStorage write failed:', e);
      }
    }, 100); // Batch writes within 100ms
  };
})();

export function CartProvider({ children }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Lazy initialization with error handling
  const [cartItems, setCartItems] = useState(() => {
    if (typeof window === 'undefined') return []; // SSR-safe
    try {
      const saved = localStorage.getItem("khalid_cart");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to parse cart from localStorage:', e);
      return [];
    }
  });
  
  const [coupon, setCoupon] = useState(null);
  const [shippingCity, setShippingCity] = useState(() => {
    if (typeof window === 'undefined') return "nairobi"; // SSR-safe
    try {
      return localStorage.getItem("khalid_shipping_city") || "nairobi";
    } catch (e) {
      return "nairobi";
    }
  });
  
  const [customCityName, setCustomCityName] = useState(() => {
    if (typeof window === 'undefined') return ""; // SSR-safe
    try {
      return localStorage.getItem("khalid_custom_city") || "";
    } catch (e) {
      return "";
    }
  });

  // CRITICAL: Use debounced writes to prevent blocking
  useEffect(() => {
    debouncedLocalStorage("khalid_cart", cartItems);
  }, [cartItems]);

  useEffect(() => {
    debouncedLocalStorage("khalid_shipping_city", shippingCity);
  }, [shippingCity]);

  useEffect(() => {
    debouncedLocalStorage("khalid_custom_city", customCityName);
  }, [customCityName]);

  // CRITICAL: Memoize expensive calculations
  const cartTotal = useMemo(() => 
    cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems]
  );
  
  const cartCount = useMemo(() => 
    cartItems.reduce((count, item) => count + item.quantity, 0),
    [cartItems]
  );

  // OPTIMIZATION: Memoize callbacks to prevent re-renders
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback((product, variant = null, quantity = 1) => {
    setCartItems((prevItems) => {
      const uniqueItemId = variant
        ? `${product.id}-${variant.id}`
        : `${product.id}`;
      const existingItem = prevItems.find(
        (item) => item.uniqueId === uniqueItemId,
      );

      const stockQuantity =
        variant?.stock_quantity ||
        product.total_stock ||
        product.stock_quantity ||
        0;

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > stockQuantity) {
          // Use requestIdleCallback for non-critical alerts
          if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
              alert(`Cannot add more items. Maximum available quantity is ${stockQuantity}`);
            });
          } else {
            setTimeout(() => {
              alert(`Cannot add more items. Maximum available quantity is ${stockQuantity}`);
            }, 0);
          }
          return prevItems;
        }
        return prevItems.map((item) =>
          item.uniqueId === uniqueItemId
            ? { ...item, quantity: newQuantity }
            : item,
        );
      }

      if (quantity > stockQuantity) {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => {
            alert(`Cannot add ${quantity} items. Maximum available quantity is ${stockQuantity}`);
          });
        } else {
          setTimeout(() => {
            alert(`Cannot add ${quantity} items. Maximum available quantity is ${stockQuantity}`);
          }, 0);
        }
        return prevItems;
      }

      const effectivePrice = variant
        ? variant.price
        : product.discount_price && product.discount_price < product.price
          ? product.discount_price
          : product.price;

      return [
        ...prevItems,
        {
          uniqueId: uniqueItemId,
          product_id: product.id,
          name: product.name,
          slug: product.slug,
          image: product.image || product.images?.[0]?.image_url,
          price: effectivePrice,
          variant: variant ? { id: variant.id, name: variant.name } : null,
          quantity: quantity,
          stock_quantity: stockQuantity,
        },
      ];
    });
    openCart();
  }, [openCart]);

  const removeFromCart = useCallback((uniqueId) => {
    setCartItems((prev) => prev.filter((item) => item.uniqueId !== uniqueId));
  }, []);

  const updateQuantity = useCallback((uniqueId, quantity) => {
    if (quantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === uniqueId) {
          const maxStock = item.stock_quantity || 999;
          if (quantity > maxStock) {
            if ('requestIdleCallback' in window) {
              requestIdleCallback(() => {
                alert(`Cannot update quantity. Maximum available is ${maxStock}`);
              });
            } else {
              setTimeout(() => {
                alert(`Cannot update quantity. Maximum available is ${maxStock}`);
              }, 0);
            }
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      }),
    );
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const applyCouponCode = useCallback(async (code) => {
    try {
      const response = await api.post("/coupons/validate", {
        code,
        cart_total: cartTotal,
      });
      setCoupon(response.data);
      return { success: true, message: "Coupon applied successfully!" };
    } catch (error) {
      setCoupon(null);
      return { success: false, error: error.message };
    }
  }, [cartTotal]);

  const removeCoupon = useCallback(() => setCoupon(null), []);

  // CRITICAL: Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    isCartOpen,
    openCart,
    closeCart,
    cartItems,
    cartTotal,
    cartCount,
    coupon,
    shippingCity,
    setShippingCity,
    customCityName,
    setCustomCityName,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCouponCode,
    removeCoupon,
  }), [
    isCartOpen,
    openCart,
    closeCart,
    cartItems,
    cartTotal,
    cartCount,
    coupon,
    shippingCity,
    customCityName,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCouponCode,
    removeCoupon,
  ]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
