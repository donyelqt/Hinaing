import Link from "next/link";

export function FinalCTASection() {
  return (
    <section className="relative overflow-hidden border-t border-slate-100 bg-gradient-to-b from-slate-50 to-white">
      <div className="relative mx-auto max-w-6xl px-4 py-12 text-center sm:px-6 lg:py-16 xl:px-8">
        <h2 className="text-balance text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Start monitoring public sentiment in Baguio today
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm text-slate-600 sm:text-base">
          Use the console to explore a live prototype, generate sentiment snapshots, and understand how residents talk
          about issues that matter.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/app"
            className="motion-press inline-flex items-center justify-center rounded-xl brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-12px_rgb(var(--brand-from-rgb)_/_0.4)] transition-[filter,box-shadow] duration-200 ease-out hover:brightness-[1.04] hover:shadow-[0_12px_32px_-16px_rgb(var(--brand-from-rgb)_/_0.35)] motion-reduce:transition-none"
          >
            Open console
          </Link>
          <Link
            href="mailto:hello@hinaing.ai"
            className="motion-press inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition-[border-color,color,box-shadow] duration-200 ease-out hover:border-brand-to/40 hover:text-brand-from hover:shadow-[0_4px_12px_-4px_rgb(var(--brand-from-rgb)_/_0.12)] motion-reduce:transition-none"
          >
            Talk to us
          </Link>
        </div>
        <p className="mt-8 text-xs text-slate-500 sm:mt-10">
          Baguio photography:{" "}
          <a
            href="https://unsplash.com/photos/a-view-of-a-city-from-the-top-of-a-hill-EZ5E9Lt8x2c"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-slate-300 underline-offset-2 text-slate-700 hover:decoration-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 rounded-sm"
          >
            Jeff Ebue
          </a>
          ,{" "}
          <a
            href="https://unsplash.com/photos/an-aerial-view-of-a-city-surrounded-by-mountains-ozLMmLSa5Bw"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-slate-300 underline-offset-2 text-slate-700 hover:decoration-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 rounded-sm"
          >
            Manosim
          </a>
          ,{" "}
          <a
            href="https://unsplash.com/photos/a-town-in-the-mountains-1pwpsrjAy4E"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-slate-300 underline-offset-2 text-slate-700 hover:decoration-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 rounded-sm"
          >
            Ivanarc
          </a>
          , and{" "}
          <a
            href="https://unsplash.com/photos/aerial-view-of-city-buildings-during-daytime-IgbzCPujiZQ"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-slate-300 underline-offset-2 text-slate-700 hover:decoration-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 rounded-sm"
          >
            Johan Roxas
          </a>{" "}
          on Unsplash.
        </p>
      </div>
    </section>
  );
}
