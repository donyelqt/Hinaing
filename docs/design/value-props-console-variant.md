# Value props: the Console variants

Archived 2026-12-02. The Console and Console 2 variants of the Hinaing landing-page value-props section were designed as prototypes and the Field variant was promoted to production. The prototype route `frontend/src/app/prototypes/valueprops/` is deleted; this file is the only remaining record of these two variants.

## What the idea is

The Console variants answer one question: what if the value props were not described but shown? Instead of three marketing cards beside a screenshot, the section *is* the product. A single application window fills the content column and the three value props become three panes inside its own frame, so the reader looks at an instrument rather than at an illustration of one.

The frame is a 12-column bento on two rows. The alert pane claims seven columns and spans both rows; the focus table and the review queue take five columns each. Seven plus five is twelve, so no cell of the grid is left empty and no pane has to stretch to fill a void.

The panes are separated by rules, not by gaps and not by nested cards. A dashed rule is the print language the rest of the page already uses, and it lets three panes read as one surface. The window is the only element on the page that casts a shadow, which is what makes the whole thing read as a single object with weight rather than a row of floating tiles.

Console 2 is the same component, unchanged, dropped on an indigo ground with a blue bloom behind the window's lower edge. It is a re-skin, not a second idea: the structure, the numbers and the copy are identical, and the only variable is the ground colour.

## Console variant source

