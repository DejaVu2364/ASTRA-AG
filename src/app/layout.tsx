import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SidebarNav } from "@/components/SidebarNav";
import { QueryProvider } from "@/lib/query-provider";
import { AstraProvider } from "@/lib/store";
import { CommandPalette } from "@/components/CommandPalette";
import { MobileHeader } from "@/components/MobileHeader";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
    title: {
        default: "ASTRA Intelligence | Political Command Center",
        template: "%s | ASTRA Intelligence",
    },
    description: "Strategic intelligence dashboard for political social media analysis — sentiment, threats, engagement, and AI-generated reports.",
    robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className="dark">
            <body className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen antialiased`}>
                {/* Background glow effect */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-accent-indigo/5 rounded-full blur-[120px]" />
                    <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent-violet/5 rounded-full blur-[100px]" />
                </div>

                <QueryProvider>
                    <AstraProvider>
                        {/* Command Palette (Cmd+K) */}
                        <CommandPalette />

                        {/* Mobile Header */}
                        <MobileHeader />

                        <div className="flex min-h-screen relative z-10">
                            {/* Desktop Sidebar */}
                            <div className="hidden lg:block">
                                <SidebarNav />
                            </div>
                            <main className="flex-1 lg:ml-72 p-4 sm:p-6 lg:p-8 min-h-screen pt-16 lg:pt-8">
                                {children}
                            </main>
                        </div>
                    </AstraProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
