import { useState, useEffect } from "react";
import api from "../../services/api";

export default function HeroSlides() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    image_url: "",
    button_text: "",
    button_link: "",
    is_active: true,
    display_order: 0,
  });

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      setLoading(true);
      const response = await api.get("/hero-slides/admin");
      setSlides(response.data || []);
    } catch (error) {
      console.error("Error fetching slides", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("file", file);

    try {
      setUploading(true);
      const response = await api.post("/upload/", uploadData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success && response.data.url) {
        const apiBaseUrl = api.defaults.baseURL.replace("/api", "");
        const fullUrl = response.data.url.startsWith("http")
          ? response.data.url
          : `${apiBaseUrl}${response.data.url}`;

        setFormData({ ...formData, image_url: fullUrl });
        alert("Image uploaded successfully!");
      } else {
        throw new Error(response.data.error || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert(
        error.response?.data?.error ||
          error.message ||
          "Failed to upload image",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSlide) {
        await api.put(`/hero-slides/admin/${editingSlide.id}`, formData);
        alert("Hero slide updated successfully!");
      } else {
        await api.post("/hero-slides/admin", formData);
        alert("Hero slide created successfully!");
      }
      resetForm();
      fetchSlides();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to save hero slide");
    }
  };

  const handleEdit = (slide) => {
    setEditingSlide(slide);
    setFormData({
      title: slide.title,
      subtitle: slide.subtitle || "",
      description: slide.description || "",
      image_url: slide.image_url,
      button_text: slide.button_text || "",
      button_link: slide.button_link || "",
      is_active: slide.is_active,
      display_order: slide.display_order,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this hero slide?")) return;

    try {
      await api.delete(`/hero-slides/admin/${id}`);
      fetchSlides();
      alert("Hero slide deleted successfully!");
    } catch (error) {
      alert("Failed to delete hero slide");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      subtitle: "",
      description: "",
      image_url: "",
      button_text: "",
      button_link: "",
      is_active: true,
      display_order: 0,
    });
    setEditingSlide(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hero Slides</h1>
          <p className="text-gray-600 mt-1">Manage homepage hero slider</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors"
          >
            + Add Hero Slide
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editingSlide ? "Edit Hero Slide" : "Add New Hero Slide"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  placeholder="e.g., Welcome to Khalid Electronics"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) =>
                    setFormData({ ...formData, subtitle: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                  placeholder="e.g., Your Trusted Electronics Store"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                placeholder="Brief description for the slide"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-2 border-dashed border-gray-100 p-4 rounded-lg">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Upload from Computer
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-accent-50 file:text-accent-700 hover:file:bg-accent-100 cursor-pointer"
                />
                {uploading && (
                  <p className="text-xs text-accent-500 mt-1 animate-pulse">
                    Uploading...
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Or Paste Image URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) =>
                    setFormData({ ...formData, image_url: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>

            {formData.image_url && (
              <div className="mt-2">
                <img
                  src={formData.image_url}
                  alt="Preview"
                  className="h-24 w-auto rounded shadow-sm border border-gray-200"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Button Text
                </label>
                <input
                  type="text"
                  value={formData.button_text}
                  onChange={(e) =>
                    setFormData({ ...formData, button_text: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                  placeholder="e.g., Shop Now"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Button Link
                </label>
                <input
                  type="text"
                  value={formData.button_link}
                  onChange={(e) =>
                    setFormData({ ...formData, button_link: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
                  placeholder="e.g., /shop"
                />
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
                disabled={uploading}
                className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors disabled:opacity-50"
              >
                {editingSlide ? "Update Slide" : "Add Slide"}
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

      <div className="grid grid-cols-1 gap-6">
        {slides.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No hero slides found. Add your first slide to get started.
          </div>
        ) : (
          slides.map((slide) => (
            <div
              key={slide.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
            >
              <div className="md:flex">
                <div className="md:w-1/3">
                  <img
                    src={slide.image_url}
                    alt={slide.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
                <div className="p-6 md:w-2/3">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {slide.title}
                      </h3>
                      {slide.subtitle && (
                        <p className="text-gray-600 mt-1">{slide.subtitle}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(slide)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(slide.id)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {slide.description && (
                    <p className="text-gray-700 mb-3">{slide.description}</p>
                  )}
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span
                      className={`px-3 py-1 rounded-full ${
                        slide.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {slide.is_active ? "Active" : "Inactive"}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                      Order: {slide.display_order}
                    </span>
                    {slide.button_text && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full">
                        Button: {slide.button_text}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
