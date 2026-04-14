import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/common/SEO";
import CheckoutSummary from "../components/cart/CheckoutSummary";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api, { API_BASE_URL } from "../services/api";

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    country: "Kenya",
    orderNotes: "",
  });

  useEffect(() => {
    const fetchAddresses = async () => {
      if (isAuthenticated && user) {
        try {
          const response = await api.get("/addresses");
          setAddresses(response.data);

          const defaultAddress = response.data.find((addr) => addr.is_default);
          if (defaultAddress) {
            populateFormWithAddress(defaultAddress);
            setSelectedAddressId(defaultAddress.id);
          } else {
            const nameParts = (user.name || "").split(" ");
            setFormData((prev) => ({
              ...prev,
              firstName: nameParts[0] || "",
              lastName: nameParts.slice(1).join(" ") || "",
              email: user.email || "",
              phone: user.phone || "",
            }));
          }
        } catch (error) {
          const nameParts = (user.name || "").split(" ");
          setFormData((prev) => ({
            ...prev,
            firstName: nameParts[0] || "",
            lastName: nameParts.slice(1).join(" ") || "",
            email: user.email || "",
            phone: user.phone || "",
          }));
        }
      }
    };

    fetchAddresses();
  }, [isAuthenticated, user]);

  const populateFormWithAddress = (address) => {
    const nameParts = address.full_name.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    setFormData({
      firstName,
      lastName,
      email: user?.email || "",
      phone: address.phone,
      address: address.address_line1,
      apartment: address.address_line2 || "",
      city: address.city,
      country: address.country,
      orderNotes: "",
    });
  };

  const handleAddressSelect = (e) => {
    const addressId = parseInt(e.target.value);
    setSelectedAddressId(addressId);

    if (addressId) {
      const selectedAddress = addresses.find((addr) => addr.id === addressId);
      if (selectedAddress) {
        populateFormWithAddress(selectedAddress);
      }
    } else {
      const nameParts = (user?.name || "").split(" ");
      setFormData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: user?.email || "",
        phone: user?.phone || "",
        address: "",
        apartment: "",
        city: "",
        country: "Kenya",
        orderNotes: "",
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.firstName.trim()) errors.firstName = "First name is required";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required";
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email format";
    }
    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^\+?[0-9]{9,15}$/.test(formData.phone.replace(/\s/g, ""))) {
      errors.phone = "Invalid phone number";
    }
    if (!formData.address.trim()) errors.address = "Address is required";
    if (!formData.city.trim()) errors.city = "City is required";
    if (!formData.country.trim()) errors.country = "Country is required";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (checkoutMethod) => {
    if (!validateForm()) {
      setError("Please fill in all required fields correctly");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fullAddress = formData.apartment
        ? `${formData.address}, ${formData.apartment}`
        : formData.address;

      const orderData = {
        customer_name: `${formData.firstName} ${formData.lastName}`,
        customer_email: formData.email,
        customer_contact: formData.phone,
        customer_address: fullAddress,
        customer_city: formData.city,
        customer_country: formData.country,
        total_amount: cartTotal + 500,
        checkout_method: checkoutMethod,
        items: cartItems.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant?.id || null,
          quantity: item.quantity,
        })),
      };

      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to place order");
      }

      clearCart();

      setSuccess(true);
      setOrderDetails({
        trackingId: data.tracking_id,
        whatsappUrl: data.whatsapp_url,
        checkoutMethod: checkoutMethod,
      });
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (checkoutMethod === "WhatsApp" && data.whatsapp_url) {
        setTimeout(() => {
          window.location.href = data.whatsapp_url;
        }, 2000);
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (cartItems.length === 0 && !success) {
    return (
      <div className="bg-white min-h-screen pt-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Checkout is unavailable.
        </h2>
        <p className="text-gray-500 mb-8">Your cart is empty.</p>
        <Link
          to="/shop"
          className="bg-gray-900 text-white font-bold px-8 py-4 uppercase text-xs hover:bg-accent-500"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-20">
      <SEO title="Checkout | Khalid Electronics" />

      <div className="bg-[#f4f5f8] py-8 border-b border-gray-200 mb-10 text-center">
        <h1 className="text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
          Checkout
        </h1>
        <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">
          Home <span className="mx-2">›</span> Checkout
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 space-y-4">
          <div className="bg-gray-50 border-t-2 border-gray-900 p-4 text-sm text-gray-600">
            Returning customer?{" "}
            <Link
              to="/login"
              className="text-gray-900 font-bold hover:text-accent-500"
            >
              Click here to login
            </Link>
          </div>
          <div className="bg-gray-50 border-t-2 border-gray-900 p-4 text-sm text-gray-600">
            Have a coupon?{" "}
            <button className="text-gray-900 font-bold hover:text-accent-500">
              Click here to enter your code
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
            <p className="font-semibold">Error:</p>
            <p>{error}</p>
          </div>
        )}

        {success && orderDetails && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded">
            <div className="flex items-start">
              <svg
                className="w-6 h-6 mr-3 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1">
                <p className="font-bold text-lg mb-2">
                  Your order has been placed successfully!
                </p>
                <p className="mb-3">
                  Order Tracking ID:{" "}
                  <span className="font-mono font-bold">
                    {orderDetails.trackingId}
                  </span>
                </p>
                {orderDetails.checkoutMethod === "WhatsApp" ? (
                  <p className="text-sm mb-4">
                    You will be redirected to WhatsApp to confirm your order
                    details. Please complete the confirmation to finalize your
                    purchase.
                  </p>
                ) : (
                  <p className="text-sm mb-4">
                    You can track your order status using the tracking ID above.
                    We will contact you shortly to confirm your order details.
                  </p>
                )}

                <div className="mt-4 flex gap-3">
                  <Link
                    to={`/track-order?tracking_id=${orderDetails.trackingId}`}
                    className="text-sm text-green-700 hover:text-green-900 font-semibold underline"
                  >
                    Track Order
                  </Link>
                  <Link
                    to="/shop"
                    className="text-sm text-green-700 hover:text-green-900 font-semibold underline"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {!isAuthenticated ? (
          <div className="max-w-2xl mx-auto text-center py-16">
            <div className="bg-white border-2 border-gray-200 rounded-lg p-12 shadow-sm">
              <div className="text-6xl mb-6">🔒</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Login Required
              </h2>
              <p className="text-gray-600 mb-8">
                Please log in to your account to proceed with checkout. If you
                don't have an account, you can create one in seconds!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/login"
                  state={{ from: "/checkout" }}
                  className="inline-block bg-accent-500 text-white font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-gray-900 transition-colors rounded"
                >
                  Login to Continue
                </Link>
                <Link
                  to="/register"
                  state={{ from: "/checkout" }}
                  className="inline-block bg-gray-100 text-gray-900 font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-gray-200 transition-colors rounded border-2 border-gray-300"
                >
                  Create Account
                </Link>
              </div>
              <p className="text-xs text-gray-500 mt-6">
                Your cart items are saved and will be here when you return
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-10">
            <div className="lg:w-7/12">
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-6 border-b border-gray-200 pb-4">
                Billing Details
              </h3>

              {addresses.length > 0 && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Use Saved Address
                  </label>
                  <select
                    value={selectedAddressId || ""}
                    onChange={handleAddressSelect}
                    className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                  >
                    <option value="">Enter address manually</option>
                    {addresses.map((address) => (
                      <option key={address.id} value={address.id}>
                        {address.full_name} - {address.address_line1},{" "}
                        {address.city}
                        {address.is_default ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-600 mt-2">
                    Select a saved address or enter manually below. You can
                    manage addresses in your{" "}
                    <Link
                      to="/account"
                      className="text-blue-600 hover:underline"
                    >
                      account dashboard
                    </Link>
                    .
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    First name <span className="text-[#e52e2e]">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`w-full border p-3 text-sm focus:outline-none focus:border-gray-900 ${
                      validationErrors.firstName
                        ? "border-red-500"
                        : "border-gray-200"
                    }`}
                    required
                  />
                  {validationErrors.firstName && (
                    <p className="text-red-500 text-xs mt-1">
                      {validationErrors.firstName}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Last name <span className="text-[#e52e2e]">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`w-full border p-3 text-sm focus:outline-none focus:border-gray-900 ${
                      validationErrors.lastName
                        ? "border-red-500"
                        : "border-gray-200"
                    }`}
                    required
                  />
                  {validationErrors.lastName && (
                    <p className="text-red-500 text-xs mt-1">
                      {validationErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Company name (optional)
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Country / Region <span className="text-[#e52e2e]">*</span>
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 text-gray-600"
                >
                  <option>Kenya</option>
                  <option>Uganda</option>
                  <option>Tanzania</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Street address <span className="text-[#e52e2e]">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="House number and street name"
                  className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 mb-3"
                  required
                />
                <input
                  type="text"
                  name="apartment"
                  value={formData.apartment}
                  onChange={handleInputChange}
                  placeholder="Apartment, suite, unit, etc. (optional)"
                  className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Town / City <span className="text-[#e52e2e]">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Phone <span className="text-[#e52e2e]">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+254712345678"
                    className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Email address <span className="text-[#e52e2e]">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                    required
                  />
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-6 mt-12 border-b border-gray-200 pb-4">
                Additional Information
              </h3>
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Order notes (optional)
                </label>
                <textarea
                  rows="4"
                  name="orderNotes"
                  value={formData.orderNotes}
                  onChange={handleInputChange}
                  placeholder="Notes about your order, e.g. special notes for delivery."
                  className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900"
                ></textarea>
              </div>
            </div>

            <div className="lg:w-5/12">
              <CheckoutSummary
                onPlaceOrder={handlePlaceOrder}
                loading={loading}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
