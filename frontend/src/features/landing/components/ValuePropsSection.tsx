import { Activity, AlertTriangle, Signal } from "lucide-react";
import { VALUE_PROPS } from "../constants";

const ICONS = [Activity, Signal, AlertTriangle];

const TILTS = ["-rotate-1", "rotate-1", "-rotate-2"];

export function ValuePropsSection() {
  return (
    <section id="product" className="relative border-t border-slate-200 bg-slate-50 bg-grid-pattern py-24">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 xl:px-8">
        <div className="mb-12 max-w-2xl mx-auto text-center space-y-4">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What Hinaing <span className="brand-gradient bg-clip-text text-transparent">gives your team</span>
          </h2>
          <p className="text-pretty text-lg text-slate-600 leading-relaxed">
            Instead of scrolling through endless comment threads, you get a concise view of what people are actually
            worried about and how those worries change over time.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VALUE_PROPS.map((item, index) => {
            const Icon = ICONS[index] ?? Activity;

            return (
              <div
                key={item.title}
                className={`group relative flex min-h-[15rem] flex-col overflow-hidden rounded border border-slate-300 bg-white transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-brand-to/40 hover:shadow-[0_12px_32px_-16px_rgb(var(--brand-from-rgb)_/_0.25)] motion-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 motion-reduce:rotate-0 ${TILTS[index % TILTS.length]}`}
              >
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-slate-500">
                    Item {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    className="h-5 w-5 text-slate-400 transition-[transform,color] duration-200 ease-out group-hover:-rotate-6 group-hover:text-brand-from motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-1 flex-col border-l-2 border-brand-from/50 px-5 py-5">
                  <h3 className="text-lg font-bold leading-snug text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-pretty text-base leading-relaxed text-slate-600">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}