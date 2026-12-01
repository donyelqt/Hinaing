"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Shared rig for the card swing prototypes.

   The card is a real solid with a punched slot, lit by one key, one fill and
   one rim under ACES, so the stock reads matte and the metal reads bright.
   The renderer keeps its drawing buffer so the canvas can be read back for
   verification, and everything is disposed on unmount. */

export type Rig = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  card: THREE.Group;
  dispose: () => void;
};

export function makeRig(w: number, h: number): Rig {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
  camera.position.set(0, 0, 4.4);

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
    card: new THREE.Group(),
    dispose: () => {
      renderer.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.MeshPhysicalMaterial | undefined;
        if (mat) {
          if (mat.map) mat.map.dispose();
          mat.dispose();
        }
      });
    },
  };
}

/* Rounded rectangle with a punched slot, so the hole is real geometry. */
export function cardShape(w: number, h: number): THREE.Shape {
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

  const slot = new THREE.Path();
  slot.absellipse(0, h / 2 - 0.15, 0.13, 0.028, 0, Math.PI * 2, true, 0);
  s.holes.push(slot);

  return s;
}

/* The print, drawn at 3x so it stays sharp. */
export function faceTexture(
  w: number,
  h: number,
  o: { bg: string; ink: string; accent: string; band: boolean },
): THREE.CanvasTexture {
  const dpr = 3;
  const cw = 100;
  const ch = (h / w) * cw;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  const c = canvas.getContext("2d");
  if (!c) return new THREE.CanvasTexture(canvas);
  c.scale(dpr, dpr);

  c.fillStyle = o.bg;
  c.fillRect(0, 0, cw, ch);

  if (o.band) {
    c.fillStyle = o.accent;
    c.fillRect(0, 0, cw, 4.5);
  }

  // The Hinaing paw: four toes and a pad.
  c.save();
  c.translate(cw - 16, 17);
  c.fillStyle = o.accent;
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

  const mono = (size: number, weight = 400) =>
    `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;

  c.textAlign = "left";
  c.textBaseline = "middle";

  c.fillStyle = o.ink;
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
  c.strokeStyle = o.ink;
  c.beginPath();
  c.moveTo(8, 58.5);
  c.lineTo(cw - 8, 58.5);
  c.stroke();

  c.globalAlpha = 0.8;
  c.fillStyle = o.ink;
  let bx = 8;
  for (let i = 0; i < 22; i++) {
    const bw = i % 3 === 0 ? 1.6 : 0.8;
    c.fillRect(bx, ch - 22, bw, 12);
    bx += bw + 1.4;
    if (bx > cw - 10) break;
  }
  c.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* A damped spring integrated at a fixed step, so motion is frame-rate
   independent. Returns true while still moving. */
export type Spring = { value: number; velocity: number; target: number };

export function step(
  s: Spring,
  stiffness: number,
  damping: number,
  dt: number,
  eps = 0.0008,
): boolean {
  const f = -stiffness * (s.value - s.target) - damping * s.velocity;
  s.velocity += f * dt;
  s.value += s.velocity * dt;
  if (Math.abs(s.velocity) < eps && Math.abs(s.value - s.target) < eps) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

/* Pointer drag with capture. Reports the offset from the grab point. */
export function attachDrag(
  el: HTMLElement,
  limit: number,
  onMove: (x: number, y: number) => void,
  onDown: () => void,
  onUp: () => void,
): () => void {
  let id = 0;
  let dx = 0;
  let dy = 0;
  let held = false;
  const clamp = (v: number) => Math.max(-limit, Math.min(limit, v));

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || held) return;
    held = true;
    id = e.pointerId;
    dx = e.clientX;
    dy = e.clientY;
    el.setPointerCapture(e.pointerId);
    onDown();
  };
  const move = (e: PointerEvent) => {
    if (!held || e.pointerId !== id) return;
    onMove(clamp(e.clientX - dx), clamp(e.clientY - dy));
  };
  const up = (e: PointerEvent) => {
    if (!held || e.pointerId !== id) return;
    held = false;
    onUp();
  };

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
  };
}