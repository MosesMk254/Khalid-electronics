import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SEO from "../components/common/SEO";
import api from "../services/api";

export default function OrderTracking() {
  const [searchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const trackingIdFromUrl = searchParams.get("tracking_id");
    if (trackingIdFromUrl) {
      setTrackingId(trackingIdFromUrl);
      handleTrackOrderWithId(trackingIdFromUrl);
    }
  }, [searchParams]);

  const handleTrackOrderWithId = async (id) => {
    if (!id.trim()) {
      setError("Please enter a tracking ID");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/orders/track/${id.trim()}`);
      setOrder(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Order not found. Please check your tracking ID.",
      );
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    await handleTrackOrderWithId(trackingId);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Shipped":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Delivered":
        return "bg-green-100 text-green-800 border-green-200";
      case "Cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":
        return "⏳";
      case "Confirmed":
        return "✅";
      case "Shipped":
        return "🚚";
      case "Delivered":
        return "📦";
      case "Cancelled":
        return "❌";
      default:
        return "📋";
    }
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      <SEO
        title="Track Your Order | Khalid Electronics"
        description="Track your order status and delivery information at Khalid Electronics Kenya."
        url="https://khalidelectronics.co.ke/track-order"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Track Your Order
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Order Tracking</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-gray-200 rounded-lg p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Enter Your Tracking ID
          </h2>
          <p className="text-gray-600 mb-6">
            Enter the tracking ID from your order confirmation to check your
            order status.
          </p>

          <form onSubmit={handleTrackOrder} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Tracking ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="e.g., KE-ORD-ABC12345"
                className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white font-bold text-sm uppercase tracking-widest py-4 hover:bg-accent-500 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Tracking..." : "Track Order"}
            </button>
          </form>
        </div>

        {order && (
          <div className="bg-white border border-gray-200 rounded-lg p-8">
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  Order Status
                </h3>
                <p className="text-sm text-gray-600">
                  Tracking ID:{" "}
                  <span className="font-semibold">{order.tracking_id}</span>
                </p>
              </div>
              <div
                className={`px-4 py-2 rounded-full border-2 font-bold text-sm flex items-center gap-2 ${getStatusColor(
                  order.status,
                )}`}
              >
                <span>{getStatusIcon(order.status)}</span>
                <span>{order.status}</span>
              </div>
            </div>

            {order.status === "Cancelled" && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-6">
                <p className="font-semibold mb-1">
                  This order has been cancelled
                </p>
                <p className="text-sm">
                  If you have any questions, please contact our support team.
                </p>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-3">
                  Order Timeline
                </h4>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        order.status === "Pending" ||
                        order.status === "Confirmed" ||
                        order.status === "Shipped" ||
                        order.status === "Delivered"
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      ✓
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        Order Placed
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        order.status === "Confirmed" ||
                        order.status === "Shipped" ||
                        order.status === "Delivered"
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {order.status === "Confirmed" ||
                      order.status === "Shipped" ||
                      order.status === "Delivered"
                        ? "✓"
                        : "2"}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        Order Confirmed
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.status === "Pending"
                          ? "Awaiting confirmation"
                          : "Your order has been confirmed"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        order.status === "Shipped" ||
                        order.status === "Delivered"
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {order.status === "Shipped" ||
                      order.status === "Delivered"
                        ? "✓"
                        : "3"}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        Order Shipped
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.status === "Shipped" ||
                        order.status === "Delivered"
                          ? "Your order is on the way"
                          : "Preparing for shipment"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        order.status === "Delivered"
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {order.status === "Delivered" ? "✓" : "4"}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Delivered</p>
                      <p className="text-sm text-gray-600">
                        {order.status === "Delivered"
                          ? "Order has been delivered"
                          : "Awaiting delivery"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-4">
                  Need help with your order?{" "}
                  <Link
                    to="/contact"
                    className="text-accent-500 font-semibold hover:underline"
                  >
                    Contact us
                  </Link>
                </p>
                <Link
                  to="/shop"
                  className="inline-block bg-gray-900 text-white font-bold px-6 py-3 text-sm uppercase hover:bg-accent-500 transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Browse Our Products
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
