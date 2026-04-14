import { useState } from "react";

export default function ImageGallery({ images = [] }) {
  const [selectedImage, setSelectedImage] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="border border-gray-200 p-4 rounded-sm flex items-center justify-center bg-gray-50 h-[500px]">
        <span className="text-gray-400">No images available</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="border border-gray-200 p-4 rounded-sm flex items-center justify-center bg-white">
        <img
          src={images[selectedImage]?.image_url || images[selectedImage]}
          alt={`Product ${selectedImage + 1}`}
          width="600"
          height="600"
          className="max-w-full h-auto object-contain max-h-[500px]"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`border-2 p-2 rounded-sm transition-all ${
                selectedImage === index
                  ? "border-accent-500"
                  : "border-gray-200 hover:border-gray-400"
              }`}
            >
              <img
                src={image?.image_url || image}
                alt={`Thumbnail ${index + 1}`}
                loading="lazy"
                width="80"
                height="80"
                className="w-full h-20 object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
