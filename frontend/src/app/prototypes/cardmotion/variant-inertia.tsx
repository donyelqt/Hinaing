"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachDrag, cardShape, faceTexture, makeStudio, stepSpring, type Spring } from "./studio";

/* Variant B. Inertia.

   Axis: a free body with mass and momentum. The card is not hinged, so a
   throw carries it across the frame, it tips in the direction of travel, and
   it settles where friction stops it rather than returning to a fixed point.
   The ring and strap stay put, so the card reads as unhooked and drifting. */

const W = 0.86;
const H = 1.24;

export function InertiaVariant() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const studio = makeStudio(290, 420);
    host.appendChild(studio.renderer.domElement);
    const canvas = studio.renderer.domElement;

    const geo = new THREE.ExtrudeGeometry(cardShape(W, H, true), {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 3,
      curveSegments: 12,
    });
    geo.center();

    const tex = faceTexture(W, H, {
      bg: "#f2f4f7",
      ink: "#1e293b",
      accent: "#3730a3",
      mark: true,
      band: true,
    });

    const body = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.6,
        metalness: 0.02,
        clearcoat: 0.3,
        clearcoatRoughness: 0.55,
        sheen: 0.35,
        sheenColor: new THREE.Color("#e0e7ff"),
      }),
    );
    studio.scene.add(body);

    // Position and rotation are the state; velocity carries the throw.
    const px: Spring = { value: 0, velocity: 0, target: 0 };
    const py: Spring = { value: 0, velocity: 0, target: 0 };
    const rot: Spring = { value: 0, velocity: 0, target: 0 };
    const limit = 0.5;

    let raf = 0;
    let last = performance.now();
    let live = false;
    let lastX = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // Friction only: no target, so the card keeps its momentum and stops.
      const damp = live ? 0 : 3.4;
      px.target = px.value;
      py.target = py.value;
      rot.target = rot.value * 0.98;
      const movingX = stepSpring(px, 0, damp, dt);
      const movingY = stepSpring(py, 0, damp, dt);
      const movingR = stepSpring(rot, 26, 4.6, dt);

      px.value = Math.max(-limit, Math.min(limit, px.value));
      py.value = Math.max(-limit * 0.7, Math.min(limit * 0.7, py.value));

      body.position.x = px.value;
      body.position.y = py.value;
      body.rotation.z = rot.value;
      body.rotation.y = px.value * 0.5;
      body.rotation.x = -py.value * 0.4;

      studio.renderer.render(studio.scene, studio.camera);
      if (movingX || movingY || movingR || live) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const detach = attachDrag(canvas, 120, (x, y, isLive) => {
      live = isLive;
      if (isLive) {
        px.value = x / 240;
        py.value = -y / 240;
        px.velocity = (x - lastX) * 0.02;
        lastX = x;
        rot.target = x * 0.0016;
      } else {
        // Release keeps the last velocity, so the card coasts.
        rot.target = rot.value * 0.9;
      }
      wake();
    });

    wake();

    return () => {
      cancelAnimationFrame(raf);
      detach();
      tex.dispose();
      studio.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div className="flex min-h-[520px] items-center justify-center bg-slate-100">
      <div ref={hostRef} className="[&_canvas]:h-[420px] [&_canvas]:w-[290px] [&_canvas]:cursor-grab" />
    </div>
  );
}