import { createContext, useContext, useState, useEffect } from "react";

const WishlistContext = createContext();

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return context;
};

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);

  useEffect(() => {
    if (typeof window === 'undefined') return; // SSR-safe
    const savedWishlist = localStorage.getItem("wishlist");
    if (savedWishlist) {
      setWishlistItems(JSON.parse(savedWishlist));
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return; // SSR-safe
    localStorage.setItem("wishlist", JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  const addToWishlist = (product, variant = null) => {
    const uniqueId = variant ? `${product.id}-${variant.id}` : `${product.id}`;
    const exists = wishlistItems.find((item) => item.uniqueId === uniqueId);

    if (!exists) {
      const wishlistItem = {
        ...product,
        uniqueId,
        selectedVariant: variant,
        wishlistPrice: variant?.price || product.min_price || product.price,
      };
      setWishlistItems([...wishlistItems, wishlistItem]);
    }
  };

  const removeFromWishlist = (uniqueId) => {
    setWishlistItems(
      wishlistItems.filter((item) => item.uniqueId !== uniqueId),
    );
  };

  const isInWishlist = (productId, variantId = null) => {
    const uniqueId = variantId ? `${productId}-${variantId}` : `${productId}`;
    return wishlistItems.some((item) => item.uniqueId === uniqueId);
  };

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        clearWishlist,
        wishlistCount,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
