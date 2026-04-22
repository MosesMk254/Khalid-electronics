import { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem("khalid_cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [coupon, setCoupon] = useState(null);
  const [shippingCity, setShippingCity] = useState(() => {
    const saved = localStorage.getItem("khalid_shipping_city");
    return saved || "nairobi";
  });
  const [customCityName, setCustomCityName] = useState(() => {
    const saved = localStorage.getItem("khalid_custom_city");
    return saved || "";
  });

  useEffect(() => {
    localStorage.setItem("khalid_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem("khalid_shipping_city", shippingCity);
  }, [shippingCity]);

  useEffect(() => {
    localStorage.setItem("khalid_custom_city", customCityName);
  }, [customCityName]);

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const addToCart = (product, variant = null, quantity = 1) => {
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
          alert(
            `Cannot add more items. Maximum available quantity is ${stockQuantity}`,
          );
          return prevItems;
        }
        return prevItems.map((item) =>
          item.uniqueId === uniqueItemId
            ? { ...item, quantity: newQuantity }
            : item,
        );
      }

      if (quantity > stockQuantity) {
        alert(
          `Cannot add ${quantity} items. Maximum available quantity is ${stockQuantity}`,
        );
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
  };

  const removeFromCart = (uniqueId) => {
    setCartItems((prev) => prev.filter((item) => item.uniqueId !== uniqueId));
  };

  const updateQuantity = (uniqueId, quantity) => {
    if (quantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === uniqueId) {
          const maxStock = item.stock_quantity || 999;
          if (quantity > maxStock) {
            alert(`Cannot update quantity. Maximum available is ${maxStock}`);
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      }),
    );
  };

  const clearCart = () => setCartItems([]);

  const applyCouponCode = async (code) => {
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
  };

  const removeCoupon = () => setCoupon(null);

  return (
    <CartContext.Provider
      value={{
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
