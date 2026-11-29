import { Sparkles } from "lucide-react";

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

const DISTRIBUTION = [
  { label: "Negative", value: 54, bar: "bg-rose-400" },
  { label: "Neutral", value: 30, bar: "bg-slate-300" },
  { label: "Positive", value: 16, bar: "bg-emerald-400" },
];

const INSIGHTS = [
  "Consider a focused update on water scheduling in barangays with repeated outage complaints over the last week.",
  "Coordinate with traffic management for peak-hour interventions on Session Road and Marcos Highway.",
  "Amplify positive narratives around cleanup drives to balance the current negative tilt.",
];

export function LivePreviewSection() {
  return (
    <section
      id="live-preview"
      className="relative overflow-hidden bg-slate-50 py-24"
    >

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 xl:px-8">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
              <Sparkles className="h-3 w-3" />
              <span>Intelligent Analysis</span>
            </div>

            <h2 className="text-balance text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl leading-tight">
              A briefing that feels like a colleague, <br className="hidden lg:block" />
              <span className="brand-gradient bg-clip-text text-transparent">not a dashboard.</span>
            </h2>

            <p className="max-w-xl text-pretty text-lg text-slate-600 leading-relaxed">
              Inside the console, you can generate snapshots that summarise overall sentiment, highlight the most
              important issues, and flag potential misinformation for review. Each briefing is tuned to the time window
              and focus areas you care about.
            </p>

            <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                Sources: Facebook & Reddit
              </span>
              <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                Window: last 48 hours
              </span>
            </div>
          </div>

          <div className="relative bg-white p-5 pb-1.5 shadow-card" style={{ clipPath: TEAR }}>
            <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold uppercase tracking-wide text-slate-600">
                Sample briefing
              </span>
              <span>Generated for: last 48 hours</span>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overall summary</p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  Public mood is strained around transport and water, but support remains strong for cleanup and
                  community initiatives.
                </p>
              </div>

              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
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

              <div className="space-y-3 text-xs text-slate-700">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Actionable insights</p>
                <ul className="space-y-2">
                  {INSIGHTS.map((line, i) => (
                    <li
                      key={i}
                      className="flex gap-3 border-t border-dashed border-slate-200 pt-2 first:border-t-0 first:pt-0"
                    >
                      <span className="font-mono text-[10px] tabular-nums text-slate-400">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-pretty">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                <span className="rounded-full bg-slate-100 px-3 py-1">Configured by: your team</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}