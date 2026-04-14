import React, { useState, useEffect, useMemo, memo } from "react";
import CategorySidebar from "../components/home/CategorySidebar";
import HeroSlider from "../components/home/HeroBanner";
import PolicyRow from "../components/home/PolicyRow";
import PromoBanners from "../components/home/PromoBanners";
import ProductCard from "../components/product/ProductCard";
import RecentlyViewed from "../components/home/RecentlyViewed";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import CategorySection from "../components/home/CategorySection";
import api from "../services/api";

function Home() {
  const [phoneFilter, setPhoneFilter] = useState("bestSelling");
  const [laptopFilter, setLaptopFilter] = useState("bestSelling");
  const [tabletFilterState, setTabletFilterState] = useState("bestSelling");
  const [phoneBrandFilter, setPhoneBrandFilter] = useState(null);
  const [laptopBrandFilter, setLaptopBrandFilter] = useState(null);
  const [tabletBrandFilter, setTabletBrandFilter] = useState(null);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchBrands();
    fetchCategories();
    fetchBlogs();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/products");
      const data = response.data;
      setProducts(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError("Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await api.get("/brands");
      const data = response.data;
      setBrands(Array.isArray(data) ? data : []);
    } catch (err) {
      setBrands([]);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      const data = response.data;
      const categoriesData = data.categories || data || [];
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
    } catch (err) {
      setCategories([]);
    }
  };

  const fetchBlogs = async () => {
    try {
      const response = await api.get("/blogs");
      const data = response.data;
      setBlogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setBlogs([]);
    }
  };

  const getBrandsByCategory = (categoryName) => {
    const category = categories.find((c) => {
      const catName = c.name.toLowerCase();
      const searchName = categoryName.toLowerCase();
      return catName.includes(searchName) || searchName.includes(catName);
    });

    if (!category) return [];

    return brands.filter((brand) => brand.category_id === category.id);
  };

  const getFilteredProducts = (categoryName, filter, brandFilter = null) => {
    let filteredProducts = products.filter((p) => {
      const productCategory = p.category?.name || "";
      return productCategory.toLowerCase().includes(categoryName.toLowerCase());
    });

    if (brandFilter) {
      filteredProducts = filteredProducts.filter((p) => {
        const name = p.name?.toLowerCase() || "";
        const filterLower = brandFilter.toLowerCase();
        return name.includes(filterLower);
      });
    }

    return filteredProducts.slice(0, 8);
  };

  const phones = getFilteredProducts(
    "Smartphone",
    phoneFilter,
    phoneBrandFilter,
  );
  const laptops = getFilteredProducts(
    "Computer & Laptop",
    laptopFilter,
    laptopBrandFilter,
  );
  const tablets = getFilteredProducts(
    "Tablet",
    tabletFilterState,
    tabletBrandFilter,
  );

  const discountedProducts = products
    .filter(
      (product) =>
        product.discount_price && product.discount_price < product.price,
    )
    .slice(0, 8);

  const isValidMainCategory = (cat) => {
    if (cat.parent_id) return false;
    if (cat.products_count > 0) return true;
    return categories.some(
      (sub) => sub.parent_id === cat.id && sub.products_count > 0,
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="bg-gray-900 text-white px-6 py-2 rounded hover:bg-accent-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <Helmet>
        <title>
          Khalid Electronics - Premium Electronics Store in Nairobi, Kenya
        </title>
        <meta
          name="description"
          content="Shop the latest smartphones, laptops, tablets, and electronics in Kenya."
        />
      </Helmet>

      <section className="w-full bg-[#f4f5f8] border-b border-gray-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-0 sm:px-4 lg:px-8 relative">
          <div className="flex">
            <div className="hidden lg:block">
              <CategorySidebar />
            </div>
            <HeroSlider />
          </div>
        </div>
      </section>

      <PolicyRow />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          <Link
            to="/shop"
            className="w-full md:w-1/2 bg-gradient-to-r from-gray-900 to-gray-800 h-[200px] flex items-center justify-between p-8 hover:shadow-xl transition-shadow"
          >
            <div>
              <p className="text-accent-500 text-xs tracking-widest uppercase mb-2">
                New Arrivals
              </p>
              <h3 className="text-white text-2xl font-bold uppercase mb-4">
                Latest Tech
                <br />
                Just Arrived
              </h3>
              <span className="bg-white text-gray-900 text-xs font-bold px-4 py-2 uppercase inline-block hover:bg-accent-500 hover:text-white transition-colors">
                Shop Now →
              </span>
            </div>
          </Link>
          <Link
            to="/shop"
            className="w-full md:w-1/2 bg-gradient-to-r from-accent-500 to-red-600 h-[200px] flex items-center justify-between p-8 hover:shadow-xl transition-shadow"
          >
            <div>
              <p className="text-white text-xs tracking-widest uppercase mb-2">
                Trusted Brands
              </p>
              <h3 className="text-white text-2xl font-bold uppercase mb-4">
                Products
                <br />
                From trusted brands
              </h3>
              <span className="bg-white text-gray-900 text-xs font-bold px-4 py-2 uppercase inline-block hover:bg-gray-900 hover:text-white transition-colors">
                Shop Now →
              </span>
            </div>
          </Link>
        </div>
      </section>

      {discountedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center border-b border-gray-200 pb-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Discounted Products
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {discountedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {categories
        .filter((cat) => isValidMainCategory(cat))
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
        .map((category) => (
          <CategorySection
            key={category.id}
            category={category}
            products={products}
            brands={brands}
            allCategories={categories}
          />
        ))}

      {categories.filter((cat) => isValidMainCategory(cat)).length === 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200 text-center text-gray-500">
          No categories available yet. Add products from the admin panel.
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200 hidden">
        <div className="flex justify-between items-center border-b border-gray-200 pb-2 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Tablets</h2>
          <div className="flex gap-2">
            {["newArrivals", "bestSelling", "topRated"].map((f) => (
              <button
                key={f}
                onClick={() => setTabletFilterState(f)}
                className={`text-xs px-3 py-1 border uppercase font-bold transition-colors ${tabletFilterState === f ? "bg-gray-900 text-white border-gray-900" : "border-gray-300 text-gray-700 hover:border-gray-900"}`}
              >
                {f.replace(/([A-Z])/g, " $1").trim()}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col lg:flex-row border border-gray-200">
          <div className="hidden lg:block w-[280px] bg-gradient-to-br from-purple-900 to-purple-700 relative p-8 flex-shrink-0">
            <span className="bg-white text-purple-900 text-[10px] px-2 py-0.5 font-bold uppercase mb-4 inline-block">
              TABLET
            </span>
            <h3 className="text-white text-2xl font-bold uppercase leading-tight mb-4">
              iPAD
              <br />
              PRO M2
            </h3>
            <p className="text-white text-sm mb-6">SHOP NOW →</p>
            <div className="mt-8">
              <img
                src="https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&h=300&fit=crop"
                alt="Featured Tablet"
                loading="lazy"
                width="300"
                height="300"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {tablets.slice(0, 6).map((product) => (
              <div key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
          <div className="hidden xl:block w-[200px] p-6 bg-white border-l border-gray-200">
            <ul className="space-y-3 text-sm text-gray-700">
              {getBrandsByCategory("Tablet").map((brand) => (
                <li
                  key={brand.id}
                  onClick={() =>
                    setTabletBrandFilter(
                      tabletBrandFilter === brand.name ? null : brand.name,
                    )
                  }
                  className={`cursor-pointer transition-colors ${tabletBrandFilter === brand.name ? "text-[#e52e2e] font-bold" : "hover:text-accent-500"}`}
                >
                  {brand.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <RecentlyViewed />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200">
        <div className="flex items-center border-b border-gray-200 pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Latest News & Articles
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.length > 0 ? (
            blogs.slice(0, 3).map((blog) => (
              <Link key={blog.id} to={`/blog/${blog.slug}`} className="group">
                <div className="overflow-hidden rounded-sm mb-4">
                  <img
                    src={blog.featured_image || "/placeholder-blog.png"}
                    alt={blog.title}
                    loading="lazy"
                    width="400"
                    height="192"
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="text-xs text-gray-500 uppercase mb-2">
                  {new Date(blog.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-accent-500 transition-colors line-clamp-2">
                  {blog.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {blog.excerpt || blog.content?.substring(0, 150) + "..."}
                </p>
              </Link>
            ))
          ) : (
            <div className="col-span-3 text-center text-gray-500 py-8">
              No blog posts available yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default memo(Home);
