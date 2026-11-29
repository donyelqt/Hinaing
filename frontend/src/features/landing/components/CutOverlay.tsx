"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { PaperSheet, makeRollTexture } from "./paper-sheet";

/* ── Storyboard ─────────────────────────────────────────────────────────────
   The DOM card owns the frame at rest and on hover. The WebGL sheet owns it
   only while a cut runs.

     0ms     click. The canvas fades in over HANDOFF_MS and cuts on the same
             frame, so the first cut is the first thing seen.
     80ms    the severed paper is under gravity, the sheet above recoils.
  1000ms    after the third cut the sheet is gone.
  1000ms    the roll starts, scaleY 0 to 1 from the foot over ROLL_MS.
  1620ms    the canvas goes, the card comes back. */

const CUTS = 3;
const HANDOFF_MS = 240;
const FALL_MS = 1000;
const ROLL_MS = 620;

/* Cloth. Gravity in sheet units per frame², the resting bow across the width,
   and the tear budget. */
const GRAVITY = -0.0028;
const BOW = 0.05;
const SHEET_W = 2.4;
const SHEET_H = 2.72;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TEAR_CLIP =
  "polygon(0 0, 100% 0, 100% calc(100% - 6px), 97% 100%, 94% calc(100% - 6px), 91% 100%, 88% calc(100% - 6px), 85% 100%, 82% calc(100% - 6px), 79% 100%, 76% calc(100% - 6px), 73% 100%, 70% calc(100% - 6px), 67% 100%, 64% calc(100% - 6px), 61% 100%, 58% calc(100% - 6px), 55% 100%, 52% calc(100% - 6px), 49% 100%, 46% calc(100% - 6px), 43% 100%, 40% calc(100% - 6px), 37% 100%, 34% calc(100% - 6px), 31% 100%, 28% calc(100% - 6px), 25% 100%, 22% calc(100% - 6px), 19% 100%, 16% calc(100% - 6px), 13% 100%, 10% calc(100% - 6px), 7% 100%, 4% calc(100% - 6px), 0 100%)";

export type CutHandle = { begin: (at: number) => void };

type Props = {
  /** The card's box. Read, never written. */
  card: React.RefObject<HTMLElement | null>;
  /** True while the sheet owns the frame. */
  onBusyChange: (busy: boolean) => void;
};

