import type { ReactNode } from "react";

/* The section head. Left on the left line, so every h1 and h2 starts on the
   container's edge. No eyebrow, no number. */
export function SectionHead({ title, lead }: { title: ReactNode; lead: string }) {
  return (
    <header className="mb-10 max-w-2xl space-y-3">
      <h2 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      <p className="text-pretty text-lg leading-relaxed text-slate-600">{lead}</p>
    </header>
  );
}

/* The product's own accent word, set the way the page sets it everywhere. */
export function BrandWord({ children }: { children: ReactNode }) {
  return <span className="brand-gradient bg-clip-text text-transparent">{children}</span>;
}

/* A mono meta row. The hero's thermal roll runs its header this way.
   Slate-500 is the floor: slate-400 reads 2.56:1 on white and fails AA. */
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
export function Stamp({
  children,
  tone = "text-slate-700",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span className={`vp-stamp ${tone}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}