```tsx
import { BRIEF, DOCKET, FOCUS, SLIP, VALUE_PROPS } from "./data";
import { BrandWord, Meta, SectionHead, Stamp, Trace } from "./parts";

/* The hero's own thermal roll shows this distribution. Same product output,
   same numbers, reproduced here so the alert pane can report it too. */
const DISTRIBUTION = [
  { label: "Negative", value: 52, bar: "bg-rose-400" },
  { label: "Neutral", value: 31, bar: "bg-slate-300" },
  { label: "Positive", value: 17, bar: "bg-emerald-400" },
];

/* Variant. Console.

   The product itself, not a picture of it. One application window fills the
   wrap and the three value props are three panes inside its own frame. The
   window is a 12-column bento on two rows: the alert pane takes seven
   columns for both rows, the table and the queue take five each. Seven plus
   five is twelve, so there is no void anywhere in the frame.

   The panes are divided by rules, not by gaps and not by nested cards, and
   the window is the only thing on the page that casts a shadow. That is what
   makes it read as one instrument instead of a row of cards. */

const PANE = "min-w-0 p-6 sm:p-7";

/* Pane one. The alert panel: the count, the day's density, the sentiment
   breakdown, the rise, the stamp. The accent is the trace, and it appears
   once. */
function AlertPane() {
  const prop = VALUE_PROPS[0]!;

  return (
    <article
      className={`${PANE} flex flex-col border-b border-slate-200/80 lg:col-span-7 lg:row-span-2 lg:border-b-0 lg:border-r`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <Meta className="min-w-0 truncate">{prop.subject}</Meta>
        <Meta className="shrink-0 text-slate-400">{prop.metaShort}</Meta>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900">
        {prop.title}
      </h3>
      <p className="mt-2 max-w-prose text-pretty text-[15px] leading-relaxed text-slate-600">
        {prop.description}
      </p>

      <div className="mt-7 flex flex-1 flex-col justify-center">
        <Trace
          count={SLIP.count}
          unit={SLIP.countLabel}
          window={SLIP.window}
          rise={SLIP.rise}
        />
      </div>

      <div className="mt-6 rule-dashed pt-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
          Sentiment breakdown
        </p>
        <div
          className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
          aria-hidden="true"
        >
          {DISTRIBUTION.map((d) => (
            <span key={d.label} className={d.bar} style={{ width: `${d.value}%` }} />
          ))}
        </div>
        <dl className="mt-2.5 grid grid-cols-3 gap-2">
          {DISTRIBUTION.map((d) => (
            <div key={d.label} className="flex min-w-0 flex-col gap-0.5">
              <dd className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                {d.value}%
              </dd>
              <dt className="truncate font-mono text-[10px] uppercase tracking-wider text-slate-500">
                {d.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-7 flex items-center justify-between gap-3 rule-dashed pt-3">
        <Meta className="min-w-0 truncate text-slate-400">Console · live view</Meta>
        <Stamp tone="text-emerald-700">{SLIP.stamp}</Stamp>
      </div>
    </article>
  );
}

/* Pane two. The focus-area table. A real table, a semantic green on the one
   gain the console wants read, and one row marked. */
function FocusPane() {
  const prop = VALUE_PROPS[1]!;

  return (
    <article
      className={`${PANE} flex flex-col border-b border-slate-200/80 lg:col-span-5 lg:border-b-0`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <Meta className="min-w-0 truncate">Focus areas</Meta>
        <Meta className="shrink-0 text-slate-400">{prop.metaShort}</Meta>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900">
        {prop.title}
      </h3>
      <p className="mt-2 text-pretty text-[15px] leading-relaxed text-slate-600">
        {prop.description}
      </p>

      <table className="mt-5 w-full table-fixed border-collapse text-left">
        <caption className="sr-only">Focus areas by mentions in the last {prop.metaShort}</caption>
        <thead>
          <tr className="border-b border-slate-200">
            <th
              scope="col"
              className="py-1.5 font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-slate-400"
            >
              Topic
            </th>
            <th
              scope="col"
              className="w-14 py-1.5 text-right font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-slate-400"
            >
              Mentions
            </th>
            <th
              scope="col"
              className="w-12 py-1.5 text-right font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-slate-400"
            >
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {FOCUS.map((row, i) => {
            const gain = row.delta.startsWith("+");
            return (
              <tr key={row.label} className="border-b border-slate-100 last:border-b-0">
                <th scope="row" className="py-2.5 pr-2 text-left font-normal">
                  <span className="block truncate text-[15px] text-slate-700">
                    {i === 0 ? <span className="mark">{row.label}</span> : row.label}
                  </span>
                </th>
                <td className="py-2.5 text-right font-mono text-[15px] tabular-nums text-slate-900">
                  {row.value}
                </td>
                <td
                  className={`py-2.5 text-right font-mono text-[13px] tabular-nums ${
                    gain ? "text-emerald-700" : "text-slate-400"
                  }`}
                >
                  {row.delta}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </article>
  );
}

/* Pane three. The review queue: the claim as a quote, the evidence as a
   definition list, the ruling under an amber dot. */
function QueuePane() {
  const prop = VALUE_PROPS[2]!;

  return (
    <article className={`${PANE} flex flex-col lg:col-span-5`}>
      <div className="flex items-baseline justify-between gap-3">
        <Meta className="min-w-0 truncate">{DOCKET.subject}</Meta>
        <Meta className="shrink-0 text-slate-400">{prop.metaShort}</Meta>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-900">
        {prop.title}
      </h3>
      <p className="mt-2 text-pretty text-[15px] leading-relaxed text-slate-600">
        {prop.description}
      </p>

      <blockquote className="mt-5 border-l-2 border-slate-200 pl-4 text-[17px] font-medium leading-snug tracking-tight text-slate-900">
        “{DOCKET.claim}”
      </blockquote>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 rule-dashed pt-4">
        {DOCKET.evidence.map((item) => (
          <div key={item.label} className="flex min-w-0 items-baseline justify-between gap-2">
            <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
              {item.label}
            </dt>
            <dd className="min-w-0 truncate font-mono text-[12px] tabular-nums text-slate-800">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex items-start gap-2.5 pt-5">
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-[15px] font-medium leading-snug text-slate-900">{DOCKET.ruling}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{DOCKET.note}</p>
        </div>
      </div>
    </article>
  );
}

/* Two grounds. `paper` is the plain page. `indigo` drops the section into
   the deep blue so the white console window becomes the brightest thing in
   the frame and the blue bloom behind it reads as light from the window. */
export function ConsoleVariant({ ground = "paper" }: { ground?: "paper" | "indigo" }) {
  const indigo = ground === "indigo";

  return (
    <section
      className={`relative overflow-hidden ${
        indigo ? "c2-ground pb-56 pt-24" : "bg-slate-50 py-24"
      }`}
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 xl:px-8">
        <SectionHead
          tone={indigo ? "dark" : "light"}
          title={
            <>
              What Hinaing <BrandWord>gives your team</BrandWord>
            </>
          }
          lead="Instead of scrolling through endless comment threads, you get a concise view of what people are actually worried about and how those worries change over time."
        />

        <div className="relative">
          {indigo ? <div className="c2-bloom" aria-hidden="true" /> : null}
          <div className={`surface relative z-10 overflow-hidden ${indigo ? "c2-window" : ""}`}>
          <div className="chrome">
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="chrome-dot" />
              <span className="chrome-dot" />
              <span className="chrome-dot" />
            </div>
            <Meta className="min-w-0 truncate text-right">Console / Baguio City</Meta>
          </div>

          <div className="grid grid-flow-dense grid-cols-1 lg:grid-cols-12 lg:grid-rows-2">
            <AlertPane />
            <FocusPane />
            <QueuePane />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-dashed border-slate-200 px-6 py-2.5 sm:px-7">
            <Meta className="min-w-0 truncate text-slate-800">{BRIEF.verdict}</Meta>
            <Meta className="shrink-0 text-slate-400">{BRIEF.sources}</Meta>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}```

