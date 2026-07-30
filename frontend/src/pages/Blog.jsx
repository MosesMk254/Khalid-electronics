import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../services/api";
import SEO from "../components/common/SEO";

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const blogsPerPage = 6;

  useEffect(() => {
    fetchBlogs();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const fetchBlogs = async () => {
    try {
      const response = await api.get("/blogs");
      setBlogs(response.data || []);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading blogs...</div>
      </div>
    );
  }

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Khalid Electronics Tech Blog",
    description:
      "Latest tech news, product reviews & buying guides from Kenya's electronics experts. Get insights on smartphones, laptops, gadgets & more.",
    url: "https://khalidelectronics.co.ke/blog",
    publisher: {
      "@type": "Organization",
      name: "Khalid Electronics",
      url: "https://khalidelectronics.co.ke",
      logo: {
        "@type": "ImageObject",
        url: "https://khalidelectronics.co.ke/logo.png",
      },
    },
  };

  return (
    <>
      <SEO
        title="Kenya Tech Blog - News & Reviews | Khalid Electronics"
        description="Latest tech news, product reviews & buying guides from Kenya's electronics experts. Get insights on smartphones, laptops, gadgets & more."
        url="https://khalidelectronics.co.ke/blog"
        jsonLdSchema={blogSchema}
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Our Blog
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Blog</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {blogs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              No blog posts yet. Check back soon!
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-12">
              {blogs
                .slice((currentPage - 1) * blogsPerPage, currentPage * blogsPerPage)
                .map((blog) => (
              <Link
                key={blog.id}
                to={`/blog/${blog.slug}`}
                className="block group"
              >
                <article className="bg-white border border-gray-200 rounded-sm overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {blog.featured_image && (
                    <div className="overflow-hidden">
                      <img
                        src={blog.featured_image}
                        alt={blog.title}
                        loading="lazy"
                        width="800"
                        height="400"
                        className="w-full h-[400px] object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="p-8">
                    <div className="flex items-center gap-4 text-xs text-gray-500 uppercase font-bold tracking-wider mb-4">
                      {blog.author && (
                        <span className="flex items-center gap-1">
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {blog.author}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {new Date(
                          blog.published_at || blog.created_at,
                        ).toLocaleDateString()}
                      </span>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-sm text-[10px]">
                        {blog.status}
                      </span>
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-accent-500 transition-colors">
                      {blog.title}
                    </h2>

                    <p className="text-gray-600 leading-relaxed mb-6">
                      {blog.excerpt}
                    </p>

                    <span className="inline-flex items-center gap-2 text-sm font-bold text-gray-900 uppercase group-hover:text-accent-500 transition-colors">
                      Read Full Article
                      <svg
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {blogs.length > blogsPerPage && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 border rounded-sm font-medium transition-colors ${
                  currentPage === 1
                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Previous
              </button>

              {Array.from({ length: Math.ceil(blogs.length / blogsPerPage) }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 border rounded-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-accent-500 text-white border-accent-500'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(blogs.length / blogsPerPage)))}
                disabled={currentPage === Math.ceil(blogs.length / blogsPerPage)}
                className={`px-4 py-2 border rounded-sm font-medium transition-colors ${
                  currentPage === Math.ceil(blogs.length / blogsPerPage)
                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Next
              </button>
            </div>
          )}
          </>
        )}

        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Shop Popular Categories
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/shop?category=brand-new-iphones" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">iPhones</span>
            </Link>
            <Link to="/shop?category=samsung-smartphones" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Samsung</span>
            </Link>
            <Link to="/shop?category=macbooks" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">MacBooks</span>
            </Link>
            <Link to="/shop?category=laptops" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Laptops</span>
            </Link>
            <Link to="/shop" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">All Products</span>
            </Link>
            <Link to="/about" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">About Us</span>
            </Link>
            <Link to="/contact" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Contact</span>
            </Link>
            <Link to="/track-order" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Track Order</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
