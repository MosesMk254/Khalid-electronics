import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";

export default function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cartItems,
    cartTotal,
    removeFromCart,
    updateQuantity,
  } = useCart();
  const { formatPrice } = useCurrency();

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-[10000] transition-opacity duration-300 ${isCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={closeCart}
      ></div>

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[380px] bg-white z-[10001] shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${isCartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest">
            Shopping Cart
          </h2>
          <button
            onClick={closeCart}
            className="text-gray-400 hover:text-accent-500 transition-colors"
          >
            <svg
              className="w-5 h-5"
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

        <div className="flex-1 overflow-y-auto p-6">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
              <svg
                className="w-16 h-16 mb-4 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                />
              </svg>
              <p className="text-sm">No products in the cart.</p>
              <button
                onClick={closeCart}
                className="mt-4 border-b-2 border-gray-900 text-gray-900 font-bold text-xs uppercase pb-1 hover:text-accent-500 hover:border-accent-500 transition-colors"
              >
                Return To Shop
              </button>
            </div>
          ) : (
            <ul className="space-y-6">
              {cartItems.map((item) => (
                <li key={item.uniqueId} className="flex gap-4">
                  <div className="w-20 h-20 border border-gray-200 p-1 flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      width="80"
                      height="80"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="text-sm text-gray-900 hover:text-accent-500 line-clamp-2 leading-snug"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(item.uniqueId)}
                        className="text-gray-400 hover:text-[#e52e2e] ml-2"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-200">
                        <button
                          onClick={() =>
                            updateQuantity(item.uniqueId, item.quantity - 1)
                          }
                          className="px-2 py-1 text-gray-600 hover:text-accent-500"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => {
                            const maxStock = item.stock_quantity || 999;
                            if (item.quantity >= maxStock) {
                              alert(
                                `Maximum available quantity is ${maxStock}`,
                              );
                            } else {
                              updateQuantity(item.uniqueId, item.quantity + 1);
                            }
                          }}
                          className="px-2 py-1 text-gray-600 hover:text-accent-500"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#e52e2e]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-bold text-gray-900 uppercase">
                Subtotal:
              </span>
              <span className="text-xl font-bold text-[#e52e2e]">
                {formatPrice(cartTotal)}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                to="/cart"
                onClick={closeCart}
                className="w-full py-3 px-4 border-2 border-gray-900 text-gray-900 text-center text-xs font-bold uppercase tracking-widest hover:bg-gray-900 hover:text-white transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={closeCart}
                className="w-full py-3 px-4 bg-gray-900 text-white text-center text-xs font-bold uppercase tracking-widest hover:bg-accent-500 transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
