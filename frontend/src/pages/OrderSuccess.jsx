import React from "react";
import { Link, useLocation } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function OrderSuccess() {
  const location = useLocation();
  const { trackingId, whatsappUrl, order } = location.state || {};

  if (!trackingId) {
    return (
      <div className="bg-white min-h-screen pt-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          No order information found
        </h2>
        <Link
          to="/shop"
          className="bg-gray-900 text-white font-bold px-8 py-4 uppercase text-xs hover:bg-accent-500"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-20">
      <SEO
        title="Order Placed Successfully | Khalid Electronics"
        description="Your order has been placed successfully at Khalid Electronics Kenya."
        url="https://khalidelectronics.co.ke/order-success"
        noIndex={true}
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200 mb-10 text-center">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
          Order Placed Successfully
        </h1>
        <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">
          Home <span className="mx-2">›</span> Order Success
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-8 mb-8 text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-10 h-10 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Thank you for your order!
          </h2>
          <p className="text-gray-600 mb-4">
            Your order has been received and is being processed.
          </p>
          <div className="bg-white border border-green-200 rounded p-4 inline-block">
            <p className="text-sm text-gray-600 mb-1">Order Tracking ID</p>
            <p className="text-2xl font-bold text-green-600">{trackingId}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-200 pb-4">
            Order Details
          </h3>

          {order && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 mb-1">Customer Name</p>
                  <p className="font-semibold text-gray-900">
                    {order.customer_name}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">Contact</p>
                  <p className="font-semibold text-gray-900">
                    {order.customer_contact}
                  </p>
                </div>
                {order.customer_email && (
                  <div>
                    <p className="text-gray-600 mb-1">Email</p>
                    <p className="font-semibold text-gray-900">
                      {order.customer_email}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-gray-600 mb-1">Delivery Address</p>
                  <p className="font-semibold text-gray-900">
                    {order.customer_address}
                    {order.customer_city && `, ${order.customer_city}`}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mt-4">
                <p className="text-gray-600 mb-2">Order Items</p>
                <div className="space-y-2">
                  {order.items &&
                    order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-900">
                          {item.product_name} x {item.quantity}
                        </span>
                        <span className="font-semibold text-gray-900">
                          KES {parseFloat(item.subtotal).toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#e52e2e]">
                    KES {parseFloat(order.total_amount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#25D366] text-white rounded-lg p-8 mb-8 text-center">
          <h3 className="text-xl font-bold mb-4">
            Complete Your Order on WhatsApp
          </h3>
          <p className="mb-6">
            Click the button below to send your order details to us on WhatsApp
            and confirm your order.
          </p>
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-white text-[#25D366] font-bold px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              Confirm Order on WhatsApp
            </a>
          )}
        </div>

        <div className="text-center space-y-4">
          <p className="text-gray-600 text-sm">
            We'll process your order as soon as we receive your confirmation on
            WhatsApp.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/shop"
              className="bg-gray-900 text-white font-bold px-8 py-3 text-sm uppercase hover:bg-accent-500 transition-colors"
            >
              Continue Shopping
            </Link>
            <Link
              to="/"
              className="border-2 border-gray-900 text-gray-900 font-bold px-8 py-3 text-sm uppercase hover:bg-gray-900 hover:text-white transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
