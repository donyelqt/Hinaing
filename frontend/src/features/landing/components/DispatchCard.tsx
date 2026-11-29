"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PaperSheet, makeRollTexture } from "./paper-sheet";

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

/* ── Storyboard ─────────────────────────────────────────────────────────────
   Hover and click on one sheet.

     0ms     pointer moves. A gaussian dent eases toward the cursor over ~5
             frames and relaxes when the pointer leaves.
     0ms     click. The sheet parts along a ragged line at the cursor row.
     80ms    the severed paper is under gravity, the sheet above recoils.
  1000ms    the last offcut is gone.
  1000ms    the roll starts: scaleY 0 to 1 from the foot, 620ms.
  1620ms    the new sheet is live and cuttable again. */

const CUTS = 3;
const FALL_MS = 1000;
const ROLL_MS = 620;
const BOW = 0.06;
const GRAVITY = -0.0026;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* Thermal.
   The snapshot as a grocery thermal roll, drawn into a canvas and mapped onto
   a Verlet cloth sheet. Hover dents the sheet, click tears it, and the third
   tear rolls a fresh sheet up from the foot. */
export function DispatchCard() {
  const host = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<PaperSheet | null>(null);
  const tearLine = useRef(0);

  const api = useRef<{ cut: (at: number) => boolean; reset: () => void } | null>(null);
  const cutsRef = useRef(0);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const [cuts, setCuts] = useState(0);
  const [phase, setPhase] = useState<"cut" | "fall" | "roll">("cut");
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // No WebGL: leave the sheet as a plain printed card.
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    camera.position.z = 4;
    scene.add(new THREE.AmbientLight(0xffffff, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(0.4, 0.8, 3);
    scene.add(key);

    const texture = makeRollTexture();
    const build = () => {
      const s = new PaperSheet({ width: 2.4, height: 2.72, texture, gravity: GRAVITY });
      s.setBow(BOW);
      return s;
    };

    let sheet = build();
    sheetRef.current = sheet;
    scene.add(sheet.mesh);

    // Hover drives the dent, click drives the cut. One sheet, both gestures.
    const onMove = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      sheetRef.current?.aim(
        (event.clientX - r.left) / r.width,
        (event.clientY - r.top) / r.height,
        1,
      );
    };
    const onLeave = () => sheetRef.current?.aim(0.5, 0.5, 0);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    const resize = () => {
      const w = el.clientWidth || 440;
      const h = el.clientHeight || 500;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      const halfH = 1.52;
      camera.top = halfH;
      camera.bottom = -halfH;
      camera.left = -halfH * aspect;
      camera.right = halfH * aspect;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    api.current = {
      // Always cut the live sheet, never the one captured when the effect ran.
      cut: (at) => sheetRef.current?.tear(at, Math.random() * 1000) ?? false,
      reset: () => {
        const current = sheetRef.current;
        if (current) {
          scene.remove(current.mesh);
          current.dispose();
        }
        const next = build();
        sheetRef.current = next;
        scene.add(next.mesh);
      },
    };

    let raf = 0;
    const frame = () => {
      sheet.step();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    setLive(true);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      sheet.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      sheetRef.current = null;
      api.current = null;
    };
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const strike = useCallback((at: number) => {
    // Cuts only travel down the sheet, so a click above the tear line is
    // redirected to just below it.
    const row = clamp(at, tearLine.current + 0.02, 0.94);
    if (cutsRef.current >= CUTS) return;
    if (!api.current?.cut(row)) return;
    tearLine.current = row;

    const next = cutsRef.current + 1;
    cutsRef.current = next;
    setCuts(next);
    if (next < CUTS) return;

    busy.current = true;
    setPhase("fall");
    timers.current.push(
      window.setTimeout(() => {
        setPhase("roll");
        api.current?.reset();
      }, FALL_MS),
    );
    timers.current.push(
      window.setTimeout(() => {
        cutsRef.current = 0;
        tearLine.current = 0;
        setCuts(0);
        setPhase("cut");
        busy.current = false;
      }, FALL_MS + ROLL_MS),
    );
  }, []);

  const rollScale = phase === "fall" ? 0 : 1;

  return (
    <div className="w-full max-w-[440px]">
      <div
        className="relative h-[500px] w-full"
        style={{
          transformOrigin: "bottom center",
          transform: `scaleY(${rollScale})`,
          transition:
            phase === "cut" ? "none" : `transform ${ROLL_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`,
        }}
      >
        {/* The canvas mounts once. React never touches it again, so the WebGL
            context survives every cut and roll. */}
        <div
          ref={host}
          role="button"
          tabIndex={0}
          aria-label={`Cut the snapshot, ${CUTS - cuts} cuts left`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            strike(clamp((e.clientY - r.top) / r.height, 0.08, 0.94));
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            strike(0.5);
          }}
          className="h-full w-full cursor-crosshair select-none"
        />

        {/* No WebGL: the same stock, printed flat. */}
        {!live && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white pb-1.5 shadow-card"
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
          </div>
        )}
      </div>
      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400">
        {cuts} / {CUTS} cuts
      </p>
    </div>
  );
}