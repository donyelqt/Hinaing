import type { Metadata } from "next";
import { LandingPage } from "@/features/landing";
import "./landing.css";

export const metadata: Metadata = {
  title: "HinAIng – Public Sentiment Radar for Baguio City",
  description:
    "A subtle, modern landing page for HinAIng that explains how the console turns Web, Facebook, and Reddit chatter into actionable briefings.",
};

export default function Landing() {
  return <LandingPage />;
}
