"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachDrag, cardShape, faceTexture, makeRig, step, type Spring } from "./rig";

/* Variant B. Web.

   Axis: the strap is the constraint, so it stretches. The card lags the
   pointer because the web has to give before the card follows, and the strap
   itself bows under the load, so the connection is visible rather than
   implied. This is the version where the card feels tethered rather than
   hinged, and the give in the web is the whole read. */

const W = 0.86;
const H = 1.24;
const PIVOT = H / 2 - 0.15;

export function WebVariant() {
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
      bg: "#f2f4f7",
      ink: "#1e293b",
      accent: "#3730a3",
      band: true,
    });

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.58,
        metalness: 0.02,
        clearcoat: 0.3,
        clearcoatRoughness: 0.55,
        sheen: 0.36,
        sheenColor: new THREE.Color("#e0e7ff"),
      }),
    );
    mesh.position.y = -PIVOT;
    rig.card.add(mesh);
    rig.card.position.y = PIVOT;
    rig.scene.add(rig.card);

    // The web: a thin strap from the pivot up out of frame. It bows as the
    // card is pulled, so the constraint is a thing you can see.
    const webGeo = new THREE.PlaneGeometry(0.09, 1.1, 1, 24);
    const web = new THREE.Mesh(
      webGeo,
      new THREE.MeshStandardMaterial({
        color: "#0b0c0d",
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    );
    web.position.set(0, PIVOT + 0.55, -0.02);
    rig.scene.add(web);
    const webBase = webGeo.attributes.position.array.slice() as Float32Array;

    const cardX: Spring = { value: 0, velocity: 0, target: 0 };
    const cardY: Spring = { value: 0, velocity: 0, target: 0 };
    const swing: Spring = { value: 0, velocity: 0, target: 0 };
    const yaw: Spring = { value: 0, velocity: 0, target: 0 };
    const STEP = 1 / 120;

    const limit = 0.5;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let held = false;

    const bendWeb = (load: number) => {
      const pos = webGeo.attributes.position;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const t = (webBase[i + 1] + 0.55) / 1.1;
        arr[i] = webBase[i] + load * t * t;
      }
      pos.needsUpdate = true;
      webGeo.computeVertexNormals();
    };

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += elapsed;

      let moving = false;
      while (acc >= STEP) {
        acc -= STEP;
        // The card chases the pull, and gravity keeps pulling it home.
        cardX.target = cardX.target;
        cardY.target = cardY.target;
        swing.target = -cardX.value * 0.9;
        yaw.target = cardX.value * 0.7;
        moving =
          step(cardX, 150, 15, STEP) ||
          step(cardY, 150, 15, STEP) ||
          step(swing, 62, 5.0, STEP) ||
          step(yaw, 74, 6.4, STEP) ||
          moving;
      }

      cardX.value = Math.max(-limit, Math.min(limit, cardX.value));
      cardY.value = Math.max(-limit * 0.7, Math.min(limit * 0.7, cardY.value));

      rig.card.position.x = cardX.value;
      rig.card.position.y = PIVOT + cardY.value;
      rig.card.rotation.z = swing.value;
      rig.card.rotation.y = yaw.value;
      bendWeb(-cardX.value * 0.8);
      web.rotation.z = -cardX.value * 0.12;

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
      130,
      (x, y) => {
        cardX.target = x / 250;
        cardY.target = -y / 320;
        wake();
      },
      () => {
        held = true;
        wake();
      },
      () => {
        held = false;
        // The web snaps back, so the targets go home.
        cardX.target = 0;
        cardY.target = 0;
        wake();
      },
    );

    wake();

    return () => {
      cancelAnimationFrame(raf);
      detach();
      webGeo.dispose();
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