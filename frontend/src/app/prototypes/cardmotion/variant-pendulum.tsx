"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachDrag, cardShape, faceTexture, makeStudio, stepSpring, type Spring } from "./studio";

/* Variant A. Pendulum.

   Axis: a real rigid body on a hinge. The card hangs from a fixed pivot at
   the ring and swings under gravity, so a push sets up a damped arc rather
   than a translation. The card's own angle is the state, and the ring stays
   still, which is what makes it read as hung hardware. */

const W = 0.86;
const H = 1.24;
const PIVOT_Y = 0.62;

export function PendulumVariant() {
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
      bg: "#17181a",
      ink: "#e9ebee",
      accent: "#818cf8",
      mark: true,
      band: false,
    });

    const body = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.62,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.5,
        sheen: 0.4,
        sheenColor: new THREE.Color("#c7d2fe"),
      }),
    );
    // The body hangs below the pivot, so its origin sits at the pivot.
    body.position.y = -PIVOT_Y;
    const pivot = new THREE.Group();
    pivot.add(body);
    studio.scene.add(pivot);

    // The card's own geometry is centred, so the mesh sits half a card below
    // the pivot and the slot lines up with it.
    body.position.y = -H / 2;

    const angle: Spring = { value: 0, velocity: 0, target: 0 };
    let nudge = 0;
    let raf = 0;
    let last = performance.now();
    let live = false;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Gravity pulls the card back to vertical; the push is an impulse.
      angle.target = 0;
      const moving = stepSpring(angle, 42, 5.2, dt);
      nudge *= 0.86;
      pivot.rotation.z = angle.value + nudge;
      studio.renderer.render(studio.scene, studio.camera);
      if (moving || Math.abs(nudge) > 0.0004 || live) {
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

    const detach = attachDrag(canvas, 90, (x, _y, isLive) => {
      live = isLive;
      if (isLive) {
        // A horizontal push becomes an angular impulse at the pivot.
        angle.velocity = -x * 0.014;
        nudge = 0;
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