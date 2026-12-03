"use client";

import { useEffect, useRef } from "react";

const clamp = (value: number, min: number, max: number) =>
  value < min ? min : value > max ? max : value;

const ISLAND_HEIGHT = 88;
const ARROW_KEY_STEP = 64;
const PAGE_KEY_VIEWPORT_RATIO = 0.9;

// The clock reads scroll position as a working day, from 10:00 to 18:00, so the
// rail answers how far down the page you are with a time instead of a percent.
const CLOCK_START_MINUTES = 600;
const CLOCK_SPAN_MINUTES = 480;

const pad = (value: number) => value.toString().padStart(2, "0");

// One element owns the whole rail, as the reference site ships it. The island is
// the drag handle, the dial, the readout, and the gauge. A second, smaller
// handle at the same anchor stacked two pointer targets on top of each other,
// which is both a visual chip and a 2.5.8 target-crowding failure.
export function ScrollProgressRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const periodRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    const island = islandRef.current;
    const hour = hourRef.current;
    const minute = minuteRef.current;
    const time = timeRef.current;
    const period = periodRef.current;
    if (!rail || !track || !fill || !island || !hour || !minute || !time || !period) return;

    // Tailwind's base pins `html, body { height: 100% }` and this route sets
    // `overflow-x: hidden` on both, which makes body the scroll container.
    // documentElement never moves, so it must not be assumed to be the scroller.
    const getScroller = (): HTMLElement => {
      const doc = document.documentElement;
      if (doc.scrollHeight > doc.clientHeight + 1) return doc;
      return document.body;
    };

    let maxScroll = 1;
    let trackH = 0;
    let islandH = 0;
    let travel = 0;

    let dragging = false;
    let capturedPointerId: number | null = null;
    let grabOffset = 0;
    let pendingClientY = 0;
    let frameId = 0;

    const measure = () => {
      // The island keeps a fixed height, as the reference site ships it. It is a
      // stylised island, not a scrollbar thumb, so it must not shrink with page
      // length and crush the dial against the readout.
      trackH = track.clientHeight;
      islandH = Math.min(island.offsetHeight || ISLAND_HEIGHT, trackH);
      travel = Math.max(trackH - islandH, 0);
    };

    const update = () => {
      const doc = getScroller();
      const scrollPos = doc === document.documentElement ? window.scrollY : doc.scrollTop;
      const progress = clamp(scrollPos / maxScroll, 0, 1);
      const offset = progress * travel;

      island.style.transform = "translateY(" + offset + "px)";
      fill.style.height = (progress * 100).toFixed(3) + "%";

      const minutes = CLOCK_START_MINUTES + CLOCK_SPAN_MINUTES * progress;
      const hours24 = Math.floor(minutes / 60);
      const clock = hours24 % 12 === 0 ? 12 : hours24 % 12;
      time.textContent = pad(clock) + ":" + pad(Math.floor(minutes % 60));
      period.textContent = hours24 < 12 ? "AM" : "PM";
      minute.style.transform = "rotate(" + (progress * CLOCK_SPAN_MINUTES) * 360 / 60 + "deg)";
      hour.style.transform = "rotate(" + (300 + 240 * progress) + "deg)";

      island.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };

    const measureAndUpdate = () => {
      const doc = getScroller();
      maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll < 1) maxScroll = 1;
      measure();
      update();
    };

    const scrollTo = (top: number, smooth: boolean) => {
      const doc = getScroller();
      doc.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    };

    const onScroll = () => {
      update();
    };

    const onResize = () => {
      measureAndUpdate();
    };

    const releaseCapture = () => {
      if (capturedPointerId !== null && island.hasPointerCapture(capturedPointerId)) {
        island.releasePointerCapture(capturedPointerId);
      }
      capturedPointerId = null;
    };

    const endDrag = () => {
      dragging = false;
      grabOffset = 0;
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      delete rail.dataset.dragging;
      releaseCapture();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      capturedPointerId = event.pointerId;
      island.setPointerCapture(event.pointerId);
      grabOffset = event.clientY - island.getBoundingClientRect().top;
      dragging = true;
      rail.dataset.dragging = "true";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== capturedPointerId) return;
      if (travel <= 0) return;
      pendingClientY = event.clientY;
      if (frameId) return;
      frameId = requestAnimationFrame(() => {
        frameId = 0;
        if (!dragging) return;
        const trackRect = track.getBoundingClientRect();
        const top = clamp(pendingClientY - grabOffset - trackRect.top, 0, travel);
        scrollTo((top * maxScroll) / travel, false);
      });
    };

    const onPointerUp = () => {
      endDrag();
    };

    const onPointerCancel = () => {
      endDrag();
    };

    const onLostPointerCapture = () => {
      endDrag();
    };

    const onRailPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (event.target === island || island.contains(event.target as Node)) return;
      const ratio = clamp((event.clientY - track.getBoundingClientRect().top) / trackH, 0, 1);
      scrollTo(ratio * maxScroll, true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const pageStep = window.innerHeight * PAGE_KEY_VIEWPORT_RATIO;
      const doc = getScroller();
      const current = doc === document.documentElement ? window.scrollY : doc.scrollTop;
      let top = current;
      switch (event.key) {
        case "ArrowDown":
          top = current + ARROW_KEY_STEP;
          break;
        case "ArrowUp":
          top = current - ARROW_KEY_STEP;
          break;
        case "PageDown":
          top = current + pageStep;
          break;
        case "PageUp":
          top = current - pageStep;
          break;
        case "Home":
          top = 0;
          break;
        case "End":
          top = maxScroll;
          break;
        default:
          return;
      }
      event.preventDefault();
      scrollTo(top, false);
    };

    island.addEventListener("pointerdown", onPointerDown);
    island.addEventListener("pointermove", onPointerMove);
    island.addEventListener("pointerup", onPointerUp);
    island.addEventListener("pointercancel", onPointerCancel);
    island.addEventListener("lostpointercapture", onLostPointerCapture);
    island.addEventListener("keydown", onKeyDown);
    rail.addEventListener("pointerdown", onRailPointerDown);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    measureAndUpdate();

    return () => {
      island.removeEventListener("pointerdown", onPointerDown);
      island.removeEventListener("pointermove", onPointerMove);
      island.removeEventListener("pointerup", onPointerUp);
      island.removeEventListener("pointercancel", onPointerCancel);
      island.removeEventListener("lostpointercapture", onLostPointerCapture);
      island.removeEventListener("keydown", onKeyDown);
      rail.removeEventListener("pointerdown", onRailPointerDown);

      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);

      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };
  }, []);

  return (
    <div className="scrollbar-rail" ref={railRef}>
      <div className="scrollbar-track" ref={trackRef}>
        <div className="scrollbar-fill" ref={fillRef} />
      </div>
      <div
        ref={islandRef}
        className="scrollbar-island"
        tabIndex={0}
        role="slider"
        aria-label="Page scroll"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <div className="scrollbar-dial">
          <div className="scrollbar-dial-hour" ref={hourRef} />
          <div className="scrollbar-dial-minute" ref={minuteRef} />
        </div>
        <div className="scrollbar-time">
          <span className="scrollbar-time-now" ref={timeRef}>
            10:00
          </span>
          <span className="scrollbar-time-period" ref={periodRef}>
            AM
          </span>
        </div>
      </div>
    </div>
  );
}