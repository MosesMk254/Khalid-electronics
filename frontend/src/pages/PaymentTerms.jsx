import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function PaymentTerms() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Payment Terms & Conditions | Khalid Electronics"
        description="Learn about our payment terms and conditions at Khalid Electronics Kenya. Secure payment options available."
        url="https://khalidelectronics.co.ke/payment-terms"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Payment Terms
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Payment Terms</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Accepted Payment Methods
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We accept various payment methods to make your shopping experience
            convenient and secure.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Credit & Debit Cards
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Visa</li>
            <li>Mastercard</li>
            <li>American Express</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">Mobile Money</h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>M-Pesa</li>
            <li>Airtel Money</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Other Methods
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>PayPal</li>
            <li>Bank Transfer</li>
            <li>Cash on Delivery (within Nairobi)</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Payment Security
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            All transactions are encrypted and secure. We do not store your
            credit card information on our servers. Your payment details are
            processed through secure payment gateways.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Payment Processing Time
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Most payments are processed instantly. Bank transfers may take 1-2
            business days to reflect. Your order will be confirmed once payment
            is verified.
          </p>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Questions?</strong> Contact us at
              khalidelectronics@gmail.com or (+254) 708807474
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
