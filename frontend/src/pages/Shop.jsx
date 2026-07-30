import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import ProductGrid from "../components/product/ProductGrid";
import { Link } from "react-router-dom";
import { useProducts } from "../context/StreamingProductsContext";
import api from "../services/api";
import SEO from "../components/common/SEO";

const PRODUCTS_PER_PAGE = 12;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [selectedBadge, setSelectedBadge] = useState("");
  const [showInStock, setShowInStock] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const { products, categories: allCategories, loading, error } = useProducts();
  const [topLevelCategories, setTopLevelCategories] = useState([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (allCategories.length > 0) {
      setTopLevelCategories(allCategories.filter((cat) => !cat.parent_id));
    }
  }, [allCategories]);

  useEffect(() => {
    const categoryParam = searchParams.get("category");

    if (categoryParam && allCategories.length > 0) {
      const category = allCategories.find((cat) => cat.slug === categoryParam);
      if (category) {
        let newSelection = [category.name];
        if (category.parent_id) {
          const parent = allCategories.find((c) => c.id === category.parent_id);
          if (parent) newSelection.push(parent.name);
        }
        setSelectedCategories(Array.from(new Set(newSelection)));
      }
    }
    setCurrentPage(1);
  }, [searchParams, allCategories]);

  const visibleCategories = useMemo(() => {
    const categoriesToDisplay = [...topLevelCategories];

    topLevelCategories.forEach((parent) => {
      const children = allCategories.filter(
        (cat) => cat.parent_id === parent.id,
      );

      const shouldShowChildren =
        selectedCategories.includes(parent.name) ||
        children.some((child) => selectedCategories.includes(child.name));

      if (shouldShowChildren) {
        categoriesToDisplay.push(...children);
      }
    });

    return categoriesToDisplay;
  }, [selectedCategories, topLevelCategories, allCategories]);

  const clearSearchQuery = () => {
    if (searchParams.get("q")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("q");
      setSearchParams(newParams);
    }
  };

  const handleCategoryToggle = (categoryName) => {
    clearSearchQuery();
    const categoryObj = allCategories.find((c) => c.name === categoryName);
    const isParent = categoryObj && !categoryObj.parent_id;

    setSelectedCategories((prev) => {
      let nextSelection;
      if (prev.includes(categoryName)) {
        nextSelection = prev.filter((c) => c !== categoryName);
        if (isParent) {
          const childNames = allCategories
            .filter((c) => c.parent_id === categoryObj.id)
            .map((c) => c.name);
          nextSelection = nextSelection.filter(
            (name) => !childNames.includes(name),
          );
        }
      } else {
        nextSelection = [...prev, categoryName];
      }
      return nextSelection;
    });
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 500000]);
    setSelectedBadge("");
    setShowInStock(false);
    setSearchParams({});
    setCurrentPage(1);
    setSortBy("default");
    setShowMobileFilters(false);
  };

  const filteredProducts = useMemo(() => {
    if (products.length === 0) return [];

    let filtered = products;
    const searchQuery = searchParams.get("q")?.toLowerCase().trim() || "";
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery) ||
          p.brand?.toLowerCase().includes(searchQuery) ||
          p.description?.toLowerCase().includes(searchQuery),
      );
    }

    if (selectedCategories.length > 0) {
      const categoryMap = new Map(allCategories.map((c) => [c.name, c]));
      const selectedCategoryObjects = selectedCategories
        .map((name) => categoryMap.get(name))
        .filter(Boolean);

      const selectedSubs = selectedCategoryObjects.filter(
        (c) => c.parent_id !== null,
      );
      const selectedParents = selectedCategoryObjects.filter(
        (c) => c.parent_id === null,
      );

      if (selectedSubs.length > 0 || selectedParents.length > 0) {
        const validCategoryIds = new Set();

        selectedSubs.forEach((sub) => validCategoryIds.add(sub.id));

        selectedParents.forEach((parent) => {
          const parentChildren = allCategories.filter(
            (c) => c.parent_id === parent.id,
          );
          const hasSelectedChildren = parentChildren.some((child) =>
            selectedSubs.some((sub) => sub.id === child.id),
          );

          if (!hasSelectedChildren) {
            validCategoryIds.add(parent.id);
            parentChildren.forEach((child) => validCategoryIds.add(child.id));
          }
        });

        filtered = filtered.filter((product) => {
          const productCatId = product.category_id || product.category?.id;
          return validCategoryIds.has(productCatId);
        });
      }
    }

    if (selectedBadge) {
      if (selectedBadge === "newArrivals") {
        filtered = filtered.filter(
          (p) =>
            (p.badges && p.badges.includes("new")) ||
            new Date(p.created_at) >= thirtyDaysAgo,
        );
      } else if (selectedBadge === "bestSelling") {
        filtered = filtered.filter(
          (p) => p.badges && p.badges.includes("bestseller"),
        );
      } else if (selectedBadge === "topRated") {
        filtered = filtered.filter(
          (p) => p.badges && p.badges.includes("toprated"),
        );
      }
    }

    if (showInStock) {
      filtered = filtered.filter(
        (p) => (p.total_stock || p.stock_quantity) > 0,
      );
    }

    const [minPrice, maxPrice] = priceRange;
    if (minPrice > 0 || maxPrice < 500000) {
      filtered = filtered.filter((p) => {
        const price = parseFloat(p.min_price || p.price || 0);
        return price >= minPrice && price <= maxPrice;
      });
    }

    if (sortBy === "price-low") {
      filtered.sort(
        (a, b) =>
          parseFloat(a.price || a.min_price || 0) -
          parseFloat(b.price || b.min_price || 0),
      );
    } else if (sortBy === "price-high") {
      filtered.sort(
        (a, b) =>
          parseFloat(b.price || b.min_price || 0) -
          parseFloat(a.price || a.min_price || 0),
      );
    } else if (sortBy === "newest") {
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return filtered;
  }, [
    products,
    searchParams,
    selectedCategories,
    allCategories,
    selectedBadge,
    showInStock,
    priceRange,
    sortBy,
  ]);

  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  );
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const shopSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Shop Electronics Kenya",
    description:
      "Browse smartphones, laptops, tablets & cameras in Kenya. Find top brands with warranty and fast delivery. Shop now at Khalid Electronics.",
    url: "https://khalidelectronics.co.ke/shop",
    isPartOf: {
      "@type": "WebSite",
      name: "Khalid Electronics",
      url: "https://khalidelectronics.co.ke",
    },
  };

  return (
    <div className="bg-white min-h-screen pb-16 text-gray-900">
      <SEO
        title="Shop New Smartphones, Laptops & Apple Products | Samsung Store Kenya | Khalid Electronics"
        description="Browse new smartphones, laptops, tablets & cameras in Kenya. Shop Samsung, Apple products with warranty and fast delivery. Best electronics store in Nairobi."
        url="https://khalidelectronics.co.ke/shop"
        jsonLdSchema={shopSchema}
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-bold uppercase tracking-tight">
          <h1 className="text-2xl mb-2">Shop</h1>
          <div className="text-[10px] text-gray-500 tracking-widest flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span>Shop</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <button
          onClick={() => setShowMobileFilters(true)}
          className="lg:hidden w-full mb-6 bg-primary-900 text-white px-4 py-4 font-bold uppercase text-[10px] tracking-widest flex items-center justify-center gap-2"
          aria-label="Show product filters"
          aria-expanded={showMobileFilters}
        >
          Show Filters
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          <div
            className={`fixed inset-0 bg-black/50 z-[1000] transition-opacity duration-300 lg:hidden ${showMobileFilters ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={() => setShowMobileFilters(false)}
          />

          <aside
            className={`w-[280px] lg:w-64 flex-shrink-0 fixed inset-y-0 left-0 z-[1001] bg-white p-6 shadow-2xl transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:shadow-none lg:p-0 lg:z-0 lg:bg-transparent ${showMobileFilters ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
          >
            <button
              onClick={resetFilters}
              className="w-full mb-6 bg-primary-900 text-white text-[10px] font-bold uppercase py-4 hover:bg-accent-500 transition-colors tracking-widest shadow-sm"
              aria-label="Reset all product filters"
            >
              Reset All Filters
            </button>

            <div className="bg-white border border-gray-200 p-6 mb-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 border-b pb-2">
                Categories
              </h3>
              <div className="space-y-2">
                {visibleCategories.map((category) => (
                  <label
                    key={category.id}
                    className={`flex items-center cursor-pointer group ${category.parent_id ? "ml-4 opacity-75" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category.name)}
                      onChange={() => handleCategoryToggle(category.name)}
                      className="w-3 h-3 text-accent-500 border-gray-300 rounded focus:ring-accent-500"
                    />
                    <span
                      className={`ml-3 text-xs group-hover:text-accent-500 ${category.parent_id ? "italic" : "font-bold uppercase text-[9px]"}`}
                    >
                      {category.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-200 p-6 mb-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 border-b pb-2">
                Price Range
              </h3>
              <input
                type="range"
                min="0"
                max="500000"
                step="5000"
                value={priceRange[1]}
                onChange={(e) => {
                  setPriceRange([0, parseInt(e.target.value)]);
                  setCurrentPage(1);
                }}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-accent-500"
              />
              <div className="flex justify-between text-[9px] font-bold text-gray-700 mt-2 uppercase">
                <span>0</span>
                <span>KES {priceRange[1].toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-white border border-gray-200 p-6 mb-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 border-b pb-2">
                Collections
              </h3>
              <div className="space-y-3">
                <label className="flex items-center cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={showInStock}
                    onChange={(e) => {
                      setShowInStock(e.target.checked);
                      setCurrentPage(1);
                    }}
                    className="w-3 h-3 text-accent-500 border-gray-300 rounded"
                  />
                  <span className="ml-3 text-[10px] font-bold uppercase text-gray-700 group-hover:text-accent-500">
                    In Stock Only
                  </span>
                </label>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() =>
                      setSelectedBadge(
                        selectedBadge === "newArrivals" ? "" : "newArrivals",
                      )
                    }
                    className={`text-left text-[9px] uppercase font-bold p-2.5 rounded border transition-all ${selectedBadge === "newArrivals" ? "bg-accent-500 text-white border-accent-500 shadow-md" : "bg-gray-50 text-gray-500 border-gray-200 hover:border-accent-500"}`}
                    aria-label="Filter by new arrivals"
                    aria-pressed={selectedBadge === "newArrivals"}
                  >
                    ✨ New Arrivals
                  </button>
                  <button
                    onClick={() =>
                      setSelectedBadge(
                        selectedBadge === "bestSelling" ? "" : "bestSelling",
                      )
                    }
                    className={`text-left text-[9px] uppercase font-bold p-2.5 rounded border transition-all ${selectedBadge === "bestSelling" ? "bg-red-600 text-white border-red-600 shadow-md" : "bg-gray-50 text-gray-500 border-gray-200 hover:border-red-500"}`}
                    aria-label="Filter by best selling products"
                    aria-pressed={selectedBadge === "bestSelling"}
                  >
                    🔥 Best Selling
                  </button>
                  <button
                    onClick={() =>
                      setSelectedBadge(
                        selectedBadge === "topRated" ? "" : "topRated",
                      )
                    }
                    className={`text-left text-[9px] uppercase font-bold p-2.5 rounded border transition-all ${selectedBadge === "topRated" ? "bg-yellow-500 text-white border-yellow-500 shadow-md" : "bg-gray-50 text-gray-500 border-gray-200 hover:border-yellow-500"}`}
                    aria-label="Filter by top rated products"
                    aria-pressed={selectedBadge === "topRated"}
                  >
                    ⭐ Top Rated
                  </button>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 font-bold uppercase text-[10px] tracking-widest">
              <p className="text-gray-400 font-medium">
                Showing {filteredProducts.length} results
              </p>
              <div className="relative min-w-[180px]">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full appearance-none bg-white border border-gray-300 px-4 py-2 pr-10 focus:outline-none focus:border-primary-900 cursor-pointer"
                >
                  <option value="default">Default Sorting</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Latest Products</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-900">
                  ▼
                </div>
              </div>
            </div>

            <ProductGrid products={currentProducts} loading={loading} />

            {filteredProducts.length > 0 && totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <div className="inline-flex gap-1">
                  {(() => {
                    const pages = [];
                    const maxVisiblePages = 5;

                    if (totalPages <= maxVisiblePages + 2) {
                      for (let i = 1; i <= totalPages; i++) {
                        pages.push(
                          <button
                            key={i}
                            onClick={() => {
                              setCurrentPage(i);
                              window.scrollTo(0, 0);
                            }}
                            className={`w-10 h-10 text-sm font-semibold rounded transition-all ${currentPage === i ? "bg-primary-900 text-white shadow-lg" : "border border-gray-200 hover:bg-gray-100"}`}
                            aria-label={`Go to page ${i}`}
                            aria-current={
                              currentPage === i ? "page" : undefined
                            }
                          >
                            {i}
                          </button>,
                        );
                      }
                    } else {
                      pages.push(
                        <button
                          key={1}
                          onClick={() => {
                            setCurrentPage(1);
                            window.scrollTo(0, 0);
                          }}
                          className={`w-10 h-10 text-sm font-semibold rounded transition-all ${currentPage === 1 ? "bg-primary-900 text-white shadow-lg" : "border border-gray-200 hover:bg-gray-100"}`}
                          aria-label="Go to page 1"
                          aria-current={currentPage === 1 ? "page" : undefined}
                        >
                          1
                        </button>,
                      );

                      if (currentPage > 3) {
                        pages.push(
                          <span
                            key="ellipsis-start"
                            className="w-10 h-10 flex items-center justify-center text-gray-500"
                          >
                            ...
                          </span>,
                        );
                      }

                      const startPage = Math.max(2, currentPage - 1);
                      const endPage = Math.min(totalPages - 1, currentPage + 1);

                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <button
                            key={i}
                            onClick={() => {
                              setCurrentPage(i);
                              window.scrollTo(0, 0);
                            }}
                            className={`w-10 h-10 text-sm font-semibold rounded transition-all ${currentPage === i ? "bg-primary-900 text-white shadow-lg" : "border border-gray-200 hover:bg-gray-100"}`}
                            aria-label={`Go to page ${i}`}
                            aria-current={
                              currentPage === i ? "page" : undefined
                            }
                          >
                            {i}
                          </button>,
                        );
                      }

                      if (currentPage < totalPages - 2) {
                        pages.push(
                          <span
                            key="ellipsis-end"
                            className="w-10 h-10 flex items-center justify-center text-gray-500"
                          >
                            ...
                          </span>,
                        );
                      }

                      pages.push(
                        <button
                          key={totalPages}
                          onClick={() => {
                            setCurrentPage(totalPages);
                            window.scrollTo(0, 0);
                          }}
                          className={`w-10 h-10 text-sm font-semibold rounded transition-all ${currentPage === totalPages ? "bg-primary-900 text-white shadow-lg" : "border border-gray-200 hover:bg-gray-100"}`}
                          aria-label={`Go to page ${totalPages}`}
                          aria-current={
                            currentPage === totalPages ? "page" : undefined
                          }
                        >
                          {totalPages}
                        </button>,
                      );
                    }

                    return pages;
                  })()}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
