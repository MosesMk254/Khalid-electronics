import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Terms() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Terms of Use | Khalid Electronics"
        description="Read Khalid Electronics' terms of use and conditions. Understand your rights and responsibilities when shopping for electronics on our platform."
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Terms of Use
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Terms of Use</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-700 mb-6 leading-relaxed">
            Welcome to Khalid Electronics. By accessing and using our website,
            you agree to comply with and be bound by the following terms and
            conditions.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            1. Acceptance of Terms
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            By using this website, you accept these terms in full. If you
            disagree with any part of these terms, you must not use our website.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            2. Use of Website
          </h2>
          <p className="text-gray-700 mb-4 leading-relaxed">
            You agree to use this website only for lawful purposes and in a way
            that does not infringe the rights of others.
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>
              You must not use the website in any way that causes damage to the
              website
            </li>
            <li>
              You must not use the website in any way that is unlawful or
              fraudulent
            </li>
            <li>
              You must not use the website to transmit any harmful or malicious
              code
            </li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            3. Product Information
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We strive to provide accurate product information. However, we do
            not warrant that product descriptions or other content is accurate,
            complete, reliable, current, or error-free.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">4. Pricing</h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            All prices are subject to change without notice. We reserve the
            right to modify or discontinue products without prior notice.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            5. Orders and Payment
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We reserve the right to refuse or cancel any order. Payment must be
            received before order processing.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            6. Intellectual Property
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            All content on this website, including text, graphics, logos, and
            images, is the property of Khalid Electronics and protected by
            copyright laws.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            7. Limitation of Liability
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Khalid Electronics shall not be liable for any indirect, incidental,
            or consequential damages arising from the use of our website or
            products.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            8. Changes to Terms
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We reserve the right to modify these terms at any time. Continued
            use of the website constitutes acceptance of modified terms.
          </p>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Questions about our terms?</strong> Contact us at
              khalidelectronics@gmail.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
