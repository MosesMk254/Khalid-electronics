import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Privacy() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Privacy Policy | Khalid Electronics"
        description="Read Khalid Electronics' privacy policy. Learn how we collect, use, and protect your personal information when you shop for electronics with us."
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Privacy Policy
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Privacy Policy</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-700 mb-6 leading-relaxed">
            At Khalid Electronics, we are committed to protecting your privacy.
            This Privacy Policy explains how we collect, use, and safeguard your
            personal information.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Information We Collect
          </h2>
          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Personal Information
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Name and contact information</li>
            <li>Email address and phone number</li>
            <li>Shipping and billing addresses</li>
            <li>
              Payment information (processed securely through payment gateways)
            </li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Automatically Collected Information
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>IP address and browser type</li>
            <li>Device information</li>
            <li>Pages visited and time spent on site</li>
            <li>Cookies and similar technologies</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            How We Use Your Information
          </h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Process and fulfill your orders</li>
            <li>Communicate with you about your orders</li>
            <li>Send promotional emails (with your consent)</li>
            <li>Improve our website and services</li>
            <li>Prevent fraud and enhance security</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Information Sharing
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We do not sell, trade, or rent your personal information to third
            parties. We may share your information with:
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Service providers who assist in our operations</li>
            <li>Payment processors for transaction processing</li>
            <li>Delivery companies for order fulfillment</li>
            <li>Law enforcement when required by law</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Data Security
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We implement appropriate security measures to protect your personal
            information. However, no method of transmission over the internet is
            100% secure.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">Your Rights</h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Access your personal information</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of marketing communications</li>
            <li>Withdraw consent at any time</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-4">Cookies</h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We use cookies to enhance your browsing experience. You can disable
            cookies in your browser settings, but this may affect website
            functionality.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Changes to Privacy Policy
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We may update this privacy policy from time to time. We will notify
            you of any changes by posting the new policy on this page.
          </p>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Privacy Questions?</strong> Contact us at
              khalidelectronics@gmail.com or (+254) 708807474
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
