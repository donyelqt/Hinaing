"use client";

const DISTRIBUTION = [
  { label: "Negative", value: 52, bar: "bg-rose-400" },
  { label: "Neutral", value: 31, bar: "bg-slate-300" },
  { label: "Positive", value: 17, bar: "bg-emerald-400" },
];

const SECTIONS = [
  { theme: "Infrastructure", line: "Bypass Road segment targets chronic congestion on Kennon and Session." },
  { theme: "Public Safety", line: "Slope monitoring urged after the Guisad Surong landslide." },
  { theme: "Environment", line: "Tree cutting linked to falling air quality and lost pine cover." },
];

/* The tear edge repeats every 3% across the width, so it stays even whatever
   the card measures. 6px is the tooth depth. */
const TEAR = `polygon(
  0 0, 100% 0,
  100% calc(100% - 6px),
  97% 100%, 94% calc(100% - 6px), 91% 100%, 88% calc(100% - 6px),
  85% 100%, 82% calc(100% - 6px), 79% 100%, 76% calc(100% - 6px),
  73% 100%, 70% calc(100% - 6px), 67% 100%, 64% calc(100% - 6px),
  61% 100%, 58% calc(100% - 6px), 55% 100%, 52% calc(100% - 6px),
  49% 100%, 46% calc(100% - 6px), 43% 100%, 40% calc(100% - 6px),
  37% 100%, 34% calc(100% - 6px), 31% 100%, 28% calc(100% - 6px),
  25% 100%, 22% calc(100% - 6px), 19% 100%, 16% calc(100% - 6px),
  13% 100%, 10% calc(100% - 6px), 7% 100%, 4% calc(100% - 6px),
  0 100%
)`;

/* Thermal.
   The snapshot as a grocery thermal roll. Pure white stock, no frame, a torn
   bottom edge, monospace throughout. The stock carries the metaphor, so the
   border and the radius go. */
export function DispatchCard() {
  return (
    <div
      className="w-full max-w-[440px] bg-white pb-1.5"
      style={{
        filter:
          "drop-shadow(0 18px 28px rgba(15, 23, 42, 0.10)) drop-shadow(0 3px 6px rgba(15, 23, 42, 0.08))",
      }}
    >
      <figure
        className="relative w-full bg-white"
        style={{
          clipPath: TEAR,
          backgroundImage:
            "linear-gradient(to bottom, rgba(255,255,255,0) calc(100% - 14px), rgba(15,23,42,0.07) 100%)",
        }}
      >
      <div className="flex items-center justify-between border-b border-dashed border-slate-200 px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">
        <span>Snapshot 6h</span>
        <span>1 platform</span>
      </div>

      <div className="px-5 py-5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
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
              <dd className="font-mono text-sm font-semibold tabular-nums text-slate-900">{d.value}%</dd>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{d.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-5 space-y-3 border-t border-dashed border-slate-200 pt-4">
          {SECTIONS.map((s) => (
            <div key={s.theme}>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-800">
                {s.theme}
              </p>
              <p className="mt-1 text-pretty text-[13px] leading-relaxed text-slate-600">{s.line}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-dashed border-slate-200 px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-slate-500">
        <span className="text-slate-800">13/13 verified</span>
        <span>0 hallucinations</span>
      </div>
      </figure>
    </div>
  );
}