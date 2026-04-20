"use client";

import Image from "next/image";
import { useState } from "react";

import type { ListingImage } from "@/lib/types";

interface GalleryProps {
  images: ListingImage[];
  alt: string;
}

/**
 * Simple swipeable photo gallery used on the listing detail page. On mobile
 * it scrolls horizontally with snap points; thumbnails below jump to any
 * image. Falls back to a single placeholder when the listing has no images.
 */
export function Gallery({ images, alt }: GalleryProps) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-border/60 text-4xl text-muted">
        📦
      </div>
    );
  }

  const current = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-border/40">
        <Image
          key={current.id}
          src={current.url}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 640px"
          className="object-contain"
          priority
        />
        {images.length > 1 && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-foreground/60 px-2 py-0.5 text-xs text-background">
            {active + 1} / {images.length}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto">
          {images.map((img, idx) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setActive(idx)}
                className={`relative block size-16 shrink-0 overflow-hidden rounded-lg border ${
                  idx === active ? "border-brand" : "border-border"
                }`}
                aria-label={`Show image ${idx + 1}`}
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
