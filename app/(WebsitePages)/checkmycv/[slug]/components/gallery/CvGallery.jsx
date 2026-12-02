
"use client";

import React, { useState } from "react";

import Masonry from "./templates/Masonry";
import Grid from "./templates/Grid";
import Featured from "./templates/Featured";
import Editorial from "./templates/Editorial";
import Justified from "./templates/Justified";
import Horizontal from "./templates/Horizontal";
import Showcase from "./templates/Showcase";
import Tiles from "./templates/Tiles";
import Bento from "./templates/Bento";

const CvGallery = ({ gallery = [], variant = "masonry" }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  if (!gallery.length) return null;

  const templates = {
    masonry: Masonry,
    grid: Grid,
    featured: Featured,
    editorial: Editorial,
    justified: Justified,
    horizontal: Horizontal,
    showcase: Showcase,
    tiles: Tiles,
    bento: Bento,
  };

  const SelectedGallery = templates[variant] || Masonry;

  const closeImage = () => setSelectedImage(null);

  return (
    <>
      <SelectedGallery
        gallery={gallery}
        openImage={setSelectedImage}
      />

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
          onClick={closeImage}
        >
          <button
            type="button"
            onClick={closeImage}
            aria-label="Close image"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
          >
            <span className="text-xl">×</span>
          </button>

          <div
            className="relative max-h-[90vh] max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage.src}
              alt={selectedImage.title || "Portfolio photo"}
              className="max-h-[82vh] max-w-full rounded-xl object-contain"
            />

            {selectedImage.title && (
              <p className="mt-4 text-center text-sm font-medium text-white">
                {selectedImage.title}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CvGallery;
