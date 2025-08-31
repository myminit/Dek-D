"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

export default function Banner({ items = [] }) {
 
  const base = useMemo(() => items.slice(0, 3), [items]);
  if (base.length === 0) return null;

  
  const COPIES = 6; 
  const slides = useMemo(
    () =>
      Array.from({ length: base.length * COPIES }, (_, i) => {
        const b = base[i % base.length];
        return { ...b, _k: `${i}-${b.id ?? i % base.length}` };
      }),
    [base]
  );

  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const [showControls, setShowControls] = useState(false);

 
  const rafIdRef = useRef(null);
  const lastTsRef = useRef(0);
  const hoveringRef = useRef(false);
  const manualAnimatingRef = useRef(false);

  
  const SPEED_PX_PER_SEC = 80;

  
  const spanPxRef = useRef(0);
  const midStartIndexRef = useRef(0);

  const getCardCenterX = (i) => {
    const el = itemRefs.current[i];
    const cont = containerRef.current;
    if (!el || !cont) return 0;
    const rect = el.getBoundingClientRect();
    const cRect = cont.getBoundingClientRect();
    const centerInViewport = rect.left + rect.width / 2;
    const centerInContent = cont.scrollLeft + (centerInViewport - cRect.left);
    return centerInContent;
  };

  
  useEffect(() => {
    const cont = containerRef.current;
    if (!cont || slides.length === 0) return;

    
    const init = () => {
      const n = base.length;
      const midStart = n * Math.floor(COPIES / 2); 
      midStartIndexRef.current = midStart;

      const midIdx = midStart + 1; 
      const targetLeft = getCardCenterX(midIdx) - cont.clientWidth / 2;
      cont.scrollLeft = targetLeft;

     
      const span = Math.abs(
        getCardCenterX(midStart + n) - getCardCenterX(midStart)
      );
      spanPxRef.current = span;

      startTicker();
    };

    
    const id = requestAnimationFrame(init);
    return () => cancelAnimationFrame(id);
    
  }, [slides.length]);

  
  const startTicker = () => {
    stopTicker();
    lastTsRef.current = 0;
    rafIdRef.current = requestAnimationFrame(tick);
  };
  const stopTicker = () => {
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = null;
    lastTsRef.current = 0;
  };

  
  const tick = (ts) => {
    const cont = containerRef.current;
    if (!cont) return;

    if (lastTsRef.current === 0) lastTsRef.current = ts;
    const dt = ts - lastTsRef.current;
    lastTsRef.current = ts;

    if (!hoveringRef.current && !manualAnimatingRef.current) {
      const dx = (SPEED_PX_PER_SEC * dt) / 1000;
      cont.scrollLeft += dx;

      
      const span = spanPxRef.current || 0;
      if (span > 0) {
        const centerNow = cont.scrollLeft + cont.clientWidth / 2;
        const refCenter = getCardCenterX(midStartIndexRef.current);
        if (centerNow - refCenter > span) {
          cont.scrollLeft -= span;
        }
      }
    }

    rafIdRef.current = requestAnimationFrame(tick);
  };

  
  const scrollToNeighbor = (dir) => {
    const cont = containerRef.current;
    if (!cont) return;

    manualAnimatingRef.current = true;

    const centerX = cont.scrollLeft + cont.clientWidth / 2;
    
    const n = base.length;
    let start = midStartIndexRef.current - n;
    let end = midStartIndexRef.current + n * 2;
    start = Math.max(0, start);
    end = Math.min(slides.length - 1, end);

    let cur = start;
    let best = Infinity;
    for (let i = start; i <= end; i++) {
      const d = Math.abs(getCardCenterX(i) - centerX);
      if (d < best) {
        best = d;
        cur = i;
      }
    }

    const target = dir === "right" ? cur + 1 : cur - 1;
    const targetLeft = getCardCenterX(target) - cont.clientWidth / 2;
    cont.scrollTo({ left: targetLeft, behavior: "smooth" });

    setTimeout(() => {
      manualAnimatingRef.current = false;
    }, 500);
  };

 
  const onEnter = () => {
    hoveringRef.current = true;
    setShowControls(true);
  };
  const onLeave = () => {
    hoveringRef.current = false;
    setShowControls(false);
  };

  
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") {
        startTicker();
      } else {
        stopTicker();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div
      className="relative w-full"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* ปุ่มควบคุม */}
      {showControls && (
        <>
          <button
            onClick={() => scrollToNeighbor("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
            aria-label="Previous"
          >
            <ChevronLeftIcon className="h-6 w-6" />
          </button>
          <button
            onClick={() => scrollToNeighbor("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
            aria-label="Next"
          >
            <ChevronRightIcon className="h-6 w-6" />
          </button>
        </>
      )}

      
      <div
        ref={containerRef}
        className="flex gap-4 overflow-x-auto scrollbar-none"
        style={{
         
          scrollSnapType: "none",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {slides.map((b, idx) => (
          <Link
            key={b._k}
            href={b.href || "#"}
            aria-label={b.title || ""}
            ref={(el) => (itemRefs.current[idx] = el)}
            className="relative shrink-0 group"
            style={{
              width: "43.43vw",
              minWidth: "43.43vw",
              scrollSnapAlign: "center",
            }}
            onClick={(e) => {
             
              e.preventDefault();
              const cont = containerRef.current;
              if (!cont) return;
              manualAnimatingRef.current = true;
              const targetLeft = getCardCenterX(idx) - cont.clientWidth / 2;
              cont.scrollTo({ left: targetLeft, behavior: "smooth" });
              setTimeout(() => (manualAnimatingRef.current = false), 500);
            }}
          >
            <div className="relative h-80 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
              <Image
                src={b.image}
                alt={b.title || ""}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="43.43vw"
                priority={idx < 3}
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
    </div>
  );
}
