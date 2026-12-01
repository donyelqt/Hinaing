"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

/* The ledger's photograph docket.

   It hangs off the ledger's bottom border beside the access card, so the
   docket reads as a docket: ruled paper at the top, a photo print clipped
   below it, and the black Hinaing badge clipped beside the print. Both
   lower objects hang from the same edge, so they share one baseline.

   The print keeps a true 3:2 frame, so no photograph is ever cropped to fit.
   The track scrolls with native snap, so the browser owns the motion and
   keyboard users get the same scrolling behaviour for free. Nothing is
   transformed into place, so no synthetic motion runs when the page is idle.

   Auto-advance stops on hover, on focus, when the tab is hidden, and when
   the reader asked for reduced motion. */

const SLIDES = [
  {
    src: "/baguio/city-hill-view.jpg",
    alt: "Baguio City seen from a hillside, with the skyline below and cloud over the ridges",
    place: "Baguio City",
    credit: "Jeff Ebue",
    href: "https://unsplash.com/photos/a-view-of-a-city-from-the-top-of-a-hill-EZ5E9Lt8x2c",
  },
  {
    src: "/baguio/valley-and-mountains.jpg",
    alt: "Aerial view of a valley town ringed by forested mountains",
    place: "Benguet",
    credit: "Manosim",
    href: "https://unsplash.com/photos/an-aerial-view-of-a-city-surrounded-by-mountains-ozLMmLSa5Bw",
  },
  {
    src: "/baguio/mountain-town.jpg",
    alt: "A town on a ridge with the Cordillera mountains behind it",
    place: "Mountain Province",
    credit: "Ivanarc",
    href: "https://unsplash.com/photos/a-town-in-the-mountains-1pwpsrjAy4E",
  },
  {
    src: "/baguio/hillside-neighbourhood.jpg",
    alt: "Houses climbing a green hillside above the city",
    place: "Baguio City",
    credit: "Johan Roxas",
    href: "https://unsplash.com/photos/aerial-view-of-city-buildings-during-daytime-IgbzCPujiZQ",
  },
];

const DWELL_MS = 5200;

export function BaguioSlideshow() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const slideTo = useCallback(
    (next: number) => {
      const track = trackRef.current;
      const card = track?.children[next] as HTMLElement | undefined;
      if (!track || !card) return;
      const i = (next + SLIDES.length) % SLIDES.length;
      track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: reduced ? "auto" : "smooth" });
      setIndex(i);
    },
    [reduced],
  );

  /* The reader can swipe or drag the track, so the caption follows the
     scroll instead of only following the buttons. */
  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i += 1) {
      const card = track.children[i] as HTMLElement;
      const dist = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setIndex(best);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      slideTo(index + 1);
    }, DWELL_MS);
    return () => window.clearInterval(id);
  }, [paused, reduced, index, slideTo]);

  const slide = SLIDES[index];

  return (
    <section
      aria-label="Baguio City photographs"
      aria-roledescription="carousel"
      className="pointer-events-auto absolute right-[166px] top-full z-10 w-[min(340px,calc(100%_-_166px))] sm:right-[174px] sm:w-[min(340px,calc(100%_-_174px))]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          slideTo(index - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          slideTo(index + 1);
        }
      }}
    >
      <div className="rounded-xl border border-slate-300 bg-white p-2 shadow-[0_22px_48px_-30px_rgba(2,6,23,0.55)]">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className={`flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            reduced ? "" : "scroll-smooth"
          }`}
        >
          {SLIDES.map((s, i) => (
            <figure
              key={s.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              className="relative w-full shrink-0 snap-start"
            >
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-slate-200">
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 640px) 174px, 380px"
                  priority
                  loading="eager"
                  className="object-cover"
                />
              </div>
            </figure>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 px-1 pt-2">
          <p className="min-w-0 font-mono text-[10px] uppercase leading-tight tracking-widest text-slate-500">
            <span className="text-slate-700">{slide.place}</span>
            <span aria-hidden="true"> / </span>
            <a
              href={slide.href}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-slate-300 underline-offset-2 hover:text-slate-700"
            >
              {slide.credit}
              <span className="hidden sm:inline"> on Unsplash</span>
            </a>
          </p>

          <div className="flex shrink-0 items-center gap-1">
            <div className="hidden items-center gap-0.5 sm:flex">
              {SLIDES.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => slideTo(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index}
                  className="flex h-8 w-8 items-center justify-center"
                >
                  <span
                    className={`block rounded-full transition-colors ${
                      i === index ? "h-1.5 w-1.5 bg-slate-700" : "h-1 w-1 bg-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => slideTo(index - 1)}
              aria-label="Previous photo"
              className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => slideTo(index + 1)}
              aria-label="Next photo"
              className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
