import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/newsletter/subscribe", { email });
      setMessage(response.data.message);
      setEmail("");
      setTimeout(() => setMessage(""), 5000);
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Failed to subscribe. Please try again.",
      );
      setTimeout(() => setMessage(""), 5000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer
      className="bg-primary-900 text-gray-300 text-sm font-sans pt-12 pb-6 border-t border-white/10"
      role="contentinfo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide text-xs uppercase">
              Contact Info.
            </h4>
            <ul className="space-y-4 text-gray-300 text-xs leading-relaxed">
              <li className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-accent-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"
                  />
                </svg>
                <span>(+254) 708807474</span>
              </li>
              <li className="flex items-center gap-3">
                <svg
                  className="w-5 h-5 text-accent-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
                  />
                </svg>
                <span>Khalidelectronics2020@gmail.com</span>
              </li>
              <li className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-accent-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                  />
                </svg>
                <span>
                  Jamia Shopping Mall, <br /> Nairobi, Kenya
                </span>
              </li>
              <li className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-accent-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
                <span>
                  Monday-Saturday 7:00am - 7:00pm
                  <br />
                  Sunday : Closed
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide text-xs uppercase">
              Policies
            </h4>
            <ul className="space-y-3 text-gray-300 text-xs">
              <li>
                <Link
                  to="/returns"
                  className="hover:text-accent-500 transition-colors"
                >
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link
                  to="/payment-terms"
                  className="hover:text-accent-500 transition-colors"
                >
                  Payment Terms
                </Link>
              </li>
              <li>
                <Link
                  to="/delivery"
                  className="hover:text-accent-500 transition-colors"
                >
                  Delivery Terms
                </Link>
              </li>
              <li>
                <Link
                  to="/pricing"
                  className="hover:text-accent-500 transition-colors"
                >
                  Payment & Pricing
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-accent-500 transition-colors"
                >
                  Terms Of Use
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-accent-500 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide text-xs uppercase">
              Informations
            </h4>
            <ul className="space-y-3 text-gray-300 text-xs">
              <li>
                <Link
                  to="/about"
                  className="hover:text-accent-500 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/careers"
                  className="hover:text-accent-500 transition-colors"
                >
                  Careers
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping"
                  className="hover:text-accent-500 transition-colors"
                >
                  Orders & Shipping
                </Link>
              </li>
              <li>
                <Link
                  to="/office"
                  className="hover:text-accent-500 transition-colors"
                >
                  Office Supplies
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-accent-500 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/service"
                  className="hover:text-accent-500 transition-colors"
                >
                  Customer Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide text-xs uppercase">
              Stay Informed By Newsletter
            </h4>
            <p className="text-gray-300 text-xs mb-4 leading-relaxed">
              *Subscribe to our newsletter to receive early discount offers,
              updates and new products info.
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              className="relative flex items-center w-full mb-4"
              aria-label="Newsletter subscription"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email Address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
                disabled={loading}
                className="w-full bg-white text-gray-900 px-4 py-3 rounded-sm text-xs focus:outline-none disabled:opacity-50"
                aria-label="Enter your email address"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-0 top-0 bottom-0 px-4 text-gray-900 hover:text-accent-500 disabled:opacity-50"
                aria-label="Subscribe to newsletter"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                  />
                </svg>
              </button>
            </form>
            {message && (
              <p
                className={`text-xs mb-4 ${message.includes("Thank you") || message.includes("Welcome") ? "text-green-400" : "text-red-400"}`}
                role="status"
                aria-live="polite"
              >
                {message}
              </p>
            )}

            <div className="flex gap-2">
              <a
                href="https://www.facebook.com/people/Khalid-Electronics/61577281355677/?mibextid=wwXIfr&rdid=bQQl0KZFpyCRGwb0&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1DCPfnHndq%2F%3Fmibextid%3DwwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Facebook page"
                className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center hover:bg-white hover:text-[#1877F2] transition-all duration-200 border border-transparent hover:border-[#1877F2] group"
              >
                <svg
                  className="w-4 h-4 fill-current text-white group-hover:text-[#1877F2]"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              <a
                href="https://www.instagram.com/khalidelectronics_?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Instagram page"
                className="w-8 h-8 rounded-full bg-[#E4405F] flex items-center justify-center hover:bg-white hover:text-[#E4405F] transition-all duration-200 border border-transparent hover:border-[#E4405F] group"
              >
                <svg
                  className="w-4 h-4 fill-current text-white group-hover:text-[#E4405F]"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.981 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.058-1.28.072-1.689.072-4.948 0-3.259-.014-3.668-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>

              <a
                href="https://wa.me/254708807474"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center hover:bg-white hover:text-[#25D366] transition-all duration-200 border border-transparent hover:border-[#25D366] group"
              >
                <svg
                  className="w-4 h-4 fill-current text-white group-hover:text-[#25D366]"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </a>

              <a
                href="https://www.tiktok.com/@khalidelectronics_?_r=1&_t=ZS-94ZqLLgCHzU"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-black flex items-center justify-center hover:bg-white hover:text-black transition-all duration-200 border border-transparent hover:border-black group"
              >
                <svg
                  className="w-4 h-4 fill-current text-white group-hover:text-black"
                  viewBox="0 0 24 24"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-300">
          <p>
            &copy; <span className="text-accent-500">Khalid Electronics</span> -
            All Rights Reserved
          </p>
        </div>
      </div>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-6 bg-primary-800 text-white p-3 rounded shadow-lg hover:bg-accent-500 transition-colors z-50"
        aria-label="Scroll to top"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 15.75l7.5-7.5 7.5 7.5"
          />
        </svg>
      </button>
    </footer>
  );
}
