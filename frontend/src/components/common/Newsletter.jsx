import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("success");
    setEmail("");
    setTimeout(() => setStatus(""), 3000);
  };

  return (
    <div className="bg-primary-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-bold mb-2">
              Subscribe to Our Newsletter
            </h3>
            <p className="text-gray-300 text-sm">
              Get the latest updates on new products and upcoming sales
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full md:w-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="px-4 py-3 text-gray-900 rounded-sm focus:outline-none focus:ring-2 focus:ring-accent-500 w-full sm:w-80"
              />
              <button
                type="submit"
                className="bg-accent-500 text-white font-bold text-sm uppercase tracking-widest px-8 py-3 rounded-sm hover:bg-accent-600 transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </div>
            {status === "success" && (
              <p className="text-green-400 text-sm mt-2">
                ✓ Successfully subscribed!
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
