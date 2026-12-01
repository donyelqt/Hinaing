"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PendulumVariant } from "./variant-pendulum";
import { InertiaVariant } from "./variant-inertia";
import { TetherVariant } from "./variant-tether";

const PICKER_CSS = `
.proto-picker {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2147483647;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(10, 10, 10, 0.82);
  -webkit-backdrop-filter: blur(12px) saturate(1.4);
  backdrop-filter: blur(12px) saturate(1.4);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.08) inset,
    0 8px 24px rgba(0, 0, 0, 0.24),
    0 2px 6px rgba(0, 0, 0, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 13px;
  line-height: 1;
  -webkit-font-smoothing: antialiased;
  user-select: none;
  -webkit-user-select: none;
}

.proto-picker-highlight {
  position: absolute;
  top: 4px;
  left: 0;
  height: 28px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  will-change: transform;
}

/* The slide is enabled only after first paint (data-ready), so load doesn't animate. */
.proto-picker[data-ready] .proto-picker-highlight {
  transition:
    transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
    width 250ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (prefers-reduced-motion: reduce) {
  .proto-picker[data-ready] .proto-picker-highlight { transition: none; }
}

.proto-picker-item {
  position: relative; /* sits above the highlight */
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.55);
  font: inherit;
  cursor: pointer;
  transition: color 150ms ease-out;
}

.proto-picker-item:hover {
  color: rgba(255, 255, 255, 0.85);
}

.proto-picker-item:active {
  transform: scale(0.97);
}

.proto-picker-item:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.4);
  outline-offset: 2px;
}

.proto-picker-item[data-active] {
  color: #fff;
}

.proto-picker-divider {
  width: 1px;
  height: 16px;
  margin: 0 4px;
  background: rgba(255, 255, 255, 0.12);
}

.proto-picker-replay {
  padding: 0 10px;
  font-size: 14px;
}

.proto-picker[data-position="top"] {
  bottom: auto;
  top: 24px;
}
`;

const VARIANTS = [
  { id: "pendulum", label: "Pendulum", Component: PendulumVariant },
  { id: "inertia", label: "Inertia", Component: InertiaVariant },
  { id: "tether", label: "Tether", Component: TetherVariant },
];

export default function CardMotionPage() {
  const [index, setIndex] = useState(0);
  const [nonce, setNonce] = useState(0);
  const pickerRef = useRef<HTMLElement | null>(null);
  const highlightRef = useRef<HTMLSpanElement | null>(null);
  const itemRef = useRef<HTMLButtonElement | null>(null);

  const moveHighlight = useCallback(() => {
    const el = itemRef.current;
    const hl = highlightRef.current;
    const picker = pickerRef.current;
    if (!el || !hl || !picker) return;
    const left = el.offsetLeft;
    hl.style.transform = `translateX(${left}px)`;
    hl.style.width = `${el.offsetWidth}px`;
    if (!picker.hasAttribute("data-ready")) {
      requestAnimationFrame(() => picker.setAttribute("data-ready", ""));
    }
  }, []);

  useLayoutEffect(moveHighlight, [index, moveHighlight]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get("v");
    if (v) {
      const found = VARIANTS.findIndex((x) => x.id === v);
      if (found >= 0) setIndex(found);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (t && t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= "1" && e.key <= String(VARIANTS.length)) {
        setIndex(Number(e.key) - 1);
        return;
      }
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % VARIANTS.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + VARIANTS.length) % VARIANTS.length);
      if (e.key === "r" || e.key === "R") setNonce((n) => n + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const Active = VARIANTS[index].Component;

  return (
    <>
      <Active key={`${index}-${nonce}`} />

      <nav className="proto-picker" aria-label="Prototype variants" ref={pickerRef}>
        <span className="proto-picker-highlight" aria-hidden="true" ref={highlightRef} />
        {VARIANTS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            ref={i === index ? itemRef : undefined}
            className="proto-picker-item"
            data-active={i === index ? "" : undefined}
            aria-current={i === index ? "true" : undefined}
            onClick={() => setIndex(i)}
          >
            {v.label}
          </button>
        ))}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button
          type="button"
          className="proto-picker-item proto-picker-replay"
          aria-label="Replay animation (R)"
          onClick={() => setNonce((n) => n + 1)}
        >
          ↻
        </button>
      </nav>

      <style dangerouslySetInnerHTML={{ __html: PICKER_CSS }} />
    </>
  );
}