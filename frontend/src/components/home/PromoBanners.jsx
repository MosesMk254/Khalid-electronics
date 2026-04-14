import { Link } from "react-router-dom";

export default function PromoBanners() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-gradient-to-r from-orange-400 to-orange-500 rounded-sm overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between p-8 md:p-12">
          <div className="text-white mb-6 md:mb-0">
            <p className="text-sm font-bold uppercase tracking-wider mb-2">
              10% OFF WHEN PAYING BY
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">DEBIT CARD</h2>
            <p className="text-white/90 mb-6">
              Save on your purchase with debit card payments
            </p>
            <Link
              to="/shop"
              className="inline-block bg-white text-orange-500 font-bold text-sm uppercase px-8 py-3 rounded-sm hover:bg-gray-100 transition-colors"
            >
              Shop Now →
            </Link>
          </div>
          <div className="flex gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
              </svg>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
