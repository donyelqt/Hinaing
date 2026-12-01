"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Signature } from "./Signature";
import { CaseTag } from "./CaseTag";
import { BaguioSlideshow } from "./BaguioSlideshow";

const SEALS = [
  { src: "/baguio-city-seal.png", alt: "Seal of Baguio City", label: "Baguio City" },
  { src: "/cpdso.png", alt: "Seal of CPDSO Baguio", label: "CPDSO" },
  { src: "/incubator-baguio.png", alt: "Incubator Baguio mark", label: "Incubator Baguio" },
  { src: "/UC.png", alt: "Seal of UC Baguio", label: "UC Baguio" },
  { src: "/citcs.png", alt: "Seal of UC Baguio CITCS", label: "CITCS" },
];

const FACTS = [
  { k: "Focus", v: "Baguio City & nearby" },
  { k: "Sources", v: "Facebook & Reddit" },
  { k: "Signals", v: "Mis/disinformation" },
];

const KICKER = "Autonomous, Self-Learning & Multi-Signal Verification";
const BODY = "Sentiment monitoring system — thesis research project for Baguio City.";
const NOTE = "Designed with LGU planners, crisis responders, and communications teams in mind.";
const SEAL_CAPTION = "Organization seals shown for reference. Not a government product.";

const DWELL_MS = 2600;

export function PartnerBadges() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setCurrent((i) => (i + 1) % SEALS.length), DWELL_MS);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <section className="border-t border-slate-200/50 bg-slate-50/80">
      <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-[340px] sm:px-6 sm:pb-[340px] lg:pb-[340px] xl:px-8 xl:pb-[420px]">
        <div className="relative rounded border border-slate-300 bg-white">
          <div
            className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="flex flex-col items-center gap-2.5 sm:items-start sm:gap-3">
              <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:gap-4">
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
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
                {SEAL_CAPTION}
              </p>
            </div>

            <div className="sm:max-w-[18rem] sm:text-right">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-brand-from">
                {KICKER}
              </p>
              <p className="mt-1 text-pretty text-[13px] font-medium leading-snug text-slate-700">
                {BODY}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-slate-200 font-mono text-[10px] uppercase tracking-widest">
            {FACTS.map((fact) => (
              <div key={fact.k} className="flex items-baseline justify-between gap-3 px-4 py-2 sm:px-5">
                <dt className="shrink-0 text-slate-400">{fact.k}</dt>
                <span className="flex-1 border-b border-dotted border-slate-300" aria-hidden="true" />
                <dd className="text-slate-700">{fact.v}</dd>
              </div>
            ))}
          </dl>

          <p className="border-t border-slate-200 px-4 py-2.5 text-pretty text-[11px] text-slate-500 sm:px-5">
            {NOTE}
          </p>

          {/* The signature sits on the ledger's own baseline, under the last
              ruled row, the way a hand signs a docket. */}
          <div className="border-t border-slate-200 px-4 py-3 sm:px-5">
            <Signature />
          </div>

          {/* The photo panel sits in the free band below the ledger's bottom
              border, on the left, flush with the ledger card's own left
              border, so it reads as part of the docket's block. Its top edge
              clears that border, so it never hangs from it. The black access
              card keeps the far right of the band to itself. The section's
              bottom padding makes room for the panel's height. */}
          <BaguioSlideshow />

          {/* The case tag hangs off the ledger's bottom border. Its split ring
              is hooked over the edge, so the card hangs below the docket
              rather than sitting inside it. The section's bottom padding makes
              room for the card to hang into. */}
          <CaseTag className="right-2 sm:right-4" />
        </div>
      </div>
    </section>
  );
}