## Console 2 variant source

```tsx
import { ConsoleVariant } from "./variant-console";

/* Variant. Console 2.

   The same console window as Console 1, dropped onto the deep blue ground.
   The structure is unchanged on purpose. The window, the panes, the numbers
   and the copy are the product's own, so the only question this variant
   answers is what the section looks like when the instrument sits on colour
   instead of on paper.

   The ground is indigo with a blue bloom behind the window's lower edge, the
   way the reference image bleeds its field colour out from under the app
   window. The white window stays the brightest thing in the frame, and the
   blue channel leads every stop so the ground never reads as violet. */
export function Console2Variant() {
  return <ConsoleVariant ground="indigo" />;
}
```

## Shared parts and data the console needs

parts.tsx:

```tsx
import type { ReactNode } from "react";

/* The parts every variant shares.

   One rule set, one place. A variant that needs a new part adds it here
   rather than copying the print language into its own file. */

/* The section head. Left on the left line, the way layout-v4.md wants a
   section head placed. No eyebrow, no number. */
export function SectionHead({
  title,
  lead,
  tone = "light",
}: {
  title: ReactNode;
  lead: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <header className="mb-14 max-w-2xl space-y-4">
      <h2
        className={`text-balance text-3xl font-bold tracking-tight sm:text-4xl ${
          dark ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h2>
      <p
        className={`text-pretty text-lg leading-relaxed ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {lead}
      </p>
    </header>
  );
}

/* The product's own accent word, set the way the page sets it everywhere. */
export function BrandWord({ children }: { children: ReactNode }) {
  return (
    <span className="brand-gradient bg-clip-text text-transparent">{children}</span>
  );
}

/* A mono meta row. The hero's thermal roll runs its header this way. */
export function Meta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 ${className}`}
    >
      {children}
    </span>
  );
}

