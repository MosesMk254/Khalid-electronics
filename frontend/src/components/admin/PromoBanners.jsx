import { useState, useEffect } from "react";
import api from "../../services/api";

export default function PromoBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    bg_color: "bg-accent-500",
    text_color: "text-white",
    icon: "",
    is_active: true,
    display_order: 0,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await api.get("/promo-banners/admin");
      setBanners(response.data || []);
    } catch (error) {
      console.error("Error fetching banners", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBanner) {
        await api.put(`/promo-banners/admin/${editingBanner.id}`, formData);
        alert("Promo banner updated successfully!");
      } else {
        await api.post("/promo-banners/admin", formData);
        alert("Promo banner created successfully!");
      }
      resetForm();
      fetchBanners();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to save promo banner");
    }
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      message: banner.message,
      bg_color: banner.bg_color,
      text_color: banner.text_color,
      icon: banner.icon || "",
      is_active: banner.is_active,
      display_order: banner.display_order,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this promo banner?")) return;

    try {
      await api.delete(`/promo-banners/admin/${id}`);
      fetchBanners();
      alert("Promo banner deleted successfully!");
    } catch (error) {
      alert("Failed to delete promo banner");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      message: "",
      bg_color: "bg-accent-500",
      text_color: "text-white",
      icon: "",
      is_active: true,
      display_order: 0,
    });
    setEditingBanner(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promo Banners</h1>
          <p className="text-gray-600 mt-1">
            Manage promotional announcement banners
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors"
          >
            + Add Promo Banner
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editingBanner ? "Edit Promo Banner" : "Add New Promo Banner"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                placeholder="e.g., Special Offer"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                required
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                placeholder="e.g., SENIOR'S MEMBER DISCOUNT DAYS! SAVE 25% EACH TUESDAY"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Icon/Emoji
                </label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData({ ...formData, icon: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                  placeholder="e.g., 🎉"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Background Color
                </label>
                <select
                  value={formData.bg_color}
                  onChange={(e) =>
                    setFormData({ ...formData, bg_color: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                >
                  <option value="bg-accent-500">Accent Red</option>
                  <option value="bg-blue-600">Blue</option>
                  <option value="bg-green-600">Green</option>
                  <option value="bg-yellow-500">Yellow</option>
                  <option value="bg-purple-600">Purple</option>
                  <option value="bg-gray-900">Dark Gray</option>
                  <option value="bg-white">White</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Text Color
                </label>
                <select
                  value={formData.text_color}
                  onChange={(e) =>
                    setFormData({ ...formData, text_color: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                >
                  <option value="text-white">White</option>
                  <option value="text-black">Black</option>
                  <option value="text-gray-900">Dark Gray</option>
                  <option value="text-gray-800">Gray</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Display Order
                </label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      display_order: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                />
              </div>

              <div className="flex items-center pt-8">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                    className="w-4 h-4 text-accent-500 border-gray-300 rounded focus:ring-accent-500"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Active (Show on homepage)
                  </span>
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors"
              >
                {editingBanner ? "Update Banner" : "Add Banner"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {banners.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No promo banners found. Add your first banner to get started.
          </div>
        ) : (
          banners.map((banner) => (
            <div
              key={banner.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    {banner.title}
                  </h3>
                  <div
                    className={`mt-2 p-3 rounded-lg ${banner.bg_color} ${banner.text_color} text-center font-medium`}
                  >
                    {banner.icon && <span className="mr-2">{banner.icon}</span>}
                    {banner.message}
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(banner)}
                    className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id)}
                    className="text-red-600 hover:text-red-800 font-medium text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <span
                  className={`px-3 py-1 rounded-full ${
                    banner.is_active
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {banner.is_active ? "Active" : "Inactive"}
                </span>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                  Order: {banner.display_order}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
