"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Shared studio for every card variant.

   One key, one fill, one rim, ACES tone mapping, so the card is lit the same
   way in all three and only the motion differs. The renderer is created once
   per mount and disposed on unmount, and the loop stops when the card is at
   rest, so an idle prototype runs no rAF. */

export type Studio = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  dispose: () => void;
};

export function makeStudio(w: number, h: number): Studio {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
  camera.position.set(0, 0, 4.2);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const key = new THREE.DirectionalLight(0xfff4e6, 3.2);
  key.position.set(-2.4, 3.2, 3.4);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdbeafe, 1.1);
  fill.position.set(3.2, 0.6, 1.8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 1.6);
  rim.position.set(0.4, -2.2, -3.2);
  scene.add(rim);

  return {
    renderer,
    scene,
    camera,
    dispose: () => {
      renderer.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
    },
  };
}

/* The card solid: a rounded rectangle with a punched slot near the top. */
export function cardShape(w: number, h: number, slot: boolean): THREE.Shape {
  const r = 0.055;
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);

  if (slot) {
    const hole = new THREE.Path();
    hole.absellipse(0, h / 2 - 0.15, 0.13, 0.0275, 0, Math.PI * 2, true, 0);
    s.holes.push(hole);
  }

  return s;
}

/* The print: a canvas map at 3x, so it stays sharp at any zoom. */
export function faceTexture(
  w: number,
  h: number,
  opts: { bg: string; ink: string; accent: string; mark: boolean; band: boolean },
): THREE.CanvasTexture {
  const dpr = 3;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * 108 * dpr);
  canvas.height = Math.round(h * 108 * dpr);
  const c = canvas.getContext("2d");
  if (!c) return new THREE.CanvasTexture(canvas);
  c.scale((w * 108 * dpr) / 100, (h * 108 * dpr) / 140);

  c.fillStyle = opts.bg;
  c.fillRect(0, 0, 100, 140);

  if (opts.band) {
    c.fillStyle = opts.accent;
    c.fillRect(0, 0, 100, 4.5);
  }

  if (opts.mark) {
    c.save();
    c.translate(84, 17);
    c.fillStyle = opts.accent;
    c.beginPath();
    c.ellipse(0, 2.2, 3.9, 3.1, 0, 0, Math.PI * 2);
    c.fill();
    for (const [tx, ty, tr] of [
      [-4.3, -2.4, 1.6],
      [-1.5, -4.1, 1.7],
      [1.5, -4.1, 1.7],
      [4.3, -2.4, 1.6],
    ]) {
      c.beginPath();
      c.ellipse(tx, ty, tr, tr * 1.25, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  const mono = (size: number, weight = 400) =>
    `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;

  c.textAlign = "left";
  c.textBaseline = "middle";

  c.fillStyle = opts.ink;
  c.globalAlpha = 0.62;
  c.font = mono(6.5);
  c.fillText("ACCESS", 8, 18);

  c.globalAlpha = 1;
  c.font = mono(13, 700);
  c.fillText("HNG-0142", 8, 34);

  c.globalAlpha = 0.7;
  c.font = mono(6.5);
  c.fillText("BAGUIO CITY", 8, 48);

  c.globalAlpha = 0.24;
  c.strokeStyle = opts.ink;
  c.beginPath();
  c.moveTo(8, 58.5);
  c.lineTo(92, 58.5);
  c.stroke();

  c.globalAlpha = 0.8;
  c.fillStyle = opts.ink;
  let bx = 8;
  for (let i = 0; i < 22; i++) {
    const bw = i % 3 === 0 ? 1.6 : 0.8;
    c.fillRect(bx, 118, bw, 12);
    bx += bw + 1.4;
    if (bx > 90) break;
  }
  c.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* A damped spring, integrated at a fixed 1/120 step so the motion is
   frame-rate independent. Returns true while the value is still moving. */
export type Spring = { value: number; velocity: number; target: number };

export function stepSpring(s: Spring, stiffness: number, damping: number, dt: number): boolean {
  const f = -stiffness * (s.value - s.target) - damping * s.velocity;
  s.velocity += f * dt;
  s.value += s.velocity * dt;
  if (Math.abs(s.velocity) < 0.0008 && Math.abs(s.value - s.target) < 0.0008) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

/* Pointer drag with capture, clamped travel, and a live flag. */
export type DragState = {
  active: boolean;
  id: number;
  dx: number;
  dy: number;
  x: number;
  y: number;
};

export function attachDrag(
  el: HTMLElement,
  limit: number,
  onChange: (x: number, y: number, live: boolean) => void,
): () => void {
  let drag: DragState | null = null;

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    drag = { active: true, id: e.pointerId, dx: e.clientX, dy: e.clientY, x: 0, y: 0 };
    el.setPointerCapture(e.pointerId);
    onChange(0, 0, true);
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const clamp = (v: number) => Math.max(-limit, Math.min(limit, v));
    drag.x = clamp(e.clientX - drag.dx);
    drag.y = clamp(e.clientY - drag.dy);
    onChange(drag.x, drag.y, true);
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    onChange(0, 0, false);
  };

  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  return () => {
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
  };
}

/* Reduced motion, live. */
export function useCalm(): boolean {
  const ref = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    ref.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      ref.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return ref.current;
}