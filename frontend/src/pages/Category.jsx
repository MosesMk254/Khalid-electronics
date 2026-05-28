import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import { dummyProducts } from "../data/dummy";
import SEO from "../components/common/SEO";

export default function Category() {
  const { slug } = useParams();
  const [products, setProducts] = useState([]);
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [showOnSale, setShowOnSale] = useState(false);

  useEffect(() => {
    const categoryProducts = dummyProducts.filter(
      (p) => p.category.toLowerCase().replace(/\s+/g, "-") === slug,
    );
    setProducts(categoryProducts);
  }, [slug]);

  const categoryName = slug
    ?.split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const filteredProducts = products
    .filter((p) => {
      if (showOnSale && !p.oldPrice) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  return (
    <>
      <SEO
        title={`${categoryName} - Shop Best Deals | Khalid Electronics`}
        description={`Shop the best ${categoryName} in Kenya. Browse our wide selection of quality ${categoryName.toLowerCase()} with warranty, competitive prices, and fast delivery in Nairobi and across Kenya.`}
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            {categoryName || "Shop Products"}
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <Link
              to="/shop"
              className="hover:text-accent-500 transition-colors"
            >
              Shop
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">{categoryName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="bg-white border border-gray-200 p-6 rounded-sm sticky top-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 pb-3 border-b border-gray-200">
                Filters
              </h3>

              <div className="mb-6">
                <h4 className="text-xs font-bold text-gray-900 uppercase mb-3">
                  Price Range
                </h4>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="200000"
                    step="1000"
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([priceRange[0], parseInt(e.target.value)])
                    }
                    className="w-full accent-accent-500"
                  />
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>KES 0</span>
                    <span>KES {priceRange[1].toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnSale}
                    onChange={(e) => setShowOnSale(e.target.checked)}
                    className="mr-2 accent-accent-500"
                  />
                  <span className="text-sm text-gray-700">
                    Show only products on sale
                  </span>
                </label>
              </div>

              <button
                onClick={() => {
                  setPriceRange([0, 200000]);
                  setShowOnSale(false);
                  setSortBy("default");
                }}
                className="w-full text-sm font-bold text-gray-900 uppercase border border-gray-300 py-2 hover:bg-gray-50 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </aside>

          <div className="lg:col-span-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600">
                Showing <strong>{filteredProducts.length}</strong> products
              </p>
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-gray-900 uppercase">
                  Sort by:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-gray-900"
                >
                  <option value="default">Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No Products Found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or browse other categories
                </p>
                <Link
                  to="/shop"
                  className="inline-block bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-gray-900 transition-colors"
                >
                  Browse All Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
