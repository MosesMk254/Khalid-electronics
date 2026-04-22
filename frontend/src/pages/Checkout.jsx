import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/common/SEO";
import CheckoutSummary from "../components/cart/CheckoutSummary";
import CheckoutProgress from "../components/checkout/CheckoutProgress";
import DeliveryEstimate from "../components/common/DeliveryEstimate";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import api, { API_BASE_URL } from "../services/api";
import {
  validateField,
  validateAllFields,
  formatPhoneNumber,
} from "../utils/formValidation";

export default function Checkout() {
  const {
    cartItems,
    cartTotal,
    clearCart,
    coupon,
    shippingCity,
    setShippingCity,
    customCityName,
    setCustomCityName,
  } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [checkoutAsGuest, setCheckoutAsGuest] = useState(false);
  const [createAccount, setCreateAccount] = useState(false);
  const [password, setPassword] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    apartment: "",
    city: "Nairobi",
    country: "Kenya",
    orderNotes: "",
  });

  const shippingRates = {
    nairobi: 300,
    mombasa: 500,
    kisumu: 500,
    nakuru: 500,
    eldoret: 500,
    other: 500,
  };

  const subtotal = cartTotal - (coupon?.discount || 0);
  const shippingCost = shippingRates[shippingCity];
  const totalAmount = subtotal + shippingCost;

  useEffect(() => {
    const fetchAddresses = async () => {
      if (isAuthenticated && user && !checkoutAsGuest) {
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
  }, [isAuthenticated, user, checkoutAsGuest]);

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
        city: "Nairobi",
        country: "Kenya",
        orderNotes: "",
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    if (name === "phone") {
      processedValue = formatPhoneNumber(value);
    }

    setFormData((prev) => ({ ...prev, [name]: processedValue }));

    const error = validateField(name, processedValue, formData);
    setValidationErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleStepChange = (step) => {
    if (step > currentStep) {
      if (currentStep === 1) {
        const errors = validateAllFields(formData);
        if (Object.keys(errors).length > 0) {
          setValidationErrors(errors);
          setError("Please fill in all required fields correctly");
          return;
        }
      }
    }
    setCurrentStep(step);
    setError(null);
  };

  const handlePlaceOrder = async () => {
    const errors = validateAllFields(formData);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError("Please fill in all required fields correctly");
      setCurrentStep(1);
      window.scrollTo({ top: 0, behavior: "smooth" });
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
        total_amount: totalAmount,
        shipping_cost: shippingCost,
        shipping_method: shippingCity === "nairobi" ? "Same day" : "1-2 days",
        checkout_method: "Online Order",
        coupon_code: coupon?.code || null,
        discount_amount: coupon?.discount || 0,
        items: cartItems.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant?.id || null,
          quantity: item.quantity,
        })),
      };

      if (checkoutAsGuest && createAccount && password) {
        orderData.create_account = true;
        orderData.password = password;
      }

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
        checkoutMethod: "Online Order",
      });
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (cartItems.length === 0 && !success) {
    return (
      <div className="bg-white min-h-screen pt-20 text-center px-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Checkout is unavailable.
        </h2>
        <p className="text-gray-500 mb-8">Your cart is empty.</p>
        <Link
          to="/shop"
          className="inline-block bg-gray-900 text-white font-bold px-8 py-4 uppercase text-xs hover:bg-accent-500"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-20">
      <SEO title="Checkout | Khalid Electronics" />

      <div className="bg-[#f4f5f8] py-6 sm:py-8 border-b border-gray-200 mb-6 sm:mb-10 text-center px-4">
        <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-gray-900 mb-2">
          Checkout
        </h1>
        <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">
          Home <span className="mx-2">›</span> Checkout
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!success && <CheckoutProgress currentStep={currentStep} />}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            <p className="font-semibold">Error:</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && orderDetails && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 sm:px-6 py-4 rounded-lg">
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
                <p className="mb-3 text-sm">
                  Order Tracking ID:{" "}
                  <span className="font-mono font-bold">
                    {orderDetails.trackingId}
                  </span>
                </p>
                <div className="bg-white border border-green-300 rounded-lg p-4 mb-4">
                  <p className="text-sm font-semibold text-green-900 mb-2">
                    📧 Order Confirmation Email Sent!
                  </p>
                  <p className="text-sm text-gray-700">
                    We've sent a confirmation email to your inbox. You will be
                    contacted soon and your order will be dispatched.
                  </p>
                </div>
                <div className="bg-white border border-green-300 rounded-lg p-4 mb-4">
                  <p className="text-sm font-semibold text-green-900 mb-2">
                    ✅ Admin Notified
                  </p>
                  <p className="text-sm text-gray-700">
                    Our team has been automatically notified via email and will
                    process your order shortly.
                  </p>
                </div>
                <p className="text-sm mb-4">
                  You can track your order status using the tracking ID above.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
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

        {!success && (
          <>
            {!isAuthenticated && !checkoutAsGuest && (
              <div className="mb-8 bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-2">
                      Already have an account?
                    </h3>
                    <p className="text-sm text-gray-600">
                      Login to use saved addresses and track orders easily
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <Link
                      to="/login"
                      state={{ from: "/checkout" }}
                      className="text-center bg-accent-500 text-white font-bold text-xs uppercase px-6 py-3 hover:bg-accent-600 transition-colors rounded"
                    >
                      Login
                    </Link>
                    <button
                      onClick={() => setCheckoutAsGuest(true)}
                      className="text-center bg-white text-gray-900 font-bold text-xs uppercase px-6 py-3 hover:bg-gray-100 transition-colors rounded border-2 border-gray-300"
                    >
                      Continue as Guest
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white border-y border-gray-200 py-6 mb-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-center gap-6 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600">✓</span>
                    <span className="font-medium text-gray-900">
                      Secure Checkout
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-purple-600">📞</span>
                    <span className="font-medium text-gray-900">
                      24/7 Support
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <span className="text-sm text-gray-600 mr-3">We Accept:</span>
                  <span className="inline-flex items-center gap-3 text-sm font-semibold">
                    <span className="text-green-600">M-PESA</span>
                    <span className="text-blue-600">PAYBILL</span>
                    <span className="text-gray-900">CARD PAYMENT</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
              <div className="lg:w-7/12">
                {currentStep >= 1 && (
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest">
                        {currentStep === 1 ? "1. " : ""}Contact Information
                      </h3>
                      {currentStep > 1 && (
                        <button
                          onClick={() => setCurrentStep(1)}
                          className="text-sm text-accent-500 hover:text-accent-600 font-medium"
                        >
                          Edit
                        </button>
                      )}
                    </div>

                    {currentStep === 1 ? (
                      <>
                        {isAuthenticated &&
                          !checkoutAsGuest &&
                          addresses.length > 0 && (
                            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                              <label className="block text-sm font-bold text-gray-900 mb-2">
                                Use Saved Address
                              </label>
                              <select
                                value={selectedAddressId || ""}
                                onChange={handleAddressSelect}
                                className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded"
                              >
                                <option value="">Enter address manually</option>
                                {addresses.map((address) => (
                                  <option key={address.id} value={address.id}>
                                    {address.full_name} -{" "}
                                    {address.address_line1}, {address.city}
                                    {address.is_default ? " (Default)" : ""}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
                          <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">
                              First name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="firstName"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              className={`w-full border ${
                                validationErrors.firstName
                                  ? "border-red-500"
                                  : "border-gray-300"
                              } p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded`}
                              placeholder="John"
                            />
                            {validationErrors.firstName && (
                              <p className="text-red-500 text-xs mt-1">
                                {validationErrors.firstName}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">
                              Last name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="lastName"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              className={`w-full border ${
                                validationErrors.lastName
                                  ? "border-red-500"
                                  : "border-gray-300"
                              } p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded`}
                              placeholder="Doe"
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
                            Email address{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className={`w-full border ${
                              validationErrors.email
                                ? "border-red-500"
                                : "border-gray-300"
                            } p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded`}
                            placeholder="john.doe@example.com"
                          />
                          {validationErrors.email && (
                            <p className="text-red-500 text-xs mt-1">
                              {validationErrors.email}
                            </p>
                          )}
                        </div>

                        <div className="mb-6">
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            Phone number <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={`w-full border ${
                              validationErrors.phone
                                ? "border-red-500"
                                : "border-gray-300"
                            } p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded`}
                            placeholder="+254 712 345 678"
                          />
                          {validationErrors.phone && (
                            <p className="text-red-500 text-xs mt-1">
                              {validationErrors.phone}
                            </p>
                          )}
                        </div>

                        <div className="mb-6">
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            Street address{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            className={`w-full border ${
                              validationErrors.address
                                ? "border-red-500"
                                : "border-gray-300"
                            } p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded mb-3`}
                            placeholder="House number and street name"
                          />
                          {validationErrors.address && (
                            <p className="text-red-500 text-xs mt-1 mb-3">
                              {validationErrors.address}
                            </p>
                          )}
                          <input
                            type="text"
                            name="apartment"
                            value={formData.apartment}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded"
                            placeholder="Apartment, suite, unit, etc. (optional)"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
                          <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">
                              City <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="city"
                              value={formData.city}
                              onChange={handleInputChange}
                              className={`w-full border ${
                                validationErrors.city
                                  ? "border-red-500"
                                  : "border-gray-300"
                              } p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded`}
                              placeholder="Nairobi"
                            />
                            {validationErrors.city && (
                              <p className="text-red-500 text-xs mt-1">
                                {validationErrors.city}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-bold text-gray-900 mb-2">
                              Country <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="country"
                              value={formData.country}
                              onChange={handleInputChange}
                              className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-accent-500 rounded"
                              placeholder="Enter country"
                            />
                          </div>
                        </div>

                        {checkoutAsGuest && (
                          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                            <label className="flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={createAccount}
                                onChange={(e) =>
                                  setCreateAccount(e.target.checked)
                                }
                                className="mr-3"
                              />
                              <span className="text-sm font-medium text-gray-900">
                                Create an account for faster checkout next time
                              </span>
                            </label>
                            {createAccount && (
                              <div className="mt-4">
                                <label className="block text-sm font-bold text-gray-900 mb-2">
                                  Password
                                </label>
                                <input
                                  type="password"
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}
                                  className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded"
                                  placeholder="Create a password"
                                />
                              </div>
                            )}
                          </div>
                        )}

                        <button
                          onClick={() => handleStepChange(2)}
                          className="w-full bg-accent-500 text-white font-bold text-sm uppercase tracking-widest py-4 hover:bg-accent-600 transition-colors rounded"
                        >
                          Next
                        </button>
                      </>
                    ) : (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                        <p className="font-medium text-gray-900">
                          {formData.firstName} {formData.lastName}
                        </p>
                        <p className="text-gray-600">{formData.email}</p>
                        <p className="text-gray-600">{formData.phone}</p>
                        <p className="text-gray-600">
                          {formData.address}
                          {formData.apartment && `, ${formData.apartment}`}
                        </p>
                        <p className="text-gray-600">
                          {formData.city}, {formData.country}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {currentStep >= 2 && (
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest">
                        {currentStep === 2 ? "2. " : ""}Shipping Method
                      </h3>
                      {currentStep > 2 && (
                        <button
                          onClick={() => setCurrentStep(2)}
                          className="text-sm text-accent-500 hover:text-accent-600 font-medium"
                        >
                          Edit
                        </button>
                      )}
                    </div>

                    {currentStep === 2 ? (
                      <>
                        <div className="mb-6">
                          <label className="block text-sm font-bold text-gray-900 mb-3">
                            Select City for Shipping
                          </label>
                          <select
                            value={shippingCity}
                            onChange={(e) => setShippingCity(e.target.value)}
                            className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded"
                          >
                            <option value="nairobi">Nairobi</option>
                            <option value="mombasa">Mombasa</option>
                            <option value="kisumu">Kisumu</option>
                            <option value="nakuru">Nakuru</option>
                            <option value="eldoret">Eldoret</option>
                            <option value="other">Other Cities</option>
                          </select>
                        </div>

                        {shippingCity === "other" && (
                          <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-900 mb-2">
                              Specify Your City
                            </label>
                            <input
                              type="text"
                              value={customCityName}
                              onChange={(e) =>
                                setCustomCityName(e.target.value)
                              }
                              placeholder="Enter your city name"
                              className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 rounded"
                            />
                          </div>
                        )}

                        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-sm font-bold text-gray-900">
                              Shipping Cost:
                            </span>
                            <span className="text-lg font-bold text-accent-500">
                              {formatPrice(shippingCost)}
                            </span>
                          </div>
                          <DeliveryEstimate
                            city={shippingCity}
                            deliveryType="standard"
                          />
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => setCurrentStep(1)}
                            className="flex-1 bg-gray-200 text-gray-900 font-bold text-sm uppercase tracking-widest py-4 hover:bg-gray-300 transition-colors rounded"
                          >
                            Back
                          </button>
                          <button
                            onClick={() => handleStepChange(3)}
                            className="flex-1 bg-accent-500 text-white font-bold text-sm uppercase tracking-widest py-4 hover:bg-accent-600 transition-colors rounded"
                          >
                            Review Order
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                        <p className="font-medium text-gray-900">
                          Shipping to{" "}
                          {shippingCity === "other" && customCityName
                            ? customCityName
                            : shippingCity.charAt(0).toUpperCase() +
                              shippingCity.slice(1)}
                        </p>
                        <p className="text-gray-600">
                          {formatPrice(shippingCost)}
                        </p>
                        <DeliveryEstimate
                          city={shippingCity}
                          deliveryType="standard"
                        />
                      </div>
                    )}
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-6">
                      3. Review Your Order
                    </h3>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                      <p className="text-sm text-yellow-800 font-medium">
                        ⚠️ Please review all details carefully before placing
                        your order
                      </p>
                    </div>

                    <div className="space-y-4 mb-6">
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <h4 className="font-bold text-gray-900 mb-2">
                          Contact & Shipping
                        </h4>
                        <p className="text-sm text-gray-600">
                          {formData.firstName} {formData.lastName}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formData.email}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formData.phone}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formData.address}
                          {formData.apartment && `, ${formData.apartment}`}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formData.city}, {formData.country}
                        </p>
                      </div>

                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <h4 className="font-bold text-gray-900 mb-2">
                          Shipping Method
                        </h4>
                        <p className="text-sm text-gray-600">
                          Shipping to{" "}
                          {shippingCity === "other" && customCityName
                            ? customCityName
                            : shippingCity.charAt(0).toUpperCase() +
                              shippingCity.slice(1)}{" "}
                          - {formatPrice(shippingCost)}
                        </p>
                        <DeliveryEstimate
                          city={shippingCity}
                          deliveryType="standard"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setCurrentStep(2)}
                        className="flex-1 bg-gray-200 text-gray-900 font-bold text-sm uppercase tracking-widest py-4 hover:bg-gray-300 transition-colors rounded"
                      >
                        Back
                      </button>
                      <button
                        onClick={handlePlaceOrder}
                        disabled={loading}
                        className="flex-1 bg-green-600 text-white font-bold text-sm uppercase tracking-widest py-4 hover:bg-green-700 transition-colors rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Processing..." : "Place Order"}
                      </button>
                    </div>

                    <p className="text-xs text-gray-500 text-center mt-4">
                      By placing your order, you agree to our terms and
                      conditions
                    </p>
                  </div>
                )}
              </div>

              <div className="lg:w-5/12">
                <div className="sticky top-24">
                  <div className="border border-gray-200 p-6 bg-gray-50 rounded-lg">
                    <h2 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-6 border-b-2 border-gray-200 pb-4">
                      Order Summary
                    </h2>

                    <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                      {cartItems.map((item) => (
                        <div
                          key={item.uniqueId}
                          className="flex gap-3 pb-4 border-b border-gray-200"
                        >
                          <div className="w-16 h-16 border border-gray-200 flex-shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 line-clamp-2">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Qty: {item.quantity}
                            </p>
                          </div>
                          <div className="text-sm font-bold text-gray-900">
                            {formatPrice(item.price * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-medium text-gray-900">
                          {formatPrice(cartTotal)}
                        </span>
                      </div>
                      {coupon && (
                        <div className="flex justify-between text-sm">
                          <span className="text-green-600">
                            Discount ({coupon.code})
                          </span>
                          <span className="font-medium text-green-600">
                            -{formatPrice(coupon.discount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Shipping</span>
                        <span className="font-medium text-gray-900">
                          {shippingCost === 0 ? (
                            <span className="text-green-600">FREE</span>
                          ) : (
                            formatPrice(shippingCost)
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mb-6">
                      <span className="text-lg font-bold text-gray-900 uppercase">
                        Total
                      </span>
                      <span className="text-2xl font-bold text-accent-500">
                        {formatPrice(totalAmount)}
                      </span>
                    </div>

                    {currentStep < 3 && (
                      <p className="text-xs text-gray-500 text-center">
                        Complete all steps to place your order
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
