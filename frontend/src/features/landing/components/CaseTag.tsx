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

   The card swings about its punched hole, not about its own centre. The hole
   is where the strap holds it, so that is where the weight hangs. A card
   hinged at its middle would swing like a door on a hinge that is not there.
   Because the hole is the pivot, the hole never moves, so the strap stays
   threaded through it at every angle.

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
/* The strap is narrower than the punch, so the card shows a clear margin
   around it. At the same width as the punch the webbing would fill the hole
   edge to edge and the hole would read as a black disc, not as an opening. */
const STRAP_W = 13;
const SLIDER_TOP = 20;
const SLIDER_H = 12;
const SLIDER_W = 24;

const METAL = "#b8bcc4";

/* The pivot, in the root's local coordinates. The root's top edge sits on the
   ledger's bottom border, so the punched hole is CARD_TOP + HOLE_Y down and
   W / 2 across. Everything that swings rotates about this point. */
const PIVOT_X = W / 2;
const PIVOT_Y = CARD_TOP + HOLE_Y;

/* The swing is capped so the card's leading corner never reaches the ledger's
   white ground. The card's top edge sits 22px above the pivot. When the card
   turns, its leading top corner swings up and toward the pivot's other side,
   and the point that ends up highest is the corner arc's top, 9px in from
   the edge. At MAX_SWING that point lands 13px below the ledger's border, so
   the card clears the line at every angle. */
const MAX_SWING = 20;

/* How far the pointer may pull the card before the angle saturates. Beyond
   this the card stops swinging, the way a card on a lanyard stops when the
   strap goes taut. */
