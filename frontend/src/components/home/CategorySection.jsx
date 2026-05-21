import { useState, memo, useMemo } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../product/ProductCard";
import { ProductCardSkeleton } from "../common/SkeletonLoader";
import { API_BASE_URL } from "../../services/api";

function CategorySection({
  category,
  products,
  brands,
  allCategories = [],
  isLoading = false,
}) {
  const [filter, setFilter] = useState("featured");
  const [brandFilters, setBrandFilters] = useState([]);

  const cleanBaseUrl = API_BASE_URL ? API_BASE_URL.replace("/api", "") : "";

  const subCategoryIds = useMemo(() => {
    const subCategories = allCategories.filter(
      (c) => c.parent_id === category.id,
    );
    return subCategories.map((sc) => sc.id);
  }, [allCategories, category.id]);

  const getFilteredProducts = () => {
    let filtered = products.filter((p) => {
      const isDirectMatch =
        p.category_id === category.id || p.category?.slug === category.slug;

      const isSubMatch =
        subCategoryIds.includes(p.category_id) ||
        p.category?.parent_id === category.id;

      return isDirectMatch || isSubMatch;
    });

    if (filter === "featured") {
      filtered = filtered.filter((p) => p.is_featured === true);
    } else if (filter === "newArrivals") {
      filtered = filtered.filter((p) => p.badges && p.badges.includes("new"));
    } else if (filter === "bestSelling") {
      filtered = filtered.filter(
        (p) => p.badges && p.badges.includes("bestseller"),
      );
    } else if (filter === "topRated") {
      filtered = filtered.filter(
        (p) => p.badges && p.badges.includes("toprated"),
      );
    }

    if (brandFilters.length > 0) {
      filtered = filtered.filter((p) => brandFilters.includes(p.brand));
    }

    return filtered;
  };

  const allCategoryProducts = useMemo(() => {
    return products.filter((p) => {
      const isDirectMatch =
        p.category_id === category.id || p.category?.slug === category.slug;
      const isSubMatch =
        subCategoryIds.includes(p.category_id) ||
        p.category?.parent_id === category.id;
      return isDirectMatch || isSubMatch;
    });
  }, [products, category.id, category.slug, subCategoryIds]);

  const filteredProducts = getFilteredProducts();

  const categoryBrands = useMemo(() => {
    return brands.filter((b) =>
      allCategoryProducts.some((p) => p.brand === b.name),
    );
  }, [brands, allCategoryProducts]);

  const featuredProduct = filteredProducts[0];

  const bannerTitle =
    category.banner_title ||
    featuredProduct?.name?.split(" ").slice(0, 3).join(" ") ||
    "Featured";

  const bannerSubtitle = category.banner_subtitle || "SHOP NOW";

  const bannerImage = category.banner_image
    ? category.banner_image.startsWith("http")
      ? category.banner_image
      : `${cleanBaseUrl}${category.banner_image}`
    : featuredProduct?.images?.[0]?.image_url ||
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop";

  const bannerBgColor = category.banner_bg_color || "from-blue-900 to-blue-700";

  if (allCategoryProducts.length === 0) {
    return null;
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 border-t border-gray-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 pb-3 mb-6 gap-3">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 uppercase tracking-tight">
          {category.name}
        </h2>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {["featured", "newArrivals", "bestSelling", "topRated"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(filter === f ? "featured" : f)}
              className={`text-[10px] sm:text-xs px-2 sm:px-3 py-1 border uppercase font-bold transition-colors ${
                filter === f
                  ? "bg-gray-900 text-white border-gray-900"
                  : "border-gray-300 text-gray-700 hover:border-gray-900"
              }`}
            >
              {f === "featured"
                ? "FEATURED"
                : f === "newArrivals"
                  ? "NEW ARRIVAL"
                  : f === "bestSelling"
                    ? "BEST SELLER"
                    : "TOP RATED"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row border border-gray-200 overflow-hidden bg-white">
        <Link
          to={category.button_link || `/shop?category=${category.slug}`}
          className={`hidden lg:block w-[280px] bg-gradient-to-br ${bannerBgColor} relative p-8 flex-shrink-0 hover:opacity-95 transition-opacity cursor-pointer`}
        >
          <span className="bg-white text-blue-900 text-[10px] px-2 py-0.5 font-bold uppercase mb-4 inline-block shadow-sm">
            {category.name}
          </span>
          <h3 className="text-white text-2xl font-bold uppercase leading-tight mb-4 drop-shadow-md">
            {bannerTitle}
          </h3>
          <p className="text-white text-sm font-medium">{bannerSubtitle} →</p>
          <div className="mt-8 transition-transform duration-500 hover:scale-105">
            <img
              src={bannerImage}
              alt={`Featured ${category.name}`}
              loading="lazy"
              fetchpriority="low"
              decoding="async"
              width="280"
              height="200"
              className="w-full h-auto object-contain max-h-[200px]"
              style={{ aspectRatio: "280/200" }}
            />
          </div>
        </Link>

        <div className="flex-1 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2 sm:gap-4 p-2 sm:p-4">
          {isLoading && filteredProducts.length === 0 ? (
            <>
              {[
                ...Array(
                  typeof window !== "undefined" && window.innerWidth < 768
                    ? 2
                    : 6,
                ),
              ].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </>
          ) : (
            <>
              {filteredProducts
                .slice(
                  0,
                  typeof window !== "undefined" && window.innerWidth < 768
                    ? 2
                    : 6,
                )
                .map((product, index) => (
                  <div key={product.id} className="w-full">
                    <ProductCard product={product} priority={true} />
                  </div>
                ))}
              {filteredProducts.length === 0 && !isLoading && (
                <div className="col-span-full text-center py-12 text-gray-700">
                  No products found with selected filters
                </div>
              )}
            </>
          )}
        </div>

        {categoryBrands.length > 0 && (
          <div className="hidden xl:block w-[200px] p-6 bg-gray-50 border-l border-gray-200">
            <h3 className="text-xs font-bold text-gray-900 mb-4 uppercase tracking-wider">
              Brands
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              {categoryBrands.map((brand) => {
                const brandProducts = allCategoryProducts.filter(
                  (p) => p.brand === brand.name,
                );
                const hasFeatured = brandProducts.some(
                  (p) => p.is_featured === true,
                );
                const hasNew = brandProducts.some(
                  (p) => p.badges && p.badges.includes("new"),
                );
                const hasBestSelling = brandProducts.some(
                  (p) => p.badges && p.badges.includes("bestseller"),
                );
                const hasTopRated = brandProducts.some(
                  (p) => p.badges && p.badges.includes("toprated"),
                );

                return (
                  <li
                    key={brand.id}
                    onClick={() => {
                      const isSelected = brandFilters.includes(brand.name);

                      if (isSelected) {
                        setBrandFilters((prev) =>
                          prev.filter((b) => b !== brand.name),
                        );
                      } else {
                        setBrandFilters((prev) => [...prev, brand.name]);

                        if (hasFeatured && filter !== "featured") {
                          setFilter("featured");
                        } else if (
                          hasNew &&
                          filter !== "newArrivals" &&
                          !hasFeatured
                        ) {
                          setFilter("newArrivals");
                        } else if (
                          hasBestSelling &&
                          filter !== "bestSelling" &&
                          !hasFeatured &&
                          !hasNew
                        ) {
                          setFilter("bestSelling");
                        } else if (
                          hasTopRated &&
                          filter !== "topRated" &&
                          !hasFeatured &&
                          !hasNew &&
                          !hasBestSelling
                        ) {
                          setFilter("topRated");
                        }
                      }
                    }}
                    className={`cursor-pointer transition-colors flex items-center gap-2 ${
                      brandFilters.includes(brand.name)
                        ? "text-red-600 font-bold"
                        : "hover:text-black"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 border-2 rounded flex items-center justify-center ${
                        brandFilters.includes(brand.name)
                          ? "border-red-600 bg-red-600"
                          : "border-gray-300"
                      }`}
                    >
                      {brandFilters.includes(brand.name) && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                          />
                        </svg>
                      )}
                    </span>
                    {brand.name}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <Link
          to={`/shop?category=${category.slug}${brandFilters.length > 0 ? `&brand=${brandFilters.map((b) => encodeURIComponent(b)).join(",")}` : ""}`}
          className="inline-block bg-gray-900 text-white px-10 py-3 text-sm font-bold uppercase hover:bg-accent-500 transition-all active:scale-95"
        >
          View More {category.name} →
        </Link>
      </div>
    </section>
  );
}

export default memo(CategorySection);
