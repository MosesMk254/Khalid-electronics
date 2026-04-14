import { useState, useEffect } from "react";
import api, { API_BASE_URL } from "../../services/api";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    banner_title: "",
    banner_subtitle: "",
    banner_bg_color: "from-blue-900 to-blue-700",
    button_link: "",
    category_type: "Main",
    parent_id: "",
    banner_image: "",
    display_order: 0,
  });

  const cleanBaseUrl = API_BASE_URL ? API_BASE_URL.replace("/api", "") : "";

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      const data = response.data.categories || response.data || [];
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const uploadData = new FormData();
    uploadData.append("image", file);

    try {
      setUploadingImage(true);
      const token =
        sessionStorage.getItem("access_token") ||
        localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/products/upload/image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      });
      const data = await response.json();
      if (data.success || data.image_url) {
        const finalUrl = data.image_url.startsWith("http")
          ? data.image_url
          : `${cleanBaseUrl}${data.image_url}`;
        setFormData((prev) => ({ ...prev, banner_image: data.image_url }));
        setImagePreview(finalUrl);
      }
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, formData);
      } else {
        await api.post("/categories", formData);
      }
      fetchCategories();
      resetForm();
    } catch (error) {
      alert("Failed to save category");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      banner_title: "",
      banner_subtitle: "",
      banner_bg_color: "from-blue-900 to-blue-700",
      button_link: "",
      category_type: "Main",
      parent_id: "",
      banner_image: "",
      display_order: 0,
    });
    setImagePreview("");
    setShowAddForm(false);
    setEditingCategory(null);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
      banner_title: category.banner_title || "",
      banner_subtitle: category.banner_subtitle || "",
      banner_bg_color: category.banner_bg_color || "from-blue-900 to-blue-700",
      button_link: category.button_link || "",
      category_type: category.category_type || "Main",
      parent_id: category.parent_id || "",
      banner_image: category.banner_image || "",
      display_order: category.display_order || 0,
    });
    setImagePreview(
      category.banner_image
        ? category.banner_image.startsWith("http")
          ? category.banner_image
          : `${cleanBaseUrl}${category.banner_image}`
        : "",
    );
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (error) {
      alert("Failed to delete");
    }
  };

  const moveCategory = async (categoryId, direction) => {
    const parentCategories = categories
      .filter((c) => c.category_type === "Main")
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

    const currentIndex = parentCategories.findIndex((c) => c.id === categoryId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= parentCategories.length) return;

    const updatedCategories = [...parentCategories];
    const [movedCategory] = updatedCategories.splice(currentIndex, 1);
    updatedCategories.splice(newIndex, 0, movedCategory);

    const updates = updatedCategories.map((cat, index) => ({
      id: cat.id,
      display_order: index,
    }));

    try {
      await api.post("/categories/reorder", { categories: updates });
      fetchCategories();
    } catch (error) {
      console.error("Failed to reorder categories:", error);
      alert(
        "Failed to reorder categories: " +
          (error.response?.data?.error || error.message),
      );
    }
  };

  const parentOptions = categories.filter(
    (c) => c.category_type === "Main" && c.id !== editingCategory?.id,
  );

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-600 mt-1">Organize your products</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600"
          >
            + Add Category
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editingCategory ? "Edit Category" : "Add New Category"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Category Type
                </label>
                <select
                  value={formData.category_type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category_type: e.target.value,
                      parent_id:
                        e.target.value === "Main" ? "" : formData.parent_id,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="Main">Main Category</option>
                  <option value="Sub">Sub-category</option>
                </select>
              </div>
            </div>

            {formData.category_type === "Sub" && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <label className="block text-sm font-bold text-blue-900 mb-2">
                  Select Parent Category *
                </label>
                <select
                  value={formData.parent_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      parent_id: e.target.value ? parseInt(e.target.value) : "",
                    })
                  }
                  required
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg bg-white"
                >
                  <option value="">-- Choose a Parent --</option>
                  {parentOptions.map((parent) => (
                    <option key={parent.id} value={parent.id}>
                      {parent.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {formData.category_type === "Main" && (
              <div className="border-t border-gray-200 pt-4 mt-4">
                <h3 className="text-md font-bold text-gray-900 mb-3">
                  🎨 Homepage Banner & Image
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Banner Title
                    </label>
                    <input
                      type="text"
                      value={formData.banner_title}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          banner_title: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
                    />

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Banner Image
                    </label>
                    <div className="flex items-center gap-4">
                      {imagePreview && (
                        <img
                          src={imagePreview}
                          className="h-12 w-12 border rounded-lg object-cover"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Banner Subtitle
                    </label>
                    <input
                      type="text"
                      value={formData.banner_subtitle}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          banner_subtitle: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
                    />

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Banner Background
                    </label>
                    <select
                      value={formData.banner_bg_color}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          banner_bg_color: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="from-blue-900 to-blue-700">
                        Blue Gradient
                      </option>
                      <option value="from-gray-900 to-gray-700">
                        Dark Gray
                      </option>
                      <option value="from-red-900 to-red-700">
                        Red Gradient
                      </option>
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Button Link (Path)
                  </label>
                  <input
                    type="text"
                    value={formData.button_link}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        button_link: e.target.value,
                      })
                    }
                    placeholder="e.g., /shop?category=apple-store or /products/iphone-17"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Optional: Custom link for the "ORDER NOW" button. Leave
                    empty to use default category link.
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={uploadingImage}
                className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600 transition-colors disabled:opacity-50"
              >
                {editingCategory ? "Update Category" : "Add Category"}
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

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <input
          type="text"
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories
          .filter((c) => c.category_type === "Main")
          .filter((c) =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()),
          )
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
          .map((category, index, sortedCategories) => {
            const subCats = categories.filter(
              (c) => c.parent_id === category.id,
            );
            const totalProducts =
              (category.products_count || 0) +
              subCats.reduce((acc, sub) => acc + (sub.products_count || 0), 0);
            const cardImg =
              editingCategory?.id === category.id && imagePreview
                ? imagePreview
                : category.banner_image
                  ? `${cleanBaseUrl}${category.banner_image}`
                  : null;

            return (
              <div key={category.id} className="flex flex-col gap-4">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all">
                  <div
                    className={`h-40 w-full relative bg-gradient-to-br ${category.banner_bg_color || "from-gray-100 to-gray-200"}`}
                  >
                    {cardImg ? (
                      <img
                        src={cardImg}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400 text-xs font-bold uppercase">
                        No Image
                      </div>
                    )}
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold text-gray-800 shadow-sm">
                      {totalProducts} Items
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900 leading-tight">
                        {category.name}
                      </h3>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveCategory(category.id, "up")}
                          disabled={index === 0}
                          className="text-gray-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move up"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M5 15l7-7 7 7"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => moveCategory(category.id, "down")}
                          disabled={index === sortedCategories.length - 1}
                          className="text-gray-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Move down"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="text-gray-400 hover:text-red-600"
                          title="Delete"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-4 line-clamp-2 min-h-[2.5rem]">
                      {category.description || "No description provided."}
                    </p>

                    {subCats.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {subCats.map((sub) => (
                          <span
                            key={sub.id}
                            className="text-[10px] bg-gray-50 border border-gray-200 text-gray-700 px-2 py-0.5 rounded shadow-sm"
                          >
                            {sub.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <button
                      onClick={() => handleEdit(category)}
                      className="w-full py-2 bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                    >
                      Manage Category
                    </button>
                  </div>
                </div>

                {subCats.map((sub) => (
                  <div
                    key={sub.id}
                    className="ml-8 p-3 bg-white border border-gray-200 rounded-lg flex justify-between items-center shadow-sm"
                  >
                    <span className="text-sm font-medium text-gray-700">
                      {sub.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold text-gray-400">
                        {sub.products_count || 0} Products
                      </span>
                      <button
                        onClick={() => handleEdit(sub)}
                        className="text-blue-600 text-xs font-bold hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
      </div>
    </div>
  );
}
