
"use client";

import React from "react";

const Grid = ({ gallery = [], openImage }) => {
  if (!gallery.length) return null;

  return (
    <section className="mt-12">
      {/* Gallery Header */}
      <div className="mb-5 flex items-end justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Visual Portfolio
          </span>

          <h2 className="mt-1 text-2xl font-bold text-white">
            Photo Gallery
          </h2>
        </div>

        <span className="text-xs text-slate-500">
          {gallery.length} photos
        </span>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {gallery.map((image, index) => (
          <button
            type="button"
            key={image.title || index}
            onClick={() => openImage(image)}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-left"
          >
            <img
              src={image.src}
              alt={image.title || "Portfolio photo"}
              loading="lazy"
              className="h-44 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56 lg:h-64"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />

            {/* Image Title */}
            {image.title && (
              <p className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white">
                {image.title}
              </p>
            )}

            {/* Hover Indicator */}
            <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              <span className="text-lg">+</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default Grid;
