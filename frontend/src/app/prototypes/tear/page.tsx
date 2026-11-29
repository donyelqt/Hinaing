"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PaperSheet, makeRollTexture } from "./sheet";

/* ── Storyboard ─────────────────────────────────────────────────────────────
   Three cuts. Each click severs the sheet where the cursor is, and the paper
   below that line falls. The third cut empties the sheet, then a fresh roll
   rises from the foot and unrolls to full height.

     0ms     click. The sheet parts along a ragged line at the cursor row.
     80ms     the severed paper is under gravity, the sheet above recoils.
  1000ms     the last offcut is gone.
  1000ms     the roll starts: scaleY 0 to 1 from the foot, 620ms.
  1710ms     the new sheet is live and cuttable again. */

const CUTS = 3;
const FALL_MS = 1000;
const ROLL_MS = 620;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const VARIANTS = [
  { name: "Curl", note: "resting bow, offcut swings" },
  { name: "Drop", note: "flat sheet, offcut falls heavy" },
  { name: "Float", note: "no bow, slow gravity, long drift" },
];

type Variant = 0 | 1 | 2;

const GRAVITY: Record<Variant, number> = { 0: -0.0022, 1: -0.0034, 2: -0.0011 };
const BOW: Record<Variant, number> = { 0: 0.07, 1: 0, 2: 0.03 };

function CutStage({ variant, nonce }: { variant: Variant; nonce: number }) {
  const host = useRef<HTMLDivElement | null>(null);
  const api = useRef<{ cut: (at: number) => boolean; reset: () => void } | null>(null);
  const sheetRef = useRef<PaperSheet | null>(null);

  const [cuts, setCuts] = useState(0);
  const [phase, setPhase] = useState<"cut" | "fall" | "roll">("cut");
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  const cutsRef = useRef(0);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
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
      const s = new PaperSheet({
        width: 2.4,
        height: 2.72,
        texture,
        gravity: GRAVITY[variant],
      });
      s.setBow(BOW[variant]);
      return s;
    };

    // Hover drives the dent, click drives the cut. One sheet, both gestures.
    const onMove = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const u = (event.clientX - r.left) / r.width;
      const v = (event.clientY - r.top) / r.height;
      sheetRef.current?.aim(u, v, 1);
    };
    const onLeave = () => sheetRef.current?.aim(0.5, 0.5, 0);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    let sheet = build();
    sheetRef.current = sheet;
    scene.add(sheet.mesh);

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
      cut: (at) => sheet.tear(at, Math.random() * 1000),
      reset: () => {
        scene.remove(sheet.mesh);
        sheet.dispose();
        sheet = build();
        sheetRef.current = sheet;
        scene.add(sheet.mesh);
      },
    };

    let raf = 0;
    const frame = () => {
      sheet.step();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      sheet.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      sheetRef.current = null;
      api.current = null;
    };
  }, [variant, nonce]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const strike = useCallback((at: number) => {
    if (busy.current) return;
    if (!api.current?.cut(at)) return;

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
        setCuts(0);
        setPhase("cut");
        busy.current = false;
      }, FALL_MS + ROLL_MS),
    );
  }, []);

  // The sheet is full height while it is being cut. Only the last cut rolls it
  // down to nothing, then the fresh roll rises back.
  const rollScale = phase === "fall" ? 0 : 1;

  return (
    <div className="w-full max-w-[440px]">
      <div
        className="relative h-[500px] w-full"
        style={{
          transformOrigin: "bottom center",
          transform: `scaleY(${rollScale})`,
          transition:
            phase === "cut"
              ? "none"
              : `transform ${ROLL_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`,
        }}
      >
        <div
          ref={host}
          role="button"
          tabIndex={0}
          aria-label={`Cut the sheet, ${CUTS - cuts} cuts left`}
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
      </div>
      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400">
        {cuts} / {CUTS} cuts
      </p>
    </div>
  );
}

export default function CutPage() {
  const [nonce, setNonce] = useState(0);
  const picker = useRef<HTMLElement | null>(null);
  const highlight = useRef<HTMLSpanElement | null>(null);
  const [current, setCurrent] = useState(() => {
    const v = parseInt(
      typeof window === "undefined"
        ? "1"
        : new URLSearchParams(window.location.search).get("v") ?? "1",
      10,
    );
    return v >= 1 && v <= VARIANTS.length ? v - 1 : 0;
  });

  const move = useCallback(() => {
    const el = picker.current?.querySelectorAll<HTMLButtonElement>(
      ".proto-picker-item:not(.proto-picker-replay)",
    )[current];
    const hl = highlight.current;
    if (!el || !hl) return;
    hl.style.width = `${el.offsetWidth}px`;
    hl.style.transform = `translateX(${el.offsetLeft}px)`;
  }, [current]);

  useEffect(() => {
    move();
    const url = new URL(location.href);
    url.searchParams.set("v", String(current + 1));
    history.replaceState(null, "", url);
  }, [current, move]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= VARIANTS.length) setCurrent(n - 1);
      else if (e.key === "ArrowRight") setCurrent((c) => (c + 1) % VARIANTS.length);
      else if (e.key === "ArrowLeft")
        setCurrent((c) => (c - 1 + VARIANTS.length) % VARIANTS.length);
      else if (e.key === "r" || e.key === "R") setNonce((n) => n + 1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", move);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", move);
    };
  }, [move]);

  useEffect(() => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => picker.current?.setAttribute("data-ready", "")),
    );
  }, []);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-8 px-6 pb-28">
      <CutStage key={`${current}-${nonce}`} variant={current as Variant} nonce={nonce} />

      <nav ref={picker} className="proto-picker" aria-label="Prototype variants">
        <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
        {VARIANTS.map((v, i) => (
          <button
            key={v.name}
            type="button"
            className="proto-picker-item"
            data-active={i === current ? "" : undefined}
            aria-current={i === current ? "true" : undefined}
            onClick={() => setCurrent(i)}
          >
            {v.name}
          </button>
        ))}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button
          type="button"
          className="proto-picker-item proto-picker-replay"
          aria-label="Replay animation (R)"
          onClick={() => setNonce((n) => n + 1)}
        >
          ↻
        </button>
      </nav>
      <p className="max-w-[440px] text-center font-mono text-[10px] uppercase tracking-widest text-slate-400">
        {VARIANTS[current].note}
      </p>
    </main>
  );
}