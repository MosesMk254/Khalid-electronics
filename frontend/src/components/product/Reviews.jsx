import { useState } from "react";

export default function Reviews({ productId, reviews = [] }) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [name, setName] = useState("");

  const handleSubmitReview = (e) => {
    e.preventDefault();
    setShowReviewForm(false);
    setReviewText("");
    setName("");
    setRating(5);
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : 0;

  return (
    <div className="border-t border-gray-200 pt-8 mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wider">
          Customer Reviews
        </h2>
        <button
          onClick={() => setShowReviewForm(!showReviewForm)}
          className="text-xs font-bold text-gray-900 uppercase border-b-2 border-gray-900 pb-1 hover:text-accent-500 hover:border-accent-500 transition-colors"
        >
          Write a Review
        </button>
      </div>

      {reviews.length > 0 && (
        <div className="mb-8 flex items-center gap-4">
          <div className="flex text-yellow-400 text-xl">
            {"★".repeat(Math.round(averageRating))}
            {"☆".repeat(5 - Math.round(averageRating))}
          </div>
          <span className="text-sm text-gray-600">
            {averageRating} out of 5 ({reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"})
          </span>
        </div>
      )}

      {showReviewForm && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-gray-50 p-6 rounded-sm mb-8 border border-gray-200"
        >
          <h3 className="text-sm font-bold text-gray-900 uppercase mb-4">
            Write Your Review
          </h3>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Your Rating <span className="text-[#e52e2e]">*</span>
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="text-2xl transition-colors"
                >
                  {star <= rating ? (
                    <span className="text-yellow-400">★</span>
                  ) : (
                    <span className="text-gray-300">☆</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Your Name <span className="text-[#e52e2e]">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Your Review <span className="text-[#e52e2e]">*</span>
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              required
              rows="4"
              className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="bg-gray-900 text-white font-bold text-xs uppercase tracking-widest px-6 py-3 hover:bg-accent-500 transition-colors"
            >
              Submit Review
            </button>
            <button
              type="button"
              onClick={() => setShowReviewForm(false)}
              className="border-2 border-gray-300 text-gray-700 font-bold text-xs uppercase tracking-widest px-6 py-3 hover:border-gray-900 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-6">
        {reviews.length === 0 ? (
          <p className="text-gray-500 text-sm">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          reviews.map((review, index) => (
            <div key={index} className="border-b border-gray-100 pb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex text-yellow-400 text-sm">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </div>
                <span className="text-sm font-bold text-gray-900">
                  {review.customer_name || "Anonymous"}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {review.review_text}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
