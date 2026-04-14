import { useState, useEffect } from "react";
import api, { API_BASE_URL } from "../../services/api";
import Pagination from "../common/Pagination";

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    base_features: "",
    category_id: "",
    brand: "",
    warranty: "",
    is_featured: false,
    featured_badge: "",
    meta_title: "",
    meta_description: "",
    base_specifications: {},
  });
  const [images, setImages] = useState([{ image_url: "", alt_text: "" }]);
  const [imageFiles, setImageFiles] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [baseSpecifications, setBaseSpecifications] = useState([
    { key: "", value: "" },
  ]);
  const [bulkSpecText, setBulkSpecText] = useState("");
  const [variants, setVariants] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchBrands();
  }, []);

  const isAccessory = () => {
    const selectedCat = categories.find(
      (c) => c.id === parseInt(formData.category_id),
    );
    const catName = selectedCat?.name?.toLowerCase() || "";
    return catName.includes("accessory") || catName.includes("accessories");
  };

  const isCamera = () => {
    const selectedCat = categories.find(
      (c) => c.id === parseInt(formData.category_id),
    );
    const catName = selectedCat?.name?.toLowerCase() || "";
    return catName.includes("camera");
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/products/admin/all");
      setProducts(response.data || []);
    } catch (error) {
      console.error("Fetch products error:", error);
    } finally {
      setLoading(false);
    }
  };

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
    } catch (error) {}
  };

  const fetchBrands = async () => {
    try {
      const response = await api.get("/brands");
      setBrands(response.data);
    } catch (error) {}
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "name") {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setFormData((prev) => ({ ...prev, slug }));
    }
  };

  const handleImageChange = (index, field, value) => {
    const newImages = [...images];
    newImages[index][field] = value;
    setImages(newImages);
  };

  const handleImageUpload = async (e, index) => {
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
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: uploadData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        alert(
          `Server Error (${response.status}):\n${errorText.substring(0, 150)}`,
        );
        setUploadingImage(false);
        return;
      }

      const data = await response.json();

      if (data.success || data.image_url) {
        const newImages = [...images];
        const cleanBaseUrl = API_BASE_URL
          ? API_BASE_URL.replace("/api", "")
          : "";
        newImages[index].image_url = data.image_url.startsWith("http")
          ? data.image_url
          : `${cleanBaseUrl}${data.image_url}`;
        newImages[index].alt_text = file.name.split(".")[0];
        setImages(newImages);
      } else {
        alert("Image upload failed: " + (data.error || "Unknown server error"));
      }
    } catch (error) {
      console.error("Upload error details:", error);
      alert(
        `Network/CORS Error: ${error.message}\nCheck your browser's console for details.`,
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const addImageField = () => {
    setImages([...images, { image_url: "", alt_text: "" }]);
  };

  const removeImageField = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleBaseSpecChange = (index, field, value) => {
    const newSpecs = [...baseSpecifications];
    newSpecs[index][field] = value;
    setBaseSpecifications(newSpecs);
  };

  const addBaseSpecField = () => {
    setBaseSpecifications([...baseSpecifications, { key: "", value: "" }]);
  };

  const removeBaseSpecField = (index) => {
    setBaseSpecifications(baseSpecifications.filter((_, i) => i !== index));
  };

  const handleBulkSpecPaste = () => {
    if (!bulkSpecText.trim()) {
      alert("Please paste specifications in the text area first.");
      return;
    }

    const lines = bulkSpecText.split("\n").filter((line) => line.trim());
    const newSpecs = [];

    lines.forEach((line) => {
      // Support multiple formats: "Key: Value", "Key - Value", "Key = Value"
      const separators = [": ", " : ", ": ", "- ", " - ", "= ", " = "];
      let parsed = false;

      for (const sep of separators) {
        if (line.includes(sep)) {
          const parts = line.split(sep);
          if (parts.length >= 2) {
            const key = parts[0].trim();
            const value = parts.slice(1).join(sep).trim();
            if (key && value) {
              newSpecs.push({ key, value });
              parsed = true;
              break;
            }
          }
        }
      }

      // If no separator found, try colon without space
      if (!parsed && line.includes(":")) {
        const colonIndex = line.indexOf(":");
        const key = line.substring(0, colonIndex).trim();
        const value = line.substring(colonIndex + 1).trim();
        if (key && value) {
          newSpecs.push({ key, value });
        }
      }
    });

    if (newSpecs.length === 0) {
      alert(
        "No valid specifications found. Please use format:\nKey: Value\nor\nKey - Value\n\nExample:\nProcessor: A18 Pro\nDisplay: 6.7 inch\nCamera: 48MP",
      );
      return;
    }

    // Replace existing specs with new ones
    setBaseSpecifications(newSpecs);
    setBulkSpecText("");
    alert(`Successfully added ${newSpecs.length} specification(s)!`);
  };

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        id: null,
        sku: "",
        name: "",
        color: "",
        storage: "",
        lens_type: "",
        ram: "",
        price: "",
        discount_price: "",
        stock_quantity: "",
        specifications: {},
        features: "",
        sim_type: "",
        connectivity_type: "",
        isDuplicatedForColor: false,
      },
    ]);
  };

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;

    if (
      field === "color" ||
      field === "storage" ||
      field === "lens_type" ||
      field === "sim_type" ||
      field === "ram"
    ) {
      const color = newVariants[index].color;
      const storage = newVariants[index].storage;
      const lens = newVariants[index].lens_type;
      const simType = newVariants[index].sim_type;
      const ram = newVariants[index].ram;

      let nameParts = [];
      if (color) nameParts.push(color);
      if (isCamera() && lens) nameParts.push(lens);
      if (!isCamera() && storage) nameParts.push(storage);
      if (ram) nameParts.push(ram);
      if (simType) nameParts.push(simType);

      newVariants[index].name = nameParts.join(" - ");
    }

    setVariants(newVariants);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (variants.length === 0) {
      alert("Please add at least one product variant.");
      return;
    }

    const baseSpecsObject = {};
    baseSpecifications.forEach((spec) => {
      if (spec.key && spec.value) {
        baseSpecsObject[spec.key] = spec.value;
      }
    });

    const validImages = images.filter((img) => img.image_url);

    const processedVariants = variants
      .filter((v) => v.sku && v.price)
      .map((v) => {
        let variantName = v.name;
        if (!variantName) {
          let parts = [];
          if (v.color) parts.push(v.color);
          if (isCamera() && v.lens_type) parts.push(v.lens_type);
          if (!isCamera() && v.storage) parts.push(v.storage);
          variantName = parts.join(" - ") || "Standard";
        }

        const variantSpecs = {};
        if (v.storage && !isCamera()) variantSpecs["Storage"] = v.storage;
        if (v.lens_type && isCamera()) variantSpecs["Lens Type"] = v.lens_type;
        if (v.ram) variantSpecs["RAM"] = v.ram;
        if (v.sim_type) variantSpecs["SIM Type"] = v.sim_type;
        if (v.connectivity_type)
          variantSpecs["Connectivity"] = v.connectivity_type;
        Object.assign(variantSpecs, v.specifications || {});

        return {
          id: v.id || null,
          sku: v.sku,
          name: variantName,
          color: v.color || null,
          storage: isCamera() ? null : v.storage || null,
          price: parseFloat(v.price),
          discount_price: v.discount_price
            ? parseFloat(v.discount_price)
            : null,
          stock_quantity: parseInt(v.stock_quantity) || 0,
          specifications:
            Object.keys(variantSpecs).length > 0 ? variantSpecs : null,
          features: v.features || null,
          sim_type: v.sim_type || null,
          connectivity_type: v.connectivity_type || null,
        };
      });

    const colorSet = new Set();
    const storageSet = new Set();
    const lensSet = new Set();

    processedVariants.forEach((v) => {
      if (v.color) colorSet.add(v.color);
      if (v.storage) storageSet.add(v.storage);
      if (isCamera() && v.specifications?.["Lens Type"])
        lensSet.add(v.specifications["Lens Type"]);
    });

    const productAttributes = [];
    if (colorSet.size > 0) {
      productAttributes.push({
        name: "Color",
        values: Array.from(colorSet).sort(),
        display_order: 1,
      });
    }
    if (storageSet.size > 0 && !isAccessory() && !isCamera()) {
      productAttributes.push({
        name: "Storage",
        values: Array.from(storageSet).sort(),
        display_order: 2,
      });
    }
    if (lensSet.size > 0 && isCamera()) {
      productAttributes.push({
        name: "Lens Type",
        values: Array.from(lensSet).sort(),
        display_order: 2,
      });
    }

    const variantsWithAttributes = processedVariants.map((v) => {
      const attribute_values = {};
      if (v.color) attribute_values["Color"] = v.color;
      if (v.storage && !isAccessory() && !isCamera())
        attribute_values["Storage"] = v.storage;
      if (isCamera() && v.specifications?.["Lens Type"])
        attribute_values["Lens Type"] = v.specifications["Lens Type"];
      return { ...v, attribute_values };
    });

    const productData = {
      ...formData,
      category_id: parseInt(formData.category_id),
      base_specifications: baseSpecsObject,
      short_description: formData.description.substring(0, 255),
      long_description: formData.description,
      images: validImages,
      product_attributes: productAttributes,
      variants: variantsWithAttributes,
    };

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, productData);
        alert(`Product updated successfully!`);
      } else {
        await api.post("/products", productData);
        alert(`Product created successfully!`);
      }
      resetForm();
      fetchProducts();
    } catch (error) {
      alert(
        "Failed to save product: " +
          (error.response?.data?.error || error.message),
      );
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.long_description || product.short_description || "",
      base_features: product.base_features || "",
      category_id: product.category_id,
      brand: product.brand || "",
      warranty: product.warranty || "",
      is_featured: product.is_featured || false,
      featured_badge: product.featured_badge || "",
      meta_title: product.meta_title || "",
      meta_description: product.meta_description || "",
    });
    setImages(
      product.images?.length
        ? product.images
        : [{ image_url: "", alt_text: "" }],
    );

    const baseSpecsArray = Object.entries(
      product.base_specifications || {},
    ).map(([key, value]) => ({ key, value }));
    setBaseSpecifications(
      baseSpecsArray.length ? baseSpecsArray : [{ key: "", value: "" }],
    );

    const mappedVariants =
      product.variants?.map((v) => ({
        id: v.id,
        sku: v.sku || "",
        name: v.name || "",
        color: v.color || "",
        storage: v.storage || "",
        lens_type: v.specifications?.["Lens Type"] || "",
        ram: v.specifications?.RAM || "",
        price: v.price || "",
        discount_price: v.discount_price || "",
        stock_quantity: v.stock_quantity || "",
        specifications: v.specifications || {},
        features: v.features || "",
        sim_type: v.sim_type || "",
        connectivity_type: v.connectivity_type || "",
        isDuplicatedForColor: false,
      })) || [];

    setVariants(mappedVariants);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      alert("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      alert("Failed to delete product");
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      base_features: "",
      category_id: "",
      brand: "",
      warranty: "",
      is_featured: false,
      featured_badge: "",
      meta_title: "",
      meta_description: "",
      base_specifications: {},
    });
    setImages([{ image_url: "", alt_text: "" }]);
    setBaseSpecifications([{ key: "", value: "" }]);
    setVariants([]);
    setEditingProduct(null);
    setShowForm(false);
  };

  if (loading)
    return <div className="text-center py-8">Loading products...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Product Management
          </h1>
          <p className="text-gray-600 mt-1">Manage your product inventory</p>
        </div>
        <button
          onClick={() => {
            if (showForm) resetForm();
            setShowForm(!showForm);
          }}
          className="bg-accent-500 hover:bg-accent-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          {showForm ? "Cancel" : "+ Add Product"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {editingProduct ? "Edit Product" : "Add New Product"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slug (auto-generated)
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Brand
                </label>
                <select
                  name="brand"
                  value={formData.brand}
                  onChange={(e) => {
                    const selectedBrandName = e.target.value;
                    const selectedBrand = brands.find(
                      (b) => b.name === selectedBrandName,
                    );
                    if (selectedBrand && selectedBrand.category_id) {
                      setFormData({
                        ...formData,
                        brand: selectedBrandName,
                        category_id: selectedBrand.category_id,
                      });
                    } else {
                      setFormData({ ...formData, brand: selectedBrandName });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                >
                  <option value="">Select a brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.name}>
                      {brand.name}{" "}
                      {brand.category
                        ? `(${brand.category.name.replace("— ", "")})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Warranty
              </label>
              <input
                type="text"
                name="warranty"
                value={formData.warranty}
                onChange={handleInputChange}
                placeholder="e.g., 6 months, 1 year, No warranty, Manufacturer warranty"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Specify warranty terms for this product (optional)
              </p>
            </div>

            <div className="col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-bold text-blue-900 mb-3">
                🏷️ Product Badges & Highlighting
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_featured: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-accent-500 border-gray-300 rounded focus:ring-accent-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Mark as Featured Product
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1 ml-6">
                    Featured products get priority display
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Manual Badge Override
                  </label>
                  <select
                    name="featured_badge"
                    value={formData.featured_badge}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent text-sm"
                  >
                    <option value="">Auto (System Calculated)</option>
                    <option value="new">🆕 New Arrival</option>
                    <option value="bestseller">🔥 Best Seller</option>
                    <option value="toprated">⭐ Top Rated</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Override automatic badge calculation
                  </p>
                </div>
              </div>
              <div className="mt-3 p-3 bg-white rounded border border-blue-200">
                <p className="text-xs text-blue-800">
                  <strong>Auto Badges:</strong> New (30 days), Best Seller (10+
                  sales), Top Rated (4.5+ stars)
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                placeholder="Short product description"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Base Features (Shared)
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Features shared across all variants (e.g., Titanium design,
                Action button, Dynamic Island)
              </p>
              <textarea
                name="base_features"
                value={formData.base_features}
                onChange={handleInputChange}
                rows="6"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                placeholder="Enter shared product features&#10;Titanium design, Action button, Dynamic Island, Always-On display, ProMotion 120Hz"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Specifications (Shared)
              </label>
              <p className="text-xs text-gray-500 mb-3">
                These specifications apply to ALL variants (e.g., Processor,
                Display, Camera, OS)
              </p>

              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-2 mb-3">
                  <svg
                    className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-900 mb-2">
                      ⚡ Quick Paste Specifications
                    </p>
                    <p className="text-xs text-blue-800 mb-2">
                      Paste all your specifications at once! Supports formats:
                    </p>
                    <div className="text-xs text-blue-700 bg-white rounded p-2 mb-2 font-mono">
                      Processor: A18 Pro
                      <br />
                      Display: 6.7 inch Super Retina XDR
                      <br />
                      Camera: 48MP Main Camera
                      <br />
                      OS: iOS 18
                    </div>
                  </div>
                </div>
                <textarea
                  placeholder="Paste your specifications here (one per line)&#10;Format: Key: Value or Key - Value&#10;&#10;Example:&#10;Processor: A18 Pro&#10;Display: 6.7 inch&#10;Camera: 48MP"
                  value={bulkSpecText}
                  onChange={(e) => setBulkSpecText(e.target.value)}
                  rows="6"
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm mb-2"
                />
                <button
                  type="button"
                  onClick={handleBulkSpecPaste}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm"
                >
                  📋 Parse & Auto-Fill Specifications
                </button>
              </div>

              <div className="border-t border-gray-300 pt-4 mt-4">
                <p className="text-xs text-gray-600 mb-3 font-medium">
                  Manual Entry (or edit auto-filled specs below):
                </p>
                {baseSpecifications.map((spec, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Key (e.g., Processor)"
                      value={spec.key}
                      onChange={(e) =>
                        handleBaseSpecChange(index, "key", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g., A18 Pro)"
                      value={spec.value}
                      onChange={(e) =>
                        handleBaseSpecChange(index, "value", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                    />
                    {baseSpecifications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBaseSpecField(index)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addBaseSpecField}
                  className="mt-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  + Add Specification
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Images
              </label>
              {images.map((image, index) => (
                <div
                  key={index}
                  className="mb-4 p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex gap-2 mb-2">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-600 mb-1">
                        Upload Image
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, index)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeImageField(index)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 self-end"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mb-2">
                    OR enter URL manually:
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL"
                      value={image.image_url}
                      onChange={(e) =>
                        handleImageChange(index, "image_url", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Alt text"
                      value={image.alt_text}
                      onChange={(e) =>
                        handleImageChange(index, "alt_text", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent text-sm"
                    />
                  </div>
                  {image.image_url && (
                    <div className="mt-2">
                      <img
                        src={image.image_url}
                        alt="Preview"
                        className="h-20 w-20 object-cover rounded"
                      />
                    </div>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addImageField}
                className="text-sm text-accent-500 hover:text-accent-600 font-medium"
              >
                + Add Another Image
              </button>
            </div>

            <div className="border-t pt-6">
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Product Variants
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Add color and storage combinations for this product
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-3">
                  <div className="flex items-start gap-2">
                    <svg
                      className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-blue-900 mb-2">
                        💡 How to Add Multiple Colors for Same Storage
                      </p>
                      <ol className="text-xs text-blue-800 space-y-1 list-decimal list-inside">
                        <li>
                          Create first variant (e.g.,{" "}
                          <strong>Black - 256GB</strong>)
                        </li>
                        <li>
                          Click <strong>"+ Duplicate for New Color"</strong>{" "}
                          button
                        </li>
                        <li>
                          Change <strong>only the Color</strong> field (e.g., to{" "}
                          <strong>White</strong>)
                        </li>
                        <li>
                          Update the <strong>SKU</strong> to be unique (e.g.,
                          IP16-WHT-256)
                        </li>
                        <li>
                          Keep <strong>Storage, Price, Stock</strong> the same
                        </li>
                        <li>Repeat for more colors (Blue, Red, etc.)</li>
                      </ol>
                      <p className="text-xs text-blue-700 mt-2 font-medium">
                        ✅ Result: Customers will see a color selector when they
                        pick that storage option!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {variants.length > 0 && (
                <>
                  <div className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded-lg">
                    <p className="text-xs font-semibold text-gray-700 mb-2">
                      📊 Variant Summary ({variants.length} total)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        const storageGroups = {};
                        variants.forEach((v) => {
                          const storage = isCamera()
                            ? v.lens_type || "No Lens"
                            : v.storage || "No Storage";
                          if (!storageGroups[storage])
                            storageGroups[storage] = [];
                          if (v.color) storageGroups[storage].push(v.color);
                        });
                        return Object.entries(storageGroups).map(
                          ([storage, colors]) => (
                            <div
                              key={storage}
                              className="text-xs bg-white px-3 py-1.5 rounded border border-gray-300"
                            >
                              <span className="font-semibold text-gray-900">
                                {storage}:
                              </span>{" "}
                              <span
                                className={
                                  colors.length > 1
                                    ? "text-green-600 font-medium"
                                    : "text-orange-600"
                                }
                              >
                                {colors.length} color
                                {colors.length !== 1 ? "s" : ""}
                              </span>
                              {colors.length === 1 && (
                                <span className="text-orange-600 ml-1">⚠️</span>
                              )}
                            </div>
                          ),
                        );
                      })()}
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      ⚠️ Orange = Only 1 color (customers won't see color
                      selector) | ✅ Green = Multiple colors (color selector
                      will appear)
                    </p>
                  </div>

                  <div className="space-y-4">
                    {variants.map((variant, index) => (
                      <div
                        key={index}
                        className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="text-sm font-medium text-gray-700">
                              Variant {index + 1}
                            </h4>
                            {variant.isDuplicatedForColor && (
                              <p className="text-xs text-orange-600 font-medium mt-1">
                                🔒 Duplicated for new color - Only Color & SKU
                                editable
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {!isAccessory() && (
                              <button
                                type="button"
                                onClick={() =>
                                  setVariants([
                                    ...variants,
                                    {
                                      ...variant,
                                      id: null,
                                      color: "",
                                      sku: "",
                                      name: "",
                                      isDuplicatedForColor: true,
                                    },
                                  ])
                                }
                                className="text-blue-500 hover:text-blue-700 text-sm font-medium"
                                title="Duplicate this variant - only Color and SKU can be changed"
                              >
                                + Duplicate for New Color
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeVariant(index)}
                              className="text-red-500 hover:text-red-700 text-sm font-medium"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Color *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Black, White, Blue"
                              value={variant.color}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "color",
                                  e.target.value,
                                )
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500"
                            />
                          </div>
                          {isCamera() ? (
                            <div>
                              <label className="block text-xs text-gray-600 mb-1">
                                Lens Type {variant.isDuplicatedForColor && "🔒"}
                              </label>
                              <input
                                type="text"
                                placeholder="e.g., 18-55mm Kit, Body Only"
                                value={variant.lens_type}
                                onChange={(e) =>
                                  handleVariantChange(
                                    index,
                                    "lens_type",
                                    e.target.value,
                                  )
                                }
                                disabled={variant.isDuplicatedForColor}
                                className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                              />
                            </div>
                          ) : (
                            !isAccessory() && (
                              <div>
                                <label className="block text-xs text-gray-600 mb-1">
                                  Storage {variant.isDuplicatedForColor && "🔒"}
                                </label>
                                <input
                                  type="text"
                                  placeholder="e.g., 128GB, 256GB, 512GB"
                                  value={variant.storage}
                                  onChange={(e) =>
                                    handleVariantChange(
                                      index,
                                      "storage",
                                      e.target.value,
                                    )
                                  }
                                  disabled={variant.isDuplicatedForColor}
                                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                                />
                              </div>
                            )
                          )}
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              SKU *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., IPH15-BLK-256"
                              value={variant.sku}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "sku",
                                  e.target.value,
                                )
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Variant Name (auto-generated)
                            </label>
                            <input
                              type="text"
                              value={variant.name}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "name",
                                  e.target.value,
                                )
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-100"
                              placeholder="e.g., Black - 256GB"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Price (KES) {variant.isDuplicatedForColor && "🔒"}
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Leave empty to use base price"
                              value={variant.price}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "price",
                                  e.target.value,
                                )
                              }
                              disabled={variant.isDuplicatedForColor}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Discount Price (KES){" "}
                              {variant.isDuplicatedForColor && "🔒"}
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Optional"
                              value={variant.discount_price}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "discount_price",
                                  e.target.value,
                                )
                              }
                              disabled={variant.isDuplicatedForColor}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Stock Quantity
                            </label>
                            <input
                              type="number"
                              placeholder="0"
                              value={variant.stock_quantity}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "stock_quantity",
                                  e.target.value,
                                )
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              RAM (Optional){" "}
                              {variant.isDuplicatedForColor && "🔒"}
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., 8GB, 12GB, 16GB"
                              value={variant.ram}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "ram",
                                  e.target.value,
                                )
                              }
                              disabled={variant.isDuplicatedForColor}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              SIM Type (Smartphones){" "}
                              {variant.isDuplicatedForColor && "🔒"}
                            </label>
                            <select
                              value={variant.sim_type}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "sim_type",
                                  e.target.value,
                                )
                              }
                              disabled={variant.isDuplicatedForColor}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                            >
                              <option value="">Not Applicable</option>
                              <option value="eSIM">eSIM</option>
                              <option value="Physical SIM">Physical SIM</option>
                              <option value="eSIM and Physical SIM">
                                eSIM and Physical SIM
                              </option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">
                              Connectivity (Tablets){" "}
                              {variant.isDuplicatedForColor && "🔒"}
                            </label>
                            <select
                              value={variant.connectivity_type}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  "connectivity_type",
                                  e.target.value,
                                )
                              }
                              disabled={variant.isDuplicatedForColor}
                              className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                            >
                              <option value="">Not Applicable</option>
                              <option value="WiFi Only">WiFi Only</option>
                              <option value="WiFi + Cellular">
                                WiFi + Cellular
                              </option>
                            </select>
                          </div>
                        </div>
                        <div className="mt-3">
                          <label className="block text-xs text-gray-600 mb-1">
                            Variant-Specific Features{" "}
                            {variant.isDuplicatedForColor && "🔒"}{" "}
                            <span className="text-gray-400 ml-1">
                              (Optional - leave empty to use product features)
                            </span>
                          </label>
                          <textarea
                            placeholder="Enter variant-specific features"
                            value={variant.features}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "features",
                                e.target.value,
                              )
                            }
                            rows="3"
                            disabled={variant.isDuplicatedForColor}
                            className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-500 ${variant.isDuplicatedForColor ? "bg-gray-100 cursor-not-allowed" : ""}`}
                          />
                        </div>
                        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-xs text-blue-800">
                            <strong>Note:</strong> This variant will inherit the
                            product's base specifications unless you customize
                            them.
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {variants.length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm border border-dashed border-gray-300 rounded-lg">
                  No variants added. Click "Add Variant" to create color/storage
                  combinations.
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meta Title (SEO)
                </label>
                <input
                  type="text"
                  name="meta_title"
                  value={formData.meta_title}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meta Description (SEO)
                </label>
                <input
                  type="text"
                  name="meta_description"
                  value={formData.meta_description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-accent-500 hover:bg-accent-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                {editingProduct ? "Update Product" : "Create Product"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <input
            type="text"
            placeholder="Search products by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent-500"
          />
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                  No products yet. Click "Add Product" to create your first
                  product.
                </td>
              </tr>
            ) : (
              paginatedProducts.map((product) => (
                <tr key={product.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <img
                          className="h-10 w-10 rounded object-cover"
                          src={
                            product.images?.[0]?.image_url ||
                            "/placeholder-product.png"
                          }
                          alt={product.name}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {product.brand}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 font-medium">
                      {product.category_display ||
                        product.category?.name ||
                        "N/A"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {product.variants && product.variants.length > 1
                        ? `From KES ${parseFloat(product.min_price || product.price).toLocaleString()}`
                        : `KES ${parseFloat(product.min_price || product.price).toLocaleString()}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full w-fit ${(product.total_stock || product.stock_quantity) > 10 ? "bg-green-100 text-green-800" : (product.total_stock || product.stock_quantity) > 0 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`}
                      >
                        {product.total_stock || product.stock_quantity} units
                        total
                      </span>
                      {product.variants && product.variants.length > 0 && (
                        <span className="text-xs text-gray-500">
                          Base: {product.stock_quantity} + Variants:{" "}
                          {product.variants.reduce(
                            (sum, v) => sum + (v.stock_quantity || 0),
                            0,
                          )}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-accent-600 hover:text-accent-900 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
