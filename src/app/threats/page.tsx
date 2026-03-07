"use client";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowUp, Filter, Shield, Flame, Zap, Target } from "lucide-react";
import { fetchThreats, type ThreatData } from "@/lib/api";
import { useAstra } from "@/lib/store";
import { useState } from "react";

const severityConfig = {
    CRITICAL: { color: "text-accent-rose", bg: "bg-accent-rose/10", border: "border-accent-rose/30", icon: Flame, glow: "shadow-[0_0_20px_rgba(244,63,94,0.15)]" },
    HIGH: { color: "text-accent-amber", bg: "bg-accent-amber/10", border: "border-accent-amber/30", icon: AlertTriangle, glow: "shadow-[0_0_15px_rgba(245,158,11,0.1)]" },
    MEDIUM: { color: "text-accent-indigo", bg: "bg-accent-indigo/10", border: "border-accent-indigo/30", icon: Shield, glow: "" },
    LOW: { color: "text-accent-emerald", bg: "bg-accent-emerald/10", border: "border-accent-emerald/30", icon: Target, glow: "" },
};

function ThreatCard({ threat, rank }: { threat: ThreatData; rank: number }) {
    const config = severityConfig[threat.severity as keyof typeof severityConfig] || severityConfig.LOW;
    const Icon = config.icon;

    return (
        <div className={`glass-card p-5 transition-all duration-300 hover:translate-y-[-2px] ${config.glow} border ${config.border}`}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <span className="text-text-dim text-sm font-mono">#{rank}</span>
                    <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${config.color}`} />
                    </div>
                    <div>
                        <span className={`text-xs font-semibold uppercase tracking-wider ${config.color}`}>
                            {threat.severity}
                        </span>
                        <p className="text-xs text-text-muted">{threat.topic}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className={`text-lg font-bold font-mono ${config.color}`}>{threat.urgency.toFixed(1)}</p>
                    <p className="text-[10px] text-text-dim uppercase">Urgency</p>
                </div>
            </div>

            <p className="text-sm text-text-secondary mb-4 line-clamp-2">{threat.caption || "No caption available"}</p>

            <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-bg-elevated rounded-lg p-2">
                    <p className="text-xs text-text-dim">Negativity</p>
                    <p className="text-sm font-mono font-semibold">{(threat.negativity * 100).toFixed(0)}%</p>
                </div>
                <div className="bg-bg-elevated rounded-lg p-2">
                    <p className="text-xs text-text-dim">Velocity</p>
                    <p className="text-sm font-mono font-semibold">{threat.velocity.toFixed(1)}</p>
                </div>
                <div className="bg-bg-elevated rounded-lg p-2">
                    <p className="text-xs text-text-dim">Reach</p>
                    <p className="text-sm font-mono font-semibold">{threat.reach.toLocaleString()}</p>
                </div>
            </div>

            {threat.sentiment_delta !== 0 && (
                <div className="mt-3 flex items-center gap-2">
                    <ArrowUp className={`w-3 h-3 ${threat.sentiment_delta < 0 ? "text-accent-rose rotate-180" : "text-accent-emerald"}`} />
                    <span className="text-xs text-text-muted">
                        {Math.abs(threat.sentiment_delta * 100).toFixed(1)}% sentiment shift vs last month
                    </span>
                </div>
            )}
        </div>
    );
}

export default function ThreatTheater() {
    const { selectedMonth } = useAstra();
    const [filter, setFilter] = useState<string | undefined>(undefined);

    const { data, isLoading } = useQuery({
        queryKey: ["threats", selectedMonth, filter],
        queryFn: () => fetchThreats(selectedMonth, filter),
    });

    const threats = data?.threats || [];
    const total = data?.total || 0;

    const criticalCount = threats.filter((t) => t.severity === "CRITICAL").length;
    const highCount = threats.filter((t) => t.severity === "HIGH").length;

    return (
        <div className="space-y-6">
            <header className="flex items-end justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight">
                        Threat <span className="text-gradient-rose">Theater</span>
                    </h1>
                    <p className="text-text-muted mt-1">
                        {isLoading ? "Scanning..." : `${total} threats detected`} · {selectedMonth}
                    </p>
                </div>
                {criticalCount > 0 && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-rose/10 border border-accent-rose/20 animate-pulse">
                        <Flame className="w-4 h-4 text-accent-rose" />
                        <span className="text-sm font-semibold text-accent-rose">{criticalCount} CRITICAL</span>
                    </div>
                )}
            </header>

            {/* Severity Filter Chips */}
            <div className="flex gap-2">
                {["All", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map((s) => {
                    const isActive = (s === "All" && !filter) || filter === s;
                    const cfg = s !== "All" ? severityConfig[s as keyof typeof severityConfig] : null;
                    return (
                        <button
                            key={s}
                            onClick={() => setFilter(s === "All" ? undefined : s)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${isActive
                                    ? cfg
                                        ? `${cfg.bg} ${cfg.color} ${cfg.border} border`
                                        : "bg-accent-indigo/10 text-accent-indigo border border-accent-indigo/20"
                                    : "bg-bg-elevated text-text-muted border border-border-subtle hover:border-border-subtle/60"
                                }`}
                        >
                            {s}
                        </button>
                    );
                })}
            </div>

            {/* Threat Cards */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="glass-card p-5 h-52 animate-pulse">
                            <div className="h-4 w-24 bg-bg-elevated rounded mb-3" />
                            <div className="h-3 w-full bg-bg-elevated rounded mb-2" />
                            <div className="h-3 w-3/4 bg-bg-elevated rounded" />
                        </div>
                    ))}
                </div>
            ) : threats.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <Shield className="w-12 h-12 text-accent-emerald mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-1">All Clear</h3>
                    <p className="text-text-muted">No threats detected at this severity level.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {threats.map((threat, i) => (
                        <ThreatCard key={threat.post_id} threat={threat} rank={i + 1} />
                    ))}
                </div>
            )}
        </div>
    );
}