/* The ink stamp. Pressed, so it never sits perfectly clean. */
export function Stamp({ children, tone = "text-slate-500" }: { children: ReactNode; tone?: string }) {
  return (
    <span className={`stamp ${tone}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

/* The trace. A conversation-density band across the window.

   This is the product's own output, not decoration: it is labelled with its
   window and its count, and the reader can read the shape of the day off it.
   One accent, in tints. No second colour anywhere. */
export function Trace({
  count,
  unit,
  window,
  rise,
}: {
  count: string;
  unit: string;
  window: string;
  rise: string;
}) {
  /* A day of conversation density. The values are the alert pad's own counts. */
  const bars = [
    14, 11, 9, 12, 18, 24, 31, 27, 22, 19, 26, 38, 44, 39, 33, 28, 35, 47, 52, 44, 37, 31, 42, 56,
    61, 54, 46, 39, 33, 41, 49, 57, 52, 44, 38, 32, 29, 34, 42, 48, 43, 36, 30, 25, 29, 35, 41,
    37, 31, 26, 22, 28, 33, 30, 25, 21, 18, 23, 27, 24, 20, 17, 15, 19, 22, 18, 15, 13, 16, 19, 15,
  ];
  const peak = Math.max(...bars);

  return (
    <div className="space-y-3">
      <div className="flex h-16 items-end gap-[3px]" aria-hidden="true">
        {bars.map((b, i) => (
          <span
            key={i}
            className="trace-bar"
            style={{
              height: `${Math.max(6, (b / peak) * 100)}%`,
              opacity: 0.28 + (b / peak) * 0.72,
            }}
          />
        ))}
      </div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
          06:00 · {window}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-from">
          {rise}
        </span>
      </div>
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-3xl font-medium tabular-nums tracking-tight text-slate-900">
          {count}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          {unit}
        </span>
      </div>
    </div>
  );
}

/* The sheet's turned corner. The underside of the paper shows. */
export function CornerTurn() {
  return <span className="corner-turn" aria-hidden="true" />;
}

/* The fold. A crease catches light on one side and shades on the other. */
export function Fold({ side = "left" }: { side?: "left" | "right" }) {
  return (
    <span
      aria-hidden="true"
      className="fold"
      style={side === "right" ? { right: 0, transform: "scaleX(-1)" } : { left: 0 }}
    />
  );
}
```

data.ts:

```tsx
/* The section's data. One source of truth, so every variant shows the same
   product output and no variant invents its own numbers. */

export type ValueProp = {
  id: string;
  title: string;
  description: string;
  /* The subject the product works on, in the team's own words. */
  subject: string;
  /* The full provenance, for a panel with room for it. */
  meta: string;
  /* The same provenance in its shortest form, for a narrow margin. */
  metaShort: string;
};

export const VALUE_PROPS: ValueProp[] = [
  {
    id: "early-warning",
    title: "Early warning on critical issues",
    description:
      "Track conversations about water, traffic, safety, and services before they escalate into full-blown crises.",
    subject: "Water service interruptions",
    meta: "Baguio City · last 48 hours",
    metaShort: "48 hours",
  },
  {
    id: "actionable",
    title: "Actionable, not overwhelming",
    description:
      "Receive concise briefings with sentiment breakdowns and recommended focus areas instead of raw social media feeds.",
    subject: "Session Road traffic",
    meta: "Baguio City · last 7 days",
    metaShort: "7 days",
  },
  {
    id: "misinfo",
    title: "Signals on mis- and disinformation",
    description:
      "Surface patterns that may indicate rumors or false narratives so communications teams can respond quickly.",
    subject: "Flood-control project status",
    meta: "Baguio City · flagged for review",
    metaShort: "Flagged",
  },
];

/* What a duplicate slip off the alert pad reports. */
export const SLIP = {
  count: "1,284",
  countLabel: "conversations",
  rise: "+14% since 06:00",
  window: "48 hours",
  stamp: "Verified",
};

/* The focus areas the console groups conversations into. */
export const FOCUS: { label: string; value: string; delta: string }[] = [
  { label: "Water supply", value: "38", delta: "+14" },
  { label: "Traffic", value: "27", delta: "+6" },
  { label: "Waste collection", value: "19", delta: "-3" },
  { label: "Power interruptions", value: "16", delta: "+2" },
];

/* The briefing the console writes. */
export const BRIEF = {
  dateline: "Briefing 07",
  date: "30 November 2026",
  headline: "Cautious but engaged",
  body: [
    "Infrastructure and transport issues dominate this window. Support for the cleanup drive holds.",
    "Two focus areas surfaced. Everything else was folded out.",
  ],
  verdict: "13 of 13 sources verified",
  sources: "Web · Facebook · Reddit",
};

/* One claim the communications desk has to rule on. */
export const DOCKET = {
  subject: "Flood-control project status",
  claim: "The DPWH drainage project along Burnham Road has been completed.",
  evidence: [
    { label: "Source", value: "Facebook" },
    { label: "Threads", value: "3" },
    { label: "Comments", value: "412" },
    { label: "Earliest", value: "09:44" },
  ],
  ruling: "Not corroborated by city announcements",
  note: "Held for review by the communications desk.",
};
```

## Console-only CSS

Only the rules from `materials.ts` that the console variants use and the Field variant does not. The Field-only rules (`.paper`, `.field`, `.surface`, `.chrome`, `.chrome-dot`, `.fold`, `.corner-turn`, `.perf`, `.steel`, `.strip-edge`, `.rule-hair`) are deliberately omitted; the console still needs `.surface` and `.chrome` from the shared sheet.

```css
/* A ruled sheet. The rule is the console's own dashed print, the same one
   the hero's thermal roll uses. */
.rule-dashed {
  border-top: 1px dashed rgba(148, 163, 184, 0.55);
}

/* The ink stamp. Pressed, so it is never clean. */
.stamp {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.28rem 0.6rem;
  border: 2px solid currentColor;
  border-radius: 3px;
  font-family: var(--font-roboto-mono), ui-monospace, monospace;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  opacity: 0.72;
}

/* The trace. A conversation-density band across the window. */
.trace-bar {
  flex: 1 1 0;
  min-width: 2px;
  border-radius: 1px 1px 0 0;
  background: rgb(var(--brand-from-rgb));
}

/* The one highlighted value in a table. The accent appears once. */
.mark {
  border-radius: 4px;
  background: rgba(241, 92, 40, 0.1);
  padding: 1px 5px;
}

/* Console2. The console window on an indigo ground.

   The reference pattern: a light application window floating on a deep
   coloured field, with the field's colour bleeding out from behind the
   window's lower edge. The ground is indigo, not violet, so the blue channel
   leads in every stop. */
.c2-ground {
  background:
    radial-gradient(110% 78% at 50% 92%, #24407e 0%, #1a2d5e 34%, #121e40 66%, #0a1128 100%);
}

.c2-bloom {
  position: absolute;
  left: 50%;
  top: 100%;
  width: min(1240px, 132%);
  height: 560px;
  transform: translate(-50%, -42%);
  pointer-events: none;
  background: radial-gradient(
    38% 44% at 50% 50%,
    rgba(104, 152, 255, 0.86) 0%,
    rgba(70, 116, 224, 0.42) 40%,
    rgba(70, 116, 224, 0) 72%
  );
}

.c2-window {
  box-shadow:
    0 54px 110px -34px rgba(3, 8, 28, 0.88),
    0 18px 40px -20px rgba(3, 8, 28, 0.6),
    0 0 0 1px rgba(129, 160, 255, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}```

## Known defects in this design

- **WCAG contrast failures.** `variant-console.tsx:38` and the other `text-slate-400` meta rows (`#94a3b8` on `#ffffff`) measure 2.56:1, below the 4.5:1 floor for small text. `variant-console.tsx:85` and `:151` use `text-emerald-700` (`#059669` on `#ffffff`) at 3.77:1, also below 4.5:1.
- **Hand-rolled sentiment bar.** `variant-console.tsx:56-78` builds the sentiment breakdown from a local `DISTRIBUTION` array and inline `span` widths instead of reusing the shared `Trace` part in `parts.tsx:73-124`. The bar is `aria-hidden` and its numbers live only in the `dl`, so the visual and the accessible reading are two separate implementations of one idea.
- **`DISTRIBUTION` is local.** `variant-console.tsx:6-10` declares the sentiment distribution inside the console file, while every other data set the console renders (`VALUE_PROPS`, `SLIP`, `FOCUS`, `BRIEF`, `DOCKET`) comes from `data.ts`. The hero's thermal roll shows the same numbers from its own copy, so the two can drift.
- **Panes have no hover or press response.** The three `<article>` panes (`variant-console.tsx:32-89`, `:93-163`, `:165-210`) are static: no `hover:`, no `focus:`, no `active:`, and they are not focusable. They look like controls but behave like print.
- **Heading scale mismatch.** Each pane title is `text-lg` (`variant-console.tsx:42`, `:104`, `:175`) while the section `h2` in `parts.tsx:21-27` is `text-3xl sm:text-4xl` (36px at the `sm` step). The jump from 36px to 18px skips the 24px step, so the panes read as body copy with a bold face rather than as a second level.
- **Asymmetric padding on the Console 2 path.** `variant-console.tsx:220-223` gives the indigo branch `pb-56 pt-24` while the paper branch is `py-24`. Console 2 therefore carries 128px of extra bottom padding to make room for the bloom, and the section's height changes with the ground rather than with its content.
