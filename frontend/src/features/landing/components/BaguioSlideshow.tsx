"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

/* The ledger's photo panel.

   It sits in the free band below the ledger's bottom border, to the left of
   the black Hinaing badge. The panel's own top edge clears that border by
   28px, so it never hangs from or touches it: the badge keeps the docket's
   hanging motion, and the panel floats clear of it.

   One landing-page rule holds the placement: the root is absolute inside the
   ledger card purely as a positioning context, right-anchored by responsive
   offsets that step with the width tiers. The frame is a 3:2 landscape
   rectangle at every width, so no photograph is ever cropped to fit.

   Auto-advance stops on hover, on focus, when the tab is hidden, and when the
   reader asked for reduced motion. Reduced motion also cuts the crossfade to
   an instant switch. */

const SLIDES = [
  {
    src: "/baguio/city-hill-view.jpg",
    alt: "Baguio City seen from a hillside, with the skyline below and cloud over the ridges",
  },
  {
    src: "/baguio/valley-and-mountains.jpg",
    alt: "Aerial view of a valley town ringed by forested mountains",
  },
  {
    src: "/baguio/mountain-town.jpg",
    alt: "A town on a ridge with the Cordillera mountains behind it",
  },
  {
    src: "/baguio/hillside-neighbourhood.jpg",
    alt: "Houses climbing a green hillside above the city",
  },
];

const DWELL_MS = 5200;

export function BaguioSlideshow() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (paused || reduced || document.hidden) return;
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [paused, reduced]);

  useEffect(() => {
    if (paused || reduced || hidden) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), DWELL_MS);
    return () => window.clearInterval(id);
  }, [paused, reduced, hidden]);

  const step = useCallback((delta: number) => {
    setIndex((i) => (i + delta + SLIDES.length) % SLIDES.length);
  }, []);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Baguio photographs"
      className="pointer-events-auto absolute right-[177px] top-[calc(100%+28px)] z-10 w-[164px] sm:right-[197px] sm:w-[248px] lg:right-[197px] lg:w-[316px] xl:right-[197px] xl:w-[376px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          step(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          step(1);
        }
      }}
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-lg border border-slate-900/10 bg-slate-100 shadow-[0_18px_40px_-24px_rgba(2,6,23,0.35)]">
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            data-active={i === index ? "true" : undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SLIDES.length}`}
            aria-hidden={i === index ? undefined : true}
            className={`absolute inset-0 transition-opacity duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              i === index ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              sizes="(min-width: 1280px) 376px, (min-width: 1024px) 316px, (min-width: 640px) 248px, 164px"
              priority={i === 0}
              loading={i === 0 ? "eager" : "lazy"}
              className="object-cover"
            />
          </div>
        ))}

        {/* Slide changes are announced here, and this line is the only text
            inside the panel. */}
        <p className="sr-only" aria-live="polite">
          {`Photo ${index + 1} of ${SLIDES.length}`}
        </p>

        <div className="absolute bottom-3 right-3 flex gap-1">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous photo"
            className="motion-press flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-slate-800"
            style={{ touchAction: "manipulation" }}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true" focusable="false">
              <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next photo"
            className="motion-press flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-slate-800"
            style={{ touchAction: "manipulation" }}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}