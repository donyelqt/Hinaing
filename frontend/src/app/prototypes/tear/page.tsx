"use client";

import { useEffect, useRef, useState } from "react";

/* The cut is where you click. The blade starts at the left edge, travels to the
   click x, and the paper left of it falls away. Both halves are inset() clips on
   the same x, so the cut is dead straight and together they are the whole card. */
const CUT_MS = 420; // blade travel to the click point
const MIN_CUT = 0.04; // never cut a sliver thinner than this
const MAX_CUT = 0.96;

/* Physics for the falling offcut, all in one place. Gravity in px/s², the
   sideways flutter that makes paper swing rather than drop like a stone, the
   damping that settles the swing, and the distance that fades it out. */
const GRAVITY = 5200;
const FLUTTER = 1500;
const DAMPING = 0.9;
const SPIN = 0.8;
const FADE_DISTANCE = 150;
const KILL_DISTANCE = 240;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const sheetClip = (cut: number) => `inset(0 0 0 ${(cut * 100).toFixed(3)}%)`;
const offcutClip = (cut: number) => `inset(0 ${(100 - cut * 100).toFixed(3)}% 0 0)`;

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

/* The printed roll. Rendered twice: once as the sheet, once inside the falling
   offcut, so the print cuts with the paper instead of staying behind. */
function Roll() {
  return (
    <>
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
    </>
  );
}

export function DispatchCard() {
  const [cut, setCut] = useState(0);
  const [spent, setSpent] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);
  const offcut = useRef<HTMLDivElement | null>(null);
  const raf = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reduced.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const drop = (node: HTMLDivElement | null) => {
    if (!node || reduced.current) return;

    cancelAnimationFrame(raf.current);
    let x = 0;
    let vx = 0;
    let y = 0;
    let vy = 0;
    let angle = 0;
    let spin = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // The offcut is nudged away from the blade, then gravity takes it.
      vx += 700 * dt;
      vx *= DAMPING;
      x += vx * dt;

      vy += GRAVITY * dt;
      y += vy * dt;

      spin += Math.sin(now / 90) * FLUTTER * dt * 0.4;
      spin *= DAMPING;
      angle += spin * dt * SPIN;

      node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
      node.style.opacity = String(Math.max(0, 1 - y / FADE_DISTANCE));

      if (y < KILL_DISTANCE) {
        raf.current = requestAnimationFrame(tick);
      } else {
        node.style.display = "none";
        raf.current = 0;
      }
    };

    raf.current = requestAnimationFrame(tick);
  };

  const cutAt = (event: React.MouseEvent<HTMLDivElement>) => {
    if (spent || !wrap.current) return;
    const rect = wrap.current.getBoundingClientRect();
    const target = clamp((event.clientX - rect.left) / rect.width, MIN_CUT, MAX_CUT);
    setSpent(true);

    const node = offcut.current;
    if (reduced.current) {
      // No travel: the cut is simply made and the offcut is gone.
      setCut(target);
      if (node) node.style.display = "none";
      return;
    }

    const from = cut;
    const begin = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - begin) / CUT_MS, 1);
      // ease-out: the blade starts fast and settles into the cut.
      const eased = 1 - Math.pow(1 - t, 3);
      setCut(from + (target - from) * eased);
      if (t < 1) {
        raf.current = requestAnimationFrame(step);
      } else {
        raf.current = 0;
        drop(node);
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  return (
    <div
      ref={wrap}
      onClick={cutAt}
      className="relative w-full max-w-[440px] cursor-crosshair select-none"
    >
      <figure
        className="relative w-full bg-white pb-1.5 shadow-card"
        style={{ clipPath: sheetClip(cut) }}
      >
        <Roll />
      </figure>

      {/* The offcut: the same sheet, clipped to the left of the blade. */}
      <div
        ref={offcut}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white shadow-card"
        style={{ clipPath: offcutClip(cut), transformOrigin: "left center" }}
      >
        <Roll />
      </div>

      {/* The blade, drawn only while the cut is being made. */}
      {spent && cut < MAX_CUT && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-slate-300"
          style={{ left: `${cut * 100}%` }}
        />
      )}
    </div>
  );
}

export default function TearPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-6 pb-28">
      <DispatchCard />
    </main>
  );
}