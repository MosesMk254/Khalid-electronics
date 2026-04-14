import { useState, useMemo, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import { Link } from "react-router-dom";
import api from "../services/api";

const PRODUCTS_PER_PAGE = 12;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [selectedBadge, setSelectedBadge] = useState("");
  const [showInStock, setShowInStock] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [topLevelCategories, setTopLevelCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/products");
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      const data = Array.isArray(response.data) ? response.data : [];
      setAllCategories(data);
      setTopLevelCategories(data.filter((cat) => !cat.parent_id));
    } catch (err) {
      setTopLevelCategories([]);
    }
  };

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
    selectedCategories.forEach((selectedName) => {
      const parent = allCategories.find((p) => p.name === selectedName);
      if (parent && !parent.parent_id) {
        const children = allCategories.filter(
          (cat) => cat.parent_id === parent.id,
        );
        categoriesToDisplay.push(...children);
      }
    });
    return Array.from(new Set(categoriesToDisplay));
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
    let filtered = [...products];
    const searchQuery = searchParams.get("q")?.toLowerCase() || "";
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery) ||
          p.brand?.toLowerCase().includes(searchQuery),
      );
    }

    if (selectedCategories.length > 0) {
      const selectedCategoryObjects = selectedCategories.map((name) =>
        allCategories.find((c) => c.name === name),
      );
      const selectedSubs = selectedCategoryObjects.filter(
        (c) => c && c.parent_id !== null,
      );
      const selectedParents = selectedCategoryObjects.filter(
        (c) => c && c.parent_id === null,
      );

      filtered = filtered.filter((product) => {
        const productCatId = product.category_id || product.category?.id;
        if (selectedSubs.length > 0)
          return selectedSubs.some((sub) => sub.id === productCatId);
        if (selectedParents.length > 0) {
          return selectedParents.some((parent) => {
            const childIds = allCategories
              .filter((c) => c.parent_id === parent.id)
              .map((c) => c.id);
            return (
              productCatId === parent.id || childIds.includes(productCatId)
            );
          });
        }
        return true;
      });
    }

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

    if (showInStock) {
      filtered = filtered.filter(
        (p) => (p.total_stock || p.stock_quantity) > 0,
      );
    }

    filtered = filtered.filter((p) => {
      const price = parseFloat(p.min_price || p.price || 0);
      return price >= priceRange[0] && price <= priceRange[1];
    });

    return filtered.sort((a, b) => {
      if (sortBy === "price-low")
        return (
          parseFloat(a.price || a.min_price) -
          parseFloat(b.price || b.min_price)
        );
      if (sortBy === "price-high")
        return (
          parseFloat(b.price || b.min_price) -
          parseFloat(a.price || a.min_price)
        );
      if (sortBy === "newest")
        return new Date(b.created_at) - new Date(a.created_at);
      return 0;
    });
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

  return (
    <div className="bg-white min-h-screen pb-16 text-gray-900">
      <Helmet>
        <title>Shop - Khalid Electronics</title>
      </Helmet>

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

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {currentProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-700">
                No products found matching your filters.
              </div>
            )}

            {filteredProducts.length > 0 && totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <div className="inline-flex gap-1">
                  {(() => {
                    const pages = [];
                    const maxVisiblePages = 5;

                    if (totalPages <= maxVisiblePages + 2) {
                      // Show all pages if total is small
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
                      // Show first page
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

                      // Show ellipsis if current page is far from start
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

                      // Show pages around current page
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

                      // Show ellipsis if current page is far from end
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

                      // Show last page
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
