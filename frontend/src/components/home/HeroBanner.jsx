import { useState, useEffect, memo } from "react";
import Button from "../common/Button";
import api from "../../services/api";
import {
  getCachedData,
  setCachedData,
  deduplicateRequest,
} from "../../utils/apiCache";

function HeroSlider() {
  const [slides, setSlides] = useState(() => getCachedData("heroSlides") || []);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(slides.length === 0);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (slides.length === 0) {
      fetchSlides();
    } else if (slides.length > 0 && slides[0]?.image_url) {
      // Preload first hero image for faster LCP (mobile-first with smaller size)
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "image";
      link.href = `${slides[0].image_url}?w=200&q=50&format=webp`;
      link.fetchPriority = "high";
      link.media = "(max-width: 640px)";
      document.head.appendChild(link);

      // Desktop preload
      const linkDesktop = document.createElement("link");
      linkDesktop.rel = "preload";
      linkDesktop.as = "image";
      linkDesktop.href = `${slides[0].image_url}?w=500&q=65&format=webp`;
      linkDesktop.fetchPriority = "high";
      linkDesktop.media = "(min-width: 641px)";
      document.head.appendChild(linkDesktop);
    }
  }, [slides]);

  const fetchSlides = async () => {
    return deduplicateRequest("heroSlides", async () => {
      try {
        const response = await api.get("/hero-slides");
        const data = response.data;
        setSlides(data);
        setCachedData("heroSlides", data);
        return data;
      } catch (error) {
        console.error("Error fetching hero slides", error);
        const cached = getCachedData("heroSlides");
        if (cached) {
          setSlides(cached);
          return cached;
        }
        return [];
      } finally {
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    if (slides.length === 0) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (loading || slides.length === 0) {
    return (
      <div className="min-h-[350px] sm:min-h-[400px] md:min-h-[480px] bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse" />
    );
  }

  return (
    <div className="flex-1 relative flex items-center min-h-[400px] sm:min-h-[450px] md:min-h-[520px] overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 w-full h-full flex flex-col md:flex-row transition-opacity duration-1000 ease-in-out ${
            index === current
              ? "opacity-100 z-10"
              : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <div className="w-full md:w-1/2 h-1/2 md:h-full flex flex-col justify-center px-4 sm:px-6 md:pl-10 lg:pl-16 xl:pl-20 pt-6 md:pt-0 z-20">
            {slide.subtitle && (
              <p className="text-accent-500 font-bold text-[10px] sm:text-xs md:text-[13px] tracking-widest uppercase mb-2 md:mb-4">
                {slide.subtitle}
              </p>
            )}
            {/* Changed from H1 to H2 to fix multiple H1 tags issue */}
            <h2 className="text-[24px] sm:text-[28px] md:text-[36px] lg:text-[46px] xl:text-[54px] font-bold text-gray-900 leading-[1.1] mb-4 md:mb-8 tracking-tight">
              {slide.title}
            </h2>
            {slide.description && (
              <p className="text-gray-600 text-sm md:text-base mb-4 md:mb-6 max-w-md line-clamp-2 md:line-clamp-none">
                {slide.description}
              </p>
            )}

            {slide.button_text && slide.button_link && (
              <div>
                <Button
                  to={slide.button_link}
                  variant="dark"
                  icon={
                    <svg
                      className="w-4 h-4 md:w-5 md:h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  }
                >
                  {slide.button_text}
                </Button>
              </div>
            )}
          </div>

          <div
            className="w-full md:w-1/2 h-1/2 md:h-full flex items-center justify-center relative px-4 md:pr-8 pb-4 md:pb-0 z-10"
            style={{ contain: "layout" }}
          >
            <img
              src={`${slide.image_url}?w=200&q=50&format=webp`}
              alt={slide.title}
              width="200"
              height="200"
              srcSet={`${slide.image_url}?w=200&q=50&format=webp 200w, ${slide.image_url}?w=350&q=60&format=webp 350w, ${slide.image_url}?w=500&q=65&format=webp 500w`}
              sizes="(max-width: 640px) 200px, (max-width: 768px) 350px, 500px"
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              decoding={index === 0 ? "sync" : "async"}
              className="max-w-full h-auto object-contain drop-shadow-2xl max-h-[200px] sm:max-h-[280px] md:max-h-[420px] lg:max-h-[480px]"
              style={{ aspectRatio: "1/1" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default memo(HeroSlider);
