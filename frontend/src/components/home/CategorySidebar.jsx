import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../services/api";

const getCategoryIcon = (name) => {
  const lowerName = name.toLowerCase();
  if (
    lowerName.includes("phone") ||
    lowerName.includes("samsung") ||
    lowerName.includes("apple")
  ) {
    return (
      <svg
        className="w-[18px] h-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"
        />
      </svg>
    );
  }
  if (lowerName.includes("laptop") || lowerName.includes("computer")) {
    return (
      <svg
        className="w-[18px] h-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25"
        />
      </svg>
    );
  }
  if (lowerName.includes("accessories") || lowerName.includes("audio")) {
    return (
      <svg
        className="w-[18px] h-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.25 10.5V6a3.75 3.75 0 1 1 7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
        />
      </svg>
    );
  }
  if (lowerName.includes("camera") || lowerName.includes("photo")) {
    return (
      <svg
        className="w-[18px] h-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
        />
      </svg>
    );
  }
  return (
    <svg
      className="w-[18px] h-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
      />
    </svg>
  );
};

export default function CategorySidebar({ showDropdown }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get("/categories");
      
      // Ensure response.data is an array
      const data = Array.isArray(response.data) ? response.data : [];
      const topLevel = data.filter((cat) => !cat.parent_id);
      const sorted = topLevel.sort(
        (a, b) => (a.display_order || 0) - (b.display_order || 0),
      );
      setCategories(sorted);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const sidebarClasses = isHomePage
    ? "w-[260px] h-full flex flex-col flex-shrink-0 hidden md:block bg-white border-x border-b border-gray-200 shadow-md relative z-40"
    : `absolute top-full left-0 w-[260px] bg-white border border-gray-200 shadow-xl z-[100] transition-all duration-200 ${showDropdown ? "block opacity-100 visible" : "hidden opacity-0 invisible"}`;

  return (
    <aside className={sidebarClasses}>
      <ul className="py-2 flex-1">
        {loading ? (
          <li className="px-6 py-4 text-xs text-gray-500 italic">
            Loading categories...
          </li>
        ) : (
          categories.map((category) => (
            <li key={category.id} className="group">
              <Link
                to={`/shop?category=${category.slug}`}
                className="flex items-center gap-3 px-6 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-accent-500 transition-colors"
              >
                <span className="text-gray-400 group-hover:text-accent-500 transition-colors">
                  {getCategoryIcon(category.name)}
                </span>
                <span className="font-medium">{category.name}</span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </aside>
  );
}
