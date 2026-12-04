"use client";

import React, { useMemo, useState } from "react";

import Masonry from "./templates/Masonry";
import Grid from "./templates/Grid";
import Featured from "./templates/Featured";
import Editorial from "./templates/Editorial";
import Justified from "./templates/Justified";
import Horizontal from "./templates/Horizontal";
import Showcase from "./templates/Showcase";
import Tiles from "./templates/Tiles";
import Bento from "./templates/Bento";

const VARIANT_COMPONENTS = {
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

const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || image?.src || "";
};

const Gallery = ({ gallery = [], variant = "masonry" }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const normalized = useMemo(() => {
    const safe = Array.isArray(gallery) ? gallery.filter(Boolean) : [];

    const clean = safe
      .map((item, i) => {
        if (typeof item === "string") {
          return {
            id: `img-${i}`,
            src: item,
            title: "",
            alt: "",
            width: 0,
            height: 0,
          };
        }
        const src = getImageUrl(item);
        if (!src) return null;
        return {
          id: item.id || item.publicId || `img-${i}`,
          src,
          title: String(item.title || item.caption || "").trim(),
          alt: String(item.alt || item.title || item.caption || "").trim(),
          width: Number(item.width) || 0,
          height: Number(item.height) || 0,
        };
      })
      .filter(Boolean);

    return { items: clean, hasContent: clean.length > 0 };
  }, [gallery]);

  if (!normalized.hasContent) return null;

  const VariantComponent = VARIANT_COMPONENTS[variant] || Masonry;
  const selected =
    selectedIndex != null ? normalized.items[selectedIndex] : null;

  const openImage = (image) => {
    const index = normalized.items.findIndex(
      (item) => item.id === image?.id || item.src === image?.src
    );
    setSelectedIndex(index >= 0 ? index : null);
  };

  const closeImage = () => setSelectedIndex(null);

  const showPrev = (event) => {
    event.stopPropagation();
    setSelectedIndex((prev) =>
      prev == null
        ? prev
        : (prev - 1 + normalized.items.length) % normalized.items.length
    );
  };

  const showNext = (event) => {
    event.stopPropagation();
    setSelectedIndex((prev) =>
      prev == null ? prev : (prev + 1) % normalized.items.length
    );
  };

  return (
    <>
      <VariantComponent gallery={normalized.items} openImage={openImage} />

      {selected && (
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

          {normalized.items.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              >
                ›
              </button>
            </>
          )}

          <div
            className="relative max-h-[90vh] max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selected.src}
              alt={selected.alt || selected.title || "Portfolio photo"}
              className="max-h-[82vh] max-w-full rounded-xl object-contain"
            />

            {selected.title && (
              <p className="mt-4 text-center text-sm font-medium text-white">
                {selected.title}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Gallery;