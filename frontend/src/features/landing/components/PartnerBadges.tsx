"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";

export function PartnerBadges() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Array of images for the slideshow - add more images as needed
  const images = [
    {
      src: "/baguio-city-seal.png",
      alt: "Official seal of Baguio City",
    },
    {
      src: "/UC.png",
      alt: "Official seal of UC Baguio",
    },
    {
      src: "/citcs.png",
      alt: "Official seal of UC Baguio - CITCS",
    },
    // Add more images here as needed for the slideshow
    // {
    //   src: "/university-logo.png", // Replace with actual university logo
    //   alt: "University research partner logo",
    // },
    // {
    //   src: "/research-logo.png", // Replace with actual research logo
    //   alt: "Research methodology logo",
    // }
  ];

  useEffect(() => {
    if (images.length <= 1) return; // No need to animate if there's only one image

    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
        setIsAnimating(false);
      }, 500); // Match the transition duration
    }, 4000); // Change image every 4 seconds (including transition time)

    return () => clearInterval(interval);
  }, [images.length]);

  // Pause animation on hover
  const handleMouseEnter = () => {
    setIsAnimating(true);
  };

  const handleMouseLeave = () => {
    setIsAnimating(false);
  };

  return (
    <section className="bg-slate-50/80 border-t border-slate-200/50">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center sm:justify-between gap-6 px-4 py-6 text-xs text-slate-500 sm:px-6 xl:px-8">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div
            ref={containerRef}
            className="relative h-28 w-28 overflow-hidden rounded-full border border-slate-200 bg-white flex-shrink-0 shadow-sm"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="relative w-full h-full overflow-hidden rounded-full">
              {images.map((image, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-transform duration-500 ease-out ${
                    index === currentImageIndex
                      ? "translate-x-0 z-20"
                      : index < currentImageIndex
                        ? "-translate-x-full z-10"
                        : "translate-x-full z-10"
                  } ${
                    isAnimating
                      ? "transition-transform duration-500 ease-out"
                      : ""
                  }`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="100px"
                    className={`object-contain ${
                      image.src === "/citcs.png" ? "p-0 scale-150" : "p-1.5"
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Animated border effect */}
            <div className="absolute inset-0 rounded-full border border-transparent bg-gradient-to-r from-brand-from/20 via-brand-from/20 to-brand-to/20 [mask-composite:intersect] [mask:radial-gradient(ellipse_at_center,white_70%,transparent_90%)] animate-spin-slow motion-reduce:animate-none" />
          </div>
          <div className="space-y-1 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Autonomous, Self-Learning & Multi-Signal Verification</p>
            <p className="text-sm font-medium text-slate-700 leading-snug">
              Sentiment monitoring system — thesis research project for Baguio City.
            </p>
          </div>
        </div>
        {/* Validation card. Brushed metal plate, laser-etched IBM mark. */}
        <div className="w-full sm:w-auto">
          <div
            className="relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl p-4 text-slate-100 shadow-card sm:w-[300px] sm:p-5"
            style={{
              backgroundImage:
                "repeating-linear-gradient(115deg, #2b2f36 0 2px, #24282e 2px 4px)",
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
              aria-hidden="true"
            />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-slate-400">
                  Validated and Evaluated
                </span>
                <Image
                  src="/ibm.svg"
                  alt="IBM"
                  width={72}
                  height={29}
                  className="h-[18px] w-auto shrink-0 opacity-70 brightness-0 invert"
                  priority
                />
              </div>

              <p className="text-pretty text-[13px] font-semibold leading-snug tracking-tight">
                Former Senior Software Engineer at IBM
              </p>

              <div className="flex items-end justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                <span>System Architecture</span>
                <span>US Based</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

