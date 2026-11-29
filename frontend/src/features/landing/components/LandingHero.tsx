"use client";

import { DispatchCard } from "./DispatchCard";
import Image from "next/image";
import { Command, Eye } from "lucide-react";
import { KeyboardButton } from "@/components/ui/keyboard-button";
import { ParticleCurve } from "./ParticleCurve";

function DataScientistBadge() {
  return (
    <div className="w-full">
      <div className="inline-flex -rotate-1 flex-col gap-1 rounded-sm border-2 border-brand-from/70 px-3 py-2 motion-reduce:rotate-0">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-brand-from/70 font-mono text-xs font-bold tabular-nums text-brand-from">
            19
          </span>
          <span className="flex flex-col">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-brand-from">
              Civic Agent Harness
            </span>
            <span className="font-mono text-[9px] uppercase tracking-widest text-brand-from/60">
              Autonomous data scientists
            </span>
          </span>
        </div>
        <span className="border-t border-brand-from/25 pt-1 font-mono text-[9px] uppercase tracking-widest text-brand-from/70">
          Hire your 1st AI team for good governance
        </span>
        <a
          href="#live-preview"
          className="motion-press inline-flex items-center gap-1.5 self-start border-t border-brand-from/25 pt-1 font-mono text-[9px] font-bold uppercase tracking-widest text-brand-from transition-colors duration-150 ease-out hover:text-brand-to motion-reduce:transition-none"
        >
          View sample briefing
          <Eye className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function ValidationCard() {
  return (
    <div className="w-full shrink-0 sm:w-[240px]">
      <div
        className="relative aspect-[1.586/1] w-full overflow-hidden rounded-xl p-3.5 text-slate-100 shadow-card"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, #2b2f36 0 2px, #24282e 2px 4px)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
          aria-hidden="true"
        />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.16em] text-slate-400">
              Validated and Evaluated
            </span>
            <Image
              src="/ibm.svg"
              alt="IBM"
              width={72}
              height={29}
              className="h-3.5 w-auto shrink-0 opacity-70 brightness-0 invert"
              priority
            />
          </div>
          <p className="text-pretty text-[11px] font-semibold leading-snug tracking-tight">
            Former Senior Software Engineer at IBM
          </p>
          <div className="flex items-end justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">
            <span>System Architecture</span>
            <span>US Based</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingHero() {

  return (
    <section className="relative overflow-hidden bg-slate-50 bg-grid-pattern">

      {/* Particle curve, ported from omp.sh. Flipped on Y so the arc sweeps
          from the lower left up to the upper right, like the reference. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="[transform:scaleY(-1)] absolute inset-0">
          <ParticleCurve />
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-16 xl:px-8">
        {/* Left Content */}
        <div className="flex flex-col justify-center space-y-6 lg:max-w-2xl z-10">
          <div className="border-y-2 border-double border-slate-300 py-1.5">
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-widest">
              <span className="font-bold text-slate-700">Built for Baguio City teams</span>
              <span className="text-slate-500">Thesis grade research · novel AI architecture</span>
            </p>
          </div>

          <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.1]">
              Monitor public sentiment <br />
              <span className="sunray">
                before it becomes a crisis.
              </span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-slate-600">
              Hinaing turns noisy Web, Facebook, and Reddit conversations into clear, actionable briefings so Baguio City
              decision-makers can respond faster and plan better.
            </p>
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-px shrink-0 bg-brand-from" aria-hidden="true" />
              <p className="max-w-lg text-[12px] font-bold uppercase leading-relaxed tracking-[0.2em] text-brand-from/80">
                The agentic AI that actually works for your better future — not just hard-coded logic
              </p>
            </div>

            <dl className="grid grid-cols-3 divide-x divide-slate-300 border-y border-slate-300">
              <div className="py-2.5 pl-0 pr-4">
                <dd className="font-mono text-xl font-semibold leading-none tracking-tight tabular-nums text-slate-900">
                  4.3k+
                </dd>
                <dt className="mt-1.5 font-mono text-[9px] uppercase tracking-widest text-slate-500">
                  Conversations
                </dt>
              </div>
              <div className="px-4 py-2.5">
                <dd className="font-mono text-xl font-semibold leading-none tracking-tight tabular-nums text-slate-900">
                  40+
                </dd>
                <dt className="mt-1.5 font-mono text-[9px] uppercase tracking-widest text-slate-500">
                  Barangays
                </dt>
              </div>
              <div className="py-2.5 pl-4 pr-0">
                <dd className="font-mono text-xl font-semibold leading-none tracking-tight tabular-nums text-slate-900">
                  3
                </dd>
                <dt className="mt-1.5 font-mono text-[9px] uppercase tracking-widest text-slate-500">
                  Major channels
                </dt>
              </div>
            </dl>
            <div className="flex flex-col gap-4 sm:flex-row-reverse sm:items-stretch">
              <DataScientistBadge />
              <ValidationCard />
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <KeyboardButton
              variant="primary"
              size="md"
              icon={<Command className="h-4 w-4" />}
              badge="⌘K"
              href="/app"

            >
              Open Console
            </KeyboardButton>
          </div>
        </div>

        {/* Right Content (3D Card) */}
        <div className="relative lg:flex-1 w-full perspective-1000 flex items-center justify-center lg:justify-end">
          <div className="relative w-full max-w-[440px]">
            <DispatchCard />
          </div>
        </div>
      </div>
    </section>
  );
}




