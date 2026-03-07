import type { Metadata } from "next";
export const metadata: Metadata = { title: "Threat Theater", description: "Threat detection ranked by urgency and negativity." };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
