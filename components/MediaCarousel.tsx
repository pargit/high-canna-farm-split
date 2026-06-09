"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isVideo } from "@/lib/format";

// Touch-responsive media carousel (PRD Feature 1). Renders images via next/image
// and .mp4 URLs as muted, looping, playsinline <video> that autoplays on the
// active slide. Chevrons + dots appear only when there's more than one asset.
export function MediaCarousel({
  media,
  sizes = "100vw",
  priority = false,
  rounded = true,
}: {
  media: string[];
  sizes?: string;
  priority?: boolean;
  rounded?: boolean;
}) {
  const multiple = media.length > 1;
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: multiple });
  const [selected, setSelected] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    // Initial index is 0 (the state default); just subscribe to changes.
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  // Play the active slide's video, reset the others (PRD: autoplay on swipe view).
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === selected) {
        void v.play().catch(() => {});
      } else {
        v.pause();
        v.currentTime = 0;
      }
    });
  }, [selected, media]);

  return (
    <div className={`relative aspect-square w-full overflow-hidden bg-gray-100 ${rounded ? "rounded-2xl" : ""}`}>
      <div className="h-full overflow-hidden" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {media.map((url, i) => (
            <div key={`${url}-${i}`} className="relative h-full min-w-0 flex-[0_0_100%]">
              {isVideo(url) ? (
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  className="h-full w-full object-cover"
                  src={url}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <Image
                  src={url}
                  alt=""
                  fill
                  sizes={sizes}
                  priority={priority && i === 0}
                  className="object-cover"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {multiple && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => emblaApi?.scrollPrev()}
            className="absolute start-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/55"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => emblaApi?.scrollNext()}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/55"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {media.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to item ${i + 1}`}
                onClick={() => emblaApi?.scrollTo(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === selected ? "w-4 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
