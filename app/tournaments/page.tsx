import type { Metadata } from "next";
import TournamentsClient from "@/components/TournamentsClient";

export const metadata: Metadata = {
  title: "Tournaments | Sparkrive Karting",
  description: "Join the Sparkrive digital karting championship and climb the local season standings.",
};

export default function TournamentsPage() {
  return <TournamentsClient />;
}
