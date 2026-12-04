
"use client";

import React from "react";

const Editorial = ({ gallery = [], openImage }) => {
  if (!gallery.length) return null;

  const featured = gallery[0];
  const supporting = gallery.slice(1);

  return (
    <section className="mt-12">
      {/* Gallery Header */}
      <div className="mb-6 flex items-end justify-between">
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

      {/* Editorial Layout */}
      <div className="grid gap-4 md:grid-cols-5">
        {/* Featured Image */}
        <button
          type="button"
          onClick={() => openImage(featured)}
          className="group relative min-h-[300px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-left md:col-span-3 md:min-h-[480px]"
        >
          <img
            src={featured.src}
            alt={featured.title || "Featured portfolio photo"}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

          {featured.title && (
            <div className="absolute bottom-5 left-5 right-5">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Featured
              </span>
              <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                {featured.title}
              </h3>
            </div>
          )}
        </button>

        {/* Supporting Images */}
        {supporting.length > 0 && (
          <div className="grid grid-cols-2 gap-3 md:col-span-2 md:grid-cols-1">
            {supporting.slice(0, 2).map((image, index) => (
              <button
                type="button"
                key={image.title || index}
                onClick={() => openImage(image)}
                className="group relative min-h-[150px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-left md:min-h-0"
              >
                <img
                  src={image.src}
                  alt={image.title || "Portfolio photo"}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                {image.title && (
                  <p className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white">
                    {image.title}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Remaining Images */}
      {supporting.length > 2 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {supporting.slice(2).map((image, index) => (
            <button
              type="button"
              key={image.title || index}
              onClick={() => openImage(image)}
              className="group relative h-44 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-left sm:h-52"
            >
              <img
                src={image.src}
                alt={image.title || "Portfolio photo"}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

              {image.title && (
                <p className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white">
                  {image.title}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default Editorial;
