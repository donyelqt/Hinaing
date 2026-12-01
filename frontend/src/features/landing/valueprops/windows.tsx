import { BRIEF, DOCKET, FOCUS, SLIP } from "./data";
import { Meta, Stamp } from "./parts";
/* The three product windows the section shows working.
   Each is the console's own output at true size, not a picture of it. */

/* The alert pad's duplicate. The count, the day's shape, the rise. */
export function OverviewWindow() {
  const days = [42, 58, 47, 66, 74, 96, 62];
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="vp-surface">
      <div className="vp-chrome">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="vp-chrome-dot" />
          <span className="vp-chrome-dot" />
          <span className="vp-chrome-dot" />
        </div>
        <Meta>Overview</Meta>
        <Meta>{SLIP.window}</Meta>
      </div>

      <div className="p-4 sm:p-5">
        <dl className="grid grid-cols-3 gap-3">
          {[
            { label: "Chatter", value: SLIP.count, delta: "+14.2%", up: true },
            { label: "Topics", value: "4", delta: "+1.1%", up: true },
            { label: "Flagged", value: "3", delta: "-0.3", up: false },
          ].map((stat) => (
            <div key={stat.label}>
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {stat.label}
              </dt>
              <dd className="mt-1 font-mono text-lg font-medium tabular-nums tracking-tight text-slate-900">
                {stat.value}
              </dd>
              <dd
                className={`font-mono text-[10px] tabular-nums ${
                  stat.up ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {stat.delta}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <Meta>Conversations by day</Meta>
          <Meta>Peak {SLIP.count}</Meta>
        </div>

        <div className="mt-2 flex h-24 items-end gap-1.5" aria-hidden="true">
          {days.map((height, i) => (
            <span
              key={labels[i]}
              className="flex-1 rounded-t-[3px]"
              style={{
                height: `${height}%`,
                background: i === 5 ? "rgb(var(--brand-from-rgb))" : "rgba(15,23,42,0.09)",
              }}
            />
          ))}
        </div>
        <div
          className="mt-1.5 flex justify-between font-mono text-[9px] text-slate-500"
          aria-hidden="true"
        >
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* The console's focus-area table. One row carries the accent. */
export function FocusWindow() {
  return (
    <div className="vp-surface">
      <div className="vp-chrome">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="vp-chrome-dot" />
          <span className="vp-chrome-dot" />
          <span className="vp-chrome-dot" />
        </div>
        <Meta>Focus areas</Meta>
        <Meta>{SLIP.window}</Meta>
      </div>

      <div className="p-4 sm:p-5">
        <div className="rounded-lg border border-slate-200/80">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80">
                <th className="px-2.5 py-2 font-mono text-[9px] font-normal uppercase tracking-[0.14em] text-slate-500 sm:px-3">
                  Topic
                </th>
                <th className="px-2.5 py-2 text-right font-mono text-[9px] font-normal uppercase tracking-[0.14em] text-slate-500 sm:px-3">
                  Mentions
                </th>
                <th className="px-2.5 py-2 text-right font-mono text-[9px] font-normal uppercase tracking-[0.14em] text-slate-500 sm:px-3">
                  Change
                </th>
              </tr>
            </thead>
            <tbody>
              {FOCUS.map((focus, i) => (
                <tr
                  key={focus.label}
                  className={i === 0 ? "bg-slate-50/70" : "border-t border-slate-100"}
                >
                  <td className="px-2.5 py-2.5 text-[13px] text-slate-800 sm:px-3">
                    {i === 0 ? <span className="vp-mark">{focus.label}</span> : focus.label}
                  </td>
                  <td className="px-2.5 py-2.5 text-right font-mono text-[13px] tabular-nums text-slate-900 sm:px-3">
                    {focus.value}
                  </td>
                  <td
                    className={`px-2.5 py-2.5 text-right font-mono text-[13px] tabular-nums sm:px-3 ${
                      focus.delta.startsWith("+") ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {focus.delta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-3">
          <Meta>Two areas surfaced. The rest folded out.</Meta>
          <Meta>{BRIEF.verdict}</Meta>
        </div>
      </div>
    </div>
  );
}

/* The docket. A dark ground, so the white surface carries the frame. */
export function DocketWindow() {
  return (
    <div className="vp-surface">
      <div className="vp-chrome">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="vp-chrome-dot" />
          <span className="vp-chrome-dot" />
          <span className="vp-chrome-dot" />
        </div>
        <Meta>Claim review</Meta>
        <Stamp tone="text-amber-800">Held</Stamp>
      </div>

      <div className="p-4 sm:p-5">
        <Meta className="text-amber-800">{DOCKET.subject}</Meta>
        <blockquote className="mt-2 text-[15px] font-medium leading-snug tracking-tight text-slate-900">
          “{DOCKET.claim}”
        </blockquote>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
          {DOCKET.evidence.map((item) => (
            <div key={item.label} className="flex items-baseline justify-between gap-2">
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {item.label}
              </dt>
              <dd className="font-mono text-[12px] tabular-nums text-slate-800">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-amber-50 px-3 py-2.5">
          <span
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[13px] font-medium leading-snug text-slate-900">{DOCKET.ruling}</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-slate-600">{DOCKET.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export const WINDOWS = [OverviewWindow, FocusWindow, DocketWindow];