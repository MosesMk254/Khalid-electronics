import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Delivery() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Delivery Terms & Shipping Policy | Khalid Electronics"
        description="Learn about our delivery terms and shipping policy at Khalid Electronics Kenya. Fast delivery across Nairobi."
        url="https://khalidelectronics.co.ke/delivery"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Delivery Terms
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Delivery Terms</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Delivery Information
          </h2>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Delivery Areas
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We deliver to all areas within Nairobi and major towns across Kenya.
            For remote areas, please contact us to confirm delivery
            availability.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Delivery Times
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>
              <strong>Within Nairobi CBD:</strong> Same day delivery (orders
              placed before 2 PM)
            </li>
            <li>
              <strong>Nairobi Suburbs:</strong> 1-2 business days
            </li>
            <li>
              <strong>Major Towns:</strong> 2-3 business days
            </li>
            <li>
              <strong>Remote Areas:</strong> 3-5 business days
            </li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Delivery Charges
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Within Nairobi CBD: KES 200</li>
            <li>Nairobi Suburbs: KES 300</li>
            <li>Outside Nairobi: KES 500 - 1,000 (depending on location)</li>
            <li>Free delivery on orders above KES 50,000</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Order Tracking
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Once your order is shipped, you will receive a tracking number via
            SMS and email. You can track your order status in your account
            dashboard.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Delivery Requirements
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Someone must be available to receive the delivery</li>
            <li>Valid ID may be required for verification</li>
            <li>Inspect items before signing delivery receipt</li>
            <li>Report any damage or missing items immediately</li>
          </ul>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Delivery Questions?</strong> Contact us at
              khalidelectronics@gmail.com or (+254) 708807474
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
