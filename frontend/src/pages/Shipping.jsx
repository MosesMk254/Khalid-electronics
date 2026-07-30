import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Shipping() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Orders & Shipping | Khalid Electronics"
        description="Learn about our orders and shipping process at Khalid Electronics Kenya. Fast delivery across Nairobi and Kenya."
        url="https://khalidelectronics.co.ke/shipping"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Orders & Shipping
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Orders & Shipping</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">How to Order</h2>
          <ol className="list-decimal list-inside text-gray-700 mb-6 space-y-2">
            <li>Browse our products and add items to your cart</li>
            <li>Review your cart and proceed to checkout</li>
            <li>Enter your shipping and billing information</li>
            <li>Choose your payment method and complete payment</li>
            <li>Receive order confirmation via email and SMS</li>
          </ol>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Order Processing
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Orders are processed within 24 hours on business days. You will
            receive a confirmation email once your order is confirmed and
            another notification when it ships.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Shipping Methods
          </h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>
              <strong>Standard Delivery:</strong> 2-3 business days
            </li>
            <li>
              <strong>Express Delivery:</strong> Same day or next day (Nairobi
              only)
            </li>
            <li>
              <strong>Pickup:</strong> Available at our Jamia Shopping Mall
              location
            </li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Order Tracking
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Track your order status in real-time through your account dashboard
            or using the tracking number sent to your email.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Order Modifications
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            To modify or cancel an order, contact us immediately at
            khalidelectronics@gmail.com or (+254) 708807474. Once shipped,
            orders cannot be modified.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">Bulk Orders</h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            For bulk orders or corporate purchases, please contact our sales
            team for special pricing and delivery arrangements.
          </p>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Need Help?</strong> Contact us at
              khalidelectronics@gmail.com or (+254) 708807474
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
