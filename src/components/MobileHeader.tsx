"use client";
import { useState } from "react";
import { Menu, X, Radio, Command } from "lucide-react";
import { SidebarNav } from "@/components/SidebarNav";

/**
 * Mobile-only top bar with hamburger menu for sidebar.
 * Hidden on desktop (lg+), shown on mobile/tablet.
 */
export function MobileHeader() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <>
            {/* Mobile top bar */}
            <header className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-bg-obsidian/90 backdrop-blur-md border-b border-border-subtle">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
                >
                    <Menu className="w-5 h-5 text-text-secondary" />
                </button>

                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-indigo to-accent-violet flex items-center justify-center">
                        <Radio className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-sm font-bold tracking-tight text-gradient">ASTRA</span>
                </div>

                <button
                    onClick={() => {
                        // Trigger Cmd+K programmatically
                        document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
                    }}
                    className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
                >
                    <Command className="w-4 h-4 text-text-dim" />
                </button>
            </header>

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div className="lg:hidden fixed inset-0 z-[60]" onClick={() => setSidebarOpen(false)}>
                    <div className="absolute inset-0 bg-bg-void/80 backdrop-blur-sm" />
                    <div
                        className="relative w-72 h-full animate-slide-in-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-bg-elevated z-10"
                        >
                            <X className="w-4 h-4 text-text-muted" />
                        </button>
                        <SidebarNav />
                    </div>
                </div>
            )}
        </>
    );
}
