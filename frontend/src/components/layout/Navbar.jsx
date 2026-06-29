import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useAuth } from "../../context/AuthContext";
import { useDebounce } from "../../hooks/useDebounce";
import api from "../../services/api";
import {
  getCachedData,
  setCachedData,
  deduplicateRequest,
} from "../../utils/apiCache";
import MobileNav from "./MobileNav";
import CategorySidebar from "../home/CategorySidebar";

export default function Navbar() {
  const { cartCount, openCart } = useCart();
  const { wishlistCount } = useWishlist();
  const { currency, setCurrency, currencies } = useCurrency();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showCategoryHover, setShowCategoryHover] = useState(false);
  const [showMobileCategoryDropdown, setShowMobileCategoryDropdown] =
    useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [promoBanners, setPromoBanners] = useState([]);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const fetchCategories = async () => {
      const cached = getCachedData("navCategories");
      if (cached?.data) {
        setCategories(cached.data);
        return;
      }

      return deduplicateRequest("navCategories", async () => {
        try {
          const response = await api.get("/categories");
          const data = response.data;
          const allCats = Array.isArray(data) ? data : [];
          const mainCategories = allCats.filter((c) => !c.parent_id);
          const hierarchy = mainCategories.map((parent) => ({
            ...parent,
            subs: allCats.filter((sub) => sub.parent_id === parent.id),
          }));
          setCategories(hierarchy);
          setCachedData("navCategories", hierarchy);
          return hierarchy;
        } catch (error) {
          setCategories([]);
          return [];
        }
      });
    };

    const fetchPromoBanners = async () => {
      const cached = getCachedData("promoBanners");
      if (cached?.data) {
        setPromoBanners(cached.data);
        return;
      }

      return deduplicateRequest("promoBanners", async () => {
        try {
          const response = await api.get("/promo-banners");
          const data = response.data;
          const banners = Array.isArray(data) ? data : [];
          setPromoBanners(banners);
          setCachedData("promoBanners", banners);
          return banners;
        } catch (error) {
          setPromoBanners([]);
          return [];
        }
      });
    };

    fetchCategories();
    fetchPromoBanners();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    const params = new URLSearchParams();
    if (trimmed) params.append("q", trimmed);
    if (selectedCategory) params.append("category", selectedCategory);
    if (trimmed || selectedCategory) {
      navigate(`/shop?${params.toString()}`);
    }
  };

  const handleCategorySelect = (categorySlug) => {
    if (categorySlug) {
      navigate(`/shop?category=${categorySlug}`);
      setShowMobileCategoryDropdown(false);
    }
  };

  const navCategories = categories.filter(
    (cat) => cat.subs && cat.subs.length > 0,
  );

  return (
    <header
      className={`w-full fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ease-in-out ${isScrolled ? "bg-primary-900/70 backdrop-blur-lg shadow-2xl" : ""}`}
      onMouseLeave={() => setActiveMegaMenu(null)}
    >
      {!isScrolled && promoBanners.length > 0 && (
        <div className={`border-b border-gray-200 ${promoBanners[0].bg_color}`}>
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 h-8 md:h-10 flex items-center justify-center text-[10px] md:text-xs tracking-wider font-semibold overflow-hidden">
            <span
              className={`${promoBanners[0].text_color} truncate whitespace-nowrap`}
            >
              {promoBanners[0].icon && (
                <span className="mr-1 md:mr-2">{promoBanners[0].icon}</span>
              )}
              {promoBanners[0].message}
            </span>
          </div>
        </div>
      )}

      <div
        className={`text-white transition-all duration-500 ease-in-out ${!isScrolled ? "bg-primary-900" : ""}`}
      >
        <div
          className={`transition-all duration-500 ease-in-out ${!isScrolled ? "border-b border-white/10" : ""}`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={`transition-all duration-500 ease-in-out ${isScrolled ? "py-0 lg:py-0 lg:h-12" : "py-3 lg:py-0 lg:h-24"} flex flex-col lg:flex-row items-stretch lg:items-center gap-3`}
            >
              {!isScrolled && (
                <div className="flex items-center justify-between gap-3 md:gap-4">
                  <MobileNav
                    categories={categories}
                    isOpen={isMobileMenuOpen}
                    toggleMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    closeMenu={() => setIsMobileMenuOpen(false)}
                  />

                  <Link
                    to="/"
                    className="flex-shrink-0"
                    aria-label="Khalid Electronics Home"
                  >
                    <img
                      src="/src/assets/Khalid-logo.png"
                      alt="Khalid Electronics Logo"
                      className="h-8 md:h-10 lg:h-12 w-auto text-white"
                      width="120"
                      height="48"
                    />
                  </Link>

                  <div className="flex items-center space-x-3 md:space-x-4 lg:hidden">
                    <Link
                      to="/account"
                      className="text-white"
                      aria-label="My Account"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                      </svg>
                    </Link>
                    <Link
                      to="/wishlist"
                      className="relative text-white"
                      aria-label={`Wishlist ${wishlistCount > 0 ? `(${wishlistCount} items)` : ""}`}
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                      </svg>
                      {wishlistCount > 0 && (
                        <span
                          className="absolute -top-1 -right-1 bg-accent-500 text-white text-[9px] font-bold h-3.5 w-3.5 rounded-full flex items-center justify-center"
                          aria-hidden="true"
                        >
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                  </div>
                </div>
              )}

              {!isScrolled && (
                <form
                  onSubmit={handleSearch}
                  className="hidden lg:flex flex-1 bg-white rounded-full h-11 items-center px-2"
                >
                  <label htmlFor="category-select" className="sr-only">
                    Select Category
                  </label>
                  <select
                    id="category-select"
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      if (!searchQuery.trim())
                        handleCategorySelect(e.target.value);
                    }}
                    className="bg-transparent text-gray-600 text-sm pl-4 pr-2 border-r border-gray-300 focus:outline-none cursor-pointer h-full"
                    aria-label="Filter by category"
                  >
                    <option value="">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="search-input" className="sr-only">
                    Search for products
                  </label>
                  <input
                    id="search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products"
                    className="flex-1 px-4 text-sm text-gray-800 focus:outline-none bg-transparent h-full"
                    aria-label="Search for products"
                  />
                  <button
                    type="submit"
                    className="pr-4 pl-2 text-gray-900 hover:text-accent-500 transition-colors cursor-pointer"
                    aria-label="Search"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                      />
                    </svg>
                  </button>
                </form>
              )}

              {!isScrolled && (
                <div className="hidden lg:flex items-center space-x-4 text-sm flex-shrink-0">
                  <div className="flex space-x-3 pr-3 border-r border-white/20">
                    <span className="text-gray-300 flex items-center gap-1">
                      English
                    </span>
                    <div className="relative">
                      <button
                        onClick={() =>
                          setShowCurrencyDropdown(!showCurrencyDropdown)
                        }
                        className="cursor-pointer hover:text-gray-300 flex items-center gap-1"
                        aria-label="Select currency"
                        aria-expanded={showCurrencyDropdown}
                        aria-haspopup="true"
                      >
                        {currency}{" "}
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>
                      {showCurrencyDropdown && (
                        <div className="absolute top-full right-0 mt-2 bg-white text-gray-900 shadow-xl border border-gray-200 rounded-sm min-w-[160px] z-50">
                          {Object.values(currencies).map((curr) => (
                            <button
                              key={curr.code}
                              onClick={() => {
                                setCurrency(curr.code);
                                setShowCurrencyDropdown(false);
                              }}
                              className={`block w-full text-left px-4 py-2 hover:bg-gray-50 hover:text-accent-500 text-sm ${currency === curr.code ? "bg-gray-50 text-accent-500 font-semibold" : ""}`}
                              aria-label={`Select ${curr.name} currency`}
                            >
                              {curr.code} - {curr.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <Link to="/account" aria-label="My Account">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                      </svg>
                    </Link>
                    <Link
                      to="/wishlist"
                      className="relative hover:text-accent-500 transition-colors"
                      aria-label={`Wishlist ${wishlistCount > 0 ? `(${wishlistCount} items)` : ""}`}
                    >
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                      </svg>
                      {wishlistCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                    <button
                      onClick={openCart}
                      className="relative hover:text-accent-500 transition-colors cursor-pointer"
                      aria-label={`Shopping cart (${cartCount} items)`}
                    >
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                      </svg>
                      <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {isScrolled && (
                <form
                  onSubmit={handleSearch}
                  className="lg:hidden flex items-center bg-white/90 backdrop-blur-md rounded-full h-9 px-3 w-full"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products"
                    className="flex-1 text-sm text-gray-800 focus:outline-none bg-transparent"
                  />
                  <button
                    type="submit"
                    className="text-gray-900 hover:text-accent-500 transition-colors"
                    aria-label="Search"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                      />
                    </svg>
                  </button>
                </form>
              )}

              {!isScrolled && (
                <form
                  onSubmit={handleSearch}
                  className="lg:hidden flex items-center bg-white rounded-full h-9 px-3"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products"
                    className="flex-1 text-sm text-gray-800 focus:outline-none bg-transparent"
                  />
                  <button
                    type="submit"
                    className="text-gray-900 hover:text-accent-500 transition-colors"
                    aria-label="Search"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                      />
                    </svg>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div
          className={`hidden md:flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 items-center justify-between text-sm font-medium transition-all duration-500 ease-in-out ${isScrolled ? "h-10" : "h-12"}`}
        >
          <div className="flex items-center h-full w-full">
            <div
              className="relative h-full"
              onMouseEnter={() => setShowCategoryHover(true)}
              onMouseLeave={() => {
                setShowCategoryHover(false);
                setShowMobileCategoryDropdown(false);
              }}
            >
              <div
                className="bg-primary-800 h-full hidden md:flex items-center px-6 min-w-[260px] cursor-pointer space-x-3 border-x border-white/5"
                onClick={(e) => {
                  e.preventDefault();
                  setShowMobileCategoryDropdown(!showMobileCategoryDropdown);
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
                <span>SHOP BY CATEGORIES</span>
              </div>

              {(showMobileCategoryDropdown || showCategoryHover) && (
                <div className="absolute top-full left-0 z-[150] w-full lg:w-[260px]">
                  <CategorySidebar showDropdown={true} />
                </div>
              )}
            </div>

            <nav className="flex space-x-4 md:space-x-6 lg:space-x-8 pl-4 md:pl-6 lg:pl-8 h-full items-center text-sm">
              <Link
                to="/"
                className="hover:text-accent-500 transition-colors whitespace-nowrap"
              >
                Home
              </Link>
              <div
                className="h-full flex items-center"
                onMouseEnter={() => setActiveMegaMenu("shop")}
              >
                <Link
                  to="/shop"
                  className="hover:text-accent-500 transition-colors flex items-center gap-1 whitespace-nowrap"
                >
                  Shop{" "}
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M19 9l-7 7-7-7" strokeWidth="2" />
                  </svg>
                </Link>
              </div>
              {navCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => setActiveMegaMenu(cat.id)}
                >
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="hover:text-accent-500 transition-colors flex items-center gap-1 uppercase text-[12px] tracking-tight"
                  >
                    {cat.name}{" "}
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M19 9l-7 7-7-7" strokeWidth="2" />
                    </svg>
                  </Link>
                </div>
              ))}
              <Link
                to="/blog"
                className="hover:text-accent-500 transition-colors whitespace-nowrap"
              >
                Blog
              </Link>
              <Link
                to="/about"
                className="hover:text-accent-500 transition-colors whitespace-nowrap"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                className="hover:text-accent-500 transition-colors whitespace-nowrap"
              >
                Contact Us
              </Link>
            </nav>
          </div>
        </div>
      </div>

      <div
        className={`absolute top-full left-0 w-full bg-white/95 backdrop-blur-md text-gray-900 border-b border-gray-200 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${activeMegaMenu ? "max-h-[600px] shadow-2xl opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}
      >
        <div className="max-w-7xl mx-auto px-8 py-12 text-gray-900">
          {activeMegaMenu === "shop" ? (
            <div className="grid grid-cols-4 gap-12">
              {categories.map((cat) => (
                <div key={cat.id} className="space-y-4">
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="text-xs font-bold text-gray-400 uppercase tracking-widest block border-b pb-2"
                    onClick={() => setActiveMegaMenu(null)}
                  >
                    {cat.name}
                  </Link>
                  <div className="space-y-3 text-gray-900">
                    {cat.subs.map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/shop?category=${sub.slug}`}
                        className="block text-lg font-semibold hover:text-accent-500 transition-colors"
                        onClick={() => setActiveMegaMenu(null)}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-x-20 gap-y-10 text-gray-900">
              {categories
                .find((c) => c.id === activeMegaMenu)
                ?.subs.map((sub) => (
                  <Link
                    key={sub.id}
                    to={`/shop?category=${sub.slug}`}
                    className="group flex flex-col space-y-2"
                    onClick={() => setActiveMegaMenu(null)}
                  >
                    <span className="text-2xl font-bold group-hover:text-accent-500 transition-colors tracking-tight text-gray-900">
                      {sub.name}
                    </span>
                    <span className="text-xs text-gray-400 uppercase font-bold tracking-widest">
                      Discover {sub.name}
                    </span>
                  </Link>
                ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
