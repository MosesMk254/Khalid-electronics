import {
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import Dashboard from "../components/admin/Dashboard";
import ProductManagement from "../components/admin/ProductManagement";
import Orders from "../components/admin/Orders";
import Customers from "../components/admin/Customers";
import Categories from "../components/admin/Categories";
import Brands from "../components/admin/Brands";
import Blogs from "../components/admin/Blogs";
import Newsletter from "../components/admin/Newsletter";
import HeroSlides from "../components/admin/HeroSlides";
import PromoBanners from "../components/admin/PromoBanners";
import Settings from "../components/admin/Settings";

export default function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navigation = [
    { name: "Dashboard", path: "/admin", icon: "📊" },
    { name: "Products", path: "/admin/products", icon: "📦" },
    { name: "Orders", path: "/admin/orders", icon: "🛒" },
    { name: "Customers", path: "/admin/customers", icon: "👥" },
    { name: "Categories", path: "/admin/categories", icon: "📁" },
    { name: "Brands", path: "/admin/brands", icon: "🏷️" },
    { name: "Blogs", path: "/admin/blogs", icon: "📝" },
    { name: "Newsletter", path: "/admin/newsletter", icon: "📧" },
    { name: "Hero Slides", path: "/admin/hero-slides", icon: "🎬" },
    { name: "Promo Banners", path: "/admin/promo-banners", icon: "📢" },
    { name: "Settings", path: "/admin/settings", icon: "⚙️" },
  ];

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity ${
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary-900 text-white transform transition-transform duration-300 lg:translate-x-0 overflow-hidden ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col overflow-hidden">
          <div className="p-6 border-b border-white/10 flex-shrink-0">
            <Link to="/" className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight">
                KHALID<span className="text-accent-500">.</span>
              </span>
              <div className="w-10 h-1 bg-accent-500 mt-1"></div>
              <span className="text-xs text-gray-400 mt-2 uppercase tracking-wider">
                Admin Panel
              </span>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto lg:overflow-y-hidden">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? "bg-accent-500 text-white"
                    : "text-gray-300 hover:bg-primary-800 hover:text-white"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/10 flex-shrink-0">
            <div className="px-4 py-3 bg-primary-800 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-accent-500 flex items-center justify-center text-white font-bold">
                  {user?.name?.charAt(0).toUpperCase() || "A"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user?.name || "Admin"}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {user?.email || "admin@khalid.co.ke"}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-medium py-2 px-3 rounded transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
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
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="text-sm font-medium text-gray-600 hover:text-accent-500 transition-colors"
              >
                ← Back to Store
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="orders" element={<Orders />} />
            <Route path="customers" element={<Customers />} />
            <Route path="categories" element={<Categories />} />
            <Route path="brands" element={<Brands />} />
            <Route path="blogs" element={<Blogs />} />
            <Route path="newsletter" element={<Newsletter />} />
            <Route path="hero-slides" element={<HeroSlides />} />
            <Route path="promo-banners" element={<PromoBanners />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
