"use client";
import { useQuery } from "@tanstack/react-query";
import { FileText, Calendar, BookOpen, ChevronDown, Brain, Shield, Megaphone, Target, TrendingUp } from "lucide-react";
import { fetchReport, fetchSummary } from "@/lib/api";
import { useAstra } from "@/lib/store";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const strategyCards = [
    {
        icon: Shield,
        title: "Defensive Strategy",
        color: "accent-emerald",
        getAdvice: (avgSentiment: number, topThreats: string[]) => {
            if (avgSentiment < -0.2) return `Negative sentiment dominant. Address ${topThreats[0] || "key issues"} with a public statement. Avoid engaging trolls directly.`;
            if (avgSentiment < 0.1) return "Sentiment is neutral. Proactive engagement on social media can shift the needle. Focus on positive narratives.";
            return "Sentiment is favorable. Maintain current communication strategy. Monitor for emerging negative trends.";
        },
    },
    {
        icon: Megaphone,
        title: "Narrative Control",
        color: "accent-indigo",
        getAdvice: (avgSentiment: number, topThreats: string[]) => {
            if (topThreats.length > 2) return `Multiple threat vectors active: ${topThreats.slice(0, 3).join(", ")}. Deploy counter-narratives on each front with coordinated messaging.`;
            return "Limited threat landscape. Opportunity to set the agenda with proactive policy announcements.";
        },
    },
    {
        icon: Target,
        title: "Issue Prioritization",
        color: "accent-amber",
        getAdvice: (avgSentiment: number, topThreats: string[]) => {
            return `Top priority: ${topThreats[0] || "Monitor emerging issues"}. Secondary: ${topThreats[1] || "Maintain positive coverage"}. Deprioritize low-impact noise.`;
        },
    },
    {
        icon: TrendingUp,
        title: "Opportunity Windows",
        color: "accent-cyan",
        getAdvice: (avgSentiment: number, topThreats: string[]) => {
            if (avgSentiment > 0.2) return "Favorable climate for bold announcements. Consider launching new initiatives while sentiment is positive.";
            return "Wait for sentiment recovery before major announcements. Use this period for behind-the-scenes groundwork.";
        },
    },
];

export default function AIBriefing() {
    const { selectedMonth, setMonth } = useAstra();
    const [showMonthPicker, setShowMonthPicker] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ["report", selectedMonth],
        queryFn: () => fetchReport(selectedMonth),
    });

    const { data: summary } = useQuery({
        queryKey: ["summary", selectedMonth],
        queryFn: () => fetchSummary(selectedMonth),
    });

    const report = data;
    const availableMonths = report?.availableMonths || [];
    const avgSentiment = summary?.avgSentiment || 0;
    const topThreats = summary?.topTopics
        ?.filter((t) => t.sentiment < 0)
        .map((t) => t.topic) || [];

    const mdComponents = {
        h1: ({ children }: any) => <h1 className="text-3xl font-bold mb-4 text-gradient">{children}</h1>,
        h2: ({ children }: any) => <h2 className="text-xl font-semibold mt-8 mb-3 text-text-primary">{children}</h2>,
        h3: ({ children }: any) => <h3 className="text-lg font-medium mt-6 mb-2 text-text-secondary">{children}</h3>,
        p: ({ children }: any) => <p className="text-text-secondary leading-relaxed mb-2">{children}</p>,
        blockquote: ({ children }: any) => <blockquote className="border-l-2 border-accent-indigo pl-4 my-3 text-text-muted italic">{children}</blockquote>,
        li: ({ children }: any) => <li className="ml-4 text-text-secondary">{children}</li>,
        ul: ({ children }: any) => <ul className="list-disc space-y-1">{children}</ul>,
        ol: ({ children }: any) => <ol className="list-decimal space-y-1">{children}</ol>,
        strong: ({ children }: any) => <strong className="text-text-primary font-semibold">{children}</strong>,
        code: ({ children }: any) => <code className="px-1.5 py-0.5 bg-bg-elevated rounded text-sm font-mono text-accent-cyan">{children}</code>,
    };

    return (
        <div className="space-y-6">
            <header className="flex items-end justify-between">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight">
                        AI <span className="text-gradient">Briefing</span>
                    </h1>
                    <p className="text-text-muted mt-1">
                        Intelligence report + strategic analysis · {selectedMonth}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <button
                            onClick={() => setShowMonthPicker(!showMonthPicker)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bg-elevated border border-border-subtle text-sm hover:border-accent-indigo/40 transition-colors"
                        >
                            <Calendar className="w-4 h-4 text-text-muted" />
                            <span className="font-mono">{selectedMonth}</span>
                            <ChevronDown className="w-3 h-3 text-text-dim" />
                        </button>
                        {showMonthPicker && availableMonths.length > 0 && (
                            <div className="absolute right-0 top-full mt-2 w-40 bg-bg-card border border-border-subtle rounded-xl shadow-xl z-50 overflow-hidden">
                                {availableMonths.map((m: string) => (
                                    <button
                                        key={m}
                                        onClick={() => { setMonth(m); setShowMonthPicker(false); }}
                                        className={`w-full px-4 py-2 text-left text-sm hover:bg-bg-elevated transition-colors font-mono ${m === selectedMonth ? "text-accent-indigo bg-accent-indigo/5" : "text-text-secondary"
                                            }`}
                                    >
                                        {m}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Report Content */}
            {isLoading ? (
                <div className="glass-card p-8 space-y-4 animate-pulse">
                    <div className="h-8 w-64 bg-bg-elevated rounded" />
                    <div className="h-4 w-full bg-bg-elevated rounded" />
                    <div className="h-4 w-3/4 bg-bg-elevated rounded" />
                    <div className="h-4 w-5/6 bg-bg-elevated rounded" />
                </div>
            ) : !report?.available ? (
                <div className="glass-card p-12 text-center">
                    <BookOpen className="w-12 h-12 text-text-dim mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Report Available</h3>
                    <p className="text-text-muted max-w-md mx-auto">
                        No report for {selectedMonth} yet. Run the pipeline to generate one.
                    </p>
                    <code className="inline-block mt-4 px-4 py-2 bg-bg-elevated rounded-lg text-sm font-mono text-accent-cyan">
                        python run_pipeline.py
                    </code>
                </div>
            ) : (
                <div className="glass-card p-8 max-w-4xl">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border-subtle">
                        <div className="w-10 h-10 rounded-xl bg-accent-indigo/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-accent-indigo" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Intelligence Report</h3>
                            <p className="text-xs text-text-muted">Generated by Gemini 1.5 Flash</p>
                        </div>
                    </div>
                    <article className="prose prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                            {report.content}
                        </ReactMarkdown>
                    </article>
                </div>
            )}

            {/* AI Strategy Panel */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-violet/10 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-accent-violet" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">AI Strategy Recommendations</h2>
                        <p className="text-xs text-text-muted">Auto-generated counter-strategies based on current intelligence</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {strategyCards.map((card) => {
                        const Icon = card.icon;
                        const advice = card.getAdvice(avgSentiment, topThreats);
                        return (
                            <div key={card.title} className="glass-card p-5 group hover:border-border-medium">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className={`w-9 h-9 rounded-xl bg-${card.color}/10 flex items-center justify-center`}>
                                        <Icon className={`w-4 h-4 text-${card.color}`} />
                                    </div>
                                    <h3 className="font-semibold text-sm">{card.title}</h3>
                                </div>
                                <p className="text-sm text-text-secondary leading-relaxed">{advice}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

