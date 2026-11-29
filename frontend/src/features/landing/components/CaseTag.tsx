"use client";

import { useEffect, useRef } from "react";

/* The access card, as a printed object.
   Black portrait badge with a carbon twill weave, white wordmark upper third,
   small caps under it, one tagline line, barcode row in the lower third, and a
   return line at the very bottom. One round hole near the top. Above the hole:
   black strap, metal slider, metal ring, then the card. There is no case, no
   sleeve: the card is the object.

   Drawn as 2D, not WebGL. A printed card is a flat surface with a texture
   under the ink, so canvas 2D reads truer than a lit polyhedron and costs
   nothing to rasterize. */

/* Card in CSS pixels, matching the ledger's clip. */
const CARD_W = 148;
const CARD_H = 264;

/* Stock and ink: a warm-neutral near-black for the weave, a soft paper white
   for the print. Neither reaches 255, so the whites never clip. */
const STOCK = "#17181a";
const PRINT = "#e9ebee";
const PRINT_DIM = "rgba(233,235,238,0.62)";
const PRINT_FAINT = "rgba(233,235,238,0.42)";
const RULE = "rgba(233,235,238,0.3)";

/* Twill pitch in source pixels. Two tows across by two down, over/under. */
const WEAVE_CELL = 4;

/* The twill sheet is built once and reused: it is a plain bitmap, so drawing
   it with a pattern plus a soft light keeps memory flat. */
