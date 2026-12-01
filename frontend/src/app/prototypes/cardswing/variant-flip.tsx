"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { attachDrag, cardShape, faceTexture, makeRig, step, type Spring } from "./rig";

/* Variant C. Flip.

   Axis: the card is a rigid plate with real thickness, so it can turn over.
   A pull spins it about its own vertical axis with momentum, it slows under
   air drag, and it settles showing either face. The back face is printed
   too, so the flip reveals something rather than a blank. */

const W = 0.86;
const H = 1.24;
const PIVOT = H / 2 - 0.15;

function backTexture(w: number, h: number): THREE.CanvasTexture {
  const dpr = 3;
  const cw = 100;
  const ch = (h / w) * cw;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  const c = canvas.getContext("2d");
  if (!c) return new THREE.CanvasTexture(canvas);
  c.scale(dpr, dpr);

  c.fillStyle = "#0b0c0d";
  c.fillRect(0, 0, cw, ch);

  c.save();
  c.translate(cw / 2, ch / 2 - 6);
  c.fillStyle = "#a5b4fc";
  c.beginPath();
  c.ellipse(0, 3.4, 6.4, 5.2, 0, 0, Math.PI * 2);
  c.fill();
  for (const [tx, ty, tr] of [
    [-7, -3.6, 2.5],
    [-2.4, -6.4, 2.6],
    [2.4, -6.4, 2.6],
    [7, -3.6, 2.5],
  ]) {
    c.beginPath();
    c.ellipse(tx, ty, tr, tr * 1.25, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "rgba(233,235,238,0.72)";
  c.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
  c.fillText("HINAING", cw / 2, ch - 26);
  c.font = "400 5px ui-monospace, SFMono-Regular, Menlo, monospace";
  c.fillStyle = "rgba(233,235,238,0.45)";
  c.fillText("CIVIC INTELLIGENCE", cw / 2, ch - 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function FlipVariant() {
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

    const front = faceTexture(W, H, {
      bg: "#17181a",
      ink: "#e9ebee",
      accent: "#818cf8",
      band: false,
    });
    const back = backTexture(W, H);

    // Extrude caps take the material at index 0 (front) and 1 (back), so the
    // two faces are printed separately and the flip reveals the reverse.
    const edge = new THREE.MeshPhysicalMaterial({
      color: "#2b2f36",
      roughness: 0.5,
      metalness: 0.1,
    });
    const faceMat = (map: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.6,
        metalness: 0.04,
        clearcoat: 0.3,
        clearcoatRoughness: 0.55,
        sheen: 0.38,
        sheenColor: new THREE.Color("#c7d2fe"),
      });

    const mesh = new THREE.Mesh(geo, [faceMat(front), edge]);
    // ExtrudeGeometry groups caps as material 0 and sides as 1; the back cap
    // is added as a second mesh so each face carries its own print.
    mesh.position.y = -PIVOT;
    rig.card.add(mesh);
    rig.card.position.y = PIVOT;
    rig.scene.add(rig.card);

    const backGeo = new THREE.PlaneGeometry(W * 0.985, H * 0.985);
    const backMesh = new THREE.Mesh(backGeo, faceMat(back));
    backMesh.position.set(0, -PIVOT, -0.016);
    backMesh.rotation.y = Math.PI;
    rig.card.add(backMesh);

    const spin: Spring = { value: 0, velocity: 0, target: 0 };
    const tilt: Spring = { value: 0, velocity: 0, target: 0 };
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
        // No target on the spin: air drag alone slows it, so it keeps momentum.
        spin.target = spin.value;
        tilt.target = 0;
        moving =
          step(spin, 0, held ? 0.6 : 2.4, STEP, 0.004) ||
          step(tilt, 80, 7.5, STEP) ||
          moving;
      }

      rig.card.rotation.y = spin.value;
      rig.card.rotation.x = tilt.value;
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
      140,
      (x, y) => {
        // A sideways pull spins the plate; a vertical pull tips it.
        spin.velocity = x * 0.02;
        tilt.velocity = y * 0.01;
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
      backGeo.dispose();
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