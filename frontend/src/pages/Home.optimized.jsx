import React, {
  useState,
  useEffect,
  useMemo,
  memo,
  useCallback,
  lazy,
  Suspense,
} from "react";
import CategorySidebar from "../components/home/CategorySidebar";
import HeroSlider from "../components/home/HeroBanner";
import PolicyRow from "../components/home/PolicyRow";
import ProductCard from "../components/product/ProductCard";
import CategorySection from "../components/home/CategorySection";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductsContext";
import SEO from "../components/common/SEO";
import {
  ProductCardSkeleton,
  CategorySectionSkeleton,
} from "../components/common/SkeletonLoader";
import api from "../services/api";
import {
  getCachedData,
  setCachedData,
  deduplicateRequest,
} from "../utils/apiCache";

const RecentlyViewed = lazy(() => import("../components/home/RecentlyViewed"));

function Home() {
  const [phoneFilter, setPhoneFilter] = useState("bestSelling");
  const [laptopFilter, setLaptopFilter] = useState("bestSelling");
  const [tabletFilterState, setTabletFilterState] = useState("bestSelling");
  const [phoneBrandFilter, setPhoneBrandFilter] = useState(null);
  const [laptopBrandFilter, setLaptopBrandFilter] = useState(null);
  const [tabletBrandFilter, setTabletBrandFilter] = useState(null);
  const { products, categories, loading, error } = useProducts();
  const [brands, setBrands] = useState(() => getCachedData("brands") || []);
  const [blogs, setBlogs] = useState(() => getCachedData("blogs") || []);

  const fetchBrands = useCallback(async () => {
    return deduplicateRequest("brands", async () => {
      try {
        const response = await api.get("/brands");
        const data = response.data;
        const brandsData = Array.isArray(data) ? data : [];
        setBrands(brandsData);
        setCachedData("brands", brandsData);
        return brandsData;
      } catch (err) {
        const cached = getCachedData("brands");
        if (cached) {
          setBrands(cached);
          return cached;
        }
        setBrands([]);
        return [];
      }
    });
  }, []);

  const fetchBlogs = useCallback(async () => {
    return deduplicateRequest("blogs", async () => {
      try {
        const response = await api.get("/blogs");
        const data = response.data;
        const blogsData = Array.isArray(data) ? data : [];
        setBlogs(blogsData);
        setCachedData("blogs", blogsData);
        return blogsData;
      } catch (err) {
        const cached = getCachedData("blogs");
        if (cached) {
          setBlogs(cached);
          return cached;
        }
        setBlogs([]);
        return [];
      }
    });
  }, []);

  useEffect(() => {
    if (brands.length === 0 || blogs.length === 0) {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
          Promise.all([fetchBrands(), fetchBlogs()]);
        });
      } else {
        setTimeout(() => {
          Promise.all([fetchBrands(), fetchBlogs()]);
        }, 100);
      }
    }
  }, [brands.length, blogs.length, fetchBrands, fetchBlogs]);

  const getBrandsByCategory = useCallback(
    (categoryName) => {
      const searchNameLower = categoryName.toLowerCase();
      const category = categories.find((c) => {
        const catName = c.name.toLowerCase();
        return (
          catName.includes(searchNameLower) || searchNameLower.includes(catName)
        );
      });

      if (!category) return [];

      return brands.filter((brand) => brand.category_id === category.id);
    },
    [categories, brands],
  );

  const getFilteredProducts = useCallback(
    (categoryName, filter, brandFilter = null) => {
      const categoryLower = categoryName.toLowerCase();
      const brandLower = brandFilter?.toLowerCase();

      let filtered = products;

      filtered = filtered.filter((p) => {
        const productCategory = p.category?.name || "";
        return productCategory.toLowerCase().includes(categoryLower);
      });

      if (brandLower) {
        filtered = filtered.filter((p) => {
          const name = p.name?.toLowerCase() || "";
          return name.includes(brandLower);
        });
      }

      return filtered.slice(0, 8);
    },
    [products],
  );

  const phoneProducts = useMemo(
    () => getFilteredProducts("phone", phoneFilter, phoneBrandFilter),
    [getFilteredProducts, phoneFilter, phoneBrandFilter]
  );

  const laptopProducts = useMemo(
    () => getFilteredProducts("laptop", laptopFilter, laptopBrandFilter),
    [getFilteredProducts, laptopFilter, laptopBrandFilter]
  );

  const tabletProducts = useMemo(
    () => getFilteredProducts("tablet", tabletFilterState, tabletBrandFilter),
    [getFilteredProducts, tabletFilterState, tabletBrandFilter]
  );

  const phoneBrands = useMemo(
    () => getBrandsByCategory("phone"),
    [getBrandsByCategory]
  );

  const laptopBrands = useMemo(
    () => getBrandsByCategory("laptop"),
    [getBrandsByCategory]
  );

  const tabletBrands = useMemo(
    () => getBrandsByCategory("tablet"),
    [getBrandsByCategory]
  );

  const homeSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Khalid Electronics",
    description:
      "Premium electronics store in Kenya offering smartphones, laptops, tablets, and accessories with warranty and fast delivery.",
    url: "https://khalidelectronics.co.ke",
    logo: "https://khalidelectronics.co.ke/khalid-logo.png",
    image: "https://khalidelectronics.co.ke/og-image.jpg",
    telephone: "+254-XXX-XXXXXX",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jamia Mall",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "-1.2864",
      longitude: "36.8172",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00",
        closes: "16:00",
      },
    ],
  }), []);

  return (
    <div className="bg-white">
      <SEO
        title="Shop Smartphones, Laptops & Apple Products | Samsung Kenya"
        description="Shop new smartphones, laptops, tablets & electronics in Kenya. Best prices on iPhone, Samsung, MacBook, Apple products with warranty & fast delivery in Nairobi. Trusted electronics store."
        url="https://khalidelectronics.co.ke"
        jsonLdSchema={homeSchema}
      />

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

      <CategorySection
        title="Smartphones"
        products={phoneProducts}
        loading={loading}
        filter={phoneFilter}
        setFilter={setPhoneFilter}
        brands={phoneBrands}
        brandFilter={phoneBrandFilter}
        setBrandFilter={setPhoneBrandFilter}
        viewAllLink="/category/smartphones"
      />

      <CategorySection
        title="Laptops"
        products={laptopProducts}
        loading={loading}
        filter={laptopFilter}
        setFilter={setLaptopFilter}
        brands={laptopBrands}
        brandFilter={laptopBrandFilter}
        setBrandFilter={setLaptopBrandFilter}
        viewAllLink="/category/laptops"
      />

      <CategorySection
        title="Tablets"
        products={tabletProducts}
        loading={loading}
        filter={tabletFilterState}
        setFilter={setTabletFilterState}
        brands={tabletBrands}
        brandFilter={tabletBrandFilter}
        setBrandFilter={setTabletBrandFilter}
        viewAllLink="/category/tablets"
      />

      <Suspense fallback={null}>
        <RecentlyViewed />
      </Suspense>

      {blogs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200">
          <div className="flex items-center border-b border-gray-200 pb-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Latest News & Articles
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.slice(0, 3).map((blog) => (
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
            ))}
          </div>
        </section>
      )}

      <section className="bg-gradient-to-b from-white to-gray-50 py-16 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 bg-accent-500/10 text-accent-500 text-xs font-bold uppercase tracking-wider rounded-full mb-4">
              Trusted Brands
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Shop Premium Electronics from Top Brands
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              Discover authentic smartphones, laptops, tablets and accessories from the world's leading technology brands. All products come with warranty and fast delivery across Kenya.
            </p>
          </div>

          {brands.length > 0 ? (
            <div className="flex flex-wrap gap-2.5 justify-center">
              {brands.slice(0, 20).map((brand) => (
                <Link
                  key={brand.id}
                  to={`/shop?q=${brand.name}`}
                  className="bg-primary-900 hover:bg-accent-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 shadow-sm"
                  aria-label={`Shop ${brand.name} products`}
                >
                  {brand.logo ? (
                    <>
                      <img
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        className="h-4 w-4 object-contain filter brightness-0 invert inline mr-2"
                        loading="lazy"
                      />
                      <span>{brand.name}</span>
                    </>
                  ) : (
                    <span>{brand.name}</span>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5 justify-center">
              {[
                "Apple", "Samsung", "HP", "Dell", "Lenovo", "Xiaomi",
                "Google Pixel", "Tecno", "Infinix", "Oppo", "Vivo",
                "OnePlus", "Asus", "Acer", "MSI", "Razer", "Sony",
                "LG", "Huawei", "Nokia",
              ].map((brand, index) => (
                <Link
                  key={index}
                  to={`/shop?q=${brand}`}
                  className="bg-primary-900 hover:bg-accent-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 shadow-sm"
                  aria-label={`Shop ${brand} products`}
                >
                  {brand}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default memo(Home);
