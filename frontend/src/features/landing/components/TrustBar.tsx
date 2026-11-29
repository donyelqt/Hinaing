const ITEMS = [
  { k: "Focus", v: "Baguio City & nearby" },
  { k: "Sources", v: "Facebook & Reddit" },
  { k: "Signals", v: "Mis/disinformation" },
];

const NOTE = "Designed with LGU planners, crisis responders, and communications teams in mind.";

export function TrustBar() {
  return (
    <section className="border-y border-slate-100 bg-white/80">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 xl:px-8">
        <div className="rounded border border-slate-300 bg-white sm:max-w-[22rem]">
          <dl className="divide-y divide-slate-200 font-mono text-[10px] uppercase tracking-widest">
            {ITEMS.map((item) => (
              <div key={item.k} className="flex items-baseline justify-between gap-3 px-3 py-2">
                <dt className="shrink-0 text-slate-400">{item.k}</dt>
                <span className="flex-1 border-b border-dotted border-slate-300" aria-hidden="true" />
                <dd className="text-slate-700">{item.v}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-slate-200 px-3 py-2 text-pretty text-[11px] text-slate-500">
            {NOTE}
          </p>
        </div>
      </div>
    </section>
  );
}