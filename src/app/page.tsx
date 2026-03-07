"use client";
import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, MessageSquare, AlertTriangle, BarChart3, Shield } from "lucide-react";
import dynamic from "next/dynamic";
import { fetchSummary, type SummaryResponse } from "@/lib/api";
import { useAstra } from "@/lib/store";

const SentimentGauge = dynamic(() => import("@/components/SentimentGauge"), { ssr: false });
const ThreatRadar = dynamic(() => import("@/components/ThreatRadar"), { ssr: false });
const TopicChart = dynamic(() => import("@/components/TopicChart"), { ssr: false });

interface KPICardProps {
    title: string;
    value: string | number;
    delta?: number;
    icon: React.ReactNode;
    variant?: "default" | "success" | "danger" | "warning";
    delay?: number;
}

function KPICard({ title, value, delta, icon, variant = "default", delay = 0 }: KPICardProps) {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setShow(true), delay);
        return () => clearTimeout(timer);
    }, [delay]);

    const variantStyles = {
        default: "from-accent-indigo/20 to-accent-violet/10 border-accent-indigo/20",
        success: "from-accent-emerald/20 to-accent-cyan/10 border-accent-emerald/20",
        danger: "from-accent-rose/20 to-accent-amber/10 border-accent-rose/20",
        warning: "from-accent-amber/20 to-accent-rose/10 border-accent-amber/20",
    };

    return (
        <div
            className={`kpi-card opacity-0 ${show ? "animate-slide-up" : ""}`}
            style={{ animationFillMode: "forwards" }}
        >
            <div className="flex items-start justify-between mb-4">
                <div className={`kpi-icon bg-gradient-to-br ${variantStyles[variant]}`}>
                    {icon}
                </div>
                {delta !== undefined && (
                    <span className={delta >= 0 ? "kpi-delta-positive" : "kpi-delta-negative"}>
                        {delta >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(delta * 100).toFixed(1)}%
                    </span>
                )}
            </div>
            <p className="text-text-muted text-sm mb-1">{title}</p>
            <p className="kpi-value">{value}</p>
        </div>
    );
}

export default function CommandCockpit() {
    const { selectedMonth, availableMonths } = useAstra();
    const { data, isLoading } = useQuery({
        queryKey: ["summary", selectedMonth],
        queryFn: () => fetchSummary(selectedMonth),
    });

    // Compute previous month string
    const prevMonth = useMemo(() => {
        if (!selectedMonth) return undefined;
        const [y, m] = selectedMonth.split("-").map(Number);
        const pm = m === 1 ? 12 : m - 1;
        const py = m === 1 ? y - 1 : y;
        return `${py}-${String(pm).padStart(2, "0")}`;
    }, [selectedMonth]);

    const { data: prevData } = useQuery({
        queryKey: ["summary", prevMonth],
        queryFn: () => fetchSummary(prevMonth),
        enabled: !!prevMonth && availableMonths.includes(prevMonth!),
    });

    // Compute deltas
    const delta = (current: number, previous: number | undefined) => {
        if (previous === undefined || previous === 0) return undefined;
        return (current - previous) / Math.abs(previous);
    };

    const [loaded, setLoaded] = useState(false);
    useEffect(() => setLoaded(true), []);

    const formatSentiment = (v: number) => (v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2));
    const formatPercent = (v: number) => `${(v * 100).toFixed(1)}%`;
    const formatNumber = (v: number) => v.toLocaleString();

    // Use API data or show loading placeholders
    const summary = data || {
        avgSentiment: 0,
        engagementRate: 0,
        totalComments: 0,
        totalPosts: 0,
        topTopics: [],
        threatSummary: { critical: 0, high: 0, medium: 0, low: 0 },
    };

    const threats = summary.topTopics
        ?.filter((t) => t.sentiment < 0)
        .map((t, i) => ({ id: i + 1, topic: t.topic, ratio: Math.abs(t.sentiment), active: true })) || [];

    return (
        <div className="space-y-8">
            {/* Header */}
            <header className={`opacity-0 ${loaded ? "animate-fade-in" : ""}`} style={{ animationFillMode: "forwards" }}>
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-text-muted text-sm mb-1">Welcome back</p>
                        <h1 className="text-4xl font-bold tracking-tight">
                            Command <span className="text-gradient">Cockpit</span>
                        </h1>
                    </div>
                    <div className="text-right">
                        <p className="text-text-muted text-sm">Monitoring</p>
                        <p className="text-text-secondary font-medium font-mono">{selectedMonth}</p>
                    </div>
                </div>
            </header>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <KPICard
                    title="Average Sentiment"
                    value={isLoading ? "..." : formatSentiment(summary.avgSentiment)}
                    delta={delta(summary.avgSentiment, prevData?.avgSentiment)}
                    icon={<BarChart3 className="w-5 h-5 text-accent-indigo" />}
                    delay={100}
                />
                <KPICard
                    title="Engagement Rate"
                    value={isLoading ? "..." : formatPercent(summary.engagementRate)}
                    delta={delta(summary.engagementRate, prevData?.engagementRate)}
                    icon={<TrendingUp className="w-5 h-5 text-accent-emerald" />}
                    variant="success"
                    delay={200}
                />
                <KPICard
                    title="Total Comments"
                    value={isLoading ? "..." : formatNumber(summary.totalComments)}
                    delta={delta(summary.totalComments, prevData?.totalComments)}
                    icon={<MessageSquare className="w-5 h-5 text-accent-cyan" />}
                    delay={300}
                />
                <KPICard
                    title="Active Threats"
                    value={isLoading ? "..." : (summary.threatSummary?.critical || 0) + (summary.threatSummary?.high || 0)}
                    icon={<AlertTriangle className="w-5 h-5 text-accent-rose" />}
                    variant="danger"
                    delay={400}
                />
            </div>

            {/* Main Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={`glass-card glass-card-glow p-6 opacity-0 ${loaded ? "animate-slide-up stagger-2" : ""}`} style={{ animationFillMode: "forwards" }}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold">Sentiment Overview</h3>
                            <p className="text-text-muted text-sm">Real-time public perception</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-accent-indigo/10 text-accent-indigo border border-accent-indigo/20">
                            {isLoading ? "Loading" : "Live"}
                        </span>
                    </div>
                    <SentimentGauge value={summary.avgSentiment} />
                </div>

                <div className={`glass-card glass-card-glow p-6 opacity-0 ${loaded ? "animate-slide-up stagger-3" : ""}`} style={{ animationFillMode: "forwards" }}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold">Threat Radar</h3>
                            <p className="text-text-muted text-sm">Negative narrative clusters</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-accent-rose/10 text-accent-rose border border-accent-rose/20">
                            {(summary.threatSummary?.critical || 0) + (summary.threatSummary?.high || 0)} Active
                        </span>
                    </div>
                    <ThreatRadar threats={threats} />
                </div>
            </div>

            {/* Topic Chart */}
            <div className={`glass-card glass-card-glow p-6 opacity-0 ${loaded ? "animate-slide-up stagger-4" : ""}`} style={{ animationFillMode: "forwards" }}>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-lg font-semibold">Narrative Sentiment Scoreboard</h3>
                        <p className="text-text-muted text-sm">Topic-wise public perception analysis</p>
                    </div>
                </div>
                <TopicChart data={summary.topTopics?.map((t) => ({ topic: t.topic, sentiment: t.sentiment })) || []} />
            </div>
        </div>
    );
}
