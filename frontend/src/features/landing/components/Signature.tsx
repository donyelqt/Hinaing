"use client";

/* The signature.
   A signature is a mark, not a badge. It sits on the ledger's own baseline,
   under the last ruled row, the way a hand signs a docket. The word is set in
   a real cursive face, with a hairline under it and a dot where the pen
   lifted. */

const INK = "#3730a3";

export function Signature({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-end gap-2 ${className}`} aria-hidden="true">
      <div className="relative">
        <span
          className="block leading-none"
          style={{
            fontFamily: "var(--font-script), ui-serif, Georgia, serif",
            color: INK,
            fontSize: "34px",
          }}
        >
          Hinaing
        </span>
        <span
          className="absolute -bottom-1 left-0 h-px w-full origin-left"
          style={{ backgroundColor: INK, opacity: 0.45 }}
        />
      </div>
      <span
        className="mb-[4px] inline-block h-1 w-1 rounded-full"
        style={{ backgroundColor: INK, opacity: 0.4 }}
      />
    </div>
  );
}