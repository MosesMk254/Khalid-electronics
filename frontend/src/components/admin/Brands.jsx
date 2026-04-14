import { useState, useEffect } from "react";
import api from "../../services/api";

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_id: "",
  });

  useEffect(() => {
    const initialize = async () => {
      await fetchCategories();
      await fetchBrands();
    };
    initialize();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      const allCats = response.data.categories || response.data || [];

      const mainCategories = allCats.filter((c) => !c.parent_id);
      const subCategories = allCats.filter((c) => c.parent_id);

      let orderedCategories = [];
      mainCategories.forEach((parent) => {
        orderedCategories.push(parent);
        const children = subCategories.filter(
          (sub) => sub.parent_id === parent.id,
        );
        children.forEach((child) => {
          orderedCategories.push({
            ...child,
            name: `— ${child.name}`,
          });
        });
      });

      setCategories(orderedCategories);
      return allCats;
    } catch (error) {
      console.error("Failed to fetch categories");
      return [];
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await api.get("/brands");
      setBrands(response.data || []);
    } catch (error) {
      console.error("Failed to fetch brands");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryDisplay = (brandCategory) => {
    if (!brandCategory)
      return <span className="text-gray-400 italic">Unassigned</span>;

    const categoryId = brandCategory.id;

    if (brandCategory.parent_id) {
      const parent = categories.find((c) => c.id === brandCategory.parent_id);
      const parentName = parent ? parent.name.replace("— ", "") : "Main";
      const childName = brandCategory.name.replace("— ", "");

      return (
        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-100 text-xs font-medium">
          {parentName} <span className="mx-1 text-blue-400">/</span> {childName}
        </span>
      );
    }

    return (
      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded border border-gray-200 text-xs font-medium">
        {brandCategory.name.replace("— ", "")}
      </span>
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        category_id: formData.category_id
          ? parseInt(formData.category_id)
          : null,
      };

      if (editingBrand) {
        await api.put(`/brands/${editingBrand.id}`, dataToSend);
        fetchBrands();
        alert("Brand updated successfully!");
      } else {
        const response = await api.post("/brands", dataToSend);
        setBrands([...brands, response.data]);
        alert("Brand added successfully!");
      }
      resetForm();
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "Failed to save brand";
      alert(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", description: "", category_id: "" });
    setShowAddForm(false);
    setEditingBrand(null);
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || "",
      category_id: brand.category_id || "",
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await api.delete(`/brands/${id}`);
      setBrands(brands.filter((b) => b.id !== id));
      alert("Brand deleted!");
    } catch (error) {
      alert("Failed to delete");
    }
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Brands</h1>
          <p className="text-gray-600 mt-1">Hierarchical brand management</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-accent-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-accent-600"
          >
            + Add Brand
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold mb-4">
            {editingBrand ? "Edit Brand" : "Add New Brand"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border rounded-lg px-4 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">
                  Category Placement
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) =>
                    setFormData({ ...formData, category_id: e.target.value })
                  }
                  className="w-full border rounded-lg px-4 py-2"
                >
                  <option value="">Independent</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-accent-500 text-white px-6 py-2 rounded-lg"
              >
                Save Brand
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-6 py-2 rounded-lg"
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
          placeholder="Search brands..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                Category Placement
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                Slug
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold text-gray-700 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {brands
              .filter((brand) =>
                brand.name.toLowerCase().includes(searchTerm.toLowerCase()),
              )
              .map((brand) => (
                <tr key={brand.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                    {brand.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getCategoryDisplay(brand.category)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                    {brand.slug}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleEdit(brand)}
                      className="text-blue-600 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(brand.id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
