"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachDrag, cardShape, faceTexture, makeStudio, stepSpring, type Spring } from "./studio";

/* Variant C. Spring tether.

   Axis: a soft constraint. The card is tied to the ring by an elastic that
   stretches under a pull and snaps it back with a visible overshoot, and the
   card lags behind the pointer because the tether has to catch up. The lag
   and the overshoot are the whole idea, so the card feels rubbery rather
   than rigid. */

const W = 0.86;
const H = 1.24;

export function TetherVariant() {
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
      bg: "#0b0c0d",
      ink: "#e9ebee",
      accent: "#a5b4fc",
      mark: true,
      band: false,
    });

    const body = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.68,
        metalness: 0.08,
        clearcoat: 0.28,
        clearcoatRoughness: 0.6,
        sheen: 0.45,
        sheenColor: new THREE.Color("#c7d2fe"),
      }),
    );
    studio.scene.add(body);

    // The pointer is the tether's far end; the card chases it through a soft
    // spring, so it always trails and always overshoots on the way back.
    const targetX: Spring = { value: 0, velocity: 0, target: 0 };
    const targetY: Spring = { value: 0, velocity: 0, target: 0 };
    const cardX: Spring = { value: 0, velocity: 0, target: 0 };
    const cardY: Spring = { value: 0, velocity: 0, target: 0 };
    const twist: Spring = { value: 0, velocity: 0, target: 0 };

    const limit = 0.55;
    let raf = 0;
    let last = performance.now();
    let live = false;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // The far end eases toward the pointer, and the card chases that end.
      targetX.target = live ? targetX.target : 0;
      targetY.target = live ? targetY.target : 0;
      stepSpring(targetX, 180, 22, dt);
      stepSpring(targetY, 180, 22, dt);

      cardX.target = targetX.value;
      cardY.target = targetY.value;
      const movingX = stepSpring(cardX, 120, 13, dt);
      const movingY = stepSpring(cardY, 120, 13, dt);

      // The card hangs, so it swings toward the tether's direction.
      twist.target = -cardX.value * 0.7;
      const movingT = stepSpring(twist, 90, 11, dt);

      cardX.value = Math.max(-limit, Math.min(limit, cardX.value));
      cardY.value = Math.max(-limit * 0.7, Math.min(limit * 0.7, cardY.value));

      body.position.x = cardX.value;
      body.position.y = cardY.value;
      body.rotation.z = twist.value;
      body.rotation.y = cardX.value * 0.6;

      studio.renderer.render(studio.scene, studio.camera);
      if (movingX || movingY || movingT || live) {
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

    const detach = attachDrag(canvas, 130, (x, y, isLive) => {
      live = isLive;
      if (isLive) {
        targetX.target = x / 230;
        targetY.target = -y / 230;
      } else {
        targetX.target = 0;
        targetY.target = 0;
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