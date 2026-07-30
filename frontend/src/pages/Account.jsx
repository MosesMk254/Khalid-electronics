import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/common/SEO";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import { useWishlist } from "../context/WishlistContext";
import api from "../services/api";

export default function Account() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { formatPrice } = useCurrency();
  const { wishlistItems } = useWishlist();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState({
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    country: "Kenya",
    postal_code: "",
    is_default: false,
  });
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [deletingOrderId, setDeletingOrderId] = useState(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentUser = user || {
    name: "John Doe",
    email: "john@example.com",
  };

  useEffect(() => {
    const fetchData = async () => {
      if (user?.email) {
        try {
          setLoading(true);
          const [ordersRes, addressesRes] = await Promise.all([
            api.get(`/orders?email=${encodeURIComponent(user.email)}`),
            api.get("/addresses"),
          ]);
          setOrders(ordersRes.data || []);
          setAddresses(addressesRes.data || []);

          setProfileForm({
            name: user.name || "",
            phone: user.phone || "",
          });
        } catch (error) {
          console.error("Failed to fetch account data:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAddress) {
        await api.put(`/addresses/${editingAddress.id}`, addressForm);
      } else {
        await api.post("/addresses", addressForm);
      }

      const response = await api.get("/addresses");
      setAddresses(response.data);

      setShowAddressForm(false);
      setEditingAddress(null);
      setAddressForm({
        full_name: "",
        phone: "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        country: "Kenya",
        postal_code: "",
        is_default: false,
      });
    } catch (error) {
      alert("Failed to save address. Please try again.");
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setAddressForm({
      full_name: address.full_name,
      phone: address.phone,
      address_line1: address.address_line1,
      address_line2: address.address_line2 || "",
      city: address.city,
      state: address.state || "",
      country: address.country,
      postal_code: address.postal_code || "",
      is_default: address.is_default,
    });
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (id) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      try {
        await api.delete(`/addresses/${id}`);
        const response = await api.get("/addresses");
        setAddresses(response.data);
      } catch (error) {
        alert("Failed to delete address. Please try again.");
      }
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      await api.put(`/addresses/${id}/set-default`);
      const response = await api.get("/addresses");
      setAddresses(response.data);
    } catch (error) {
      alert("Failed to set default address. Please try again.");
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const response = await api.put("/user/profile", profileForm);

      const updatedUser = response.data.user;
      sessionStorage.setItem("user", JSON.stringify(updatedUser));

      setProfileForm({
        name: updatedUser.name,
        phone: updatedUser.phone || "",
      });

      alert(
        "Profile updated successfully! Your changes will be reflected in address forms.",
      );

      window.location.reload();
    } catch (error) {
      alert("Failed to update profile. Please try again.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleCancelOrder = async (trackingId) => {
    if (
      !window.confirm(
        "Are you sure you want to cancel this order? This action cannot be undone.",
      )
    ) {
      return;
    }

    setCancellingOrderId(trackingId);
    try {
      const response = await api.put(`/orders/${trackingId}/cancel`);

      const ordersRes = await api.get(
        `/orders?email=${encodeURIComponent(user.email)}`,
      );
      setOrders(ordersRes.data);

      if (response.data.whatsapp_url) {
        window.open(response.data.whatsapp_url, "_blank");
      }

      alert(
        "Order cancelled successfully! The admin has been notified via WhatsApp.",
      );
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        "Failed to cancel order. Please try again.";
      alert(errorMsg);
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this order? This will permanently remove it from your order history.",
      )
    ) {
      return;
    }

    setDeletingOrderId(orderId);
    try {
      await api.delete(`/orders/${orderId}`);

      const ordersRes = await api.get(
        `/orders?email=${encodeURIComponent(user.email)}`,
      );
      setOrders(ordersRes.data);

      alert("Order deleted successfully!");
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        "Failed to delete order. Only cancelled orders can be deleted.";
      alert(errorMsg);
    } finally {
      setDeletingOrderId(null);
    }
  };

  return (
    <>
      <SEO
        title="My Account | Khalid Electronics"
        description="Manage your account, orders, and addresses at Khalid Electronics Kenya."
        url="https://khalidelectronics.co.ke/account"
        noIndex={true}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Dashboard</h1>
        <p className="text-gray-600">
          Welcome back,{" "}
          <span className="font-semibold">{currentUser.name}</span>! Manage your
          account and orders.
        </p>
      </div>

      <div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden sticky top-24">
              <div className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
                <div className="w-20 h-20 rounded-full bg-accent-500 flex items-center justify-center text-3xl font-bold mb-4 shadow-lg">
                  {currentUser.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <h3 className="font-bold text-xl mb-1">{currentUser.name}</h3>
                <p className="text-sm text-gray-300 truncate">
                  {currentUser.email}
                </p>
              </div>

              <nav className="p-3">
                {[
                  { id: "dashboard", label: "Dashboard", icon: "🏠" },
                  { id: "orders", label: "My Orders", icon: "📦" },
                  { id: "wishlist", label: "Wishlist", icon: "❤️" },
                  { id: "addresses", label: "Billing Address", icon: "📍" },
                  { id: "details", label: "Account Details", icon: "👤" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-4 py-3 text-sm font-medium transition-all rounded-lg mb-1 ${
                      activeTab === tab.id
                        ? "bg-accent-500 text-white shadow-md"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span className="mr-3 text-lg">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3">
            {activeTab === "dashboard" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-accent-500 to-red-600 text-white p-8 rounded-lg shadow-lg">
                  <h2 className="text-2xl font-bold mb-2">Welcome!</h2>
                  <p className="text-white/90">
                    Hello <strong>{currentUser.name}</strong>, here's what's
                    happening with your account.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-4xl">🛍️</div>
                      <div className="text-3xl font-bold text-gray-900">
                        {orders.length}
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-600">
                      Total Orders
                    </div>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="mt-3 text-sm text-accent-500 hover:text-accent-600 font-medium"
                    >
                      View Orders →
                    </button>
                  </div>
                  <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-4xl">❤️</div>
                      <div className="text-3xl font-bold text-gray-900">
                        {wishlistItems.length}
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-600">
                      Wishlist Items
                    </div>
                    <button
                      onClick={() => setActiveTab("wishlist")}
                      className="mt-3 text-sm text-accent-500 hover:text-accent-600 font-medium"
                    >
                      View Wishlist →
                    </button>
                  </div>
                  <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-4xl">📍</div>
                      <div className="text-3xl font-bold text-gray-900">
                        {addresses.length}
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-600">
                      Saved Addresses
                    </div>
                    <button
                      onClick={() => setActiveTab("addresses")}
                      className="mt-3 text-sm text-accent-500 hover:text-accent-600 font-medium"
                    >
                      Manage Addresses →
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    Recent Activity
                  </h3>
                  {orders.length > 0 ? (
                    <div className="space-y-3">
                      {orders.slice(0, 3).map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              Order {order.tracking_id}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.status === "Delivered"
                                ? "bg-green-100 text-green-800"
                                : order.status === "Shipped"
                                  ? "bg-blue-100 text-blue-800"
                                  : order.status === "Cancelled"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No recent orders</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wider">
                    My Orders
                  </h2>
                </div>
                {loading ? (
                  <div className="p-12 text-center text-gray-500">
                    Loading orders...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-5xl mb-4">📦</div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      No Orders Yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      You haven't placed any orders yet.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-block bg-accent-500 text-white font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-gray-900 transition-colors"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                            Order ID
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                            Items
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                            Total
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-bold text-gray-700 uppercase">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {orders.map((order) => (
                          <tr key={order.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              {order.tracking_id}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {new Date(order.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  order.status === "Delivered"
                                    ? "bg-green-100 text-green-800"
                                    : order.status === "Shipped"
                                      ? "bg-blue-100 text-blue-800"
                                      : order.status === "Confirmed"
                                        ? "bg-purple-100 text-purple-800"
                                        : order.status ===
                                            "yellow-100 text-yellow-800"
                                          ? "bg-red-100 text-red-800"
                                          : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {order.items?.length || 0} item(s)
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                              {formatPrice(parseFloat(order.total_amount))}
                            </td>
                            <td className="px-6 py-4 text-right text-sm">
                              <div className="flex items-center justify-end gap-3">
                                <Link
                                  to={`/track-order?tracking_id=${order.tracking_id}`}
                                  className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Track
                                </Link>
                                {(order.status === "Pending" ||
                                  order.status === "Confirmed") && (
                                  <button
                                    onClick={() =>
                                      handleCancelOrder(order.tracking_id)
                                    }
                                    disabled={
                                      cancellingOrderId === order.tracking_id
                                    }
                                    className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    {cancellingOrderId === order.tracking_id
                                      ? "Cancelling..."
                                      : "Cancel"}
                                  </button>
                                )}
                                {order.status === "Cancelled" && (
                                  <button
                                    onClick={() => handleDeleteOrder(order.id)}
                                    disabled={deletingOrderId === order.id}
                                    className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    {deletingOrderId === order.id
                                      ? "Deleting..."
                                      : "Delete"}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wider">
                    My Wishlist
                  </h2>
                </div>
                {wishlistItems.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-5xl mb-4">❤️</div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      No Wishlist Items
                    </h3>
                    <p className="text-gray-600 mb-6">
                      You haven't added any items to your wishlist yet.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-block bg-accent-500 text-white font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-gray-900 transition-colors"
                    >
                      Browse Products
                    </Link>
                  </div>
                ) : (
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {wishlistItems.map((item) => (
                        <div
                          key={item.id}
                          className="border border-gray-200 rounded-sm p-4 hover:shadow-lg transition-shadow"
                        >
                          <Link to={`/product/${item.slug}`}>
                            <img
                              src={
                                item.images?.[0]?.image_url ||
                                item.image ||
                                "/placeholder-product.png"
                              }
                              alt={item.name}
                              className="w-full h-48 object-cover mb-4 rounded"
                            />
                            <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">
                              {item.name}
                            </h3>
                            <p className="text-accent-500 font-bold text-lg">
                              {formatPrice(item.price)}
                            </p>
                          </Link>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 text-center">
                      <Link
                        to="/wishlist"
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View Full Wishlist →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wider">
                    Saved Addresses
                  </h2>
                  <button
                    onClick={() => {
                      setShowAddressForm(true);
                      setEditingAddress(null);
                      setAddressForm({
                        full_name: user?.name || "",
                        phone: user?.phone || "",
                        address_line1: "",
                        address_line2: "",
                        city: "",
                        state: "",
                        country: "Kenya",
                        postal_code: "",
                        is_default: addresses.length === 0,
                      });
                    }}
                    className="bg-accent-500 text-white font-bold text-sm uppercase tracking-wider px-6 py-2 hover:bg-gray-900 transition-colors rounded"
                  >
                    + Add Address
                  </button>
                </div>

                {showAddressForm && (
                  <div className="p-6 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      {editingAddress ? "Edit Address" : "Add New Address"}
                    </h3>
                    <form onSubmit={handleAddressSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            value={addressForm.full_name}
                            readOnly
                            className="w-full border border-gray-300 p-3 text-sm bg-gray-100 cursor-not-allowed rounded"
                            title="To change your name, update it in Account Details"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            To change name, go to{" "}
                            <button
                              type="button"
                              onClick={() => setActiveTab("details")}
                              className="text-blue-600 hover:underline"
                            >
                              Account Details
                            </button>
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            Phone *
                          </label>
                          <input
                            type="tel"
                            value={addressForm.phone}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                phone: e.target.value,
                              })
                            }
                            required
                            className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Default from account, you can change it here
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Address Line 1 *
                        </label>
                        <input
                          type="text"
                          value={addressForm.address_line1}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              address_line1: e.target.value,
                            })
                          }
                          required
                          className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                          placeholder="Street address, P.O. box, company name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Address Line 2
                        </label>
                        <input
                          type="text"
                          value={addressForm.address_line2}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              address_line2: e.target.value,
                            })
                          }
                          className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                          placeholder="Apartment, suite, unit, building, floor, etc."
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            City *
                          </label>
                          <input
                            type="text"
                            value={addressForm.city}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                city: e.target.value,
                              })
                            }
                            required
                            className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            State/County
                          </label>
                          <input
                            type="text"
                            value={addressForm.state}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                state: e.target.value,
                              })
                            }
                            className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2">
                            Postal Code
                          </label>
                          <input
                            type="text"
                            value={addressForm.postal_code}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                postal_code: e.target.value,
                              })
                            }
                            className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={addressForm.is_default}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                is_default: e.target.checked,
                              })
                            }
                            className="mr-2 accent-accent-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            Set as default address
                          </span>
                        </label>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="bg-accent-500 text-white font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-gray-900 transition-colors rounded"
                        >
                          {editingAddress ? "Update Address" : "Save Address"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddressForm(false);
                            setEditingAddress(null);
                          }}
                          className="bg-gray-200 text-gray-700 font-bold text-sm uppercase tracking-wider px-6 py-3 hover:bg-gray-300 transition-colors rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="p-6">
                  {addresses.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-5xl mb-4">📍</div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        No Saved Addresses
                      </h3>
                      <p className="text-gray-600">
                        You haven't saved any addresses yet.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className={`border-2 p-4 rounded-lg ${
                            address.is_default
                              ? "border-accent-500 bg-accent-50"
                              : "border-gray-200 bg-white"
                          }`}
                        >
                          {address.is_default && (
                            <span className="inline-block bg-accent-500 text-white text-xs font-bold px-2 py-1 rounded mb-2">
                              DEFAULT
                            </span>
                          )}
                          <p className="font-bold text-gray-900">
                            {address.full_name}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {address.phone}
                          </p>
                          <p className="text-sm text-gray-600 mt-2">
                            {address.address_line1}
                            {address.address_line2 &&
                              `, ${address.address_line2}`}
                          </p>
                          <p className="text-sm text-gray-600">
                            {address.city}
                            {address.state && `, ${address.state}`}
                            {address.postal_code && ` ${address.postal_code}`}
                          </p>
                          <p className="text-sm text-gray-600">
                            {address.country}
                          </p>

                          <div className="flex gap-2 mt-4">
                            {!address.is_default && (
                              <button
                                onClick={() =>
                                  handleSetDefaultAddress(address.id)
                                }
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                              >
                                Set as Default
                              </button>
                            )}
                            <button
                              onClick={() => handleEditAddress(address)}
                              className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteAddress(address.id)}
                              className="text-xs text-red-600 hover:text-red-800 font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "details" && (
              <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wider mb-6">
                  Account Details
                </h2>
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>Note:</strong> Changing your name here will update
                    it across all your addresses. Your phone number will be used
                    as the default for new addresses.
                  </p>
                </div>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            name: e.target.value,
                          })
                        }
                        required
                        className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            phone: e.target.value,
                          })
                        }
                        placeholder="+254 700 000 000"
                        className="w-full border border-gray-200 p-3 text-sm focus:outline-none focus:border-gray-900 rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Email (Read-only)
                    </label>
                    <input
                      type="email"
                      value={currentUser.email}
                      readOnly
                      className="w-full border border-gray-300 p-3 text-sm bg-gray-100 cursor-not-allowed rounded"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Email cannot be changed. Contact support if needed.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="bg-accent-500 text-white font-bold text-sm uppercase tracking-widest px-8 py-3 hover:bg-gray-900 transition-colors rounded disabled:bg-gray-400"
                  >
                    {profileLoading ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
