"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/* The access card, as a real object.
   A matte black card over a carbon twill weave, hung on a braided cotton loop
   through a punched hole. The print is one centered composition: the wordmark,
   an caps line, the tagline, a barcode, and the return line.
   Lit as a small studio: a warm key upper left, a cool fill right, a rim
   behind, and ACES tone mapping so the blacks roll off instead of clipping. */

const CARD_W = 0.86;
const CARD_H = 1.24;
const CARD_D = 0.03;
const BEVEL_THICKNESS = 0.006;
const SLOT_W = 0.26;
const SLOT_H = 0.055;

const STOCK = "#0a0a0b";
const BRAND = "#3730a3";
const COTTON = 0x1e293b;

const CELL = 0.1;

/* The card outline: rounded rect with a punched slot near the top. */
function cardShape(w: number, h: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const r = 0.055;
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
  const cy = h / 2 - 0.15;
  slot.absellipse(0, cy, SLOT_W / 2, SLOT_H / 2, 0, Math.PI * 2, true);
  s.holes.push(slot);
  return s;
}

/* The printed face, drawn once at 3x and used as a map. */
function faceTexture(w: number, h: number) {
  const dpr = 3;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const c = canvas.getContext("2d");
  if (!c) return new THREE.Texture();
  c.scale(dpr, dpr);

  c.fillStyle = STOCK;
  c.fillRect(0, 0, w, h);

  // A single accent band across the top, the way an access card is printed.
  c.fillStyle = BRAND;
  c.fillRect(0, 0, w, 5);

  // The Hinaing paw: four toes and a pad, in the brand indigo.
  c.save();
  c.translate(w - 17, 19);
  c.fillStyle = BRAND;
  c.beginPath();
  c.ellipse(0, 2.4, 4.2, 3.4, 0, 0, Math.PI * 2);
  c.fill();
  for (const [tx, ty, tr] of [
    [-4.6, -2.6, 1.7],
    [-1.6, -4.4, 1.8],
    [1.6, -4.4, 1.8],
    [4.6, -2.6, 1.7],
  ]) {
    c.beginPath();
    c.ellipse(tx, ty, tr, tr * 1.25, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  const mono = (size: number, weight = 400) =>
    `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;

  // clip to the rounded card silhouette, so the print never crosses a corner
  const r = 6.2;
  c.beginPath();
  c.moveTo(r, 0);
  c.arcTo(w, 0, w, h, r);
  c.arcTo(w, h, 0, h, r);
  c.arcTo(0, h, 0, 0, r);
  c.arcTo(0, 0, w, 0, r);
  c.closePath();
  c.clip();

  c.textAlign = "center";
  c.textBaseline = "middle";

  const spaced = (text: string, x: number, y: number, gap: number) => {
    let total = 0;
    for (const ch of text) total += c.measureText(ch).width + gap;
    total -= gap;
    let cx = x - total / 2;
    for (const ch of text) {
      const cw = c.measureText(ch).width;
      c.fillText(ch, cx + cw / 2, y);
      cx += cw + gap;
    }
  };

  c.fillStyle = "rgba(244,244,245,0.55)";
  c.font = mono(5);
  spaced("HNG-0142 · BAGUIO CITY", w / 2, 30, 1.1);

  /* The wordmark leads. Hinaing's own name, not a generic ACCESS CARD. */
  c.fillStyle = "rgba(244,244,245,0.95)";
  c.font = "700 26px -apple-system, BlinkMacSystemFont, Inter, 'Segoe UI', sans-serif";
  c.fillText("HINAING", w / 2, 50);

  c.fillStyle = "rgba(244,244,245,0.45)";
  c.font = mono(5);
  spaced("CIVIC INTELLIGENCE", w / 2, 66, 2.2);

  c.strokeStyle = "rgba(244,244,245,0.28)";
  c.beginPath();
  c.moveTo(w / 2 - 24, 76);
  c.lineTo(w / 2 + 24, 76);
  c.stroke();

  /* One hard fact, in Hinaing's own voice. */
  c.fillStyle = "rgba(244,244,245,0.6)";
  c.font = mono(5.2);
  c.fillText("Public sentiment radar.", w / 2, 88);
  c.fillText("Mis/disinformation signals.", w / 2, 98);

  /* Barcode, sized to the wider card so it reads as a real scan code. */
  c.fillStyle = "rgba(244,244,245,0.78)";
  let bx = w / 2 - 33;
  for (let i = 0; i < 38; i++) {
    const bw = i % 3 === 0 ? 2 : 0.85;
    c.fillRect(bx, 118, bw, 17);
    bx += bw + 1.3;
  }

  c.fillStyle = "rgba(244,244,245,0.42)";
  c.font = mono(4.5);
  spaced("IF FOUND, RETURN TO THE HINAING DESK", w / 2, 144, 0.7);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* A 2x2 twill height field, blurred so the facets read at card scale. */
function twillCanvas(cells: number, over: string, under: string) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const step = size / cells;
  for (let j = 0; j < cells; j++) {
    for (let i = 0; i < cells; i++) {
      g.fillStyle = Math.floor((i + 2 * j) / 2) % 2 === 0 ? over : under;
      g.fillRect(i * step, j * step, step, step);
    }
  }
  const blur = Math.max(1, step / 6);
  g.filter = `blur(${blur}px)`;
  g.drawImage(c, 0, 0);
  g.filter = "none";
  return c;
}

/* Tangent-space normal map from a height field. Image rows run down while
   texture v runs up, so the image-y slope flips sign. */
const STRENGTH = 6;

function normalFromHeight(src: HTMLCanvasElement) {
  const size = src.width;
  const out = document.createElement("canvas");
  out.width = size;
  out.height = size;
  const og = out.getContext("2d");
  const sg = src.getContext("2d");
  if (!og || !sg) return out;
  const s = sg.getImageData(0, 0, size, size).data;
  const o = og.createImageData(size, size);
  const h = (x: number, y: number) =>
    s[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = h(x + 1, y) - h(x - 1, y);
      const gy = -(h(x, y + 1) - h(x, y - 1));
      const nx = gx * STRENGTH;
      const ny = gy * STRENGTH;
      const len = Math.hypot(nx, ny, 1) || 1;
      const p = (y * size + x) * 4;
      o.data[p] = ((nx / len) * 0.5 + 0.5) * 255;
      o.data[p + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      o.data[p + 2] = 127.5 + (1 / len) * 127.5;
      o.data[p + 3] = 255;
    }
  }
  og.putImageData(o, 0, 0);
  return out;
}

/* Carbon twill on the card: one repeat per CELL units, so the tow pitch stays
   square on a card measured in the same units. */
function weaveTextures(cw: number, ch: number) {
  const rough = new THREE.CanvasTexture(twillCanvas(12, "#9a9a9a", "#e8e8e8"));
  const norm = new THREE.CanvasTexture(
    normalFromHeight(twillCanvas(12, "#f4f4f4", "#262626")),
  );
  for (const t of [rough, norm]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(cw / CELL, ch / CELL);
    t.anisotropy = 8;
  }
  return { rough, norm };
}

/* Cross-hatch roughness for the braided cotton: two diagonal passes so the
   strands read as a woven tube under the key light. */
function hatchTextures(along: number, around: number) {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#d6d6d6";
    g.fillRect(0, 0, size, size);
    g.strokeStyle = "#4a4a4a";
    g.lineWidth = size / 22;
    for (let k = -size; k < size * 2; k += size / 6) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k + size, size);
      g.stroke();
      g.beginPath();
      g.moveTo(k, size);
      g.lineTo(k + size, 0);
      g.stroke();
    }
  }
  const maps = [
    new THREE.CanvasTexture(c),
    new THREE.CanvasTexture(normalFromHeight(c)),
  ];
  for (const t of maps) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(along, around);
    t.anisotropy = 8;
  }
  return { rough: maps[0], norm: maps[1] };
}

/* A braided loop threaded through the punched hole: one running up to the apex
   and back down, closed so the tube reads as continuous cotton. */
function braidGeometry(closed: boolean) {
  const holeY = CARD_H / 2 - 0.15;
  const top = holeY + 0.19;
  const pts = [
    new THREE.Vector3(0, holeY, 0),
    new THREE.Vector3(0.021, holeY + 0.07, 0.01),
    new THREE.Vector3(0.021, top, 0),
    new THREE.Vector3(0, top + 0.07, -0.008),
    new THREE.Vector3(-0.021, top, 0),
    new THREE.Vector3(-0.021, holeY + 0.07, -0.01),
    new THREE.Vector3(0, holeY, 0),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, closed, "catmullrom", 0.5);
  return new THREE.TubeGeometry(curve, 64, 0.023, 8, closed);
}

export function CaseTag({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
    camera.position.set(0, 0.12, 2.85);
    camera.lookAt(0, 0.15, 0);

    // A small studio: warm key, cool fill, rim, and a soft ambient base.
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const key = new THREE.DirectionalLight(0xfff4e6, 4.6);
    key.position.set(-2.4, 3.2, 3.0);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdbeafe, 1.9);
    fill.position.set(2.8, 0.6, 2.0);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 2.4);
    rim.position.set(0.6, -1.4, -2.6);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const shape = cardShape(CARD_W, CARD_H);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_D,
      bevelEnabled: true,
      bevelThickness: BEVEL_THICKNESS,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geo.translate(0, 0, -CARD_D / 2);

    const texes: THREE.Texture[] = [];

    const weave = weaveTextures(CARD_W, CARD_H);
    texes.push(weave.rough, weave.norm);
    const hatch = hatchTextures(2, 3);
    texes.push(hatch.rough, hatch.norm);

    const face = faceTexture(148, 210);
    texes.push(face);

    // Matte stock with a twill weave, so the surface reads as a woven card
    // under raking light instead of as flat fill.
    const stock = new THREE.MeshPhysicalMaterial({
      color: STOCK,
      roughness: 0.95,
      roughnessMap: weave.rough,
      normalMap: weave.norm,
      normalScale: new THREE.Vector2(0.9, 0.9),
      metalness: 0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.6,
      sheen: 0.15,
    });
    const card = new THREE.Mesh(geo, stock);
    group.add(card);

    // ExtrudeGeometry does not give the front face a 0..1 UV: the cap group
    // samples a v sliver roughly 0.042 tall, so a texture assigned to that
    // group compresses into a band at the card's top edge. The print therefore
    // rides its own plane, sized to the card and offset by the bevel, with UVs
    // that actually cover the face.
    const printGeo = new THREE.PlaneGeometry(CARD_W, CARD_H, 1, 1);
    const print = new THREE.MeshPhysicalMaterial({
      map: face,
      roughness: 0.5,
      metalness: 0,
      clearcoat: 0.3,
      clearcoatRoughness: 0.4,
    });
    const printPlane = new THREE.Mesh(printGeo, print);
    printPlane.position.z = CARD_D / 2 + BEVEL_THICKNESS + 0.0015;
    card.add(printPlane);

    const cotton = new THREE.MeshStandardMaterial({
      color: COTTON,
      roughness: 0.98,
      roughnessMap: hatch.rough,
      normalMap: hatch.norm,
      normalScale: new THREE.Vector2(1.4, 1.4),
      side: THREE.DoubleSide,
    });
    const braidGeo = braidGeometry(false);
    const braid = new THREE.Mesh(braidGeo, cotton);
    group.add(braid);

    const resize = () => {
      const w = el.clientWidth || 148;
      const h = el.clientHeight || 264;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let raf = 0;
    const start = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      if (!reducedMotion) {
        // A slow drift and a damped swing, so the card hangs rather than
        // spinning. The braid lags the card, which is what holds the eye.
        if (t < 6) {
          group.rotation.z = Math.sin(t * 1.1) * 0.05 * Math.exp(-t * 0.25);
          group.rotation.y = Math.sin(t * 0.7) * 0.16;
          group.position.y = Math.sin(t * 0.9) * 0.02;
          card.rotation.x = Math.sin(t * 1.4) * 0.04;
          braid.rotation.x = Math.sin(t * 1.9) * 0.12 * Math.exp(-t * 0.4);
        }
      }
      renderer.render(scene, camera);
      if (reducedMotion || t >= 6) raf = 0;
      else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geo.dispose();
      printGeo.dispose();
      braidGeo.dispose();
      stock.dispose();
      print.map?.dispose();
      print.dispose();
      cotton.dispose();
      for (const t of texes) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ width: 148, height: 264 }}
    >
      <div ref={host} className="h-full w-full" />
    </div>
  );
}