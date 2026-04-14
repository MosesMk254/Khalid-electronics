import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

export default function MobileNav({
  categories = [],
  isOpen,
  toggleMenu,
  closeMenu,
}) {
  const [expandedCat, setExpandedCat] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { cartCount, openCart } = useCart();
  const navigate = useNavigate();

  const handleMobileSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      closeMenu();
    }
  };

  const navCategories = categories.filter(
    (cat) => cat.subs && cat.subs.length > 0,
  );

  return (
    <>
      <button
        onClick={toggleMenu}
        className="md:hidden text-white p-2 hover:text-accent-500 transition-colors"
        aria-label="Toggle menu"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>

      <div
        className={`fixed inset-0 bg-black/50 z-[200] transition-opacity duration-300 md:hidden ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={closeMenu}
      />

      <div
        className={`fixed top-0 left-0 h-full w-[280px] bg-white z-[201] shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <Link to="/" onClick={closeMenu}>
            <img
              src="/src/assets/Khalid-logo.png"
              alt="Khalid Electronics"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <button
            onClick={closeMenu}
            className="text-gray-400 hover:text-accent-500"
            aria-label="Close navigation menu"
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
        </div>

        <nav className="p-4 h-[calc(100vh-120px)] overflow-y-auto font-medium">
          <ul className="space-y-1">
            <li>
              <Link
                to="/"
                onClick={closeMenu}
                className="block py-3 px-4 text-sm text-gray-900 hover:bg-gray-50 rounded font-bold uppercase tracking-tight"
              >
                HOME
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                onClick={closeMenu}
                className="block py-3 px-4 text-sm text-gray-900 hover:bg-gray-50 rounded font-bold uppercase tracking-tight"
              >
                SHOP ALL
              </Link>
            </li>

            {navCategories.map((cat) => (
              <li key={cat.id}>
                <div className="flex items-center justify-between py-3 px-4 text-sm text-gray-900 hover:bg-gray-50 rounded">
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    onClick={closeMenu}
                    className="flex-1 uppercase font-bold tracking-tight"
                  >
                    {cat.name}
                  </Link>
                  <button
                    onClick={() =>
                      setExpandedCat(expandedCat === cat.id ? null : cat.id)
                    }
                    className="p-1 text-gray-400"
                  >
                    <svg
                      className={`w-4 h-4 transition-transform duration-300 ${expandedCat === cat.id ? "rotate-180" : ""}`}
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
                </div>
                <div
                  className={`overflow-hidden transition-all duration-300 ${expandedCat === cat.id ? "max-h-96 opacity-100 mt-1" : "max-h-0 opacity-0"}`}
                >
                  <ul className="pl-8 space-y-1 bg-gray-50/50 rounded-b-lg pb-2">
                    {cat.subs.map((sub) => (
                      <li key={sub.id}>
                        <Link
                          to={`/shop?category=${sub.slug}`}
                          onClick={closeMenu}
                          className="block py-2.5 px-4 text-sm text-gray-600 hover:text-accent-500 uppercase font-semibold"
                        >
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}

            <li className="border-t border-gray-100 my-2"></li>
            <li>
              <Link
                to="/blog"
                onClick={closeMenu}
                className="block py-3 px-4 text-sm text-gray-900 hover:bg-gray-50 rounded font-bold uppercase tracking-tight"
              >
                BLOG
              </Link>
            </li>
            <li>
              <Link
                to="/about"
                onClick={closeMenu}
                className="block py-3 px-4 text-sm text-gray-900 hover:bg-gray-50 rounded font-bold uppercase tracking-tight"
              >
                ABOUT US
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                onClick={closeMenu}
                className="block py-3 px-4 text-sm text-gray-900 hover:bg-gray-50 rounded font-bold uppercase tracking-tight"
              >
                CONTACT US
              </Link>
            </li>
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-around">
            <Link
              to="/account"
              onClick={closeMenu}
              className="flex flex-col items-center gap-1 text-gray-600 hover:text-accent-500"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-tighter">
                Account
              </span>
            </Link>
            <button
              onClick={() => {
                closeMenu();
                openCart();
              }}
              className="flex flex-col items-center gap-1 text-gray-600 hover:text-accent-500 relative cursor-pointer"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 right-2 bg-accent-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
              <span className="text-[10px] font-bold uppercase tracking-tighter">
                Cart
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
