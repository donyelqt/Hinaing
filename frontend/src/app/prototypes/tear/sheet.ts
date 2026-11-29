"use client";

import * as THREE from "three";

/* ── Sheet model ────────────────────────────────────────────────────────────
   A Verlet cloth grid. The sheet is pinned along its top edge, so it hangs.
   Each tear severs the horizontal links along one ragged line, which drops the
   paper below that line. Nothing is faked with a mask: the topology changes. */

export const COLS = 40; // vertices across
export const ROWS = 30; // vertices down
const DAMPING = 0.985;
const GRAVITY = -0.0022;
const SOLVER_PASSES = 4;
const TEAR_LIMIT = 2.4; // stretch past this and the link parts
const PIN_ROWS = 1; // top row pinned

export type SheetOptions = {
  width: number;
  height: number;
  texture: THREE.Texture;
  gravity?: number;
};

type Link = { a: number; b: number; rest: number; active: boolean };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class PaperSheet {
  readonly mesh: THREE.Mesh;

  readonly geometry: THREE.BufferGeometry;

  private pos: THREE.Vector3[] = [];
  private prev: THREE.Vector3[] = [];
  private links: Link[] = [];
  private pinned = new Set<number>();
  private posAttr: THREE.BufferAttribute;
  private readonly cols = COLS;
  private readonly rows = ROWS;
  private readonly width: number;
  private readonly height: number;
  /** Rows still attached, counted from the top. 0 means the sheet is gone. */
  attachedRows = ROWS + 1;
  /** True once every row has been cut away. */
  get empty() {
    return this.attachedRows <= 0;
  }
  /** 0 to 1, how much of the sheet is left. */
  get remaining() {
    return Math.max(0, this.attachedRows) / (this.rows + 1);
  }

  /** Resting z per vertex, so the bow survives every solver frame. */
  private baseZ: number[] = [];
  /** Smoothed dent, in sheet space. */
  private dent = { x: 0.5, y: 0.5, depth: 0 };
  private dentTarget = { x: 0.5, y: 0.5, depth: 0 };

  private gravity: number;

  constructor({ width, height, texture, gravity = GRAVITY }: SheetOptions) {
    this.width = width;
    this.height = height;
    this.gravity = gravity;

    for (let y = 0; y <= this.rows; y++) {
      for (let x = 0; x <= this.cols; x++) {
        const p = new THREE.Vector3(
          (x / this.cols - 0.5) * width,
          (0.5 - y / this.rows) * height,
          0,
        );
        this.pos.push(p);
        this.prev.push(p.clone());
        this.baseZ.push(0);
        if (y < PIN_ROWS) this.pinned.add(this.id(x, y));
      }
    }

    for (let y = 0; y <= this.rows; y++) {
      for (let x = 0; x <= this.cols; x++) {
        if (x < this.cols) this.link(this.id(x, y), this.id(x + 1, y));
        if (y < this.rows) this.link(this.id(x, y), this.id(x, y + 1));
      }
    }

    const verts = new Float32Array(this.pos.length * 3);
    const uvs = new Float32Array(this.pos.length * 2);
    for (let y = 0; y <= this.rows; y++) {
      for (let x = 0; x <= this.cols; x++) {
        const i = this.id(x, y);
        uvs[i * 2] = x / this.cols;
        uvs[i * 2 + 1] = 1 - y / this.rows;
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(verts, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute("position", this.posAttr);
    this.geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    this.material = new THREE.MeshStandardMaterial({
      map: texture,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0,
    });
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;

    this.write();
    this.reindex();
  }

  readonly material: THREE.MeshStandardMaterial;

  private id(x: number, y: number) {
    return y * (this.cols + 1) + x;
  }

  private link(a: number, b: number) {
    this.links.push({ a, b, rest: this.pos[a].distanceTo(this.pos[b]), active: true });
  }

  private key(a: number, b: number) {
    return a < b ? `${a}:${b}` : `${b}:${a}`;
  }

  private locked(i: number) {
    return this.pinned.has(i);
  }

  /** Cut one ragged line across the sheet at `at` (0 top, 1 bottom). */
  tear(at: number, seed: number) {
    // Clamp to the sheet still attached, so a click anywhere takes the next
    // row instead of being refused. That is what makes three clicks empty it.
    const row = Math.min(
      this.rows - 1,
      this.attachedRows - 1,
      Math.max(1, Math.round(clamp01(at) * this.rows)),
    );
    if (row <= 0) return false;

    // Every horizontal link on this row parts. The raggedness comes from
    // letting a few columns lag a row behind, so the edge is fibrous.
    for (let x = 0; x <= this.cols; x++) {
      const lag = Math.sin(seed * 12.9898 + x * 78.233) > 0.55 ? 1 : 0;
      const y = Math.min(this.rows, row + lag);
      const a = this.id(x, y);
      const b = this.id(x, y + 1);
      for (const l of this.links) {
        if ((l.a === a && l.b === b) || (l.a === b && l.b === a)) l.active = false;
      }
      this.pinned.delete(a);
      this.pinned.delete(b);
    }

    this.attachedRows = row;
    this.reindex();
    return true;
  }

  /** Point the dent at sheet space (0..1 across, 0..1 down). */
  aim(u: number, v: number, depth: number) {
    this.dentTarget.x = Math.min(1, Math.max(0, u));
    this.dentTarget.y = Math.min(1, Math.max(0, v));
    this.dentTarget.depth = Math.min(1, Math.max(0, depth));
  }

  /** Set the resting bow, in world units, across the sheet's width. */
  setBow(amount: number) {
    for (let i = 0; i < this.baseZ.length; i++) {
      this.baseZ[i] = Math.cos((this.pos[i].x / this.width) * Math.PI) * amount;
    }
  }

  /** Drop the sheet's remaining rows with gravity, then clear it. */
  step() {
    for (let i = 0; i < this.pos.length; i++) {
      if (this.locked(i)) continue;
      const cur = this.pos[i];
      const before = this.prev[i];
      const vx = (cur.x - before.x) * DAMPING;
      const vy = (cur.y - before.y) * DAMPING;
      before.copy(cur);
      cur.x += vx;
      cur.y += vy + this.gravity;
    }

    for (let pass = 0; pass < SOLVER_PASSES; pass++) {
      for (const l of this.links) {
        if (!l.active) continue;
        const a = this.pos[l.a];
        const b = this.pos[l.b];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d === 0) continue;
        if (d > l.rest * TEAR_LIMIT) {
          l.active = false;
          continue;
        }
        const push = (d - l.rest) / d;
        const aLocked = this.locked(l.a);
        const bLocked = this.locked(l.b);
        if (aLocked && bLocked) continue;
        const aShare = aLocked ? 0 : bLocked ? 1 : 0.5;
        const bShare = bLocked ? 0 : aLocked ? 1 : 0.5;
        a.x += dx * push * aShare;
        a.y += dy * push * aShare;
        b.x -= dx * push * bShare;
        b.y -= dy * push * bShare;
      }
    }

    this.write();
  }

  private write() {
    const arr = this.posAttr.array as Float32Array;

    // Ease the dent toward the pointer, then push vertices near it along z.
    this.dent.x += (this.dentTarget.x - this.dent.x) * 0.18;
    this.dent.y += (this.dentTarget.y - this.dent.y) * 0.18;
    this.dent.depth += (this.dentTarget.depth - this.dent.depth) * 0.12;

    const cx = (this.dent.x - 0.5) * this.width;
    const cy = (0.5 - this.dent.y) * this.height;
    const rx = this.width * 0.34;
    const ry = this.height * 0.3;

    for (let i = 0; i < this.pos.length; i++) {
      const p = this.pos[i];
      const dx = (p.x - cx) / rx;
      const dy = (p.y - cy) / ry;
      const falloff = Math.exp(-(dx * dx + dy * dy) * 2.2);
      const z = this.baseZ[i] + falloff * this.dent.depth * 0.42;
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = z;
      p.z = z;
    }
    this.posAttr.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  /** Rebuild the index buffer so severed cells become real holes. */
  private reindex() {
    const live = new Set<string>();
    for (const l of this.links) if (l.active) live.add(this.key(l.a, l.b));

    const idx: number[] = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const tl = this.id(x, y);
        const tr = this.id(x + 1, y);
        const bl = this.id(x, y + 1);
        const br = this.id(x + 1, y + 1);
        const intact =
          live.has(this.key(tl, tr)) &&
          live.has(this.key(tl, bl)) &&
          live.has(this.key(tr, br)) &&
          live.has(this.key(bl, br));
        if (intact) idx.push(tl, bl, tr, bl, br, tr);
      }
    }
    this.geometry.setIndex(idx);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

/* ── Texture ────────────────────────────────────────────────────────────────
   The roll is drawn into a canvas at 2x, so the print stays crisp when the
   sheet bends. Drawn once; nothing uploads per frame. */
export function makeRollTexture() {
  const W = 440;
  const H = 500;
  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("2d canvas unavailable");
  c.scale(dpr, dpr);

  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, W, H);

  const mono = (size: number, weight = 400) =>
    `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;

  // header
  c.strokeStyle = "#e2e8f0";
  c.setLineDash([4, 4]);
  c.beginPath();
  c.moveTo(20, 42.5);
  c.lineTo(W - 20, 42.5);
  c.stroke();
  c.fillStyle = "#64748b";
  c.font = mono(10);
  c.textBaseline = "middle";
  c.fillText("SNAPSHOT 6H", 20, 24);
  c.textAlign = "right";
  c.fillText("1 PLATFORM", W - 20, 24);
  c.textAlign = "left";

  let y = 66;
  c.fillStyle = "#64748b";
  c.font = mono(10);
  c.fillText("OVERALL SENTIMENT", 20, y);

  y += 26;
  c.fillStyle = "#0f172a";
  c.font = mono(20, 600);
  c.fillText("Cautious but engaged", 20, y);

  y += 30;
  c.fillStyle = "#475569";
  c.font = mono(13);
  c.fillText("Infrastructure and transport issues", 20, y);
  y += 19;
  c.fillText("dominate, but support remains high", 20, y);
  y += 19;
  c.fillText("for cleanup and tourism.", 20, y);

  // distribution bar
  y += 34;
  const barW = W - 40;
  const segs: [number, string][] = [
    [0.52, "#fb7185"],
    [0.31, "#cbd5e1"],
    [0.17, "#34d399"],
  ];
  let x = 20;
  for (const [frac, colour] of segs) {
    c.fillStyle = colour;
    c.fillRect(x, y, barW * frac, 6);
    x += barW * frac;
  }

  // legend
  y += 26;
  const legend: [string, string][] = [
    ["52%", "NEGATIVE"],
    ["31%", "NEUTRAL"],
    ["17%", "POSITIVE"],
  ];
  legend.forEach(([value, label], i) => {
    const lx = 20 + i * ((W - 40) / 3);
    c.fillStyle = "#0f172a";
    c.font = mono(14, 600);
    c.fillText(value, lx, y);
    c.fillStyle = "#64748b";
    c.font = mono(9);
    c.fillText(label, lx + 34, y + 1);
  });

  // sections
  y += 34;
  c.strokeStyle = "#e2e8f0";
  c.beginPath();
  c.moveTo(20, y - 12.5);
  c.lineTo(W - 20, y - 12.5);
  c.stroke();

  const sections: [string, string, string][] = [
    ["INFRASTRUCTURE", "Bypass Road segment targets chronic", "congestion on Kennon and Session."],
    ["PUBLIC SAFETY", "Slope monitoring urged after the", "Guisad Surong landslide."],
    ["ENVIRONMENT", "Tree cutting linked to falling air", "quality and lost pine cover."],
  ];
  for (const [title, l1, l2] of sections) {
    c.fillStyle = "#1e293b";
    c.font = mono(10, 700);
    c.fillText(title, 20, y);
    y += 18;
    c.fillStyle = "#475569";
    c.font = mono(12);
    c.fillText(l1, 20, y);
    y += 16;
    c.fillText(l2, 20, y);
    y += 26;
  }

  // footer
  c.strokeStyle = "#e2e8f0";
  c.beginPath();
  c.moveTo(20, H - 42.5);
  c.lineTo(W - 20, H - 42.5);
  c.stroke();
  c.fillStyle = "#1e293b";
  c.font = mono(10);
  c.fillText("13/13 VERIFIED", 20, H - 24);
  c.fillStyle = "#64748b";
  c.textAlign = "right";
  c.fillText("0 HALLUCINATIONS", W - 20, H - 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  return tex;
}