"use client";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, BarChart3, Zap, ArrowUpRight, ArrowDownRight } from "lucide-react";
import dynamic from "next/dynamic";
import { fetchSummary, type TopicData } from "@/lib/api";
import { useAstra } from "@/lib/store";

const ReachChart = dynamic(() => import("@/components/ReachChart"), { ssr: false });

function TopicRow({ topic, index }: { topic: TopicData; index: number }) {
    const isPositive = topic.sentiment >= 0;
    const deltaDirection = topic.delta >= 0;

    return (
        <div className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-bg-elevated transition-colors group">
            <div className="flex items-center gap-4">
                <span className="text-text-dim text-sm font-mono w-6">{index + 1}</span>
                <div>
                    <p className="text-sm font-medium group-hover:text-text-primary transition-colors">{topic.topic}</p>
                    <p className="text-xs text-text-dim">{topic.count} posts</p>
                </div>
            </div>
            <div className="flex items-center gap-6">
                {/* Sentiment Bar */}
                <div className="w-24 h-2 bg-bg-elevated rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-700 ${isPositive ? "bg-accent-emerald" : "bg-accent-rose"
                            }`}
                        style={{ width: `${Math.min(100, Math.abs(topic.sentiment) * 100)}%` }}
                    />
                </div>
                <span className={`text-sm font-mono w-14 text-right ${isPositive ? "text-accent-emerald" : "text-accent-rose"}`}>
                    {isPositive ? "+" : ""}{topic.sentiment.toFixed(2)}
                </span>
                {/* Delta */}
                <div className={`flex items-center gap-1 text-xs w-16 justify-end ${deltaDirection ? "text-accent-emerald" : "text-accent-rose"}`}>
                    {deltaDirection ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(topic.delta * 100).toFixed(1)}%
                </div>
            </div>
        </div>
    );
}

export default function ReachAnalyzer() {
    const { selectedMonth } = useAstra();

    const { data, isLoading } = useQuery({
        queryKey: ["summary", selectedMonth],
        queryFn: () => fetchSummary(selectedMonth),
    });

    const summary = data;
    const topics = summary?.topTopics || [];

    // Derived metrics
    const totalReach = summary ? summary.totalComments + (summary.totalPosts * 100) : 0;
    const avgEngagement = summary?.engagementRate || 0;
    const topPerformer = topics.length > 0 ? topics.reduce((a, b) => (a.sentiment > b.sentiment ? a : b)) : null;

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold tracking-tight">
                    Reach <span className="text-gradient">Analyzer</span>
                </h1>
                <p className="text-text-muted mt-1">
                    Engagement & virality intelligence · {selectedMonth}
                </p>
            </header>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-accent-indigo/10 flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-accent-indigo" />
                        </div>
                        <p className="text-sm text-text-muted">Total Reach</p>
                    </div>
                    <p className="text-3xl font-bold font-mono">{isLoading ? "..." : totalReach.toLocaleString()}</p>
                </div>
                <div className="glass-card p-5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-accent-emerald/10 flex items-center justify-center">
                            <BarChart3 className="w-4 h-4 text-accent-emerald" />
                        </div>
                        <p className="text-sm text-text-muted">Avg Engagement</p>
                    </div>
                    <p className="text-3xl font-bold font-mono">{isLoading ? "..." : `${(avgEngagement * 100).toFixed(1)}%`}</p>
                </div>
                <div className="glass-card p-5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-accent-cyan/10 flex items-center justify-center">
                            <Zap className="w-4 h-4 text-accent-cyan" />
                        </div>
                        <p className="text-sm text-text-muted">Top Performer</p>
                    </div>
                    <p className="text-xl font-bold">{isLoading ? "..." : topPerformer?.topic || "N/A"}</p>
                    {topPerformer && (
                        <p className="text-sm text-accent-emerald font-mono">+{topPerformer.sentiment.toFixed(2)}</p>
                    )}
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-1">Engagement Distribution</h3>
                    <p className="text-text-muted text-sm mb-4">Topic reach by sentiment</p>
                    <ReachChart data={topics.map(t => ({ topic: t.topic, reach: t.count * 100, engagement: t.sentiment }))} />
                </div>
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold mb-1">Sentiment Distribution</h3>
                    <p className="text-text-muted text-sm mb-4">Positive / Neutral / Negative</p>
                    {summary?.sentimentDistribution && (
                        <div className="space-y-5 pt-4">
                            {[
                                { label: "Positive", value: summary.sentimentDistribution.positive, color: "bg-accent-emerald" },
                                { label: "Neutral", value: summary.sentimentDistribution.neutral, color: "bg-accent-indigo" },
                                { label: "Negative", value: summary.sentimentDistribution.negative, color: "bg-accent-rose" },
                            ].map((item) => (
                                <div key={item.label}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-text-muted">{item.label}</span>
                                        <span className="font-mono">{(item.value * 100).toFixed(1)}%</span>
                                    </div>
                                    <div className="w-full h-3 bg-bg-elevated rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${item.color} transition-all duration-1000`}
                                            style={{ width: `${item.value * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Topic Leaderboard */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-semibold">Topic Leaderboard</h3>
                        <p className="text-text-muted text-sm">Ranked by post volume with sentiment & delta</p>
                    </div>
                </div>
                {isLoading ? (
                    <div className="space-y-3 animate-pulse">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="h-12 bg-bg-elevated rounded-xl" />
                        ))}
                    </div>
                ) : (
                    <div className="space-y-1">
                        {topics.map((topic, i) => (
                            <TopicRow key={topic.topic} topic={topic} index={i} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
