import { useState, useEffect, useRef, memo } from "react";
import { CategorySectionSkeleton } from "../common/SkeletonLoader";
import ProgressiveCategorySection from "./ProgressiveCategorySection";

function VirtualizedCategory({ category, products, brands, allCategories, index }) {
  const [isInView, setIsInView] = useState(index < 2);
  const [hasRendered, setHasRendered] = useState(index < 2);
  const ref = useRef(null);

  useEffect(() => {
    if (hasRendered || index < 2) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if ('requestIdleCallback' in window) {
              requestIdleCallback(() => {
                setIsInView(true);
                setHasRendered(true);
              });
            } else {
              setTimeout(() => {
                setIsInView(true);
                setHasRendered(true);
              }, 0);
            }
          }
        });
      },
      {
        rootMargin: "200px", 
        threshold: 0.01,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [hasRendered, index]);

  return (
    <div ref={ref}>
      {isInView ? (
        <ProgressiveCategorySection
          category={category}
          products={products}
          brands={brands}
          allCategories={allCategories}
        />
      ) : (
        <CategorySectionSkeleton />
      )}
    </div>
  );
}

export default memo(VirtualizedCategory);
