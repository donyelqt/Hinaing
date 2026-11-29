"use client";

import { useEffect, useRef } from "react";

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

/* The sheet's own coordinate system. The displacement map is built in this
   space and `gradientUnits="userSpaceOnUse"` pins its falloff to the cursor
   here too, so the dent stays under the pointer while the sheet leans. */
const SHEET_W = 440;
const SHEET_H = 500;
const DENT_RX = 230;
const DENT_DEPTH = 78;

/* Motion gains, all in one place. */
const GAIN_TILT = 15; // deg of lean at the far edge
const GAIN_AIR_TILT = 13; // extra deg from pointer speed
const GAIN_LIFT = 26; // px the sheet rises under the pointer
const GAIN_AIR_LIFT = 30; // extra px from pointer speed
const GAIN_SHRINK = 0.03; // scale lost at full depth
const GAIN_AIR_SHRINK = 0.02;
const CREASE_FLOOR = 0.16;
const CREASE_GAIN = 0.62;
const AIR_CREASE_GAIN = 0.55;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* One shared crease map. Every crease is a soft fold: a light side and a dark
   side meeting at a 1px line. */
const CREASES = [
  { top: "12%", left: "8%", width: "62%", rotate: "-14deg", light: "rgba(255,255,255,0.85)", dark: "rgba(15,23,42,0.10)" },
  { top: "26%", left: "46%", width: "48%", rotate: "22deg", light: "rgba(255,255,255,0.70)", dark: "rgba(15,23,42,0.08)" },
  { top: "44%", left: "4%", width: "70%", rotate: "-6deg", light: "rgba(255,255,255,0.80)", dark: "rgba(15,23,42,0.09)" },
  { top: "58%", left: "38%", width: "58%", rotate: "11deg", light: "rgba(255,255,255,0.65)", dark: "rgba(15,23,42,0.07)" },
  { top: "72%", left: "10%", width: "66%", rotate: "-19deg", light: "rgba(255,255,255,0.75)", dark: "rgba(15,23,42,0.08)" },
  { top: "86%", left: "44%", width: "50%", rotate: "8deg", light: "rgba(255,255,255,0.60)", dark: "rgba(15,23,42,0.06)" },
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
   border and the radius go. The sheet is also a height field: a gaussian dent
   rides under the pointer and the surface is displaced toward it, so the roll
   sags and billows instead of tilting as one rigid plane. */
export function DispatchCard({
  suspended = false,
  onCut,
}: {
  suspended?: boolean;
  onCut?: (at: number) => void;
}) {
  const wrap = useRef<HTMLDivElement | null>(null);
  const sheet = useRef<HTMLElement | null>(null);
  const creaseLayer = useRef<HTMLDivElement | null>(null);
  const svg = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = wrap.current;
    const card = sheet.current;
    const creases = creaseLayer.current;
    const feDisplacement = svg.current?.querySelector("feDisplacementMap") ?? null;
    const radial = svg.current?.querySelector("radialGradient") ?? null;
    const image = svg.current?.querySelector("feImage") ?? null;
    if (!el || !card || !creases || !feDisplacement || !radial || !image) return;
    if (suspended) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = SHEET_W;
    let h = SHEET_H;
    let targetX = 0.5;
    let targetY = 0.5;
    let x = 0.5;
    let y = 0.5;
    let depth = 0;
    let targetDepth = 0;
    let frame = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let air = 0;
    let targetAir = 0;

    const onMove = (event: PointerEvent) => {
      if (reduced.matches) return;
      const rect = el.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      targetX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      targetY = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      // Hovering the sheet is what loads it. Depth is the load, air is the
      // speed of the pointer across that load.
      targetDepth = 1;

      const now = performance.now();
      const dt = Math.max(now - lastT, 8);
      const moved = Math.hypot(event.clientX - lastX, event.clientY - lastY);
      targetAir = clamp(moved / dt / 1.6, 0, 1);
      lastX = event.clientX;
      lastY = event.clientY;
      lastT = now;
    };
    const onLeave = () => {
      // Let the load decay in the loop. Clearing it here would snap the sheet
      // flat, and the next frame would write the stale value back.
      targetDepth = 0;
      targetAir = 0;
      lastT = 0;
    };

    const tick = () => {
      x += (targetX - x) * 0.16;
      y += (targetY - y) * 0.16;
      depth += (targetDepth - depth) * 0.12;
      air += (targetAir - air) * 0.2;
      targetAir *= 0.92;

      const dx = (x - 0.5) * 2;
      const dy = (y - 0.5) * 2;
      const rx = (-dy * GAIN_TILT * depth - dy * GAIN_AIR_TILT * air).toFixed(2);
      const ry = (dx * GAIN_TILT * depth + dx * GAIN_AIR_TILT * air).toFixed(2);
      const lift = (depth * GAIN_LIFT + air * GAIN_AIR_LIFT).toFixed(2);
      const scale = (1 - depth * GAIN_SHRINK - air * GAIN_AIR_SHRINK).toFixed(4);
      const amount = (depth * DENT_DEPTH + air * DENT_DEPTH * 0.7).toFixed(2);

      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0, ${-lift}px, 0) scale(${scale})`;
      // The dent lives in sheet space, so it stays under the pointer while the
      // sheet itself leans. Displacement bends the sheet; nothing else can.
      card.style.filter = "url(#sheet-dent)";
      feDisplacement.setAttribute("scale", amount);
      radial.setAttribute("cx", (x * w).toFixed(1));
      radial.setAttribute("cy", (y * h).toFixed(1));
      image.setAttribute("width", w.toFixed(1));
      image.setAttribute("height", h.toFixed(1));
      creases.style.opacity = (
        CREASE_FLOOR +
        depth * CREASE_GAIN +
        air * AIR_CREASE_GAIN
      ).toFixed(3);
      frame = requestAnimationFrame(tick);
    };

    // The first move snaps the sheet to the pointer. Easing in from rest made
    // a slow approach look like nothing was happening.
    const start = () => {
      if (reduced.matches || frame) return;
      // Snap to the pointer's last known target. Easing in from rest made a
      // slow approach look like nothing was happening.
      x = targetX;
      y = targetY;
      depth = 1;
      air = 0;
      lastT = performance.now();
      frame = requestAnimationFrame(tick);
    };
    // Leave clears the model and parks the loop. The styles go with it, so a
    // parked loop can never write a stale load back.
    const leave = () => {
      onLeave();
      cancelAnimationFrame(frame);
      frame = 0;
      depth = 0;
      air = 0;
      // The loop writes the map, so leave must reset it too. Leaving it at the
      // last value is what kept the sheet lit after the pointer had gone.
      feDisplacement.setAttribute("scale", "0");
      radial.setAttribute("cx", (w / 2).toFixed(1));
      radial.setAttribute("cy", (h / 2).toFixed(1));
      card.style.transform = "";
      card.style.filter = "";
      creases.style.opacity = String(CREASE_FLOOR);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointermove", start);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointermove", start);
      el.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [suspended]);

  return (
    <div
      ref={wrap}
      className="relative w-full max-w-[440px]"
      onClick={(e) => {
        // While the sheet owns the frame the card is inert, so a click cannot
        // start a second cut on top of the first.
        if (!onCut || suspended) return;
        const r = e.currentTarget.getBoundingClientRect();
        onCut((e.clientY - r.top) / r.height);
      }}
    >
      <svg ref={svg} width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <radialGradient
            id="sheet-dent-grad"
            gradientUnits="userSpaceOnUse"
            cx={SHEET_W / 2}
            cy={SHEET_H / 2}
            r={DENT_RX}
          >
            <stop offset="0%" stopColor="#000" />
            <stop offset="55%" stopColor="#7f7f7f" />
            <stop offset="100%" stopColor="#808080" />
          </radialGradient>

          <filter
            id="sheet-dent"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href="#sheet-dent-grad"
              x="0"
              y="0"
              width={SHEET_W}
              height={SHEET_H}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <figure
        ref={sheet}
        className="relative w-full bg-white pb-1.5 shadow-card"
        style={{ clipPath: TEAR }}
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

        <div
          ref={creaseLayer}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          aria-hidden="true"
          style={{ opacity: CREASE_FLOOR }}
        >
          {CREASES.map((c, i) => (
            <div
              key={i}
              className="absolute h-[2px] origin-center"
              style={{
                top: c.top,
                left: c.left,
                width: c.width,
                transform: `rotate(${c.rotate})`,
                backgroundImage: `linear-gradient(to bottom, ${c.light} 0%, ${c.light} 45%, ${c.dark} 55%, ${c.dark} 100%)`,
                filter: "blur(0.4px)",
              }}
            />
          ))}
        </div>
      </figure>
    </div>
  );
}