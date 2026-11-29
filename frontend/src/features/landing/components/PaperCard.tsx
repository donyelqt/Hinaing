"use client";

import { useCallback, useRef, useState } from "react";
import { DispatchCard } from "./DispatchCard";
import { CutOverlay, type CutHandle } from "./CutOverlay";

/* PaperCard.
   One card, two gestures. At rest and on hover the DOM card owns the frame, so
   the height field runs. On click the WebGL sheet takes the frame, cuts three
   times, rolls a fresh sheet up, and hands the frame back. The card's markup is
   never touched. */
export function PaperCard() {
  const card = useRef<HTMLDivElement | null>(null);
  const cut = useRef<CutHandle | null>(null);
  const [cutting, setCutting] = useState(false);

  const onCut = useCallback((at: number) => {
    cut.current?.begin(at);
  }, []);

  return (
    <div className="relative w-full max-w-[440px]">
      <div
        ref={card}
        style={{
          opacity: cutting ? 0 : 1,
          transition: "opacity 240ms linear",
        }}
      >
        <DispatchCard suspended={cutting} onCut={onCut} />
      </div>
      <CutOverlay ref={cut} card={card} onBusyChange={setCutting} />
    </div>
  );
}

export default PaperCard;