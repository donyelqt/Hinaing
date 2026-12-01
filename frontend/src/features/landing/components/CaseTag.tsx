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

export function CaseTag({ className = "" }: { className?: string }) {
  const faceRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const [lx, setLx] = useState(50);
  const [drag, setDrag] = useState({ x: 0, y: 0, live: false });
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
    if (!el) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragRef.current = { id: e.pointerId, dx: e.clientX, dy: e.clientY };
      setDrag((d) => ({ ...d, live: true }));
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || d.id !== e.pointerId) return;
      const limit = 120;
      const clamp = (v: number) => Math.max(-limit, Math.min(limit, v));
      setDrag({ x: clamp(e.clientX - d.dx), y: clamp(e.clientY - d.dy), live: true });
    };
    const onUp = (e: PointerEvent) => {
      if (!dragRef.current || dragRef.current.id !== e.pointerId) return;
      dragRef.current = null;
      setDrag({ x: 0, y: 0, live: false });
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      className={className}
      style={{
        position: "absolute",
        top: "100%",
        width: W,
        height: CARD_TOP + H,
        zIndex: 20,
        pointerEvents: "none",
        transform: `translate3d(${drag.x}px, ${drag.y}px, 0)`,
        transition: drag.live || calm ? "none" : "transform 520ms cubic-bezier(0.22, 1.4, 0.36, 1)",
        touchAction: "none",
        cursor: drag.live ? "grabbing" : "grab",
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
