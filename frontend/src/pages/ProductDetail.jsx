import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import SEO from "../components/common/SEO";
import Button from "../components/common/Button";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCurrency } from "../context/CurrencyContext";
import { useRecentlyViewed } from "../hooks/useRecentlyViewed";
import api from "../services/api";

export default function ProductDetail() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("description");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    customer_name: "",
    rating: 5,
    comment: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [stockWarning, setStockWarning] = useState("");

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    if (product) {
      fetchReviews();
      addToRecentlyViewed(product);

      if (product.variants && product.variants.length > 0 && !selectedVariant) {
        setSelectedVariant(product.variants[0]);
      }
    }
  }, [product]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/products/${slug}`);
      setProduct(response.data);
      setLoading(false);
    } catch (err) {
      setProduct(null);
      setLoading(false);
    }
  };

  const isAccessory = () => {
    const catName = product?.category?.name?.toLowerCase() || "";
    return catName.includes("accessory") || catName.includes("accessories");
  };

  const isCamera = () => {
    const catName = product?.category?.name?.toLowerCase() || "";
    return catName.includes("camera");
  };

  const handleAddToCart = () => {
    if (!selectedVariant) {
      alert("Please select an option before adding to cart");
      return;
    }
    if (selectedVariant.stock_quantity > 0) {
      addToCart(product, selectedVariant, quantity);
      alert(
        `Added ${quantity} x ${product.name} (${selectedVariant.name}) to cart!`,
      );
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/products/${product.id}/reviews`);
      setReviews(response.data || []);
    } catch (err) {}
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);

    try {
      const response = await api.post(
        `/products/${product.id}/reviews`,
        reviewForm,
      );
      const userReviews = JSON.parse(
        localStorage.getItem("userReviews") || "[]",
      );
      userReviews.push({
        name: reviewForm.customer_name,
        productId: product.id,
      });
      localStorage.setItem("userReviews", JSON.stringify(userReviews));

      setReviews([response.data, ...reviews]);
      setReviewForm({ customer_name: "", rating: 5, comment: "" });
      alert("Review submitted successfully!");
    } catch (err) {
      alert(err.response?.data?.error || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await api.delete(`/reviews/${reviewId}`);
      setReviews(reviews.filter((r) => r.id !== reviewId));
      alert("Review deleted successfully!");
    } catch (err) {
      alert("Failed to delete review.");
    }
  };

  const canDeleteReview = (review) => {
    const userReviews = JSON.parse(localStorage.getItem("userReviews") || "[]");
    return userReviews.some(
      (ur) => ur.name === review.customer_name && ur.productId === product?.id,
    );
  };

  const calculateAverageRating = () => {
    if (!reviews || reviews.length === 0) return "0.0";
    const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
    const average = sum / reviews.length;
    return isNaN(average) ? "0.0" : average.toFixed(1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Product Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The product you're looking for doesn't exist.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-accent-500 text-white px-6 py-3 rounded-sm hover:bg-gray-900 transition-colors"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : [{ image_url: "https://placehold.co/600x600", alt_text: product.name }];
  const mainImage =
    productImages[selectedImageIndex]?.image_url ||
    "https://placehold.co/600x600";
  const hasDiscount =
    product.discount_price && product.discount_price < product.price;
  const discount = hasDiscount
    ? Math.round(
        ((product.price - product.discount_price) / product.price) * 100,
      )
    : 0;
  const displayPrice = hasDiscount ? product.discount_price : product.price;
  const relatedProducts = product.related_products || [];

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    image: mainImage,
    description:
      product.short_description || product.long_description || product.name,
    sku: product.sku || product.id.toString(),
    brand: {
      "@type": "Brand",
      name: product.brand || product.subcategory || "Khalid Electronics",
    },
    offers: {
      "@type": "Offer",
      url: `https://www.khalidelectronics.co.ke/product/${product.slug}`,
      priceCurrency: "KES",
      price: displayPrice?.toString() || product.price?.toString() || "0",
      availability:
        product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Khalid Electronics",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "0",
          currency: "KES",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "KE",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "KE",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
    },
  };

  const reviewCount = reviews?.length || product.reviews?.length || 0;
  if (reviewCount > 0) {
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating || 5,
      reviewCount: reviewCount,
    };
  }

  if (reviews && reviews.length > 0) {
    productSchema.review = reviews.slice(0, 5).map((review) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating || 5,
        bestRating: 5,
      },
      author: {
        "@type": "Person",
        name: review.customer_name || "Anonymous",
      },
      reviewBody: review.comment || "",
    }));
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://khalidelectronics.co.ke",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category?.name || "Shop",
        item: `https://khalidelectronics.co.ke/category/${product.category?.slug || "shop"}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `https://khalidelectronics.co.ke/product/${product.slug}`,
      },
    ],
  };

  return (
    <div className="bg-white pb-16">
      <SEO
        title={`${product.name} | Khalid Electronics`}
        description={
          product.short_description ||
          product.long_description ||
          `Buy ${product.name} at the best price in Kenya. ${product.category?.name || "Products"} available at Khalid Electronics with warranty and fast delivery.`
        }
        url={`https://www.khalidelectronics.co.ke/product/${product.slug}`}
        image={mainImage}
      />

      {!loading && product && displayPrice && displayPrice > 0 && (
        <>
          <script type="application/ld+json">
            {JSON.stringify(productSchema)}
          </script>
          <script type="application/ld+json">
            {JSON.stringify(breadcrumbSchema)}
          </script>
        </>
      )}

      <div className="bg-[#f4f5f8] py-4 border-b border-gray-200 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-gray-500 uppercase tracking-wider">
          <Link to="/" className="hover:text-accent-500 transition-colors">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-accent-500 transition-colors">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <Link
            to={`/category/${product.category?.slug || product.category?.name?.toLowerCase().replace(/\s+/g, "-") || "shop"}`}
            className="hover:text-accent-500 transition-colors"
          >
            {product.category?.name || "Products"}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{product.name}</span>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-12 mb-16">
          <div className="w-full lg:w-1/2">
            <div className="border border-gray-200 rounded-sm bg-gray-50 mb-4 relative aspect-square overflow-hidden">
              {product.badge && (
                <span className="absolute top-4 left-4 bg-accent-500 text-white text-xs font-bold px-3 py-1 uppercase z-10">
                  {product.badge}
                </span>
              )}
              {discount > 0 && (
                <span className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full z-10">
                  -{discount}%
                </span>
              )}
              <img
                src={mainImage}
                alt={
                  productImages[selectedImageIndex]?.alt_text ||
                  `${product.name} - ${product.brand || product.category?.name || "Product"} - High Quality Image`
                }
                width="600"
                height="600"
                fetchpriority="high"
                className="w-full h-full object-contain"
              />
            </div>

            {productImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 border-2 rounded-sm overflow-hidden transition-all ${
                      selectedImageIndex === index
                        ? "border-accent-500 ring-2 ring-accent-200"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                    aria-label={`View image ${index + 1} of ${productImages.length}`}
                    aria-pressed={selectedImageIndex === index}
                  >
                    <img
                      src={image.image_url}
                      alt={
                        image.alt_text || `${product.name} - Image ${index + 1}`
                      }
                      loading="lazy"
                      width="80"
                      height="80"
                      className="w-full h-full object-cover cursor-pointer"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-full lg:w-1/2 flex flex-col">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              <div className="flex text-yellow-400 text-lg">
                {[...Array(5)].map((_, i) => (
                  <span key={i}>{i < (product.rating || 0) ? "★" : "☆"}</span>
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {product.rating || 0} Stars
              </span>
              <span className="text-sm text-gray-400">|</span>
              <span className="text-sm text-gray-600">
                {product.reviews?.length || 0} Reviews
              </span>
              {(selectedVariant?.stock_quantity || product.total_stock || 0) >
                0 && (
                <>
                  <span className="text-sm text-gray-400">|</span>
                  <span
                    className={`text-sm font-medium ${(selectedVariant?.stock_quantity || product.total_stock || 0) > 10 ? "text-green-600" : "text-orange-600"}`}
                  >
                    {(selectedVariant?.stock_quantity ||
                      product.total_stock ||
                      0) > 10
                      ? "In Stock"
                      : `Only ${selectedVariant?.stock_quantity || product.total_stock} left`}
                  </span>
                </>
              )}
            </div>

            <div className="mb-6">
              {(() => {
                const currentPrice =
                  selectedVariant?.price || product.min_price || product.price;
                const currentDiscountPrice = selectedVariant?.discount_price;
                const hasCurrentDiscount =
                  currentDiscountPrice && currentDiscountPrice < currentPrice;
                const currentDiscount = hasCurrentDiscount
                  ? Math.round(
                      ((currentPrice - currentDiscountPrice) / currentPrice) *
                        100,
                    )
                  : 0;

                return hasCurrentDiscount ? (
                  <>
                    <div className="flex items-baseline gap-4 mb-2">
                      <span className="text-4xl font-bold text-[#e52e2e]">
                        {formatPrice(currentDiscountPrice)}
                      </span>
                      <span className="text-2xl text-gray-400 line-through">
                        {formatPrice(currentPrice)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-block bg-red-100 text-red-800 px-3 py-1.5 rounded text-sm font-bold">
                        Save {currentDiscount}%
                      </span>
                      <p className="text-sm text-green-600 font-medium">
                        You save{" "}
                        {formatPrice(currentPrice - currentDiscountPrice)}
                      </p>
                    </div>
                  </>
                ) : (
                  <span className="text-4xl font-bold text-gray-900">
                    {formatPrice(currentPrice)}
                  </span>
                );
              })()}
            </div>

            <p className="text-gray-700 leading-relaxed mb-8 text-base">
              {product.short_description ||
                product.long_description ||
                "High-quality electronics product featuring the latest technology and premium build quality."}
            </p>

            <div className="bg-gray-50 p-6 rounded-sm mb-8">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
                Product Details
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Category:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {product.category?.name || "Uncategorized"}
                  </span>
                </div>
                {product.brand && (
                  <div>
                    <span className="text-gray-600">Brand:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {product.brand}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-gray-600">SKU:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {selectedVariant?.sku || product.id}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Availability:</span>
                  <span
                    className={`ml-2 font-medium ${selectedVariant ? (selectedVariant.stock_quantity > 0 ? "text-green-600" : "text-red-600") : "text-blue-600"}`}
                  >
                    {selectedVariant
                      ? selectedVariant.stock_quantity > 0
                        ? `In Stock (${selectedVariant.stock_quantity} units)`
                        : "Out of Stock"
                      : "Please select an option"}
                  </span>
                </div>
                {selectedVariant?.sim_type && (
                  <div>
                    <span className="text-gray-600">SIM Type:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {selectedVariant.sim_type.includes(",")
                        ? selectedVariant.sim_type
                            .split(",")
                            .map((s) => s.trim())
                            .join(" + ")
                        : selectedVariant.sim_type}
                    </span>
                  </div>
                )}
                {selectedVariant?.connectivity_type && (
                  <div>
                    <span className="text-gray-600">Connectivity:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {selectedVariant.connectivity_type.includes(",")
                        ? selectedVariant.connectivity_type
                            .split(",")
                            .map((c) => c.trim())
                            .join(" + ")
                        : selectedVariant.connectivity_type}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {product.variants &&
              product.variants.length > 0 &&
              (() => {
                const isCam = isCamera();
                const primaryAttrLabel = isCam ? "Lens Type" : "Storage";

                const primaryOptions = [
                  ...new Set(
                    product.variants
                      .map((v) =>
                        isCam ? v.specifications?.["Lens Type"] : v.storage,
                      )
                      .filter(Boolean),
                  ),
                ];

                const availableColorsForOption = selectedVariant
                  ? product.variants
                      .filter((v) => {
                        const vVal = isCam
                          ? v.specifications?.["Lens Type"]
                          : v.storage;
                        const sVal = isCam
                          ? selectedVariant.specifications?.["Lens Type"]
                          : selectedVariant.storage;
                        return vVal === sVal;
                      })
                      .map((v) => v.color)
                      .filter(Boolean)
                  : [];

                const uniqueColorsForOption = [
                  ...new Set(availableColorsForOption),
                ];

                return (
                  <>
                    {primaryOptions.length > 0 && (
                      <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                          Select {primaryAttrLabel}
                        </label>
                        <div className="flex flex-wrap gap-3">
                          {primaryOptions.map((option) => {
                            const variant = product.variants.find((v) => {
                              const vVal = isCam
                                ? v.specifications?.["Lens Type"]
                                : v.storage;
                              return vVal === option;
                            });

                            const variantPrice =
                              variant?.price || product.price;
                            const variantDiscountPrice =
                              variant?.discount_price;
                            const isSelected = isCam
                              ? selectedVariant?.specifications?.[
                                  "Lens Type"
                                ] === option
                              : selectedVariant?.storage === option;

                            return (
                              <button
                                key={option}
                                aria-label={`Select ${isCam ? "lens type" : "storage"} ${option}`}
                                onClick={() => {
                                  let newVariant = product.variants.find(
                                    (v) => {
                                      const vVal = isCam
                                        ? v.specifications?.["Lens Type"]
                                        : v.storage;
                                      return (
                                        vVal === option &&
                                        v.color === selectedVariant?.color
                                      );
                                    },
                                  );

                                  if (!newVariant) {
                                    newVariant = product.variants.find(
                                      (v) =>
                                        (isCam
                                          ? v.specifications?.["Lens Type"]
                                          : v.storage) === option,
                                    );
                                  }

                                  setSelectedVariant(newVariant);
                                  setQuantity(1);
                                  setStockWarning("");
                                }}
                                className={`px-6 py-3 border-2 rounded-sm text-sm font-medium transition-all ${
                                  isSelected
                                    ? "border-accent-500 bg-accent-500 text-white"
                                    : "border-gray-300 hover:border-accent-500 text-gray-700"
                                }`}
                              >
                                <div>{option}</div>
                                <div className="text-xs mt-1 font-semibold">
                                  {formatPrice(
                                    variantDiscountPrice || variantPrice,
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {uniqueColorsForOption.length > 0 && (
                      <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                          Select Color
                        </label>
                        <div className="flex flex-wrap gap-3">
                          {uniqueColorsForOption.map((color) => (
                            <button
                              key={color}
                              aria-label={`Select color ${color}`}
                              onClick={() => {
                                let variant = product.variants.find((v) => {
                                  const vVal = isCam
                                    ? v.specifications?.["Lens Type"]
                                    : v.storage;
                                  const sVal = isCam
                                    ? selectedVariant.specifications?.[
                                        "Lens Type"
                                      ]
                                    : selectedVariant.storage;
                                  return (
                                    vVal === sVal &&
                                    v.color === color &&
                                    v.connectivity_type ===
                                      selectedVariant?.connectivity_type
                                  );
                                });

                                if (!variant) {
                                  variant = product.variants.find((v) => {
                                    const vVal = isCam
                                      ? v.specifications?.["Lens Type"]
                                      : v.storage;
                                    const sVal = isCam
                                      ? selectedVariant.specifications?.[
                                          "Lens Type"
                                        ]
                                      : selectedVariant.storage;
                                    return vVal === sVal && v.color === color;
                                  });
                                }

                                if (variant) {
                                  setSelectedVariant(variant);
                                  setQuantity(1);
                                  setStockWarning("");
                                }
                              }}
                              className={`px-6 py-3 border-2 rounded-sm text-sm font-medium transition-all ${
                                selectedVariant?.color === color
                                  ? "border-accent-500 bg-accent-500 text-white"
                                  : "border-gray-300 hover:border-accent-500 text-gray-700"
                              }`}
                            >
                              {color}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {(() => {
                      const currentVariantSimType =
                        selectedVariant?.sim_type || "";
                      const hasMultipleSimTypes =
                        currentVariantSimType.includes(",");

                      const availableSimTypes = selectedVariant
                        ? product.variants
                            .filter((v) => {
                              const vVal = isCam
                                ? v.specifications?.["Lens Type"]
                                : v.storage;
                              const sVal = isCam
                                ? selectedVariant.specifications?.["Lens Type"]
                                : selectedVariant.storage;
                              return (
                                vVal === sVal &&
                                v.color === selectedVariant.color &&
                                v.sim_type
                              );
                            })
                            .flatMap((v) => {
                              if (v.sim_type.includes(",")) {
                                return v.sim_type
                                  .split(",")
                                  .map((s) => s.trim());
                              }
                              return [v.sim_type];
                            })
                            .filter(Boolean)
                        : [];

                      const uniqueSimTypes = [...new Set(availableSimTypes)];

                      return uniqueSimTypes.length > 1 ||
                        hasMultipleSimTypes ? (
                        <div className="mb-6">
                          <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                            Select SIM Type
                          </label>
                          <div className="flex flex-wrap gap-3">
                            {uniqueSimTypes.map((simType) => (
                              <button
                                key={simType}
                                onClick={() => {
                                  const variant = product.variants.find((v) => {
                                    const vVal = isCam
                                      ? v.specifications?.["Lens Type"]
                                      : v.storage;
                                    const sVal = isCam
                                      ? selectedVariant.specifications?.[
                                          "Lens Type"
                                        ]
                                      : selectedVariant.storage;
                                    const hasSimType = v.sim_type.includes(",")
                                      ? v.sim_type
                                          .split(",")
                                          .map((s) => s.trim())
                                          .includes(simType)
                                      : v.sim_type === simType;
                                    return (
                                      vVal === sVal &&
                                      v.color === selectedVariant.color &&
                                      hasSimType
                                    );
                                  });
                                  if (variant) {
                                    setSelectedVariant(variant);
                                    setQuantity(1);
                                    setStockWarning("");
                                  }
                                }}
                                className={`px-6 py-3 border-2 rounded-sm text-sm font-medium transition-all ${
                                  selectedVariant?.sim_type.includes(",")
                                    ? selectedVariant.sim_type
                                        .split(",")
                                        .map((s) => s.trim())
                                        .includes(simType)
                                      ? "border-accent-500 bg-accent-500 text-white"
                                      : "border-gray-300 hover:border-accent-500 text-gray-700"
                                    : selectedVariant?.sim_type === simType
                                      ? "border-accent-500 bg-accent-500 text-white"
                                      : "border-gray-300 hover:border-accent-500 text-gray-700"
                                }`}
                              >
                                {simType}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null;
                    })()}

                    {(() => {
                      const currentVariantRAM =
                        selectedVariant?.specifications?.RAM || "";

                      const availableRAMs = selectedVariant
                        ? product.variants
                            .filter((v) => {
                              const vVal = isCam
                                ? v.specifications?.["Lens Type"]
                                : v.storage;
                              const sVal = isCam
                                ? selectedVariant.specifications?.["Lens Type"]
                                : selectedVariant.storage;
                              return (
                                vVal === sVal &&
                                v.color === selectedVariant.color &&
                                v.specifications?.RAM
                              );
                            })
                            .map((v) => v.specifications.RAM)
                            .filter(Boolean)
                        : [];

                      const uniqueRAMs = [...new Set(availableRAMs)];

                      return uniqueRAMs.length > 1 ? (
                        <div className="mb-6">
                          <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                            Select RAM
                          </label>
                          <div className="flex flex-wrap gap-3">
                            {uniqueRAMs.map((ram) => (
                              <button
                                key={ram}
                                onClick={() => {
                                  const variant = product.variants.find((v) => {
                                    const vVal = isCam
                                      ? v.specifications?.["Lens Type"]
                                      : v.storage;
                                    const sVal = isCam
                                      ? selectedVariant.specifications?.[
                                          "Lens Type"
                                        ]
                                      : selectedVariant.storage;
                                    return (
                                      vVal === sVal &&
                                      v.color === selectedVariant.color &&
                                      v.specifications?.RAM === ram
                                    );
                                  });
                                  if (variant) {
                                    setSelectedVariant(variant);
                                    setQuantity(1);
                                    setStockWarning("");
                                  }
                                }}
                                className={`px-6 py-3 border-2 rounded-sm text-sm font-medium transition-all ${
                                  selectedVariant?.specifications?.RAM === ram
                                    ? "border-accent-500 bg-accent-500 text-white"
                                    : "border-gray-300 hover:border-accent-500 text-gray-700"
                                }`}
                              >
                                {ram}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null;
                    })()}

                    {(() => {
                      const currentVariantConnectivity =
                        selectedVariant?.connectivity_type || "";
                      const hasMultipleInCurrent =
                        currentVariantConnectivity.includes(",");

                      const availableConnectivity = selectedVariant
                        ? product.variants
                            .filter((v) => {
                              const vVal = isCam
                                ? v.specifications?.["Lens Type"]
                                : v.storage;
                              const sVal = isCam
                                ? selectedVariant.specifications?.["Lens Type"]
                                : selectedVariant.storage;
                              return (
                                vVal === sVal &&
                                v.color === selectedVariant.color &&
                                v.connectivity_type
                              );
                            })
                            .flatMap((v) => {
                              if (v.connectivity_type.includes(",")) {
                                return v.connectivity_type
                                  .split(",")
                                  .map((c) => c.trim());
                              }
                              return [v.connectivity_type];
                            })
                            .filter(Boolean)
                        : [];

                      const uniqueConnectivity = [
                        ...new Set(availableConnectivity),
                      ];

                      return uniqueConnectivity.length > 1 ||
                        hasMultipleInCurrent ? (
                        <div className="mb-6">
                          <label className="block text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                            Select Connectivity
                          </label>
                          <div className="flex flex-wrap gap-3">
                            {uniqueConnectivity.map((connectivity) => (
                              <button
                                key={connectivity}
                                onClick={() => {
                                  const variant = product.variants.find((v) => {
                                    const vVal = isCam
                                      ? v.specifications?.["Lens Type"]
                                      : v.storage;
                                    const sVal = isCam
                                      ? selectedVariant.specifications?.[
                                          "Lens Type"
                                        ]
                                      : selectedVariant.storage;
                                    return (
                                      vVal === sVal &&
                                      v.color === selectedVariant.color &&
                                      v.connectivity_type === connectivity
                                    );
                                  });
                                  if (variant) {
                                    setSelectedVariant(variant);
                                    setQuantity(1);
                                    setStockWarning("");
                                  }
                                }}
                                className={`px-6 py-3 border-2 rounded-sm text-sm font-medium transition-all ${
                                  selectedVariant?.connectivity_type ===
                                  connectivity
                                    ? "border-accent-500 bg-accent-500 text-white"
                                    : "border-gray-300 hover:border-accent-500 text-gray-700"
                                }`}
                              >
                                {connectivity}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null;
                    })()}

                    {selectedVariant && (
                      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-sm">
                        <div>
                          <p className="text-sm font-medium text-blue-900">
                            Selected: {selectedVariant.name}
                            {selectedVariant.stock_quantity > 0 ? (
                              <span className="ml-2 text-green-600">
                                ✓ In Stock ({selectedVariant.stock_quantity}{" "}
                                available)
                              </span>
                            ) : (
                              <span className="ml-2 text-red-600">
                                Out of Stock
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}

            {stockWarning && (
              <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-sm">
                <p className="text-sm text-orange-800 font-medium">
                  ⚠️ {stockWarning}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
              <div className="flex items-center border border-gray-300 rounded-sm">
                <button
                  onClick={() => {
                    setQuantity((q) => Math.max(1, q - 1));
                    setStockWarning("");
                  }}
                  disabled={!selectedVariant}
                  className="px-5 py-3 text-gray-600 hover:text-accent-500 hover:bg-gray-50 transition-colors text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => {
                    if (!selectedVariant) return;
                    const value = parseInt(e.target.value) || 1;
                    const maxStock = selectedVariant.stock_quantity;
                    if (value > maxStock) {
                      setQuantity(maxStock);
                      setStockWarning(`Max available is ${maxStock}`);
                    } else {
                      setQuantity(Math.max(1, value));
                      setStockWarning("");
                    }
                  }}
                  disabled={!selectedVariant}
                  className="w-16 text-center text-base font-semibold outline-none disabled:opacity-50"
                  min="1"
                />
                <button
                  onClick={() => {
                    if (!selectedVariant) return;
                    const maxStock = selectedVariant.stock_quantity;
                    if (quantity >= maxStock) {
                      setStockWarning(`Max available is ${maxStock}`);
                    } else {
                      setQuantity((q) => q + 1);
                    }
                  }}
                  disabled={!selectedVariant}
                  className="px-5 py-3 text-gray-600 hover:text-accent-500 hover:bg-gray-50 transition-colors text-lg font-bold disabled:opacity-50"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <Button
                onClick={handleAddToCart}
                variant="primary"
                className="flex-1 uppercase tracking-widest py-4 text-sm font-bold"
                disabled={
                  !selectedVariant || selectedVariant.stock_quantity === 0
                }
              >
                {!selectedVariant
                  ? "Select Options First"
                  : selectedVariant.stock_quantity > 0
                    ? "Add to Cart"
                    : "Out of Stock"}
              </Button>

              <button
                onClick={() => addToWishlist(product, selectedVariant)}
                className={`px-6 py-4 border-2 rounded-sm transition-colors ${
                  isInWishlist(product.id, selectedVariant?.id)
                    ? "border-accent-500 text-accent-500 bg-accent-50"
                    : "border-gray-300 text-gray-600 hover:border-accent-500"
                }`}
                aria-label={
                  isInWishlist(product.id, selectedVariant?.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
              >
                <svg
                  className="w-6 h-6"
                  fill={
                    isInWishlist(product.id, selectedVariant?.id)
                      ? "currentColor"
                      : "none"
                  }
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-3 text-sm border-t border-gray-200 pt-6">
              {product.warranty && (
                <div className="flex items-center gap-3 text-gray-700">
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{product.warranty}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-12 mb-16">
          <div className="flex gap-8 border-b border-gray-200 mb-8">
            <button
              onClick={() => setActiveTab("description")}
              className={`pb-4 text-sm font-bold uppercase tracking-wider transition-colors ${
                activeTab === "description"
                  ? "border-b-2 border-accent-500 text-accent-500"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              role="tab"
              aria-selected={activeTab === "description"}
              aria-controls="description-panel"
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab("specifications")}
              className={`pb-4 text-sm font-bold uppercase tracking-wider transition-colors ${
                activeTab === "specifications"
                  ? "border-b-2 border-accent-500 text-accent-500"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              role="tab"
              aria-selected={activeTab === "specifications"}
              aria-controls="specifications-panel"
            >
              Specifications
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`pb-4 text-sm font-bold uppercase tracking-wider transition-colors ${
                activeTab === "reviews"
                  ? "border-b-2 border-accent-500 text-accent-500"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              role="tab"
              aria-selected={activeTab === "reviews"}
              aria-controls="reviews-panel"
            >
              Reviews ({reviews.length})
            </button>
          </div>

          {activeTab === "description" && (
            <div className="prose max-w-none">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Product Description
              </h3>
              <div className="text-gray-700 leading-relaxed mb-4 whitespace-pre-line">
                {product.long_description || product.short_description}
              </div>
              {(selectedVariant?.features || product.base_features) && (
                <>
                  <h4 className="text-lg font-bold text-gray-900 mb-3 mt-6">
                    Key Features:
                  </h4>
                  <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {selectedVariant?.features || product.base_features}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "specifications" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries({
                ...product.base_specifications,
                ...selectedVariant?.specifications,
              }).map(([key, value]) => (
                <div
                  key={key}
                  className="border border-gray-200 p-4 rounded-sm"
                >
                  <span className="text-sm text-gray-600">{key}</span>
                  <p className="font-medium text-gray-900">{value}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Customer Reviews ({reviews.length})
              </h3>
              <form
                onSubmit={handleReviewSubmit}
                className="mb-8 pb-8 border-b border-gray-200"
              >
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.customer_name}
                    onChange={(e) =>
                      setReviewForm({
                        ...reviewForm,
                        customer_name: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-2 focus:ring-accent-500"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating *
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setReviewForm({ ...reviewForm, rating: star })
                        }
                        className="text-3xl"
                      >
                        {star <= reviewForm.rating ? (
                          <span className="text-yellow-400">★</span>
                        ) : (
                          <span className="text-gray-300">☆</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Review
                  </label>
                  <textarea
                    rows="4"
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, comment: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:ring-2 focus:ring-accent-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-gray-900 text-white px-6 py-3 rounded-sm font-bold uppercase text-sm hover:bg-accent-500 transition-colors disabled:bg-gray-400"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="border-b border-gray-200 pb-6 last:border-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h5 className="font-bold text-gray-900">
                          {review.customer_name}
                        </h5>
                        <div className="flex text-yellow-400 text-sm mt-1">
                          {"★".repeat(review.rating)}
                          {"☆".repeat(5 - review.rating)}
                        </div>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700 mt-2">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