export const CutOverlay = forwardRef<CutHandle, Props>(function CutOverlay(
  { card, onBusyChange },
  ref,
) {
  const host = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<PaperSheet | null>(null);
  const api = useRef<{ cut: (at: number) => boolean; reset: () => void } | null>(null);
  const cutsRef = useRef(0);
  const rollStart = useRef(0);
  const raf = useRef(0);
  const timers = useRef<number[]>([]);
  const [session, setSession] = useState(0);
  const [cuts, setCuts] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Mirrors session synchronously, so two clicks in one tick cannot both take
  // the first-click path.
  const sessionRef = useRef(0);
  const busyRef = useRef(onBusyChange);
  busyRef.current = onBusyChange;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const pending = useRef<number | null>(null);

  // Measure the card, never this layer, so the sheet matches the card exactly.
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0) setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    read();
    return () => ro.disconnect();
  }, [card]);

  // The canvas exists only for a session, so rest and hover are pure DOM.
  // Size is read from a ref, so a resize mid-session cannot rebuild the sheet
  // and silently refill it.
  useEffect(() => {
    if (session === 0) return;
    // Reduced motion: the cut is made at once, with no fall and no roll.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cutsRef.current = CUTS;
      setCuts(CUTS);
      sessionRef.current = 0;
      pending.current = null;
      setSession(0);
      busyRef.current(false);
      return;
    }
    const el = host.current;
    const { w, h } = sizeRef.current;
    if (!el || w < 40) {
      // No box to draw in. Hand the frame back rather than leaving the card
      // faded out and inert.
      sessionRef.current = 0;
      setSession(0);
      pending.current = null;
      busyRef.current(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      sessionRef.current = 0;
      setSession(0);
      pending.current = null;
      busyRef.current(false);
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
      const s = new PaperSheet({
        width: SHEET_W,
        height: (h / w) * SHEET_W || SHEET_H,
        texture,
        gravity: GRAVITY,
      });
      s.setBow(BOW);
      return s;
    };

    let sheet = build();
    sheetRef.current = sheet;
    scene.add(sheet.mesh);

    renderer.setSize(w, h, false);
    // Fit the sheet to the card's box: the sheet is SHEET_W wide, so the
    // camera half-width is SHEET_W / 2 and the half-height follows the box's
    // aspect. That makes the canvas cover the same width as the DOM card.
    const aspect = w / h;
    camera.top = SHEET_W / 2 / aspect;
    camera.bottom = -SHEET_W / 2 / aspect;
    camera.left = -SHEET_W / 2;
    camera.right = SHEET_W / 2;
    camera.updateProjectionMatrix();

    api.current = {
      cut: (at) => sheetRef.current?.tear(at, Math.random() * 1000) ?? false,
      reset: () => {
        const old = sheetRef.current;
        if (old) {
          scene.remove(old.mesh);
          old.dispose();
        }
        const next = build();
        sheetRef.current = next;
        scene.add(next.mesh);
      },
    };

    const frame = () => {
      const current = sheetRef.current;
      if (current) {
        // The roll is the sheet scaling up from its foot, inside the canvas, so
        // the printed stock is what rises.
        if (rollStart.current > 0) {
          const t = clamp((performance.now() - rollStart.current) / ROLL_MS, 0, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          current.mesh.scale.y = Math.max(eased, 0.0001);
        }
        current.step();
      }
      renderer.render(scene, camera);
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf.current);
      sheetRef.current?.dispose();
      texture.dispose();
      // Release the context. Browsers cap live contexts and kill the oldest,
        // which would blank a later session.
      renderer.forceContextLoss();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      sheetRef.current = null;
      api.current = null;
      rollStart.current = 0;
    };
  }, [session]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const strike = (at: number) => {
    if (cutsRef.current >= CUTS) return;
    // The cut lands on the row the cursor points at. tear() clamps it to the
    // sheet still attached, so three clicks walk down and empty it.
    if (!api.current?.cut(at)) return;
    pending.current = null;

    const next = cutsRef.current + 1;
    cutsRef.current = next;
    setCuts(next);
    if (next < CUTS) return;

    // The last piece has to finish falling before the roll starts, or the sheet
    // is scaled while torn paper is still in the air.
    timers.current.push(
      window.setTimeout(() => {
        rollStart.current = performance.now();
        api.current?.reset();
      }, FALL_MS),
    );
    timers.current.push(
      window.setTimeout(() => {
        cutsRef.current = 0;
        rollStart.current = 0;
        sessionRef.current = 0;
        setCuts(0);
        setSession(0);
        busyRef.current(false);
        timers.current = [];
      }, FALL_MS + ROLL_MS),
    );
  };

  // The card calls this on every click. The first starts a session; the rest
    // cut the sheet that is already live. sessionRef is the synchronous guard,
    // so two clicks in one tick cannot both take the first-click path.
  const begin = (at: number) => {
    if (sessionRef.current > 0) {
      strike(at);
      return;
    }
    cutsRef.current = 0;
    setCuts(0);
    // Hold the frame for the whole session. The card stays faded out and inert
    // until the roll finishes, so a second click cannot land on the card.
    pending.current = at;
    sessionRef.current = 1;
    busyRef.current(true);
    // A new key remounts the canvas, so every session starts from a clean
    // sheet no matter how the last one ended.
    setSession((n) => n + 1);
  };

  // Cut once the canvas and its sheet exist, so the very first cut is the
  // first thing the user sees. The guard is the ref, not the render value.
  useEffect(() => {
    if (session === 0) return;
    const id = requestAnimationFrame(() => {
      const at = pending.current;
      pending.current = null;
      if (at !== null) strike(at);
    });
    return () => cancelAnimationFrame(id);
  }, [session]);

  useImperativeHandle(ref, () => ({ begin }));

  return (
    <div
      ref={host}
      aria-hidden="true"
      className="absolute inset-0 z-10"
      style={{
        opacity: session > 0 ? 1 : 0,
        transition: `opacity ${HANDOFF_MS}ms linear`,
        clipPath: TEAR_CLIP,
        // Inert until a session starts, so the card keeps every click at rest.
        // Once cutting, it owns the frame and takes the next click itself.
        pointerEvents: session > 0 ? "auto" : "none",
        cursor: session > 0 ? "crosshair" : undefined,
      }}
      onClick={(e) => {
        if (session === 0 || cutsRef.current >= CUTS) return;
        const r = e.currentTarget.getBoundingClientRect();
        strike(clamp((e.clientY - r.top) / r.height, 0, 1));
      }}
    >
      <span data-cuts={cuts} className="sr-only">
        {cuts} of {CUTS} cuts
      </span>
    </div>
  );
});

export default CutOverlay;