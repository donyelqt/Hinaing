import { VALUE_PROPS } from "../valueprops/data";
import { BrandWord, SectionHead } from "../valueprops/parts";
import { WINDOWS } from "../valueprops/windows";
import "../valueprops/field.css";

/* The field is not decoration. It is the same drafting surface the console's
   analyst works on, and the surface floating on it is the console's own
   output at true size. One ground per row, each a deeper blue: sky, blue,
   indigo. The bloom sits at the same point on all three, so the light
   direction and the crosshair stay put and only the hue deepens. */
const GROUNDS = [
  "radial-gradient(120% 110% at 26% 8%, #eaf2fa 0%, #cfe0f0 30%, #a8c6e2 56%, #7ba3c9 80%, #5b83ad 100%)",
  "radial-gradient(120% 110% at 74% 6%, #dcebf9 0%, #b3d0ea 32%, #7fadd6 60%, #4d7fb0 84%, #2f5c8a 100%)",
  "radial-gradient(120% 110% at 30% 96%, #2b3f63 0%, #1e2d4a 34%, #131d33 66%, #0a1020 100%)",
];

export function ValuePropsSection() {
  return (
    <section
      id="product"
      className="relative border-t border-slate-200 bg-slate-50 py-20"
      data-visual=""
    >
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 xl:px-8">
        <SectionHead
          title={
            <>
              What Hinaing <BrandWord>gives your team</BrandWord>
            </>
          }
          lead="Instead of scrolling through endless comment threads, you get a concise view of what people are actually worried about and how those worries change over time."
        />

        <div className="space-y-4">
          {VALUE_PROPS.map((prop, i) => {
            const Window = WINDOWS[i];
            const dark = i === 2;

            return (
              <article
                key={prop.id}
                className="group grid items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-brand-to/40 hover:shadow-[0_12px_32px_-16px_rgb(var(--brand-from-rgb)_/_0.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
              >
                <div
                  className={`vp-field flex min-h-[260px] items-center justify-center p-4 sm:p-8 ${
                    dark ? "vp-field--dark" : ""
                  }`}
                  style={{ background: GROUNDS[i] }}
                >
                  <div className="w-full max-w-[380px]">
                    <Window />
                  </div>
                </div>

                <div className="flex flex-col justify-center px-6 py-6 sm:px-9">
                  <h3 className="text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">
                    {prop.title}
                  </h3>
                  <p className="mt-2.5 max-w-md text-pretty text-base leading-relaxed text-slate-600">
                    {prop.description}
                  </p>
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
                      {prop.subject}
                    </span>
                    <span aria-hidden="true" className="h-px min-w-2 flex-1 bg-slate-200" />
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                      {prop.metaShort}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}