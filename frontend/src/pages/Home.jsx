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
  const [productsLoading, setProductsLoading] = useState(products.length === 0);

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
      Promise.all([fetchBrands(), fetchBlogs()]);
    }
  }, []);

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

  const phones = useMemo(
    () => getFilteredProducts("Smartphone", phoneFilter, phoneBrandFilter),
    [getFilteredProducts, phoneFilter, phoneBrandFilter],
  );

  const laptops = useMemo(
    () =>
      getFilteredProducts("Computer & Laptop", laptopFilter, laptopBrandFilter),
    [getFilteredProducts, laptopFilter, laptopBrandFilter],
  );

  const tablets = useMemo(
    () => getFilteredProducts("Tablet", tabletFilterState, tabletBrandFilter),
    [getFilteredProducts, tabletFilterState, tabletBrandFilter],
  );

  const [isMobile, setIsMobile] = useState(false);
  const [initialProductLimit, setInitialProductLimit] = useState(6);

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    setInitialProductLimit(mobile ? 2 : 6);
  }, []);

  const discountedProducts = useMemo(() => {
    if (!products.length) return [];
    return products
      .filter((p) => p.discount_price && p.discount_price < p.price)
      .slice(0, initialProductLimit);
  }, [products, initialProductLimit]);

  const isValidMainCategory = useCallback(
    (cat) => {
      if (cat.parent_id) return false;
      if (cat.products_count > 0) return true;
      return categories.some(
        (sub) => sub.parent_id === cat.id && sub.products_count > 0,
      );
    },
    [categories],
  );

  const validCategories = categories.filter((cat) => !cat.parent_id);

  const hasContent = products.length > 0 || categories.length > 0;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gray-900 text-white px-6 py-2 rounded hover:bg-accent-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://khalidelectronics.co.ke/#organization",
        name: "Khalid Electronics",
        url: "https://khalidelectronics.co.ke",
        logo: {
          "@type": "ImageObject",
          url: "https://khalidelectronics.co.ke/logo.png",
        },
        sameAs: [
          "https://www.facebook.com/khalidelectronics",
          "https://www.instagram.com/khalidelectronics",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          areaServed: "KE",
          availableLanguage: "English",
        },
      },
      {
        "@type": "WebSite",
        "@id": "https://khalidelectronics.co.ke/#website",
        url: "https://khalidelectronics.co.ke",
        name: "Khalid Electronics",
        publisher: {
          "@id": "https://khalidelectronics.co.ke/#organization",
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate:
              "https://khalidelectronics.co.ke/search?q={search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Store",
        "@id": "https://khalidelectronics.co.ke/#store",
        name: "Khalid Electronics",
        description:
          "Shop smartphones, laptops, tablets & electronics in Kenya. Best prices on iPhone, Samsung, MacBook with warranty & fast delivery in Nairobi.",
        url: "https://khalidelectronics.co.ke",
        logo: "https://khalidelectronics.co.ke/logo.png",
        image: "https://khalidelectronics.co.ke/og-image.jpg",
        priceRange: "KSh",
        currenciesAccepted: "KES",
        paymentAccepted: "Cash, M-Pesa, Credit Card",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Nairobi",
          addressCountry: "KE",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: -1.2921,
          longitude: 36.8219,
        },
        areaServed: {
          "@type": "Country",
          name: "Kenya",
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            opens: "08:00",
            closes: "18:00",
          },
        ],
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Are your smartphones and laptops genuine and brand new?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We sell genuine products sourced from trusted suppliers. Most smartphones, laptops and Apple and Samsung devices are brand new and sealed, and any ex-uk used items are clearly labelled so you always know exactly what you are buying.",
        },
      },
      {
        "@type": "Question",
        name: "Do your products come with a warranty?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "All new products come with a manufacturer or store warranty. Warranty length varies by brand and item, and the details are shown on each product page before you shop and check out.",
        },
      },
      {
        "@type": "Question",
        name: "How fast is delivery in Kenya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We offer fast delivery across Nairobi and the rest of Kenya. Orders within Nairobi are typically delivered the same or next day, while deliveries to other towns usually arrive within a few working days.",
        },
      },
      {
        "@type": "Question",
        name: "How can I get help choosing a product?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our team is available via WhatsApp, phone and email to help you choose the right smartphone, laptop or accessory. Visit our store at Jamia Mall in Nairobi or shop now online and we will guide you every step of the way.",
        },
      },
    ],
  };

  return (
    <div className="bg-white">
      <SEO
        title="Shop Smartphones, Laptops, Samsung & Apple | Khalid Electronics Kenya"
        description="Shop smartphones, laptops & tablets in Kenya. Best prices on Apple, Samsung, iPhone & MacBook with warranty & fast delivery in Nairobi."
        url="https://khalidelectronics.co.ke"
        jsonLdSchema={[homeSchema, faqSchema]}
      />

      <h1 className="sr-only">
        Shop Smartphones, Laptops, Samsung &amp; Apple Products in Kenya |
        Khalid Electronics Store
      </h1>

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
            aria-label="Shop new arrivals - Latest tech just arrived"
          >
            <div>
              <p className="text-accent-500 text-xs tracking-widest uppercase mb-2">
                New Arrivals
              </p>
              <div className="text-white text-2xl font-bold uppercase mb-4">
                Latest Tech
                <br />
                Just Arrived
              </div>
              <span className="bg-white text-gray-900 text-xs font-bold px-4 py-2 uppercase inline-block hover:bg-accent-500 hover:text-white transition-colors">
                Shop Now →
              </span>
            </div>
          </Link>
          <Link
            to="/shop"
            className="w-full md:w-1/2 bg-gradient-to-r from-accent-500 to-red-600 h-[200px] flex items-center justify-between p-8 hover:shadow-xl transition-shadow"
            aria-label="Shop products from trusted brands"
          >
            <div>
              <p className="text-white text-xs tracking-widest uppercase mb-2">
                Trusted Brands
              </p>
              <div className="text-white text-2xl font-bold uppercase mb-4">
                Products
                <br />
                From trusted brands
              </div>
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

      {loading || validCategories.length === 0 ? (
        <>
          <CategorySectionSkeleton />
          <CategorySectionSkeleton />
        </>
      ) : (
        validCategories
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
          .map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              products={products}
              brands={brands}
              allCategories={categories}
              isLoading={productsLoading}
            />
          ))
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
            <div className="text-white text-2xl font-bold uppercase leading-tight mb-4">
              iPAD
              <br />
              PRO M2
            </div>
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
      )}

      <section className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <div className="max-w-4xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Shop Smartphones, Laptops &amp; Electronics in Kenya
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Khalid Electronics is a trusted electronics store in Nairobi,
              Kenya, where you can shop the latest smartphones, laptops, tablets
              and accessories at competitive prices. From flagship Apple and
              Samsung devices to affordable everyday phones and computers, our
              online store brings genuine products and brand-new stock straight
              to your doorstep across Kenya. Every order is backed by a
              manufacturer warranty, fast delivery and friendly customer
              support, so you can shop now with complete confidence.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Whether you are upgrading to a new iPhone, picking up a powerful
              MacBook or business laptop, or looking for budget-friendly ex-uk
              used devices, our team helps you find the right product for your
              needs and budget. We keep our catalogue fresh with new arrivals
              every week, covering smartphones, laptops, tablets, cameras and a
              wide range of tech accessories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Apple Store in Kenya
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Discover the full Apple line-up at the Khalid Apple store —
                iPhone, iPad, MacBook and accessories. Shop brand-new, sealed
                Apple products with warranty and enjoy fast, reliable delivery
                anywhere in Kenya.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Samsung Hub
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Our Samsung hub stocks the newest Galaxy smartphones, tablets
                and wearables. Compare the latest Samsung products side by side
                and shop the model that fits your lifestyle at the best price in
                Nairobi.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Laptops &amp; Computers
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Find laptops for work, study and gaming from leading brands.
                Whether you need a lightweight ultrabook or a high-performance
                machine, our store has new and ex-uk used laptops to match every
                budget.
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6 max-w-4xl">
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">
                  Are your smartphones and laptops genuine and brand new?
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Yes. We sell genuine products sourced from trusted suppliers.
                  Most smartphones, laptops and Apple and Samsung devices are
                  brand new and sealed, and any ex-uk used items are clearly
                  labelled so you always know exactly what you are buying.
                </p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">
                  Do your products come with a warranty?
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  All new products come with a manufacturer or store warranty.
                  Warranty length varies by brand and item, and the details are
                  shown on each product page before you shop and check out.
                </p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">
                  How fast is delivery in Kenya?
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  We offer fast delivery across Nairobi and the rest of Kenya.
                  Orders within Nairobi are typically delivered the same or next
                  day, while deliveries to other towns usually arrive within a
                  few working days.
                </p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">
                  How can I get help choosing a product?
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Our team is available via WhatsApp, phone and email to help you
                  choose the right smartphone, laptop or accessory. Visit our
                  store at Jamia Mall in Nairobi or shop now online and we will
                  guide you every step of the way.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(Home);
