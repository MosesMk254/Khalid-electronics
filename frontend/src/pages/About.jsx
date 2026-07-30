import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";

export default function About() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Khalid Electronics",
    url: "https://khalidelectronics.co.ke/about",
    mainEntity: {
      "@type": "Organization",
      name: "Khalid Electronics",
      url: "https://khalidelectronics.co.ke",
      foundingDate: "2020",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Nairobi",
        addressCountry: "KE",
      },
    },
  };

  return (
    <>
      <SEO
        title="About Us | Khalid Electronics | Your Trusted Store"
        description="Learn about Khalid Electronics - Nairobi's trusted electronics store. We offer smartphones, laptops & tablets at the best prices with warranty & fast delivery."
        url="https://khalidelectronics.co.ke/about"
        jsonLdSchema={aboutSchema}
      />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
            About Us
          </h1>
          <div className="text-xs text-gray-500 font-medium tracking-wider uppercase flex items-center">
            <Link to="/" className="hover:text-accent-500 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900">About Us</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Welcome to Khalid Electronics
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Welcome to Khalid Electronics, your trusted source for quality,
              affordable smartphones in Nairobi. We specialize in genuine,
              pre-owned Apple iPhones sourced directly from the UK and USA,
              offering you premium devices at prices you can actually afford.
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              Our mission is to make top-quality smartphones accessible to
              everyone by combining highly competitive pricing with personalized
              customer service. Whether you are looking to purchase a reliable
              ex-UK/USA iPhone or take advantage of our trade-in services to
              swap your current phone, we are here to help you get the device
              you want.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We understand that buying a smartphone is an important decision.
              That's why our physical location at Jamia Mall, Nairobi, allows
              you to inspect and test devices in person before purchase—ensuring
              you always leave with a phone you're completely happy with.
            </p>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=800&q=80"
              alt="Electronics Store"
              className="w-full h-[400px] object-cover rounded-sm shadow-lg"
            />
          </div>
        </div>

        <div className="mb-20">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">
            Why Choose Khalid Electronics?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Quality Devices
              </h3>
              <p className="text-sm text-gray-600">
                Genuine Ex-UK & Ex-USA iPhones carefully selected for quality
                and performance.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Affordable Pricing
              </h3>
              <p className="text-sm text-gray-600">
                Enjoy premium devices without the premium price tag, plus
                entirely transparent pricing.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Trade-In Services
              </h3>
              <p className="text-sm text-gray-600">
                Swap your current phone and simply top up the difference to get
                the device you want.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Expert Support
              </h3>
              <p className="text-sm text-gray-600">
                Direct, one-on-one assistance in-store or via WhatsApp/Call at
                0708 807 474.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-sm p-12 mb-20">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">
            Our Core Values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Customer First
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                We believe in personalized customer service. You are welcome to
                visit us at Jamia Mall to inspect and test your device before
                making a purchase, ensuring complete satisfaction.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Integrity
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Trust is at the core of our business. We guarantee transparent
                pricing with absolutely no hidden charges, so you know exactly
                what you are paying for.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Accessibility
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Premium technology shouldn't be out of reach. We strive to make
                top-tier Apple devices accessible to everyone through affordable
                prices and flexible trade-in options.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-20">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Popular Categories
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/shop?category=brand-new-iphones" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">iPhones</span>
            </Link>
            <Link to="/shop?category=samsung-smartphones" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Samsung</span>
            </Link>
            <Link to="/shop?category=macbooks" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">MacBooks</span>
            </Link>
            <Link to="/shop?category=laptops" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Laptops</span>
            </Link>
            <Link to="/shop?category=airpods-and-apple-accessories" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">AirPods</span>
            </Link>
            <Link to="/shop?category=apple-watches" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Watches</span>
            </Link>
            <Link to="/shop?category=samsung-tablets" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Tablets</span>
            </Link>
            <Link to="/shop?category=audio" className="text-center p-4 border border-gray-200 hover:border-accent-500 transition-colors">
              <span className="text-sm font-medium text-gray-900">Audio</span>
            </Link>
          </div>
        </div>

        <div className="bg-primary-900 text-white rounded-sm p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Shop with Us?</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Explore our wide range of quality pre-owned iPhones and find the
            perfect device for your needs today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/shop"
              className="inline-block bg-accent-500 text-white font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-accent-600 transition-colors"
            >
              Browse Products
            </Link>
            <Link
              to="/contact"
              className="inline-block border-2 border-white text-white font-bold text-sm uppercase tracking-widest px-8 py-4 hover:bg-white hover:text-gray-900 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
