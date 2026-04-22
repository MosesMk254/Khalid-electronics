import React, { memo } from "react";
import ProductCard from "./ProductCard";

const ProductGrid = memo(({ products, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="border border-gray-200 rounded-sm overflow-hidden"
          >
            <div className="bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 h-64 animate-pulse"></div>
            <div className="p-4 space-y-3">
              <div className="bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 h-4 rounded animate-pulse"></div>
              <div className="bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 h-4 rounded w-2/3 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
});

ProductGrid.displayName = "ProductGrid";

export default ProductGrid;
