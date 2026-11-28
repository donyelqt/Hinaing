"use client";

const DISTRIBUTION = [
  { label: "Negative", value: 52, bar: "bg-rose-400", dot: "bg-rose-400" },
  { label: "Neutral", value: 31, bar: "bg-slate-300", dot: "bg-slate-300" },
  { label: "Positive", value: 17, bar: "bg-emerald-400", dot: "bg-emerald-400" },
];

const SECTIONS = [
  {
    theme: "Infrastructure",
    dot: "bg-rose-400",
    text: "text-slate-700",
    line: "Bypass Road segment targets chronic congestion on Kennon and Session.",
  },
  {
    theme: "Public Safety",
    dot: "bg-amber-400",
    text: "text-slate-700",
    line: "Slope monitoring urged after the Guisad Surong landslide.",
  },
  {
    theme: "Environment",
    dot: "bg-emerald-400",
    text: "text-slate-700",
    line: "Tree cutting linked to falling air quality and lost pine cover.",
  },
];

/* Dispatch.
   The snapshot as a printed field report. Monospace metadata, dashed rules,
   a perforated tear line, and a received stamp. The paper metaphor carries
   the provenance claim: a briefing you can table at coordination. */
export function DispatchCard() {
  return (
    <figure className="relative w-full max-w-[440px] rounded-lg border border-slate-300 bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-dashed border-slate-300 px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">
        <span>Snapshot 6h</span>
        <span>1 platform</span>
      </div>

      <div className="px-5 py-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-brand-from">
          Overall sentiment
        </p>
        <p className="mt-2 text-xl font-semibold leading-snug tracking-tight text-slate-900">
          Cautious but engaged
        </p>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-slate-600">
          Infrastructure and transport issues dominate, but support remains high for cleanup and tourism.
        </p>

        <div className="mt-5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          {DISTRIBUTION.map((d) => (
            <span key={d.label} className={d.bar} style={{ width: `${d.value}%` }} />
          ))}
        </div>
        <dl className="mt-2.5 grid grid-cols-3 gap-2">
          {DISTRIBUTION.map((d) => (
            <div key={d.label} className="flex items-baseline gap-1.5">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${d.dot}`} aria-hidden="true" />
              <dd className="font-mono text-sm font-semibold tabular-nums text-slate-900">{d.value}%</dd>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{d.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-5 space-y-3 border-t border-dashed border-slate-300 pt-4">
          {SECTIONS.map((s) => (
            <div key={s.theme}>
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-700">
                <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
                {s.theme}
              </p>
              <p className={`mt-1 text-pretty text-[13px] leading-relaxed ${s.text}`}>{s.line}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative border-t border-dashed border-slate-300 px-5 py-3">
        <figcaption className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            13/13 verified
          </span>
          <span className="text-slate-400">0 hallucinations</span>
        </figcaption>
      </div>
    </figure>
  );
}