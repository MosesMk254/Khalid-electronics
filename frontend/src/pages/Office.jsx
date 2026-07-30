import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function Office() {
  return (
    <div className="bg-white min-h-screen">
      <SEO
        title="Office Supplies & Equipment | Khalid Electronics"
        description="Shop office supplies and equipment at Khalid Electronics Kenya. Quality products for your office needs."
        url="https://khalidelectronics.co.ke/office"
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            Office Supplies
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">Office Supplies</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-sm max-w-none">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Complete Office Solutions
          </h2>
          <p className="text-gray-700 mb-6 leading-relaxed">
            Khalid Electronics offers a comprehensive range of office supplies
            and equipment to meet all your business needs. From computers to
            printers, we have everything to set up your office.
          </p>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Office Equipment
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Desktop computers and workstations</li>
            <li>Laptops and tablets</li>
            <li>Printers, scanners, and copiers</li>
            <li>Monitors and displays</li>
            <li>Networking equipment</li>
            <li>UPS and power backup systems</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Office Accessories
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Keyboards and mice</li>
            <li>Webcams and headsets</li>
            <li>Cable management solutions</li>
            <li>Desk organizers</li>
            <li>Printer cartridges and toners</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Corporate Solutions
          </h3>
          <p className="text-gray-700 mb-6 leading-relaxed">
            We provide tailored solutions for businesses of all sizes:
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Bulk purchasing discounts</li>
            <li>Office setup and installation services</li>
            <li>Maintenance and support contracts</li>
            <li>Flexible payment terms for corporate clients</li>
            <li>Dedicated account managers</li>
          </ul>

          <h3 className="text-lg font-bold text-gray-900 mb-3">
            Why Choose Us?
          </h3>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Competitive pricing on bulk orders</li>
            <li>Fast delivery and installation</li>
            <li>Expert consultation and support</li>
            <li>Quality products from trusted brands</li>
            <li>After-sales service and warranty support</li>
          </ul>

          <div className="bg-accent-50 border-l-4 border-accent-500 p-4 mt-8">
            <p className="text-sm text-gray-700">
              <strong>Need a Quote?</strong> Contact our corporate sales team at
              khalidelectronics@gmail.com or (+254) 708807474
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
