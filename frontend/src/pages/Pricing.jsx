import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Pricing() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Payment & Pricing Policy | Khalid Electronics"
        description="Learn about our pricing policy and payment options at Khalid Electronics Kenya. Transparent pricing on all electronics."
        url="https://khalidelectronics.co.ke/pricing"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Payment & Pricing
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Payment & Pricing</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Our Pricing Policy
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            At Khalid Electronics, we are committed to offering competitive
            prices on all our products.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Price Guarantee
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            All prices displayed on our website include VAT. We strive to keep
            our prices accurate and up-to-date. However, prices are subject to
            change without prior notice.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Discounts & Promotions
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Seasonal sales and special offers</li>
            <li>Bulk purchase discounts available</li>
            <li>Newsletter subscribers get exclusive deals</li>
            <li>Loyalty rewards for repeat customers</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">Currency</h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            All prices are displayed in Kenyan Shillings (KES). We also accept
            payments in USD for international customers.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">Price Match</h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Found a lower price elsewhere? Contact us and we'll do our best to
            match it. Terms and conditions apply.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Installment Plans
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We offer flexible payment plans for purchases above KES 20,000.
            Contact our sales team for more information.
          </p>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Pricing Questions?</strong> Contact us at
              khalidelectronics@gmail.com or (+254) 708807474
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
