import { useState } from "react";
import { useCurrency } from "../../context/CurrencyContext";

export default function VariantSelector({ variants = [], onVariantChange }) {
  const { formatPrice } = useCurrency();
  const [selectedVariant, setSelectedVariant] = useState(null);

  if (!variants || variants.length === 0) {
    return null;
  }

  const handleVariantSelect = (variant) => {
    setSelectedVariant(variant);
    if (onVariantChange) {
      onVariantChange(variant);
    }
  };

  const groupedVariants = variants.reduce((acc, variant) => {
    const type = variant.variant_type || "Option";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(variant);
    return acc;
  }, {});

  return (
    <div className="space-y-6 mb-8">
      {Object.entries(groupedVariants).map(([type, options]) => (
        <div key={type}>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
            {type}
          </h3>
          <div className="flex flex-wrap gap-2">
            {options.map((variant) => (
              <button
                key={variant.id}
                onClick={() => handleVariantSelect(variant)}
                className={`px-4 py-2 border-2 text-sm font-medium transition-all ${
                  selectedVariant?.id === variant.id
                    ? "border-gray-900 bg-gray-900 text-white"
                    : "border-gray-200 text-gray-700 hover:border-gray-400"
                }`}
              >
                {variant.name}
                {variant.price && (
                  <span className="ml-2 text-xs">
                    +{formatPrice(variant.price)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
