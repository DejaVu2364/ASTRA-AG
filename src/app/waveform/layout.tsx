import type { Metadata } from "next";
export const metadata: Metadata = { title: "Sentiment Waveform", description: "Daily sentiment oscillation visualization." };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
