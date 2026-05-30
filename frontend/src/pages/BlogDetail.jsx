import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import DOMPurify from "dompurify";
import api from "../services/api";
import SEO from "../components/common/SEO";

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentForm, setCommentForm] = useState({
    author_name: "",
    author_email: "",
    content: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBlog();
    fetchRelatedBlogs();
  }, [slug]);

  useEffect(() => {
    if (blog) {
      fetchComments();
    }
  }, [blog]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/blogs/${slug}`);
      setBlog(response.data);
      setLoading(false);
    } catch (error) {
      setError("Failed to load blog post");
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/blogs/${blog.id}/comments`);
      setComments(response.data || []);
    } catch (err) {}
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.post(`/blogs/${blog.id}/comments`, commentForm);
      const userComments = JSON.parse(
        localStorage.getItem("userComments") || "[]",
      );
      userComments.push({ email: commentForm.author_email, blogId: blog.id });
      localStorage.setItem("userComments", JSON.stringify(userComments));

      setCommentForm({ author_name: "", author_email: "", content: "" });
      fetchComments();
      alert(
        "Comment submitted successfully! It will be visible after approval.",
      );
    } catch (err) {
      alert("Failed to submit comment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    try {
      await api.delete(`/comments/${commentId}`);
      fetchComments();
      alert("Comment deleted successfully!");
    } catch (err) {
      alert("Failed to delete comment.");
    }
  };

  const canDeleteComment = (comment) => {
    const userComments = JSON.parse(
      localStorage.getItem("userComments") || "[]",
    );
    return userComments.some(
      (uc) => uc.email === comment.author_email && uc.blogId === blog?.id,
    );
  };

  const fetchRelatedBlogs = async () => {
    try {
      const response = await api.get("/blogs");
      setRelatedBlogs((response.data || []).slice(0, 3));
    } catch (error) {}
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading blog...</div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Blog Post Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The blog post you're looking for doesn't exist.
          </p>
          <Link
            to="/blog"
            className="inline-block bg-accent-500 text-white px-6 py-3 rounded-sm hover:bg-gray-900 transition-colors"
          >
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.excerpt,
    image: blog.featured_image,
    datePublished: blog.published_at || blog.created_at,
    dateModified: blog.updated_at || blog.created_at,
    author: {
      "@type": "Person",
      name: blog.author || "Khalid Electronics",
    },
    publisher: {
      "@type": "Organization",
      name: "Khalid Electronics",
      logo: {
        "@type": "ImageObject",
        url: "https://khalidelectronics.co.ke/logo.png",
      },
    },
  };

  return (
    <>
      <SEO
        title={`${blog.title.length > 38 ? blog.title.substring(0, 35).trim() + "..." : blog.title} | Khalid Electronics`}
        description={(blog.excerpt || blog.title).substring(0, 155)}
        url={`https://khalidelectronics.co.ke/blog/${blog.slug}`}
        image={blog.featured_image}
        jsonLdSchema={blogSchema}
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center mb-4">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <Link
              to="/blog"
              className="hover:text-accent-500 transition-colors"
            >
              Blog
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Article</span>
          </div>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-4">
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-sm text-xs font-bold uppercase">
            {blog.status}
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
          {blog.title || "Blog Post"}
        </h1>

        <div className="flex items-center gap-6 text-sm text-gray-600 mb-8 pb-8 border-b border-gray-200">
          {blog.author && (
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-medium">{blog.author}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                clipRule="evenodd"
              />
            </svg>
            <span>
              {new Date(
                blog.published_at || blog.created_at,
              ).toLocaleDateString()}
            </span>
          </div>
        </div>

        {blog.featured_image && (
          <div className="mb-12">
            <img
              src={blog.featured_image}
              alt={blog.title}
              width="1200"
              height="500"
              fetchpriority="high"
              className="w-full h-[500px] object-cover rounded-sm shadow-lg"
            />
          </div>
        )}

        <div className="prose prose-lg max-w-none">
          {blog.excerpt && (
            <p className="text-xl text-gray-700 leading-relaxed mb-8">
              {blog.excerpt}
            </p>
          )}

          <div
            className="text-gray-700 leading-relaxed whitespace-pre-wrap"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(blog.content),
            }}
          />
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-900 uppercase hover:text-accent-500 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Blog
          </Link>
        </div>
      </article>

      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            Related Articles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedBlogs
              .filter((b) => b.id !== blog.id)
              .map((relatedBlog) => (
                <Link
                  key={relatedBlog.id}
                  to={`/blog/${relatedBlog.slug}`}
                  className="group bg-white border border-gray-200 rounded-sm overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {relatedBlog.featured_image && (
                    <img
                      src={relatedBlog.featured_image}
                      alt={relatedBlog.title}
                      loading="lazy"
                      width="400"
                      height="150"
                      className="w-full h-[150px] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-accent-500 transition-colors line-clamp-2">
                      {relatedBlog.title}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {new Date(
                        relatedBlog.published_at || relatedBlog.created_at,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-gray-200 rounded-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Comments ({comments.length})
          </h2>

          <form
            onSubmit={handleCommentSubmit}
            className="mb-8 pb-8 border-b border-gray-200"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Leave a Comment
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={commentForm.author_name}
                  onChange={(e) =>
                    setCommentForm({
                      ...commentForm,
                      author_name: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={commentForm.author_email}
                  onChange={(e) =>
                    setCommentForm({
                      ...commentForm,
                      author_email: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                  placeholder="your@email.com"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment *
              </label>
              <textarea
                required
                rows="4"
                value={commentForm.content}
                onChange={(e) =>
                  setCommentForm({ ...commentForm, content: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                placeholder="Share your thoughts..."
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-gray-900 text-white px-6 py-3 rounded-sm font-bold uppercase text-sm hover:bg-accent-500 transition-colors disabled:bg-gray-400"
            >
              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </form>

          <div className="space-y-6">
            {comments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="border-b border-gray-200 pb-6 last:border-0"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-gray-900">
                        {comment.author_name}
                      </h4>
                      {canDeleteComment(comment) && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-red-600 hover:text-red-800 text-xs font-medium"
                          title="Delete comment"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