const PULL_LIMIT = 90;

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
  const pivotRef = useRef<HTMLDivElement | null>(null);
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
    const pivot = pivotRef.current;
    if (!el || !pivot) return;

    // One degree of freedom, because a card on a lanyard has one. The
    // pointer pulls the card's far end sideways, which torques the card
    // about its punched hole. The pointer's own position is smoothed by a
    // spring, so the pull has weight instead of snapping to the cursor.
    const pull: Spring = { value: 0, velocity: 0, target: 0 };
    const swing: Spring = { value: 0, velocity: 0, target: 0 };

    let raf = 0;
    let last = 0;
    let acc = 0;
    let held = false;
    let id = 0;
    let dx = 0;

    const paint = () => {
      pivot.style.transform = `rotate(${swing.value.toFixed(2)}deg)`;
    };

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      acc += elapsed;

      let moving = false;
      while (acc >= STEP) {
        acc -= STEP;
        // The angle the pull asks for, saturated at the swing cap. The gain
        // is set so a full pull lands on the cap rather than passing it.
        const asked = (pull.value / PULL_LIMIT) * MAX_SWING;
        swing.target = Math.max(-MAX_SWING, Math.min(MAX_SWING, asked));
        // Both springs step every tick. Short-circuiting this chain would
        // leave one of them frozen while the other moved, which reads as a
        // stutter rather than as weight.
        const a = stepSpring(pull, 180, 22, STEP);
        const b = stepSpring(swing, 90, 11, STEP);
        moving = a || b || moving;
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

    const clamp = (v: number) => Math.max(-PULL_LIMIT, Math.min(PULL_LIMIT, v));

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      id = e.pointerId;
      dx = e.clientX;
      held = true;
      setLive(true);
      el.setPointerCapture(e.pointerId);
      if (calm) pull.target = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (!held || e.pointerId !== id) return;
      pull.target = calm ? 0 : clamp(e.clientX - dx);
      if (calm) {
        pull.value = 0;
        pull.velocity = 0;
        swing.value = 0;
        swing.velocity = 0;
        paint();
        return;
      }
      wake();
    };

    const onUp = (e: PointerEvent) => {
      if (!held || e.pointerId !== id) return;
      held = false;
      setLive(false);
      pull.target = 0;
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
        transition: "none",
        touchAction: "none",
        cursor: live ? "grabbing" : "grab",
      }}
    >
      {/* The split ring, hooked over the ledger's bottom border. Its middle
          stays open, so the border shows through the opening and the ring
          reads as metal on metal rather than as a disc. It sits over the
          strap, so the strap passes through it. The ring stays outside the
          pivot, because it is hooked on the ledger, not on the card. */}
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
      >
        {/* The split. A split ring is one wire that overlaps itself at a
            single point, and that crossing is the one detail that separates
            it from a plain washer. A second copy of the ring wire is drawn
            as a short arc, offset by a hair and cut to a narrow wedge by a
            conic mask. The arc crosses the first wire, so the ring reads as
            two wires that overlap rather than as a single closed hoop. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -1.4,
            left: -1.4,
            width: RING_R * 2,
            height: RING_R * 2,
            borderRadius: "50%",
            border: `${RING_BORDER}px solid ${METAL}`,
            maskImage:
              "conic-gradient(from 28deg, #000 0deg 34deg, transparent 34deg 360deg)",
            WebkitMaskImage:
              "conic-gradient(from 28deg, #000 0deg 34deg, transparent 34deg 360deg)",
          }}
        />
      </div>

      {/* The strap. It hangs from the ring's lower edge down into the card's
          punch. It is narrower than the punch, so the card shows a clear
          margin around it and the hole reads as an opening rather than as a
          black disc. It hangs outside the pivot, because the strap is
          hooked on the ring and the card swings on the strap, not the other
          way round. If the strap turned with the card it would pull its own
          end out of the punch. A faint highlight down one side catches the
          light, so the webbing reads as a strap and not as a gap in the
          card. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -9,
          left: "50%",
          transform: "translateX(-50%)",
          width: STRAP_W,
          height: 78,
          background: `linear-gradient(90deg, #0b0c0d 0%, #22252a 38%, #0b0c0d 100%)`,
          zIndex: 1,
        }}
      />

      {/* The slider crimped on the strap, between the ring and the card. A
          rounded rectangle with a bright top lip and a dark bottom edge reads
          as a metal slide, where a plain block read as a blob. It hangs
          outside the pivot with the strap it is crimped onto. */}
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

      {/* The pivot. The card turns about its punched hole, so the hole never
          moves and the strap stays threaded through it. The origin is the
          hole, in the root's local coordinates. The pivot sits above the
          strap, so the card covers the strap where it overlaps and the
          punch reveals the webbing behind it. */}
      <div
        ref={pivotRef}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          transformOrigin: `${PIVOT_X}px ${PIVOT_Y}px`,
          transform: "rotate(0deg)",
          pointerEvents: "none",
        }}
      >
      {/* The card's cast shadow. A card hanging in front of a docket throws a
          soft shadow onto it, and without one the card reads as printed on
          the page instead of hanging off it. It starts at the card's lower
          edge and falls down and to the right, because the key light sits
          above and to the left. It is one radial gradient, so it costs one
          paint and no blur pass, and it sits behind the card but inside the
          pivot, so it swings with the card. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: CARD_TOP + H - 12,
          left: "50%",
          width: W + 30,
          height: 46,
          marginLeft: -(W + 30) / 2 + 9,
          borderRadius: "50%",
          background:
            "radial-gradient(50% 50% at 50% 18%, rgba(15,23,42,0.30) 0%, rgba(15,23,42,0.13) 52%, rgba(15,23,42,0) 76%)",
          zIndex: 0,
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
          over the card and not over the ring or the strap. Selection is
          off, because a drag on the card is a pull, and a pull that selects
          the card's own print paints a blue highlight over the artwork. */}
      <div
        ref={faceRef}
        style={{
          position: "absolute",
          top: CARD_TOP,
          left: "50%",
          transform: "translateX(-50%)",
          userSelect: "none",
          WebkitUserSelect: "none",
          width: W,
          height: H,
          pointerEvents: "auto",
          zIndex: 3,
        }}
      >
        {/* The weave, with the punch cut out of it. Carbon twill as three
            crossed repeating gradients, so it costs no image decode and reads
            as tow rather than as stripes because the steps are small. It
            carries the same corner radius as the body, otherwise the square
            weave covers the body's rounded corner and the card reads as a
            rectangle with a rounded shadow behind it. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 9,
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
    </div>
  );
}
