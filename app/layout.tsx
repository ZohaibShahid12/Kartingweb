import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "Sparkrive Karting | Drive the moment. Own the lap.", template: "%s | Sparkrive Karting" },
  description: "Premium indoor karting with live race status, booking slots, events and lap-time leaderboards.",
  keywords: ["karting", "go kart", "racing", "live leaderboard", "events", "corporate team building"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Header/><main>{children}</main><Footer/></body></html>;
}
