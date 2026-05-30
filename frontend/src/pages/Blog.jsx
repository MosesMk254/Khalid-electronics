import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../services/api";
import SEO from "../components/common/SEO";

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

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
          <div className="space-y-12">
            {blogs.map((blog) => (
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
        )}
      </div>
    </>
  );
}
