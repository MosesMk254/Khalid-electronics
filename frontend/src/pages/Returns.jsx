import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Returns() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Returns & Exchanges Policy | Khalid Electronics"
        description="Learn about our returns and exchanges policy at Khalid Electronics Kenya. Easy returns on electronics."
        url="https://khalidelectronics.co.ke/returns"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Returns & Exchanges
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Returns & Exchanges</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Our Return Policy
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            At Khalid Electronics, we want you to be completely satisfied with
            your purchase. If you're not happy with your product, we're here to
            help.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Return Period
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            You have <strong>7 days</strong> from the date of delivery to return
            an item. To be eligible for a return, your item must be unused and
            in the same condition that you received it. It must also be in the
            original packaging.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Return Process
          </h3>
          <ol className="list-decimal list-inside text-gray-700 mb-6 space-y-2">
            <li>
              Contact our customer service team at khalidelectronics@gmail.com
            </li>
            <li>Provide your order number and reason for return</li>
            <li>Wait for return authorization and instructions</li>
            <li>Pack the item securely in its original packaging</li>
            <li>Ship the item to our returns address</li>
          </ol>

          <h3 className="text-lg font-bold text-gray-900 mb-3">Refunds</h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Once we receive your item, we will inspect it and notify you of the
            approval or rejection of your refund. If approved, your refund will
            be processed, and a credit will automatically be applied to your
            original method of payment within 7-10 business days.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">Exchanges</h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We only replace items if they are defective or damaged. If you need
            to exchange it for the same item, contact us at
            khalidelectronics@gmail.com or call (+254) 708807474.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Non-Returnable Items
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Software products with broken seals</li>
            <li>Items marked as "Final Sale"</li>
            <li>Damaged or missing items from the original packaging</li>
            <li>Items returned after 7 days</li>
          </ul>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Need Help?</strong> Contact our customer service team at
              khalidelectronics@gmail.com or call (+254) 708807474 during
              business hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
