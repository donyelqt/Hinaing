"use client";

import { useEffect, useRef, useState } from "react";

/* The ledger's access card, as a pressed badge clipped to the docket's edge.

   DOM plus CSS, not WebGL. A printed card is a flat surface with a texture
   under the ink, so CSS reads truer than a lit polyhedron and costs no image
   decode. The print is live type, so it is selectable, accessible, and sharp
   at every zoom.

   The card hangs below the ledger's bottom border. A split ring is hooked
   over that border, so the ring's opening shows white above the line and the
   section ground below it. A short strap runs from the ring down into the
   card's punched hole, with a metal slider crimped on it. Nothing sits on the
   ledger's white ground except the ring's top arc, the way a real ring
   straddles the edge of a sheet.

   Light is one CSS gradient that tracks the pointer over the card's face. It
   is decorative and pointer-rate, so it needs no spring. */

const W = 148;
const H = 264;

/* Measured from the ledger's bottom border, which is this component's
   origin. The root box sits with its top edge on that border and hangs down
   into the section's bottom padding. */
const RING_R = 13;
const RING_BORDER = 2.5;
const CARD_TOP = 34;
const HOLE_Y = 22;
const HOLE_R = 8.5;
const GROMMET_R = 12;
const STRAP_W = 17;
const SLIDER_TOP = 20;
const SLIDER_H = 12;
const SLIDER_W = 24;

const METAL = "#b8bcc4";
const STRAP = "#0b0c0d";

const STEP = 1 / 120;

type Spring = { value: number; velocity: number; target: number };

/* One fixed-step integration of a damped spring. Returns true while moving.
   A fixed step keeps the motion the same at any frame rate. */
