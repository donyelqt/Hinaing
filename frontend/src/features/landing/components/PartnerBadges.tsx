"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SEALS = [
  { src: "/baguio-city-seal.png", alt: "Seal of Baguio City", label: "Baguio City" },
  { src: "/cpdso.png", alt: "Seal of CPDSO Baguio", label: "CPDSO" },
  { src: "/incubator-baguio.png", alt: "Incubator Baguio mark", label: "Incubator Baguio" },
  { src: "/UC.png", alt: "Seal of UC Baguio", label: "UC Baguio" },
  { src: "/citcs.png", alt: "Seal of UC Baguio CITCS", label: "CITCS" },
];

const DWELL_MS = 2600;

export function PartnerBadges() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(
      () => setCurrent((i) => (i + 1) % SEALS.length),
      DWELL_MS,
    );
    return () => clearInterval(id);
  }, [paused]);

  return (
    <section className="bg-slate-50/80 border-t border-slate-200/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 xl:px-8">
        <div
          className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="flex items-end gap-2.5">
            {SEALS.map((seal, index) => (
              <button
                key={seal.src}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show ${seal.label}`}
                aria-current={index === current ? "true" : undefined}
                className={`motion-press relative h-14 w-14 shrink-0 rounded-full border bg-white transition-[transform,border-color,opacity] duration-200 ease-out motion-reduce:transition-none sm:h-16 sm:w-16 ${
                  index === current
                    ? "-translate-y-1 border-brand-from/60 opacity-100 shadow-sm"
                    : "border-slate-200 opacity-60"
                }`}
              >
                <Image
                  src={seal.src}
                  alt={seal.alt}
                  fill
                  sizes="64px"
                  className="object-contain p-1.5"
                />
              </button>
            ))}
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            {SEALS[current].label}
          </p>
        </div>

        <div className="space-y-1 sm:max-w-[16rem] sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Autonomous, Self-Learning &amp; Multi-Signal Verification
          </p>
          <p className="text-sm font-medium leading-snug text-slate-700">
            Sentiment monitoring system — thesis research project for Baguio City.
          </p>
        </div>
      </div>
    </section>
  );
}