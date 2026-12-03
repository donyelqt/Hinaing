/* The landing page's section heading scale.

   The headings drifted across three sizes. Most sections ran at 30/36px, the
   live-preview section ran at 36/48px, and the closing call to action ran
   at 24/30px. Three scales for one rank reads as three pages stitched
   together, so the scale lives here and every section uses it.

   The section scale matches the one the live-preview heading already
   established, so the page keeps the voice it had. The closing heading sits
   one step below, because it is the page's last statement and should not
   outshout the sections that came before it. */
export const SECTION_HEADING_CLASS =
  "text-balance text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl";

export const CLOSING_HEADING_CLASS =
  "text-balance text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl";
