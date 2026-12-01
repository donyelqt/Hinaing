"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachDrag, cardShape, faceTexture, makeRig, step, type Spring } from "./rig";

/* Variant A. Hinge.

   Axis: a card on a ring has one degree of freedom, and that freedom is a
   rotation about the slot, not a slide across the page. The pivot sits at the
   punched hole, gravity pulls the card back to vertical, and the card's own
   mass gives the swing its weight. The card also yaws a little in 3D, because
   a real card is not a flat sprite. */

const W = 0.86;
const H = 1.24;
const PIVOT = H / 2 - 0.15;

export function HingeVariant() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const rig = makeRig(300, 420);
    host.appendChild(rig.renderer.domElement);
    const canvas = rig.renderer.domElement;

    const geo = new THREE.ExtrudeGeometry(cardShape(W, H), {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 3,
      curveSegments: 14,
    });
    geo.center();

    const tex = faceTexture(W, H, {
      bg: "#17181a",
      ink: "#e9ebee",
      accent: "#a5b4fc",
      band: false,
    });

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.64,
        metalness: 0.06,
        clearcoat: 0.32,
        clearcoatRoughness: 0.52,
        sheen: 0.42,
        sheenColor: new THREE.Color("#c7d2fe"),
      }),
    );
    // The mesh hangs below the pivot, so the slot sits on the pivot.
    mesh.position.y = -PIVOT;
    rig.card.add(mesh);
    // The whole card turns about the slot.
    rig.card.position.y = PIVOT;
    rig.scene.add(rig.card);

    const swing: Spring = { value: 0, velocity: 0, target: 0 };
    const yaw: Spring = { value: 0, velocity: 0, target: 0 };
    const STEP = 1 / 120;

    let raf = 0;
    let last = 0;
    let acc = 0;
    let held = false;

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += elapsed;

      let moving = false;
      while (acc >= STEP) {
        acc -= STEP;
        // Gravity is the restoring force, so the target is always vertical.
        swing.target = 0;
        yaw.target = 0;
        moving =
          step(swing, 58, 4.6, STEP) || step(yaw, 70, 6.2, STEP) || moving;
      }

      rig.card.rotation.z = swing.value;
      rig.card.rotation.y = yaw.value;
      rig.renderer.render(rig.scene, rig.camera);

      if (moving || held) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(tick);
    };

    const detach = attachDrag(
      canvas,
      120,
      (x, y) => {
        // A pull sideways becomes an angular impulse about the slot.
        swing.velocity = -x * 0.016;
        yaw.velocity = -x * 0.006 + y * 0.004;
        wake();
      },
      () => {
        held = true;
        wake();
      },
      () => {
        held = false;
        wake();
      },
    );

    wake();

    return () => {
      cancelAnimationFrame(raf);
      detach();
      rig.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div className="flex min-h-[520px] items-center justify-center bg-slate-100">
      <div
        ref={hostRef}
        className="[&_canvas]:h-[420px] [&_canvas]:w-[300px] [&_canvas]:cursor-grab"
      />
    </div>
  );
}