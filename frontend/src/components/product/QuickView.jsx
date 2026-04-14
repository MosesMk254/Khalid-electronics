import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useCurrency } from "../../context/CurrencyContext";

export default function QuickView({ product, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [stockWarning, setStockWarning] = useState("");
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    if (product && product.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product]);

  if (!product) return null;

  const isAccessory = () => {
    const catName = product?.category?.name?.toLowerCase() || "";
    return catName.includes("accessory") || catName.includes("accessories");
  };

  const isCamera = () => {
    const catName = product?.category?.name?.toLowerCase() || "";
    return catName.includes("camera");
  };

  const primaryAttrLabel = isCamera() ? "Lens Type" : "Storage";

  const primaryOptions = [
    ...new Set(
      product.variants
        ?.map((v) => (isCamera() ? v.specifications?.["Lens Type"] : v.storage))
        .filter(Boolean),
    ),
  ];

  const availableColorsForOption = selectedVariant
    ? product.variants
        .filter((v) => {
          const vVal = isCamera() ? v.specifications?.["Lens Type"] : v.storage;
          const sVal = isCamera()
            ? selectedVariant.specifications?.["Lens Type"]
            : selectedVariant.storage;
          return vVal === sVal;
        })
        .map((v) => v.color)
        .filter(Boolean)
    : [];

  const colors = [...new Set(availableColorsForOption)];

  const availableConnectivity = selectedVariant
    ? product.variants
        .filter((v) => {
          const vVal = isCamera() ? v.specifications?.["Lens Type"] : v.storage;
          const sVal = isCamera()
            ? selectedVariant.specifications?.["Lens Type"]
            : selectedVariant.storage;
          return (
            vVal === sVal &&
            v.color === selectedVariant.color &&
            v.connectivity_type
          );
        })
        .flatMap((v) => {
          // Split comma-separated connectivity types
          if (v.connectivity_type.includes(",")) {
            return v.connectivity_type.split(",").map((c) => c.trim());
          }
          return [v.connectivity_type];
        })
        .filter(Boolean)
    : [];

  const uniqueConnectivity = [...new Set(availableConnectivity)];

  // Check if the current selected variant has comma-separated connectivity types
  const currentVariantConnectivity = selectedVariant?.connectivity_type || "";
  const hasMultipleInCurrent = currentVariantConnectivity.includes(",");

  const currentPrice =
    selectedVariant?.price || product.min_price || product.price;
  const currentDiscountPrice = selectedVariant?.discount_price;

  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            image_url: product.image || "/placeholder-product.png",
            alt_text: product.name,
          },
        ];
  const mainImage =
    productImages[selectedImageIndex]?.image_url ||
    productImages[selectedImageIndex] ||
    "/placeholder-product.png";

  const handleAddToCart = () => {
    if (!selectedVariant && product.variants?.length > 0) {
      alert(`Please select a ${primaryAttrLabel.toLowerCase()} option`);
      return;
    }
    addToCart(product, selectedVariant, quantity);
    onClose();
  };

  const handleAddToWishlist = () => {
    addToWishlist(product, selectedVariant);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-sm max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
          <div>
            <div className="border border-gray-200 rounded-sm bg-gray-50 mb-3 aspect-square overflow-hidden">
              <img
                src={mainImage}
                alt={
                  productImages[selectedImageIndex]?.alt_text || product.name
                }
                width="500"
                height="500"
                className="w-full h-full object-contain p-4"
              />
            </div>

            {productImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 border-2 rounded-sm overflow-hidden transition-all ${
                      selectedImageIndex === index
                        ? "border-accent-500 ring-2 ring-accent-200"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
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

          <div>
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  {product.category?.name || "Products"}
                </span>
                {product.variants && product.variants.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-sm bg-blue-600 text-white">
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                    </svg>
                    {product.variants.length}{" "}
                    {product.variants.length === 1 ? "VARIANT" : "VARIANTS"}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mt-2 mb-3">
                {product.name}
              </h2>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex text-yellow-400 text-sm">
                  {"★".repeat(product.rating || 0)}
                  {"☆".repeat(5 - (product.rating || 0))}
                </div>
                <span className="text-xs text-gray-500">
                  ({product.reviews?.length || 0} reviews)
                </span>
              </div>

              <div className="mb-6">
                {currentDiscountPrice && currentDiscountPrice < currentPrice ? (
                  <>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg text-gray-400 line-through">
                        {formatPrice(currentPrice)}
                      </span>
                      <span className="text-3xl font-bold text-[#e52e2e]">
                        {formatPrice(currentDiscountPrice)}
                      </span>
                    </div>
                    <div className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded text-xs font-bold">
                      Save{" "}
                      {Math.round(
                        ((currentPrice - currentDiscountPrice) / currentPrice) *
                          100,
                      )}
                      %
                    </div>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-gray-900">
                    {formatPrice(currentPrice)}
                  </span>
                )}
              </div>
            </div>

            {primaryOptions.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-900 uppercase mb-2">
                  {primaryAttrLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {primaryOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        let newVariant = product.variants.find((v) => {
                          const vVal = isCamera()
                            ? v.specifications?.["Lens Type"]
                            : v.storage;
                          return (
                            vVal === option &&
                            v.color === selectedVariant?.color
                          );
                        });

                        if (!newVariant) {
                          newVariant = product.variants.find(
                            (v) =>
                              (isCamera()
                                ? v.specifications?.["Lens Type"]
                                : v.storage) === option,
                          );
                        }

                        setSelectedVariant(newVariant);
                        setQuantity(1);
                        setStockWarning("");
                      }}
                      className={`px-3 py-1 border rounded text-xs font-medium transition-all ${
                        (isCamera()
                          ? selectedVariant?.specifications?.["Lens Type"]
                          : selectedVariant?.storage) === option
                          ? "border-accent-500 bg-accent-50 text-accent-700"
                          : "border-gray-300 text-gray-700"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {colors.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-900 uppercase mb-2">
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => {
                        let variant = product.variants.find((v) => {
                          const vVal = isCamera()
                            ? v.specifications?.["Lens Type"]
                            : v.storage;
                          const sVal = isCamera()
                            ? selectedVariant.specifications?.["Lens Type"]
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
                            const vVal = isCamera()
                              ? v.specifications?.["Lens Type"]
                              : v.storage;
                            const sVal = isCamera()
                              ? selectedVariant.specifications?.["Lens Type"]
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
                      className={`px-3 py-1 border rounded text-xs font-medium transition-all ${
                        selectedVariant?.color === color
                          ? "border-accent-500 bg-accent-50 text-accent-700"
                          : "border-gray-300 text-gray-700"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(() => {
              // SIM Type selection for phones
              const currentVariantSimType = selectedVariant?.sim_type || "";
              const hasMultipleSimTypes = currentVariantSimType.includes(",");

              const availableSimTypes = selectedVariant
                ? product.variants
                    .filter((v) => {
                      const vVal = isCamera()
                        ? v.specifications?.["Lens Type"]
                        : v.storage;
                      const sVal = isCamera()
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
                        return v.sim_type.split(",").map((s) => s.trim());
                      }
                      return [v.sim_type];
                    })
                    .filter(Boolean)
                : [];

              const uniqueSimTypes = [...new Set(availableSimTypes)];

              return uniqueSimTypes.length > 1 || hasMultipleSimTypes ? (
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-900 uppercase mb-2">
                    SIM Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {uniqueSimTypes.map((simType) => (
                      <button
                        key={simType}
                        onClick={() => {
                          const variant = product.variants.find((v) => {
                            const vVal = isCamera()
                              ? v.specifications?.["Lens Type"]
                              : v.storage;
                            const sVal = isCamera()
                              ? selectedVariant.specifications?.["Lens Type"]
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
                        className={`px-3 py-1 border rounded text-xs font-medium transition-all ${
                          selectedVariant?.sim_type.includes(",")
                            ? selectedVariant.sim_type
                                .split(",")
                                .map((s) => s.trim())
                                .includes(simType)
                              ? "border-accent-500 bg-accent-50 text-accent-700"
                              : "border-gray-300 text-gray-700"
                            : selectedVariant?.sim_type === simType
                              ? "border-accent-500 bg-accent-50 text-accent-700"
                              : "border-gray-300 text-gray-700"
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
              // RAM selection for products with multiple RAM options
              const availableRAMs = selectedVariant
                ? product.variants
                    .filter((v) => {
                      const vVal = isCamera()
                        ? v.specifications?.["Lens Type"]
                        : v.storage;
                      const sVal = isCamera()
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
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-900 uppercase mb-2">
                    RAM
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {uniqueRAMs.map((ram) => (
                      <button
                        key={ram}
                        onClick={() => {
                          const variant = product.variants.find((v) => {
                            const vVal = isCamera()
                              ? v.specifications?.["Lens Type"]
                              : v.storage;
                            const sVal = isCamera()
                              ? selectedVariant.specifications?.["Lens Type"]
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
                        className={`px-3 py-1 border rounded text-xs font-medium transition-all ${
                          selectedVariant?.specifications?.RAM === ram
                            ? "border-accent-500 bg-accent-50 text-accent-700"
                            : "border-gray-300 text-gray-700"
                        }`}
                      >
                        {ram}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}

            {(uniqueConnectivity.length > 1 || hasMultipleInCurrent) && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-900 uppercase mb-2">
                  Connectivity
                </label>
                <div className="flex flex-wrap gap-2">
                  {uniqueConnectivity.map((connectivity) => (
                    <button
                      key={connectivity}
                      onClick={() => {
                        const variant = product.variants.find((v) => {
                          const vVal = isCamera()
                            ? v.specifications?.["Lens Type"]
                            : v.storage;
                          const sVal = isCamera()
                            ? selectedVariant.specifications?.["Lens Type"]
                            : selectedVariant.storage;
                          // Check if connectivity matches (handle comma-separated values)
                          const hasConnectivity = v.connectivity_type.includes(
                            ",",
                          )
                            ? v.connectivity_type
                                .split(",")
                                .map((c) => c.trim())
                                .includes(connectivity)
                            : v.connectivity_type === connectivity;
                          return (
                            vVal === sVal &&
                            v.color === selectedVariant.color &&
                            hasConnectivity
                          );
                        });
                        if (variant) {
                          setSelectedVariant(variant);
                          setQuantity(1);
                          setStockWarning("");
                        }
                      }}
                      className={`px-3 py-1 border rounded text-xs font-medium transition-all ${
                        selectedVariant?.connectivity_type.includes(",")
                          ? selectedVariant.connectivity_type
                              .split(",")
                              .map((c) => c.trim())
                              .includes(connectivity)
                            ? "border-accent-500 bg-accent-50 text-accent-700"
                            : "border-gray-300 text-gray-700"
                          : selectedVariant?.connectivity_type === connectivity
                            ? "border-accent-500 bg-accent-50 text-accent-700"
                            : "border-gray-300 text-gray-700"
                      }`}
                    >
                      {connectivity}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <div className="flex items-center gap-4 flex-wrap">
                {product.brand && (
                  <span className="text-xs font-medium text-gray-600">
                    Brand:{" "}
                    <span className="text-gray-900">{product.brand}</span>
                  </span>
                )}
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    (selectedVariant?.stock_quantity ||
                      product.stock_quantity) > 0
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {(selectedVariant?.stock_quantity || product.stock_quantity) >
                  0
                    ? "✓ In Stock"
                    : "Out of Stock"}
                </span>
                {selectedVariant?.specifications?.RAM && (
                  <span className="text-xs font-medium text-gray-600">
                    RAM:{" "}
                    <span className="text-gray-900">
                      {selectedVariant.specifications.RAM}
                    </span>
                  </span>
                )}
                {selectedVariant?.sim_type && (
                  <span className="text-xs font-medium text-gray-600">
                    SIM:{" "}
                    <span className="text-gray-900">
                      {selectedVariant.sim_type.includes(",")
                        ? selectedVariant.sim_type
                            .split(",")
                            .map((s) => s.trim())
                            .join(" + ")
                        : selectedVariant.sim_type}
                    </span>
                  </span>
                )}
                {selectedVariant?.connectivity_type && (
                  <span className="text-xs font-medium text-gray-600">
                    Connectivity:{" "}
                    <span className="text-gray-900">
                      {selectedVariant.connectivity_type.includes(",")
                        ? selectedVariant.connectivity_type
                            .split(",")
                            .map((c) => c.trim())
                            .join(" + ")
                        : selectedVariant.connectivity_type}
                    </span>
                  </span>
                )}
              </div>
            </div>

            {stockWarning && (
              <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded">
                <p className="text-sm text-orange-800 font-medium">
                  ⚠️ {stockWarning}
                </p>
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-900 uppercase mb-2">
                Quantity
              </label>
              <div className="flex items-center border border-gray-200 w-max">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-gray-600 hover:text-accent-500 font-bold"
                >
                  -
                </button>
                <span className="px-6 py-2 border-x border-gray-200 font-medium">
                  {quantity}
                </span>
                <button
                  onClick={() => {
                    const max =
                      selectedVariant?.stock_quantity || product.stock_quantity;
                    if (quantity < max) setQuantity(quantity + 1);
                    else setStockWarning(`Only ${max} units available`);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-accent-500 font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={
                  (selectedVariant?.stock_quantity ||
                    product.stock_quantity) === 0
                }
                className="flex-1 bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest py-3 px-6 hover:bg-gray-900 transition-colors disabled:bg-gray-400"
              >
                Add to Cart
              </button>
              <button
                onClick={handleAddToWishlist}
                className={`px-6 py-3 border-2 transition-colors ${
                  isInWishlist(product.id, selectedVariant?.id)
                    ? "border-accent-500 text-accent-500"
                    : "border-gray-300 text-gray-700 hover:border-gray-900"
                }`}
              >
                <svg
                  className="w-5 h-5"
                  fill={
                    isInWishlist(product.id, selectedVariant?.id)
                      ? "currentColor"
                      : "none"
                  }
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
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="block text-center text-sm font-medium text-gray-600 hover:text-accent-500 transition-colors border-t border-gray-200 pt-4"
            >
              View Full Product Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
