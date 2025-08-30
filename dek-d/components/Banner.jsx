import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

export default function Banner({ items = [] }) {
  const containerRef = useRef(null);
  const [hoverSide, setHoverSide] = useState(null); // "left" | "right" | null

  if (!items?.length) return null;

  // Scroll function
  const scroll = (direction) => {
    const container = containerRef.current;
    if (!container) return;

    const scrollAmount = container.clientWidth * 0.33; // scroll ~1/3 container

    // When scrolling to the right, go to the next image
    if (direction === "right") {
      container.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });

      // Check if we've reached the last item, if so, reset to first item
      if (
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth
      ) {
        container.scrollLeft = 0; // Scroll back to the first image
      }
    }
    // When scrolling to the left, go to the previous image
    else if (direction === "left") {
      container.scrollBy({
        left: -scrollAmount,
        behavior: "smooth",
      });

      // Check if we've reached the first item, if so, reset to the last item
      if (container.scrollLeft <= 0) {
        container.scrollLeft = container.scrollWidth - container.clientWidth; // Scroll to the last image
      }
    }
  };

  // เริ่มจากซ้ายสุด
  useEffect(() => {
    const container = containerRef.current;
    if (container) container.scrollLeft = 0; // start from the first image
  }, []);

  return (
    <div className="relative w-full">
      {/* Buttons */}
      {hoverSide === "left" && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
        >
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
      )}
      {hoverSide === "right" && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
        >
          <ChevronRightIcon className="h-6 w-6" />
        </button>
      )}

      {/* Banner */}
      <div
        ref={containerRef}
        className="flex gap-4 overflow-x-auto scrollbar-none"
        style={{
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
        onMouseLeave={() => setHoverSide(null)}
      >
        {items.map((b, idx) => (
          <Link
            key={b.id}
            href={b.href || "#"}
            className="relative shrink-0"
            aria-label={b.title}
            onMouseEnter={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const middle = window.innerWidth / 2;
              setHoverSide(
                rect.left + rect.width / 2 < middle ? "left" : "right"
              );
            }}
            style={{
              scrollSnapAlign: "start",
              width: "43.43vw", // Adjust width for 3 items visible
              minWidth: "43.43vw",
              marginLeft: idx === 0 ? "-16vw" : "0", // Make left item partially visible
              marginRight: idx === items.length - 1 ? "-16vw" : "0", // Make right item partially visible
            }}
          >
            <div className="group relative h-80 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
              <Image
                src={b.image}
                alt={b.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="43.43vw"
                priority
              />
              {b.badge && (
                <span className="absolute left-3 top-3 rounded-full bg-orange-600/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow">
                  {b.badge}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* ซ่อน scrollbar */}
      <style jsx>{`
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
