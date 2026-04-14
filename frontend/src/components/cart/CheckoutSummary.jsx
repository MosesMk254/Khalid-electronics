import React, { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";

export default function CheckoutSummary({ onPlaceOrder, loading }) {
  const { cartItems, cartTotal } = useCart();
  const { formatPrice } = useCurrency();
  const [paymentMethod, setPaymentMethod] = useState("WhatsApp");
  const shippingCost = cartTotal > 0 ? 500 : 0;
  const finalTotal = cartTotal + shippingCost;

  return (
    <div className="border-2 border-[#e52e2e] p-8 bg-white rounded-sm">
      <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-6 border-b border-gray-200 pb-4">
        Your Order
      </h3>

      <div className="space-y-4 border-b border-gray-200 pb-4 mb-4">
        <div className="flex justify-between text-[13px] font-bold text-gray-900 uppercase tracking-widest">
          <span>Product</span>
          <span>Subtotal</span>
        </div>
        {cartItems.map((item) => (
          <div
            key={item.uniqueId}
            className="flex justify-between text-sm text-gray-600"
          >
            <span className="flex-1 pr-4">
              <div className="line-clamp-1">
                {item.name}
                {item.variant && (
                  <span className="text-blue-600 font-medium">
                    {" "}
                    ({item.variant.name})
                  </span>
                )}
              </div>
              <strong className="text-gray-900">× {item.quantity}</strong>
            </span>
            <span className="font-medium text-gray-900">
              {formatPrice(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-4 border-b border-gray-200 pb-4 mb-6">
        <div className="flex justify-between text-sm">
          <span className="font-bold text-gray-900">Subtotal</span>
          <span className="text-gray-600">{formatPrice(cartTotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="font-bold text-gray-900">Shipping</span>
          <span className="text-gray-600">
            Flat rate: {formatPrice(shippingCost)}
          </span>
        </div>
      </div>

      <div className="flex justify-between items-center mb-8">
        <span className="text-lg font-bold text-gray-900 uppercase">Total</span>
        <span className="text-2xl font-bold text-[#e52e2e]">
          {formatPrice(finalTotal)}
        </span>
      </div>

      <div className="bg-gray-50 p-6 border border-gray-200 mb-8 space-y-4">
        <label className="flex items-start cursor-pointer">
          <input
            type="radio"
            name="payment"
            value="WhatsApp"
            checked={paymentMethod === "WhatsApp"}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="mt-1 mr-3 accent-[#25D366]"
          />
          <div>
            <span className="block text-sm font-bold text-gray-900 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-[#25D366]"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              WhatsApp Checkout (Recommended)
            </span>
            {paymentMethod === "WhatsApp" && (
              <div className="mt-2 text-xs text-gray-500 bg-white p-3 border border-gray-200">
                Your order details will be sent directly to our WhatsApp. You'll
                be redirected to confirm your order with us.
              </div>
            )}
          </div>
        </label>

        <label className="flex items-start cursor-pointer">
          <input
            type="radio"
            name="payment"
            value="Fallback"
            checked={paymentMethod === "Fallback"}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="mt-1 mr-3 accent-gray-900"
          />
          <div>
            <span className="block text-sm font-bold text-gray-900">
              Place Order & Contact Later
            </span>
            {paymentMethod === "Fallback" && (
              <div className="mt-2 text-xs text-gray-500 bg-white p-3 border border-gray-200">
                Place your order now and we'll provide you with a WhatsApp link
                to confirm. Perfect if you're not logged into WhatsApp on this
                device.
              </div>
            )}
          </div>
        </label>
      </div>

      <p className="text-xs text-gray-500 mb-6 leading-relaxed">
        Your personal data will be used to process your order, support your
        experience throughout this website, and for other purposes described in
        our{" "}
        <a href="#" className="text-gray-900 underline">
          privacy policy
        </a>
        .
      </p>

      <button
        onClick={() => onPlaceOrder(paymentMethod)}
        disabled={loading}
        className="w-full bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest py-4 hover:bg-gray-900 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? "Processing..." : "Place Order"}
      </button>
    </div>
  );
}