function stepSpring(s: Spring, stiffness: number, damping: number, dt: number): boolean {
  const f = -stiffness * (s.value - s.target) - damping * s.velocity;
  s.velocity += f * dt;
  s.value += s.velocity * dt;
  if (Math.abs(s.velocity) < 0.002 && Math.abs(s.value - s.target) < 0.002) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

export function CaseTag({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const faceRef = useRef<HTMLDivElement | null>(null);
  const [lx, setLx] = useState(50);
  const [live, setLive] = useState(false);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const el = faceRef.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      setLx(((e.clientX - r.left) / r.width) * 100);
    };
    const onLeave = () => setLx(50);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setCalm(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCalm(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = faceRef.current;
    const root = rootRef.current;
    if (!el || !root) return;

    // The pointer is the tether's far end. The card chases that end through a
    // softer spring, so it always trails and overshoots on the way back.
    const endX: Spring = { value: 0, velocity: 0, target: 0 };
    const endY: Spring = { value: 0, velocity: 0, target: 0 };
    const cardX: Spring = { value: 0, velocity: 0, target: 0 };
    const cardY: Spring = { value: 0, velocity: 0, target: 0 };
    const twist: Spring = { value: 0, velocity: 0, target: 0 };

    const limit = 130;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let held = false;
    let id = 0;
    let dx = 0;
    let dy = 0;

    const paint = () => {
      root.style.transform = `translate3d(${cardX.value.toFixed(2)}px, ${cardY.value.toFixed(2)}px, 0) rotate(${twist.value.toFixed(2)}deg)`;
    };

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += elapsed;

      let moving = false;
      while (acc >= STEP) {
        acc -= STEP;
        stepSpring(endX, 180, 22, STEP);
        stepSpring(endY, 180, 22, STEP);
        cardX.target = endX.value;
        cardY.target = endY.value;
        twist.target = -cardX.value * 0.7;
        moving =
          stepSpring(cardX, 120, 13, STEP) ||
          stepSpring(cardY, 120, 13, STEP) ||
          stepSpring(twist, 90, 11, STEP) ||
          moving;
      }

      paint();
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

    const clamp = (v: number) => Math.max(-limit, Math.min(limit, v));

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      id = e.pointerId;
      dx = e.clientX;
      dy = e.clientY;
      held = true;
      setLive(true);
      el.setPointerCapture(e.pointerId);
      if (calm) {
        endX.target = 0;
        endY.target = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!held || e.pointerId !== id) return;
      endX.target = calm ? 0 : clamp(e.clientX - dx);
      endY.target = calm ? 0 : clamp(e.clientY - dy);
      if (calm) {
        cardX.value = 0;
        cardY.value = 0;
        twist.value = 0;
        paint();
        return;
      }
      wake();
    };

    const onUp = (e: PointerEvent) => {
      if (!held || e.pointerId !== id) return;
      held = false;
      setLive(false);
      endX.target = 0;
      endY.target = 0;
      wake();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [calm]);

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "absolute",
        top: "100%",
        width: W,
        height: CARD_TOP + H,
        zIndex: 20,
        pointerEvents: "none",
        transform: "translate3d(0px, 0px, 0) rotate(0deg)",
        transition: "none",
        touchAction: "none",
        cursor: live ? "grabbing" : "grab",
      }}
    >
      {/* The strap. It hangs from the ring's lower edge down into the card's
          punch. It never rises above the ring, so it never crosses the
          ledger's border and the ring reads as the thing that grips the
          edge. It is narrower than the punch, so the card shows a clear
          margin around it. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -9,
          left: "50%",
          transform: "translateX(-50%)",
          width: STRAP_W,
          height: 78,
          background: STRAP,
          zIndex: 1,
        }}
      />

      {/* The split ring, hooked over the ledger's bottom border. Its middle
          stays open, so the border shows through the opening and the ring
          reads as metal on metal rather than as a disc. It sits over the
          strap, so the strap passes through it. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -RING_R,
          left: "50%",
          transform: "translateX(-50%)",
          width: RING_R * 2,
          height: RING_R * 2,
          borderRadius: "50%",
          border: `${RING_BORDER}px solid ${METAL}`,
          boxShadow: [
            "0 1px 1px rgba(255,255,255,0.4) inset",
            "0 -1px 1px rgba(0,0,0,0.35) inset",
          ].join(", "),
          zIndex: 4,
        }}
      />

      {/* The slider crimped on the strap, between the ring and the card. A
          rounded rectangle with a bright top lip and a dark bottom edge reads
          as a metal slide, where a plain block read as a blob. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: SLIDER_TOP,
          left: "50%",
          transform: "translateX(-50%)",
          width: SLIDER_W,
          height: SLIDER_H,
          borderRadius: 3,
          background: "linear-gradient(180deg, #eef0f3 0%, #b8bcc4 34%, #6e737b 62%, #33373d 100%)",
          boxShadow: [
            "0 1px 0 rgba(255,255,255,0.55) inset",
            "0 -1px 1px rgba(0,0,0,0.45) inset",
          ].join(", "),
          zIndex: 5,
        }}
      />

      {/* The card body. The shadow belongs here, not on the masked face, so
          the punch cannot clip it. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: CARD_TOP,
          left: "50%",
          transform: "translateX(-50%)",
          width: W,
          height: H,
          borderRadius: 9,
          overflow: "hidden",
          boxShadow: [
            "0 1px 0 rgba(255,255,255,0.06) inset",
            "0 -1px 0 rgba(0,0,0,0.4) inset",
          ].join(", "),
          zIndex: 2,
        }}
      />

      {/* The card's face. It carries the pointer, so the light tracks only
          over the card and not over the ring or the strap. */}
      <div
        ref={faceRef}
        style={{
          position: "absolute",
          top: CARD_TOP,
          left: "50%",
          transform: "translateX(-50%)",
          width: W,
          height: H,
          pointerEvents: "auto",
          zIndex: 3,
        }}
      >
        {/* The weave, with the punch cut out of it. Carbon twill as three
            crossed repeating gradients, so it costs no image decode and reads
            as tow rather than as stripes because the steps are small. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#17181a",
            backgroundImage: [
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.028) 0 2px, transparent 2px 4px)",
              "repeating-linear-gradient(-45deg, rgba(255,255,255,0.028) 0 2px, transparent 2px 4px)",
              `linear-gradient(${100 + lx * 0.4}deg, rgba(255,244,230,0.07), rgba(0,0,0,0.1) 55%, rgba(219,234,254,0.05))`,
            ].join(", "),
            maskImage: `radial-gradient(circle ${HOLE_R}px at 50% ${HOLE_Y}px, transparent 0 ${HOLE_R}px, #000 ${HOLE_R + 0.5}px)`,
            WebkitMaskImage: `radial-gradient(circle ${HOLE_R}px at 50% ${HOLE_Y}px, transparent 0 ${HOLE_R}px, #000 ${HOLE_R + 0.5}px)`,
          }}
        />

        {/* The grommet. A punched hole in card stock has a reinforced metal
            eyelet around it, and that ring of metal is what makes the hole
            read as hardware rather than as a gap in the weave. It is an open
            ring, so the punch still shows the strap through it. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: HOLE_Y - GROMMET_R,
            left: "50%",
            transform: "translateX(-50%)",
            width: GROMMET_R * 2,
            height: GROMMET_R * 2,
            borderRadius: "50%",
            boxSizing: "border-box",
            border: "3px solid transparent",
            background: `linear-gradient(160deg, #d7dae0 0%, #9aa0a8 42%, #555a62 70%, #2b2f35 100%) border-box`,
            WebkitMask: "linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            mask: "linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)",
            maskComposite: "exclude",
            zIndex: 2,
          }}
        />

        {/* The print, live and centred. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 46,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "system-ui, 'Segoe UI', Helvetica, Arial, sans-serif",
              fontWeight: 700,
              fontSize: 25,
              letterSpacing: "0.5px",
              lineHeight: 1,
              color: "#e9ebee",
            }}
          >
            HINAING
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 7,
              letterSpacing: "2.4px",
              color: "rgba(233,235,238,0.62)",
            }}
          >
            CIVIC INTELLIGENCE
          </div>
          <div
            aria-hidden="true"
            style={{
              marginTop: 9,
              width: 52,
              height: 1,
              background: "rgba(233,235,238,0.3)",
            }}
          />
          {/* Barcode. A repeating gradient with a wider light step than dark
              step reads as real bars, and the bars stay centred on the card. */}
          <div
            aria-hidden="true"
            style={{
              marginTop: 72,
              width: 72,
              height: 24,
              background:
                "repeating-linear-gradient(90deg, rgba(233,235,238,0.78) 0 2px, rgba(0,0,0,0) 2px 4px)",
            }}
          />
          <div
            style={{
              marginTop: 22,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 5,
              letterSpacing: "0.3px",
              color: "rgba(233,235,238,0.42)",
            }}
          >
            If found, return to hinaing.app - HNG-0142
          </div>
        </div>
      </div>
    </div>
  );
}
