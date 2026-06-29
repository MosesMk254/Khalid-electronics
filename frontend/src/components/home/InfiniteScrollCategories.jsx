import { useState, useEffect, useRef, memo, useCallback, useDeferredValue, useMemo } from "react";
import ProgressiveCategorySection from "./ProgressiveCategorySection";
import { CategorySectionSkeleton } from "../common/SkeletonLoader";

function InfiniteScrollCategories({ categories, products, brands, allCategories }) {
  const [visibleCount, setVisibleCount] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const loadTriggerRef = useRef(null);

  const sortedCategories = useMemo(() => {
    const filtered = categories.filter((cat) => !cat.parent_id);
    const sorted = filtered.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    return sorted;
  }, [categories]);

  const visibleCategories = sortedCategories.slice(0, visibleCount);
  const hasMore = visibleCount < sortedCategories.length;

  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        setVisibleCount(prev => Math.min(prev + 2, sortedCategories.length));
        setIsLoading(false);
      });
    } else {
      setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + 2, sortedCategories.length));
        setIsLoading(false);
      }, 100);
    }
  }, [isLoading, hasMore, sortedCategories.length]);

  useEffect(() => {
    if (!hasMore || !loadTriggerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading) {
          loadMore();
        }
      },
      {
        rootMargin: '400px',
        threshold: 0.1,
      }
    );

    observer.observe(loadTriggerRef.current);

    return () => observer.disconnect();
  }, [hasMore, isLoading, loadMore]);

  useEffect(() => {
    if (visibleCount >= sortedCategories.length) return;

    const nextCategory = sortedCategories[visibleCount];
    if (!nextCategory) return;

    const nextProducts = products.filter((p) => {
      const isDirectMatch = p.category_id === nextCategory.id || p.category?.slug === nextCategory.slug;
      return isDirectMatch;
    }).slice(0, 6); 

    nextProducts.forEach((product, index) => {
      if (index < 2 && product.images?.[0]) {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.as = 'image';
        link.href = product.images[0];
        document.head.appendChild(link);
      }
    });

    if (nextCategory.banner_image) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'image';
      link.href = nextCategory.banner_image;
      document.head.appendChild(link);
    }
  }, [visibleCount, sortedCategories, products]);

  if (sortedCategories.length === 0) {
    return null;
  }

  return (
    <div className="infinite-scroll-feed">
      {visibleCategories.map((category, index) => (
        <ProgressiveCategorySection
          key={category.id}
          category={category}
          products={products}
          brands={brands}
          allCategories={allCategories}
          index={index}
        />
      ))}

      {hasMore && (
        <div ref={loadTriggerRef} className="w-full py-8 flex justify-center">
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
              <span>Loading more...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(InfiniteScrollCategories);
