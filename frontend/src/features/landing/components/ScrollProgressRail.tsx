"use client";

import { useEffect, useRef } from "react";

export function ScrollProgressRail() {
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const thumb = thumbRef.current;
    if (!thumb) return;

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const scrollable = max < 1 ? 1 : max;
      const raw = window.scrollY / scrollable;
      const progress = raw < 0 ? 0 : raw > 1 ? 1 : raw;
      thumb.style.transform = "scaleY(" + progress + ")";
    };

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="scroll-progress-rail" aria-hidden="true">
      <div ref={thumbRef} className="scroll-progress-thumb" />
    </div>
  );
}