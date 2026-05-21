import { memo } from "react";

export const ProductCardSkeleton = memo(() => (
  <div className="bg-white border border-gray-200 rounded-sm overflow-hidden h-full flex flex-col animate-pulse">
    <div className="relative bg-gray-200 aspect-square flex-shrink-0" />
    <div className="p-2 sm:p-3 md:p-4 flex flex-col flex-grow space-y-3">
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
      <div className="flex items-center space-x-1">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="w-3 h-3 bg-gray-200 rounded" />
        ))}
      </div>
      <div className="mt-auto pt-1">
        <div className="h-5 bg-gray-200 rounded w-1/3" />
      </div>
    </div>
  </div>
));

ProductCardSkeleton.displayName = "ProductCardSkeleton";

export const HeroSkeleton = memo(() => (
  <div className="flex-1 relative flex items-center min-h-[400px] sm:min-h-[450px] md:min-h-[520px] bg-gray-100 animate-pulse">
    <div className="w-full md:w-1/2 h-full flex flex-col justify-center px-4 sm:px-6 md:pl-10 lg:pl-16 xl:pl-20 space-y-4">
      <div className="h-3 bg-gray-200 rounded w-24" />
      <div className="h-12 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-2/3" />
      <div className="h-10 bg-gray-200 rounded w-32" />
    </div>
    <div className="w-full md:w-1/2 h-full flex items-center justify-center">
      <div className="w-64 h-64 bg-gray-200 rounded" />
    </div>
  </div>
));

HeroSkeleton.displayName = "HeroSkeleton";

export const CategorySectionSkeleton = memo(() => (
  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 border-t border-gray-200">
    <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-6">
      <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
      <div className="flex gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-8 bg-gray-200 rounded w-24 animate-pulse" />
        ))}
      </div>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {[...Array(6)].map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  </section>
));

CategorySectionSkeleton.displayName = "CategorySectionSkeleton";

export default { ProductCardSkeleton, HeroSkeleton, CategorySectionSkeleton };
