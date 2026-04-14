import { Link } from "react-router-dom";

export default function Breadcrumbs({ items, title }) {
  return (
    <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {title && (
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            {title}
          </h1>
        )}
        <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
          <Link to="/" className="hover:text-accent-500 transition-colors">
            Home
          </Link>
          {items?.map((item, index) => (
            <span key={index} className="flex items-center">
              <span className="mx-2">›</span>
              {item.link ? (
                <Link
                  to={item.link}
                  className="hover:text-accent-500 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-gray-900">{item.label}</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