function weaveSheet(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#141518";
  g.fillRect(0, 0, 64, 64);
  const cells = 64 / WEAVE_CELL;
  for (let j = 0; j < cells; j++) {
    for (let i = 0; i < cells; i++) {
      const over = Math.floor((i + 2 * j) / 2) % 2 === 0;
      g.fillStyle = over ? "#2b2d31" : "#1d1f22";
      g.fillRect(i * WEAVE_CELL, j * WEAVE_CELL, WEAVE_CELL, WEAVE_CELL);
    }
  }
  // A raking key and a cool fill, so the weave reads as woven instead of
  // checkered. Two broad gradients do the work of three point lights.
  const key = g.createLinearGradient(0, 0, 64, 64);
  key.addColorStop(0, "rgba(255,244,230,0.14)");
  key.addColorStop(1, "rgba(255,244,230,0)");
  g.fillStyle = key;
  g.fillRect(0, 0, 64, 64);
  const fill = g.createLinearGradient(64, 0, 24, 64);
  fill.addColorStop(0, "rgba(219,234,254,0.1)");
  fill.addColorStop(1, "rgba(219,234,254,0)");
  g.fillStyle = fill;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/* Rounded rectangle with one punched hole near the top, the way a real badge
   is clipped to its strap. */
function cardPath(c: CanvasRenderingContext2D, inset: number) {
  const w = CARD_W - inset * 2;
  const h = CARD_H - inset * 2;
  const x = inset;
  const y = inset;
  const r = 9;
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* Deterministic barcode: bar widths drawn from a fixed pattern, so the row is
   the same every paint and never reflows with the canvas size. */
const BAR = [
  2, 1, 3, 1, 2, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 1, 5, 1, 2, 2, 3,
  1, 2, 1, 3, 1, 2, 1, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 1, 2, 3, 1, 4, 2, 1, 2, 1,
  3, 3, 1, 2, 1, 2, 2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 4, 1, 2, 1, 3, 2, 1,
];
function drawBarcode(c: CanvasRenderingContext2D, cx: number, y: number, height: number) {
  const gap = 1;
  const total = BAR.reduce((a, b) => a + b, 0) + gap * (BAR.length - 1);
  let x = cx - total / 2;
  for (let i = 0; i < BAR.length; i++) {
    const bw = BAR[i];
    const dark = i % 2 === 0;
    // Ink as a light value on the dark stock: bars read as print, not holes.
    c.fillStyle = dark ? "rgba(232,235,239,0.88)" : "rgba(0,0,0,0)";
    c.fillRect(x, y, bw, height);
    x += bw + gap;
  }
}

function drawCard(c: CanvasRenderingContext2D) {
  const { width: w, height: h } = c.canvas;
  const cx = w / 2;

  /* — the strap, above the card and out of frame — */
  c.save();
  c.fillStyle = "#0b0c0d";
  c.fillRect(cx - 7, -14, 14, 78);
  c.restore();

  /* — the card body — */
  c.save();
  cardPath(c, 1);
  c.clip();

  // Carbon twill: one pattern fill, then broad gradients as light.
  const weave = weaveSheet();
  const pat = c.createPattern(weave, "repeat");
  if (pat) {
    c.fillStyle = pat;
    c.fillRect(0, 0, w, h);
  } else {
    c.fillStyle = STOCK;
    c.fillRect(0, 0, w, h);
  }

  // The weave shifted by a hair per row band reads as tow height, so the same
  // sheet does duty for roughness without a normal map.
  const sheen = c.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, "rgba(255,250,240,0.05)");
  sheen.addColorStop(0.5, "rgba(0,0,0,0.06)");
  sheen.addColorStop(1, "rgba(215,232,255,0.04)");
  c.fillStyle = sheen;
  c.fillRect(0, 0, w, h);

  // A soft falloff toward the bottom edge keeps the corner blacks alive.
  const vign = c.createLinearGradient(0, h * 0.6, 0, h);
  vign.addColorStop(0, "rgba(0,0,0,0)");
  vign.addColorStop(1, "rgba(0,0,0,0.22)");
  c.fillStyle = vign;
  c.fillRect(0, h * 0.6, w, h * 0.4);

  /* — the print — */
  c.textAlign = "center";
  c.textBaseline = "middle";

  // Wordmark, upper third. Set large, tight, and white so it leads the card.
  c.fillStyle = PRINT;
  c.font = "700 34px ui-sans-serif, system-ui, 'Segoe UI', Helvetica, Arial, sans-serif";
  c.letterSpacing = "0.5px";
  c.fillText("LARPR", cx, 52);

  // Small caps line directly under the wordmark.
  c.font = "400 8px ui-monospace, SFMono-Regular, Menlo, monospace";
  c.fillStyle = PRINT_DIM;
  c.letterSpacing = "4px";
  c.fillText("ACCESS CARD", cx, 71);

  // One rule, short and centered, as the one structural break.
  c.strokeStyle = RULE;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(cx - 26, 82);
  c.lineTo(cx + 26, 82);
  c.stroke();

  // One tagline sentence. Real words, no kicker.
  c.fillStyle = PRINT_DIM;
  c.font = "500 8.5px ui-sans-serif, system-ui, 'Segoe UI', Helvetica, Arial, sans-serif";
  c.letterSpacing = "0.3px";
  c.fillText("Build tech skills AI can't replace.", cx, 100);

  /* — the barcode row, lower third — */
  drawBarcode(c, cx, 148, 34);

  /* — the return line, at the very bottom — */
  c.fillStyle = PRINT_FAINT;
  c.font = "400 7px ui-monospace, SFMono-Regular, Menlo, monospace";
  c.letterSpacing = "0.3px";
  c.fillText("If found, return larp.app · LMP-0089-72", cx, 217);

  c.restore();

  /* — the punched hole — */
  c.save();
  c.fillStyle = "rgba(0,0,0,0.55)";
  c.beginPath();
  c.ellipse(cx, 26, 4.2, 4.2, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.08)";
  c.lineWidth = 1;
  c.stroke();
  c.restore();

  /* — the hardware: slider, ring — */
  // Slider, above the hole: a dark metal block on the strap.
  c.save();
  const sg = c.createLinearGradient(cx - 11, 0, cx + 11, 0);
  sg.addColorStop(0, "#0a0a0b");
  sg.addColorStop(0.35, "#3a3d42");
  sg.addColorStop(0.55, "#23262a");
  sg.addColorStop(1, "#090909");
  c.fillStyle = sg;
  c.fillRect(cx - 11, 12, 22, 9);
  c.restore();

  // The ring: one flat torus, thin bright arc top-left, dark bottom-right.
  c.save();
  const rg = c.createLinearGradient(cx - 14, 0, cx + 14, 0);
  rg.addColorStop(0, "#aeb4bd");
  rg.addColorStop(0.45, "#e6e9ee");
  rg.addColorStop(0.7, "#7e848d");
  rg.addColorStop(1, "#4c515a");
  c.strokeStyle = rg;
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(cx, 40, 7.6, 7.6, 0, 0, Math.PI * 2);
  c.stroke();
  c.restore();

  c.restore();
}

export function CaseTag({ className = "" }: { className?: string }) {
  const host = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth || CARD_W;
      const h = el.clientHeight || CARD_H;
      const bw = Math.round(w * dpr);
      const bh = Math.round(h * dpr);
      if (el.width !== bw || el.height !== bh) {
        el.width = bw;
        el.height = bh;
      }
      el.setAttribute("aria-hidden", "true");
      const c = el.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      drawCard(c);
    };

    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    // Repaint on theme or font swap, both of which change type metrics.
    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ width: 148, height: 264 }}
    >
      <canvas ref={host} aria-hidden="true" data-engine="2d" className="block h-full w-full" />
    </div>
  );
}