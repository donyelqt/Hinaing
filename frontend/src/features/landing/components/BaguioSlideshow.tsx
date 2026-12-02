"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

/* The ledger's photo panel.

   It sits in the free band below the ledger's bottom border, on the left,
   flush with the ledger card's own left border. The panel reads as part of
   the docket's block, not as a separate object dropped beside it. The
   panel's top edge clears that border by 28px, so it never hangs from or
   touches it: the ledger keeps its baseline, and the panel floats clear of it.

   The black access badge owns the right edge and hangs from the same border.
   The two never touch: the panel runs left from the signature's edge, and
   the badge hangs on the far right, so the band reads as two separate
   objects rather than one crowded row.

   One landing-page rule holds the placement: the root is absolute inside the
   ledger card purely as a positioning context, left-anchored on the
   signature's own left edge and stepped by responsive widths. The frame is a
   3:2 landscape rectangle at every width, so no photograph is ever cropped
   to fit.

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

/* Each photo holds for four seconds. Auto-advance stops on hover, on focus,
   when the tab is hidden, and under reduced motion. */
const DWELL_MS = 4000;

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
      className="pointer-events-auto absolute left-0 top-[calc(100%+28px)] z-10 w-[calc(100%-176px)] max-w-[176px] sm:w-[340px] sm:max-w-none lg:w-[440px] xl:w-[560px]"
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
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 440px, (min-width: 640px) 340px, 176px"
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
      </div>

      {/* The controls sit over the photo's lower right on wide frames, where
          there is room. On a phone the frame is too small to carry a pair of
          36px targets, so they move below it and the photograph stays
          unobstructed. They move below the photo's left edge rather than
          its right, because the ledger's access badge hangs on the right and
          swings across that side of the band when it is pulled. */}
      <div className="absolute left-0 top-full mt-2 flex gap-1.5 sm:bottom-3 sm:left-auto sm:right-3 sm:top-auto sm:mt-0 sm:gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous photo"
          className="motion-press flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-slate-800 sm:h-11 sm:w-11"
          style={{ touchAction: "manipulation" }}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" focusable="false">
            <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next photo"
          className="motion-press flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-slate-800 sm:h-11 sm:w-11"
          style={{ touchAction: "manipulation" }}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true">
            <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}