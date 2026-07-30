import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Careers() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Careers & Jobs | Khalid Electronics"
        description="Join our team at Khalid Electronics Kenya. Explore career opportunities in electronics retail."
        url="https://khalidelectronics.co.ke/careers"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Careers
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Careers</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Join Our Team
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            At Khalid Electronics, we're always looking for talented individuals
            who are passionate about technology and customer service. Join us in
            our mission to provide the best electronics and customer experience
            in Kenya.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Why Work With Us?
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Competitive salary and benefits</li>
            <li>Professional development opportunities</li>
            <li>Friendly and supportive work environment</li>
            <li>Employee discounts on products</li>
            <li>Career growth opportunities</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Current Openings
          </h3>
          <div className="space-y-4 mb-8">
            <div className="border border-gray-200 rounded-sm p-4">
              <h4 className="font-bold text-gray-900 mb-2">Sales Associate</h4>
              <p className="text-sm text-gray-600 mb-2">Full-time • Nairobi</p>
              <p className="text-sm text-gray-700">
                We're looking for enthusiastic sales associates to join our
                retail team. Experience in electronics sales is a plus.
              </p>
            </div>

            <div className="border border-gray-200 rounded-sm p-4">
              <h4 className="font-bold text-gray-900 mb-2">
                Technical Support Specialist
              </h4>
              <p className="text-sm text-gray-600 mb-2">Full-time • Nairobi</p>
              <p className="text-sm text-gray-700">
                Provide technical support to customers. Strong knowledge of
                electronics and troubleshooting skills required.
              </p>
            </div>

            <div className="border border-gray-200 rounded-sm p-4">
              <h4 className="font-bold text-gray-900 mb-2">Delivery Driver</h4>
              <p className="text-sm text-gray-600 mb-2">Full-time • Nairobi</p>
              <p className="text-sm text-gray-700">
                Deliver products to customers across Nairobi. Valid driving
                license and clean driving record required.
              </p>
            </div>
          </div>

          <h3 className="text-lg font-bold text-gray-900 mb-3">How to Apply</h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            To apply for any position, please send your CV and cover letter to
            <strong> careers@khalidelectronics.com</strong> with the position
            title in the subject line.
          </p>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Don't see a position that fits?</strong> Send us your CV
              anyway! We're always interested in meeting talented individuals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
