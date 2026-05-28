import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import { dummyProducts } from "../data/dummy";
import SEO from "../components/common/SEO";

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState([]);
  const [sortBy, setSortBy] = useState("relevance");

  useEffect(() => {
    if (query) {
      const searchResults = dummyProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(query.toLowerCase()) ||
          product.category.toLowerCase().includes(query.toLowerCase()),
      );
      setResults(searchResults);
    } else {
      setResults([]);
    }
  }, [query]);

  const sortedResults = [...results].sort((a, b) => {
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
        title={
          query
            ? `Search Results for "${query}" | Khalid Electronics`
            : "Search Products | Khalid Electronics"
        }
        description={
          query
            ? `Search results for "${query}" - Browse our electronics collection including smartphones, laptops, tablets and more.`
            : "Search for electronics, smartphones, laptops and more at Khalid Electronics."
        }
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Search Results
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Search</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {query && (
          <div className="mb-8">
            <p className="text-gray-600">
              Search results for:{" "}
              <strong className="text-gray-900 text-lg">"{query}"</strong>
            </p>
          </div>
        )}

        {!query ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Start Your Search
            </h2>
            <p className="text-gray-600 mb-8">
              Enter a search term to find products
            </p>
            <Link
              to="/shop"
              className="inline-block bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-gray-900 transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">😕</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No Results Found
            </h2>
            <p className="text-gray-600 mb-8">
              We couldn't find any products matching "{query}". Try different
              keywords or browse our categories.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/shop"
                className="inline-block bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-gray-900 transition-colors"
              >
                Browse All Products
              </Link>
              <Link
                to="/"
                className="inline-block border-2 border-gray-900 text-gray-900 font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-gray-900 hover:text-white transition-colors"
              >
                Go to Homepage
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600">
                Found <strong>{results.length}</strong>{" "}
                {results.length === 1 ? "product" : "products"}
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
                  <option value="relevance">Relevance</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {sortedResults.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
