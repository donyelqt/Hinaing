export type ValueProp = {
  id: string;
  title: string;
  description: string;
  /* What the product works on, in the team's own words. */
  subject: string;
  /* Provenance in its shortest form, for a narrow margin. */
  metaShort: string;
};

export const VALUE_PROPS: ValueProp[] = [
  {
    id: "early-warning",
    title: "Early warning on critical issues",
    description:
      "Track conversations about water, traffic, safety, and services before they escalate into full-blown crises.",
    subject: "Water service interruptions",
    metaShort: "48 hours",
  },
  {
    id: "actionable",
    title: "Actionable, not overwhelming",
    description:
      "Receive concise briefings with sentiment breakdowns and recommended focus areas instead of raw social media feeds.",
    subject: "Session Road traffic",
    metaShort: "7 days",
  },
  {
    id: "misinfo",
    title: "Signals on mis- and disinformation",
    description:
      "Surface patterns that may indicate rumors or false narratives so communications teams can respond quickly.",
    subject: "Flood-control project status",
    metaShort: "Flagged",
  },
];

/* What a duplicate slip off the alert pad reports. */
export const SLIP = {
  count: "1,284",
  countLabel: "conversations",
  rise: "+14% since 06:00",
  window: "48 hours",
  stamp: "Verified",
};

/* The focus areas the console groups conversations into. */
export const FOCUS: { label: string; value: string; delta: string }[] = [
  { label: "Water supply", value: "38", delta: "+14" },
  { label: "Traffic", value: "27", delta: "+6" },
  { label: "Waste collection", value: "19", delta: "-3" },
  { label: "Power interruptions", value: "16", delta: "+2" },
];

/* The briefing the console writes. */
export const BRIEF = {
  dateline: "Briefing 07",
  date: "30 November 2026",
  headline: "Cautious but engaged",
  body: [
    "Infrastructure and transport issues dominate this window. Support for the cleanup drive holds.",
    "Two focus areas surfaced. Everything else was folded out.",
  ],
  verdict: "13 of 13 sources verified",
  sources: "Web · Facebook · Reddit",
};

/* One claim the communications desk has to rule on. */
export const DOCKET = {
  subject: "Flood-control project status",
  claim: "The DPWH drainage project along Burnham Road has been completed.",
  evidence: [
    { label: "Source", value: "Facebook" },
    { label: "Threads", value: "3" },
    { label: "Comments", value: "412" },
    { label: "Earliest", value: "09:44" },
  ],
  ruling: "Not corroborated by city announcements",
  note: "Held for review by the communications desk.",
};