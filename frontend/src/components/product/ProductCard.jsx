import { useState, memo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useCurrency } from "../../context/CurrencyContext";
import LazyImage from "../common/LazyImage";
import QuickView from "./QuickView";

const ProductCard = memo(({ product, priority = false }) => {
  const [showQuickView, setShowQuickView] = useState(false);
  const [isVisible, setIsVisible] = useState(priority);
  const cardRef = useRef(null);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    if (priority) return;

    const isMobile = window.innerWidth < 768;
    const rootMargin = isMobile ? "100px" : "200px";

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const slug =
    product?.slug || product?.name?.toLowerCase().replace(/\s+/g, "-");

  if (!isVisible) {
    return (
      <div
        ref={cardRef}
        className="bg-white border border-gray-200 rounded-sm h-full min-h-[300px] animate-pulse"
      >
        <div className="aspect-square bg-gray-200" />
        <div className="p-4 space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        ref={cardRef}
        className="group bg-white border border-gray-200 rounded-sm overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col"
        style={{ contain: "layout style paint" }}
      >
        <div
          className="relative overflow-hidden bg-gray-50 aspect-square flex-shrink-0"
          style={{ contain: "layout" }}
        >
          {product?.badges && product.badges.length > 0 && (
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
              {product.badges.map((badge, index) => (
                <span
                  key={index}
                  className={`text-[10px] font-bold px-2 py-1 rounded-sm ${
                    badge === "new"
                      ? "bg-green-500 text-white"
                      : badge === "bestseller"
                        ? "bg-red-500 text-white"
                        : badge === "toprated"
                          ? "bg-yellow-500 text-white"
                          : "bg-gray-900 text-white"
                  }`}
                >
                  {badge === "new"
                    ? "🆕 NEW"
                    : badge === "bestseller"
                      ? "🔥 BEST SELLER"
                      : badge === "toprated"
                        ? "⭐ TOP RATED"
                        : badge.toUpperCase()}
                </span>
              ))}
            </div>
          )}

          {product?.variants && product.variants.length > 0 && (
            <span className="absolute bottom-3 left-3 z-10 text-[10px] font-bold px-2 py-1 rounded-sm bg-blue-600 text-white flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
              </svg>
              {product.variants.length}{" "}
              {product.variants.length === 1 ? "VARIANT" : "VARIANTS"}
            </span>
          )}

          <div className="absolute top-3 right-3 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleWishlistToggle}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                isInWishlist(product.id)
                  ? "bg-accent-500 text-white"
                  : "bg-white text-gray-700 hover:bg-accent-500 hover:text-white"
              }`}
              aria-label={
                isInWishlist(product.id)
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
              title={
                isInWishlist(product.id)
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
            >
              <svg
                className="w-4 h-4"
                fill={isInWishlist(product.id) ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                setShowQuickView(true);
              }}
              className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-gray-700 hover:bg-accent-500 hover:text-white transition-colors"
              aria-label="Quick view product"
              title="Quick view"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
          </div>

          <Link
            to={`/product/${slug}`}
            className="block h-full p-4"
            aria-label={`View ${product.name}`}
          >
            <LazyImage
              src={
                product?.images?.[0]?.image_url ||
                product?.image ||
                "/placeholder.png"
              }
              alt={product.name}
              width="300"
              height="300"
              priority={priority}
              className="transition-transform duration-300 group-hover:scale-105"
              objectFit="contain"
            />
          </Link>
        </div>

        <div className="p-2 sm:p-3 md:p-4 flex flex-col flex-grow">
          <Link
            to={`/product/${slug}`}
            className="text-[12px] sm:text-[13px] md:text-[14px] text-gray-800 font-medium hover:text-accent-500 transition-colors line-clamp-2 mb-2 leading-snug min-h-[36px] sm:min-h-[40px]"
          >
            {product?.name}
          </Link>

          <div className="flex items-center text-yellow-400 text-[10px] sm:text-xs mb-2 sm:mb-3">
            {"★".repeat(Math.floor(product?.rating || 0))}
            {"☆".repeat(5 - Math.floor(product?.rating || 0))}
            <span className="text-gray-600 text-[9px] sm:text-[11px] ml-1">
              ({product?.reviews?.length || 0})
            </span>
          </div>

          {product?.sim_type && (
            <div className="mb-2">
              <span className="inline-block text-[9px] sm:text-[10px] font-medium px-1.5 sm:px-2 py-0.5 sm:py-1 bg-blue-100 text-blue-700 rounded">
                {product.sim_type === "Both"
                  ? "eSIM + Physical SIM"
                  : product.sim_type}
              </span>
            </div>
          )}

          <div className="mt-auto flex items-center pt-1">
            <span className="text-[13px] sm:text-[14px] md:text-[15px] font-bold text-gray-900">
              {product?.min_price !== product?.max_price && product?.max_price
                ? "From "
                : ""}
              {formatPrice(product?.min_price || product?.price)}
            </span>
          </div>
        </div>
      </div>

      {showQuickView && (
        <QuickView product={product} onClose={() => setShowQuickView(false)} />
      )}
    </>
  );
});

ProductCard.displayName = "ProductCard";

export default ProductCard;
