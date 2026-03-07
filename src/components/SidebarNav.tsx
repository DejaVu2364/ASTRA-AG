"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
    BarChart3, Radio, Target, FileText, TrendingUp, Zap,
    Activity, Orbit, Network, Clock
} from "lucide-react";
import { fetchHealth } from "@/lib/api";

const navItems = [
    { href: "/", icon: Zap, label: "Command Cockpit" },
    { href: "/narrative", icon: BarChart3, label: "Narrative Stream" },
    { href: "/threats", icon: Target, label: "Threat Theater" },
    { href: "/briefing", icon: FileText, label: "AI Briefing" },
    { href: "/reach", icon: TrendingUp, label: "Reach Analyzer" },
];

const revolutionaryItems = [
    { href: "/waveform", icon: Activity, label: "Sentiment Waveform" },
    { href: "/galaxy", icon: Orbit, label: "Narrative Galaxy" },
    { href: "/network", icon: Network, label: "Influence Network" },
];

function FreshnessIndicator() {
    const { data } = useQuery({
        queryKey: ["health"],
        queryFn: fetchHealth,
        refetchInterval: 60_000,
    });

    const latestMonth = data?.database?.latestMonth;
    const dbStatus = data?.database?.status;

    return (
        <div className="flex items-center gap-2 mt-2">
            <Clock className="w-3 h-3 text-text-dim" />
            <span className="text-[11px] text-text-dim">
                {latestMonth ? `Latest: ${latestMonth}` : "—"}
            </span>
            {dbStatus && (
                <span className={`w-1.5 h-1.5 rounded-full ${dbStatus === "up" ? "bg-accent-emerald" : "bg-accent-amber"}`} />
            )}
        </div>
    );
}

export function SidebarNav() {
    const pathname = usePathname();

    const renderNavItem = (item: typeof navItems[0]) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        return (
            <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${isActive ? "active" : ""}`}
            >
                <Icon className="nav-icon" />
                <span>{item.label}</span>
            </Link>
        );
    };

    return (
        <aside className="w-72 sidebar p-6 flex flex-col fixed h-screen">
            {/* Logo */}
            <div className="mb-10">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-indigo to-accent-violet flex items-center justify-center">
                        <Radio className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gradient">ASTRA</h1>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-text-muted">Intelligence</p>
                    </div>
                </div>
            </div>

            {/* Core Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto">
                <p className="text-[10px] uppercase tracking-wider text-text-dim mb-3 px-3">Dashboard</p>
                {navItems.map(renderNavItem)}

                {/* Revolutionary Section */}
                <div className="pt-4 mt-4 border-t border-border-subtle">
                    <p className="text-[10px] uppercase tracking-wider text-text-dim mb-3 px-3 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent-rose animate-pulse" />
                        Intelligence Lab
                    </p>
                    {revolutionaryItems.map(renderNavItem)}
                </div>
            </nav>

            {/* Footer */}
            <div className="pt-6 border-t border-border-subtle">
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-emerald to-accent-cyan flex items-center justify-center text-xs font-bold">
                            PM
                        </div>
                        <div>
                            <p className="text-sm font-medium">Dr. Prabha M.</p>
                            <p className="text-xs text-text-muted">Active Client</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-accent-emerald animate-pulse" />
                        <span className="text-xs text-text-muted">Live Monitoring</span>
                    </div>
                    <FreshnessIndicator />
                </div>
            </div>
        </aside>
    );
}
