import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function NotFound() {
  return (
    <>
      <SEO
        title="404 - Page Not Found | Khalid Electronics"
        description="The page you're looking for doesn't exist. Browse our electronics store for smartphones, laptops and more."
        noIndex={true}
      />

      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-2xl">
          <div className="mb-8">
            <h1 className="text-9xl font-bold text-gray-200">404</h1>
            <div className="text-6xl mb-4">😕</div>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 uppercase tracking-wider mb-4">
            Page Not Found
          </h2>

          <p className="text-gray-600 mb-8 leading-relaxed">
            Oops! The page you're looking for doesn't exist. It might have been
            moved or deleted. Don't worry, you can find plenty of other things
            on our homepage.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="bg-[#e52e2e] text-white font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-gray-900 transition-colors inline-block"
            >
              Go to Homepage
            </Link>
            <Link
              to="/shop"
              className="border-2 border-gray-900 text-gray-900 font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-gray-900 hover:text-white transition-colors inline-block"
            >
              Browse Products
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-4">Need help? Contact us:</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
              <a
                href="tel:+254708807474"
                className="text-gray-900 hover:text-accent-500 transition-colors"
              >
                📞 +254 708807474
              </a>
              <a
                href="mailto:khalidelectronics@gmail.com"
                className="text-gray-900 hover:text-accent-500 transition-colors"
              >
                ✉️ khalidelectronics@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
