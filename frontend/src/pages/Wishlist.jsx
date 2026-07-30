import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";

export default function Wishlist() {
  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const handleAddToCart = (item) => {
    addToCart(item, item.selectedVariant, 1);
    removeFromWishlist(item.uniqueId);
  };

  return (
    <>
      <SEO
        title="My Wishlist | Khalid Electronics"
        description="View and manage your wishlist of favorite electronics at Khalid Electronics Kenya."
        url="https://khalidelectronics.co.ke/wishlist"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            My Wishlist
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Wishlist</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {wishlistItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">❤️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Your Wishlist is Empty
            </h2>
            <p className="text-gray-600 mb-8">
              Save your favorite items to your wishlist and shop them later!
            </p>
            <Link
              to="/shop"
              className="inline-block bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-gray-900 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                {wishlistItems.length}{" "}
                {wishlistItems.length === 1 ? "Item" : "Items"}
              </h2>
              <button
                onClick={clearWishlist}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
                aria-label="Clear all items from wishlist"
              >
                Clear Wishlist
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Stock Status
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {wishlistItems.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-6">
                          <div className="flex items-center gap-4">
                            <img
                              src={
                                item.images?.[0]?.image_url ||
                                item.image ||
                                "/placeholder-product.png"
                              }
                              alt={item.name}
                              loading="lazy"
                              width="80"
                              height="80"
                              className="w-20 h-20 object-cover rounded-sm border border-gray-200"
                            />
                            <div>
                              <Link
                                to={`/product/${item.slug}`}
                                className="text-sm font-medium text-gray-900 hover:text-accent-500 line-clamp-2"
                              >
                                {item.name}
                              </Link>
                              {item.selectedVariant && (
                                <p className="text-xs text-blue-600 font-medium mt-1">
                                  {item.selectedVariant.name}
                                </p>
                              )}
                              <p className="text-xs text-gray-500 mt-1">
                                {item.category?.name ||
                                  item.category ||
                                  "Products"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            {item.selectedVariant?.discount_price && (
                              <span className="text-xs text-gray-400 line-through">
                                {formatPrice(item.selectedVariant.price)}
                              </span>
                            )}
                            <span className="text-sm font-bold text-gray-900">
                              {formatPrice(item.wishlistPrice)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          {item.selectedVariant ? (
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                item.selectedVariant.stock_quantity > 0
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {item.selectedVariant.stock_quantity > 0
                                ? "In Stock"
                                : "Out of Stock"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="bg-[#e52e2e] text-white font-bold text-xs uppercase tracking-wider px-4 py-2 hover:bg-gray-900 transition-colors"
                              aria-label={`Add ${item.name} to cart`}
                            >
                              Add to Cart
                            </button>
                            <button
                              onClick={() => removeFromWishlist(item.uniqueId)}
                              className="text-gray-400 hover:text-red-600 transition-colors"
                              aria-label={`Remove ${item.name} from wishlist`}
                            >
                              <svg
                                className="w-5 h-5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 flex justify-between items-center">
              <Link
                to="/shop"
                className="text-sm font-medium text-gray-600 hover:text-accent-500 transition-colors"
              >
                ← Continue Shopping
              </Link>
              <button
                onClick={() => {
                  wishlistItems.forEach((item) =>
                    addToCart(item, item.selectedVariant, 1),
                  );
                  clearWishlist();
                }}
                className="bg-gray-900 text-white font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-accent-500 transition-colors"
                aria-label="Add all wishlist items to cart"
              >
                Add All to Cart
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
