import { FAQ_ITEMS } from "../constants";
import { Plus, Minus } from "lucide-react";

export function FAQSection() {
  return (
    <section id="faq" className="relative bg-white bg-grid-pattern py-24">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 xl:px-8">
        <div className="mb-16 text-center space-y-4">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Frequently asked
          </h2>
          <p className="mx-auto max-w-2xl text-pretty text-lg text-slate-600 leading-relaxed">
            A quick overview of what the prototype does today and how teams can think about using it.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-3xl border border-slate-100 bg-slate-50/50 transition-[background-color,border-color,box-shadow] duration-200 ease-out open:bg-white open:shadow-lg open:shadow-slate-200/50 open:border-violet-100 motion-reduce:transition-none"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-left [&::-webkit-details-marker]:hidden">
                <span className="text-base font-bold text-slate-900 group-hover:text-brand-from transition-colors">
                  {item.question}
                </span>
                <span className="shrink-0 rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition-[transform,border-color,background-color,color] duration-200 ease-out group-hover:border-brand-to/40 group-hover:text-brand-from group-open:rotate-45 group-open:bg-violet-50 group-open:text-brand-from motion-reduce:transition-none motion-reduce:group-open:rotate-0">
                  <Plus className="h-4 w-4 block group-open:hidden" />
                  <Minus className="h-4 w-4 hidden group-open:block" />
                </span>
              </summary>
              <div className="animate-fade-up-soft px-6 pb-6 pt-0 text-base leading-relaxed text-slate-600 motion-reduce:animate-none">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}



