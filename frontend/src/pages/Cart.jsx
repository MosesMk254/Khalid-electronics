import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/common/SEO";
import { useCart } from "../context/CartContext";
import { useCurrency } from "../context/CurrencyContext";
import ShippingCalculator from "../components/cart/ShippingCalculator";

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    cartCount,
    removeFromCart,
    updateQuantity,
    clearCart,
    coupon,
    applyCouponCode,
    removeCoupon,
    shippingCity,
    setShippingCity,
  } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState("");

  const shippingRates = {
    nairobi: 300,
    mombasa: 500,
    kisumu: 500,
    nakuru: 500,
    eldoret: 500,
    other: 500,
  };

  const shippingCost = shippingRates[shippingCity];

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim()) applyCouponCode(couponInput);
  };

  return (
    <div className="bg-white min-h-screen pb-16">
      <SEO
        title="Shopping Cart | Khalid Electronics"
        description="Review your shopping cart and proceed to checkout at Khalid Electronics Kenya."
        url="https://khalidelectronics.co.ke/cart"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200 mb-10 text-center">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
          Shopping Cart
        </h1>
        <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">
          Home <span className="mx-2">›</span> Cart
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {cartItems.length === 0 ? (
          <div className="text-center py-20 border border-gray-100 bg-gray-50 rounded-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Your cart is currently empty.
            </h2>
            <Link
              to="/shop"
              className="inline-block bg-gray-900 text-white font-bold text-xs uppercase tracking-widest px-8 py-4 hover:bg-accent-500 transition-colors"
            >
              Return to Shop
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-10">
            <div className="lg:w-2/3">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="pb-4 text-[13px] font-bold text-gray-900 uppercase tracking-widest">
                        Product
                      </th>
                      <th className="pb-4 text-[13px] font-bold text-gray-900 uppercase tracking-widest">
                        Price
                      </th>
                      <th className="pb-4 text-[13px] font-bold text-gray-900 uppercase tracking-widest">
                        Quantity
                      </th>
                      <th className="pb-4 text-[13px] font-bold text-gray-900 uppercase tracking-widest text-right">
                        Subtotal
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.map((item) => (
                      <tr
                        key={item.uniqueId}
                        className="border-b border-gray-200"
                      >
                        <td className="py-6 flex items-center gap-4 min-w-[300px]">
                          <button
                            onClick={() => removeFromCart(item.uniqueId)}
                            className="text-gray-400 hover:text-[#e52e2e] w-6 h-6 flex items-center justify-center border border-gray-200 rounded-full flex-shrink-0"
                          >
                            ×
                          </button>
                          <div className="w-20 h-20 border border-gray-100 p-1 flex-shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              width="80"
                              height="80"
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <Link
                            to={`/product/${item.slug}`}
                            className="text-sm font-medium text-gray-900 hover:text-accent-500 line-clamp-2"
                          >
                            {item.name}
                          </Link>
                        </td>
                        <td className="py-6 text-sm text-gray-600 font-medium">
                          {formatPrice(item.price)}
                        </td>
                        <td className="py-6">
                          <div className="flex items-center border border-gray-200 w-max">
                            <button
                              onClick={() =>
                                updateQuantity(item.uniqueId, item.quantity - 1)
                              }
                              className="px-3 py-1.5 text-gray-600 hover:text-accent-500"
                            >
                              -
                            </button>
                            <span className="px-3 text-sm font-semibold w-8 text-center">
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
                                  updateQuantity(
                                    item.uniqueId,
                                    item.quantity + 1,
                                  );
                                }
                              }}
                              className="px-3 py-1.5 text-gray-600 hover:text-accent-500"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-6 text-sm font-bold text-[#e52e2e] text-right">
                          {formatPrice(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <form
                  onSubmit={handleApplyCoupon}
                  className="flex w-full sm:w-auto"
                >
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-gray-900 flex-1 sm:w-64"
                  />
                  <button
                    type="submit"
                    className="bg-gray-900 text-white font-bold text-xs uppercase tracking-widest px-6 py-3 hover:bg-accent-500 transition-colors"
                  >
                    Apply Coupon
                  </button>
                </form>
                {coupon && (
                  <div className="text-sm text-green-600 flex items-center gap-2">
                    Coupon applied!{" "}
                    <button
                      onClick={removeCoupon}
                      className="text-red-500 underline text-xs"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:w-1/3">
              <ShippingCalculator
                cartTotal={cartTotal}
                selectedCity={shippingCity}
                setSelectedCity={setShippingCity}
              />

              <div className="border border-gray-200 p-6 sm:p-8 bg-gray-50 rounded-sm">
                <h2 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-6 border-b-2 border-gray-200 pb-4">
                  Cart Totals
                </h2>

                <div className="flex justify-between items-center mb-4 text-sm">
                  <span className="font-bold text-gray-900">Subtotal</span>
                  <span className="text-gray-600">
                    {formatPrice(cartTotal)}
                  </span>
                </div>

                {coupon && (
                  <div className="flex justify-between items-center mb-4 text-sm">
                    <span className="font-bold text-green-600">
                      Discount ({coupon.code})
                    </span>
                    <span className="text-green-600">
                      -{formatPrice(coupon.discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-center mb-6 text-sm border-b border-gray-200 pb-6">
                  <span className="font-bold text-gray-900">Shipping</span>
                  <span className="text-gray-900 font-bold">
                    {formatPrice(shippingCost)}
                  </span>
                </div>

                <div className="flex justify-between items-center mb-8">
                  <span className="text-lg font-bold text-gray-900 uppercase">
                    Total
                  </span>
                  <span className="text-2xl font-bold text-[#e52e2e]">
                    {formatPrice(
                      cartTotal - (coupon?.discount || 0) + shippingCost,
                    )}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  className="block w-full text-center bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest py-4 hover:bg-gray-900 transition-colors"
                >
                  Proceed to Checkout
                </Link>

                <div className="mt-4 text-center">
                  <Link
                    to="/shop"
                    className="text-sm text-gray-600 hover:text-gray-900 underline"
                  >
                    ← Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Continue Shopping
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
            <Link to="/blog" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Blog</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
